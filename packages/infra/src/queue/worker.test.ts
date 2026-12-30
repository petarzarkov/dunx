import {
  AppFactory,
  ConsoleLogger,
  inject,
  Logger,
  Module,
  provide,
  type Ctor,
  type ModuleRef,
} from '@dunx/core';
import type { Job } from 'bullmq';
import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { defaultRedisUrl } from '../redis/options.js';
import { redisReachable } from '../reachable.fixture.js';
import { QueueConnection } from './connection.js';
import { JobHandler } from './decorators.js';
import { QueueError, QueueErrorCode } from './errors.js';
import { QueueMetrics } from './metrics.js';
import { QueueModule, type QueueModuleSettings } from './module.js';
import { JobPublisher } from './publisher.js';
import { QueueConsumer, WorkerFactory, type WorkerApp } from './worker.js';

const url = defaultRedisUrl();

/**
 * The same probe `@dunx/infra/redis`'s suite uses: CI has no Redis, so everything
 * that needs one is conditional. Retries off, otherwise an unreachable host sits
 * in the offline queue for the default ten seconds.
 */

const live = await redisReachable(url);
if (!live) {
  console.log(`[dunx] queue integration tests skipped - ${url} unreachable`);
}

// A fresh namespace per run, so a leftover job can never make a test pass.
const ns = `dunx-test-${Bun.randomUUIDv7()}`;
const EMAILS = `${ns}-emails`;
const REPORTS = `${ns}-reports`;
const SLOW = `${ns}-slow`;
const HUNG = `${ns}-hung`;

/**
 * Injected into the handlers with `inject()` in a field initialiser, which needs no
 * compiler transform - and doubles as the witness that container teardown runs
 * after the workers have drained.
 */
class Recorder {
  readonly events: string[] = [];

  onShutdown(): void {
    this.events.push('container:shutdown');
  }
}

class Emails {
  readonly recorder = inject(Recorder);

  @JobHandler({ queue: EMAILS, name: 'welcome' })
  async welcome(job: Job<{ to: string }>): Promise<{ sent: string }> {
    this.recorder.events.push(`welcome:${job.data.to}`);
    return { sent: job.data.to };
  }

  @JobHandler({ queue: EMAILS, name: 'boom' })
  async boom(): Promise<never> {
    throw new Error('handler exploded');
  }
}

class Reports {
  readonly recorder = inject(Recorder);

  @JobHandler({ queue: REPORTS, name: 'nightly' })
  async nightly(): Promise<string> {
    this.recorder.events.push('nightly');
    return 'nightly';
  }
}

class Slow {
  readonly recorder = inject(Recorder);

  @JobHandler({ queue: SLOW, name: 'drain-me' })
  async drainMe(): Promise<void> {
    this.recorder.events.push('slow:started');
    await Bun.sleep(150);
    this.recorder.events.push('slow:finished');
  }
}

class Hung {
  @JobHandler({ queue: HUNG, name: 'never-returns' })
  async neverReturns(): Promise<void> {
    await Bun.sleep(2000);
  }
}

// Undecorated on purpose: a DynamicModule merges what its class declares with what
// it carries, so a @Module here would import QueueModule twice over.
class Root {}

const moduleWith = (
  providers: readonly Ctor<unknown>[],
  timeoutMs?: number,
  settings?: QueueModuleSettings,
): ModuleRef => ({
  module: Root,
  imports: [
    QueueModule.forRoot(
      {
        url,
        prefix: ns,
        ...(timeoutMs !== undefined && { jobTimeoutMs: timeoutMs }),
      },
      settings,
    ),
  ],
  providers,
});

const until = async (
  condition: () => boolean | Promise<boolean>,
  what: string,
  timeoutMs = 5000,
): Promise<void> => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await condition()) return;
    await Bun.sleep(10);
  }
  throw new Error(`timed out waiting for ${what}`);
};

describe('WorkerFactory.create rejects a worker that could not work', () => {
  it('names QueueModule when the module graph has no queue bindings', async () => {
    // Not caught by resolving QueueOptions: it is a class the container would
    // self-bind, so the app would silently get default options.
    @Module({ providers: [Reports] })
    class NoQueue {}

    const error = await WorkerFactory.create(NoQueue).catch(
      (thrown: QueueError) => thrown,
    );

    expect((error as QueueError).code).toBe(QueueErrorCode.INVALID_STATE);
    expect((error as QueueError).message).toContain('QueueModule.forRoot()');
  });

  it('refuses to start with no handlers at all', async () => {
    const error = await WorkerFactory.create(moduleWith([])).catch(
      (thrown: QueueError) => thrown,
    );

    expect(error).toBeInstanceOf(QueueError);
    expect((error as QueueError).code).toBe(QueueErrorCode.NO_HANDLERS);
    expect((error as QueueError).message).toContain('@JobHandler');
  });

  it('refuses a queues filter that matches nothing', async () => {
    const error = await WorkerFactory.create(moduleWith([Emails, Reports]), {
      queues: ['typo'],
    }).catch((thrown: QueueError) => thrown);

    expect((error as QueueError).code).toBe(QueueErrorCode.NO_HANDLERS);
  });

  it('reports the queue that was misspelled among several', async () => {
    const error = await WorkerFactory.create(moduleWith([Emails, Reports]), {
      queues: [EMAILS, 'reprots'],
    }).catch((thrown: QueueError) => thrown);

    expect((error as QueueError).message).toContain('reprots');
    expect((error as QueueError).message).toContain(EMAILS);
  });

  it('discovers without opening a connection, so a filter can be inspected', async () => {
    const worker = await WorkerFactory.create(moduleWith([Emails, Reports]), {
      queues: [REPORTS],
    });

    expect(worker.queues).toEqual([REPORTS]);
    expect(worker.jobs.map((job) => job.name)).toEqual(['nightly']);
    expect(worker.get(QueueConnection).open).toBe(0);
    await worker.shutdown();
  });

  /**
   * Regression, and it hung CI rather than failing it.
   *
   * `new Worker()` starts reconnecting the moment it is constructed. `start()` used
   * to let `waitUntilReady()`'s rejection propagate while leaving every worker it
   * had already opened running, and against a refused port each retry emits `error`
   * - which the bound Logger dutifully wrote. Measured on the `examples/full` tour
   * against `redis://127.0.0.1:1`: **2,307,841 entries in 25 seconds**. That starves
   * the event loop, so the caller's documented "a broker that is down degrades, it
   * does not fail boot" path never finished and the process could not exit.
   *
   * The margin is deliberately enormous - the defect produced tens of thousands of
   * entries in this window and the fix produces a handful - so the threshold is not
   * a timing race.
   *
   * **One queue is what this reaches, and it is not the whole defect.** `start()`
   * also used to open every worker before awaiting any, so a second queue stormed
   * while the first was still failing. One foreground queue cannot show that: the
   * single worker's own rejection reaches the guard immediately. It needs a
   * background queue first, whose `waitUntilReady()` forks a child and takes long
   * enough for a foreground queue to flood - which is `examples/full`, and where
   * it was found: 21,950,574 entries in two minutes and a `bun test` that never
   * exited. CI's examples job runs with no broker, so that path is gated there.
   */
  it('closes the workers it opened when the broker is unreachable', async () => {
    const opened: string[] = [];
    // Port 1 is privileged and never bound, so this refuses rather than hanging.
    const unreachable = 'redis://127.0.0.1:1';

    // An own `error` property shadowing the prototype's, rather than a spread: a
    // class's methods are on the prototype and not own-enumerable, so spreading a
    // ConsoleLogger yields an object with no `warn` - and `QueueConnection` calls
    // one the moment the socket fails.
    const capturing = Object.assign(new ConsoleLogger(undefined, 'fatal'), {
      error: (message: string) => {
        if (message.startsWith('Worker error on')) opened.push(message);
      },
    });

    @Module({
      imports: [QueueModule.forRoot({ url: unreachable, prefix: ns })],
      providers: [Emails, provide(Logger, { useValue: capturing })],
    })
    class Unreachable {}

    const worker = await WorkerFactory.create(Unreachable);
    const error = await worker.start().catch((thrown: unknown) => thrown);
    expect(error).toBeInstanceOf(Error);

    const settled = opened.length;
    await Bun.sleep(300);
    // Nothing is retrying, so the count barely moves. Before the fix this window
    // alone added tens of thousands.
    expect(opened.length - settled).toBeLessThan(25);

    await worker.shutdown();
  });

  it('hooks each signal once, however often it is asked', async () => {
    const worker = await WorkerFactory.create(moduleWith([Reports]));
    const before = process.listenerCount('SIGHUP');
    try {
      const opts = { exitAfterMs: false } as const;
      expect(worker.enableShutdownHooks(['SIGHUP'], opts)).toBe(worker);
      worker.enableShutdownHooks(['SIGHUP'], opts);
      expect(process.listenerCount('SIGHUP')).toBe(before + 1);
    } finally {
      process.removeAllListeners('SIGHUP');
      await worker.shutdown();
    }
  });
});

describe.if(live)('a worker against a live server', () => {
  let worker: WorkerApp;
  let publisher: JobPublisher;
  let recorder: Recorder;

  beforeAll(async () => {
    worker = await WorkerFactory.create(moduleWith([Emails, Reports]));
    await worker.start();
    publisher = worker.get(JobPublisher);
    recorder = worker.get(Recorder);
  });

  afterAll(async () => {
    await publisher.queue(EMAILS).obliterate({ force: true });
    await publisher.queue(REPORTS).obliterate({ force: true });
    await worker.shutdown();
  });

  it('consumes a published job and stores what the handler returned', async () => {
    const job = await publisher.publish(EMAILS, 'welcome', { to: 'ada' });
    const queue = publisher.queue(EMAILS);

    // Waits on the job rather than on the recorder: the handler sets that before
    // it returns, and bullmq writes `returnvalue` and moves the job to completed
    // only after it has. Waiting on the event read the job back mid-flight.
    await until(
      async () => (await queue.getJob(job.id!))?.finishedOn !== undefined,
      'the welcome job to finish',
    );

    expect(recorder.events).toContain('welcome:ada');
    const stored = await queue.getJob(job.id!);
    expect(stored?.returnvalue).toEqual({ sent: 'ada' });
    expect(await stored?.getState()).toBe('completed');
  });

  it('serves every discovered queue, not just the first', async () => {
    await publisher.publish(REPORTS, 'nightly', {});
    await until(
      () => recorder.events.includes('nightly'),
      'the report handler',
    );

    expect([...worker.queues].sort()).toEqual([EMAILS, REPORTS].sort());
  });

  it('fails a job whose handler throws, keeping the reason', async () => {
    const job = await publisher.publish(EMAILS, 'boom', {});

    await until(async () => {
      const stored = await publisher.queue(EMAILS).getJob(job.id!);
      return (await stored?.getState()) === 'failed';
    }, 'the boom job to fail');

    const stored = await publisher.queue(EMAILS).getJob(job.id!);
    expect(stored?.failedReason).toContain('handler exploded');
  });

  it('fails a job no handler claims, and says what it does serve', async () => {
    const job = await publisher.publish(EMAILS, 'not-a-handler', {});

    await until(async () => {
      const stored = await publisher.queue(EMAILS).getJob(job.id!);
      return (await stored?.getState()) === 'failed';
    }, 'the unclaimed job to fail');

    const stored = await publisher.queue(EMAILS).getJob(job.id!);
    expect(stored?.failedReason).toContain('No handler for');
    expect(stored?.failedReason).toContain('welcome');
  });

  it('opens one socket per bullmq object and reports them', () => {
    // Two workers plus the two queues the tests published through.
    expect(worker.get(QueueConnection).open).toBeGreaterThanOrEqual(2);
  });

  it('rejects a second start()', async () => {
    await expect(worker.start()).rejects.toThrow(/already run/);
  });
});

describe.if(live)('shutdown', () => {
  it('drains an in-flight job before the container tears down', async () => {
    const worker = await WorkerFactory.create(moduleWith([Slow]));
    await worker.start();
    const publisher = worker.get(JobPublisher);
    const recorder = worker.get(Recorder);

    await publisher.publish(SLOW, 'drain-me', {});
    await until(
      () => recorder.events.includes('slow:started'),
      'the slow handler to start',
    );

    await worker.shutdown();

    // Not just "the handler finished" - it finished *before* the providers it
    // depends on were torn down, which is what reverse-order shutdown buys.
    expect(recorder.events).toEqual([
      'slow:started',
      'slow:finished',
      'container:shutdown',
    ]);
    expect(worker.get(QueueConnection).open).toBe(0);

    const cleanup = await AppFactory.create(moduleWith([Slow]));
    await cleanup.get(JobPublisher).queue(SLOW).obliterate({ force: true });
    await cleanup.shutdown();
  });

  it('resolves closed once, however often shutdown is called', async () => {
    const worker = await WorkerFactory.create(moduleWith([Reports]));
    await Promise.all([worker.shutdown(), worker.shutdown()]);
    await expect(worker.closed).resolves.toBeUndefined();
  });
});

describe.if(live)('jobTimeoutMs', () => {
  it('fails a handler that hangs, so the lock is released', async () => {
    const worker = await WorkerFactory.create(moduleWith([Hung], 40));
    await worker.start();
    const publisher = worker.get(JobPublisher);
    const job = await publisher.publish(HUNG, 'never-returns', {});

    await until(async () => {
      const stored = await publisher.queue(HUNG).getJob(job.id!);
      return (await stored?.getState()) === 'failed';
    }, 'the hung job to fail');

    const stored = await publisher.queue(HUNG).getJob(job.id!);
    expect(stored?.failedReason).toContain('jobTimeoutMs');

    await publisher.queue(HUNG).obliterate({ force: true });
    await worker.shutdown();
  });
});

/**
 * `WorkerFactory.create` builds its own container, which is why a process could
 * serve HTTP or consume jobs but never both. `attach` consumes inside a container
 * that already exists.
 */
describe('WorkerFactory.attach', () => {
  it('validates against the same rules as create, without a container of its own', async () => {
    const root = moduleWith([]);
    const app = await AppFactory.create(root);

    const error = await WorkerFactory.attach(app, root).catch(
      (reason: unknown) => reason,
    );
    expect(error).toBeInstanceOf(QueueError);
    expect((error as QueueError).code).toBe(QueueErrorCode.NO_HANDLERS);

    // The container is the caller's, so a rejected attach must leave it running.
    expect(app.get(QueueConnection)).toBeInstanceOf(QueueConnection);
    await app.shutdown();
  });

  it('reports a queue name no handler consumes', async () => {
    const root = moduleWith([Emails]);
    const app = await AppFactory.create(root);

    const error = await WorkerFactory.attach(app, root, {
      queues: [REPORTS],
    }).catch((reason: unknown) => reason);
    expect((error as QueueError).code).toBe(QueueErrorCode.NO_HANDLERS);

    await app.shutdown();
  });

  it.if(live)(
    'consumes in a container the caller owns, and leaves it running on stop',
    async () => {
      const root = moduleWith([Emails]);
      const app = await AppFactory.create(root);
      const recorder = app.get(Recorder);

      const consumer = await WorkerFactory.attach(app, root);
      expect(consumer).toBeInstanceOf(QueueConsumer);
      expect(consumer.queues).toEqual([EMAILS]);
      await consumer.start();

      await app.get(JobPublisher).publish(EMAILS, 'welcome', { to: 'ada' });
      await Bun.sleep(1500);
      expect(recorder.events).toContain('welcome:ada');

      // Stopping the consumer must not tear the container down: this is the
      // whole difference from a worker process.
      await consumer.stop();
      expect(recorder.events).not.toContain('container:shutdown');

      await app.shutdown();
      expect(recorder.events).toContain('container:shutdown');
    },
  );

  it.if(live)(
    'a worker process records into its own QueueMetrics',
    async () => {
      const worker = await WorkerFactory.create(
        moduleWith([Emails], undefined, { metrics: true }),
      );
      await worker.start();
      const metrics = worker.get(QueueMetrics);

      await worker.get(JobPublisher).publish(EMAILS, 'welcome', { to: 'alan' });
      await until(
        () => metrics.snapshot().handled === 1,
        'the handler to be counted',
      );

      await worker.get(JobPublisher).queue(EMAILS).obliterate({ force: true });
      await worker.shutdown();
    },
  );

  it.if(live)(
    'records into the QueueMetrics that container bound',
    async () => {
      const root = moduleWith([Emails], undefined, { metrics: true });
      const app = await AppFactory.create(root);
      const metrics = app.get(QueueMetrics);

      const consumer = await WorkerFactory.attach(app, root);
      await consumer.start();
      await app.get(JobPublisher).publish(EMAILS, 'welcome', { to: 'grace' });
      await until(
        () => metrics.snapshot().handled === 1,
        'the handler to be counted',
      );

      const stats = metrics
        .snapshot()
        .jobs.find((one) => one.queue === EMAILS && one.name === 'welcome');
      expect(stats?.published).toBe(1);
      expect(stats?.handlerDuration.count).toBe(1);

      await consumer.stop();
      await app.shutdown();
    },
  );

  it.if(live)('stop() is idempotent', async () => {
    const root = moduleWith([Emails]);
    const app = await AppFactory.create(root);
    const consumer = await WorkerFactory.attach(app, root);

    await consumer.start();
    await Promise.all([consumer.stop(), consumer.stop()]);
    await consumer.stop();

    await app.shutdown();
  });
});

/**
 * Throttled rather than gated on recovery: bullmq emits `Worker`'s `ready` once,
 * so a flag cleared on that event would silence every outage after the first.
 */
