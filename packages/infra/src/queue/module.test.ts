import {
  AppFactory,
  ConsoleLogger,
  Logger,
  Module,
  provide,
  token,
  type App,
} from '@dunx/core';
import { afterEach, describe, expect, it } from 'bun:test';
import { RedisError } from '../redis/errors.js';
import { QueueConnection } from './connection.js';
import { QueueError, QueueErrorCode } from './errors.js';
import { QueueModule } from './module.js';
import { QueueOptions } from './options.js';
import { JobPublisher } from './publisher.js';
import { JobHandler } from './decorators.js';
import { QueueRunner } from './runner.js';

const url = 'valkey://localhost:6379';

let app: App | undefined;

afterEach(async () => {
  await app?.shutdown();
  app = undefined;
});

describe('QueueOptions', () => {
  it('defaults the prefix and leaves the passthrough empty', () => {
    const options = new QueueOptions({ url });

    expect(options.url).toBe(url);
    expect(options.prefix).toBe('bull');
    expect(options.worker).toEqual({});
    expect(options.defaultJobOptions).toBeUndefined();
    expect(options.jobTimeoutMs).toBeUndefined();
  });

  it('keeps the worker passthrough verbatim', () => {
    const options = new QueueOptions({
      url,
      worker: { concurrency: 8, limiter: { max: 10, duration: 1000 } },
    });

    expect(options.worker).toEqual({
      concurrency: 8,
      limiter: { max: 10, duration: 1000 },
    });
  });

  it('rejects a URL Bun would not accept, keeping the redis message', () => {
    // A QueueError, not a RedisError: each subpath is its own bundle, so a
    // RedisError thrown from here would fail `instanceof` against the class
    // `@dunx/infra/redis` exports.
    expect(() => new QueueOptions({ url: 'http://localhost:6379' })).toThrow(
      QueueError,
    );
    expect(
      () => new QueueOptions({ url: 'http://localhost:6379' }),
    ).not.toThrow(RedisError);
    expect(() => new QueueOptions({ url: 'not a url' })).toThrow(
      /not a valid URL/,
    );

    const thrown = (() => {
      try {
        new QueueOptions({ url: 'not a url' });
      } catch (error) {
        return error as QueueError;
      }
      return undefined;
    })();
    expect(thrown?.code).toBe(QueueErrorCode.INVALID_URL);
    expect(thrown?.cause).toBeInstanceOf(RedisError);
  });

  it('masks the password for logs', () => {
    const options = new QueueOptions({ url: 'redis://user:hunter2@host:6379' });

    expect(options.redactedUrl).toContain('***');
    expect(options.redactedUrl).not.toContain('hunter2');
  });
});

describe('QueueModule.forRoot', () => {
  it('binds the options, the connection and the publisher', async () => {
    app = await AppFactory.create(QueueModule.forRoot({ url }));

    expect(app.get(QueueOptions).url).toBe(url);
    expect(app.get(QueueConnection)).toBeInstanceOf(QueueConnection);
    expect(app.get(JobPublisher)).toBeInstanceOf(JobPublisher);
  });

  it('opens no socket until something asks for a client', async () => {
    app = await AppFactory.create(QueueModule.forRoot({ url }));

    expect(app.get(QueueConnection).open).toBe(0);
    expect(app.get(JobPublisher).opened).toEqual([]);
  });

  /*
   * `QueueBase` forwards its connection's errors onto the Queue itself
   * (`queue-base.js:44`), and an `error` event with no listener throws rather
   * than being ignored - so an unreachable broker wrote two raw RedisError dumps
   * to stderr, bypassing the bound Logger, in addition to rejecting the publish.
   *
   * Asserted on the Queue rather than by capturing stderr, because reproducing it
   * needs a broker that is not there and several seconds of connection timeout.
   * The behaviour behind it is checked below.
   */
  it('listens for errors on every queue it opens', async () => {
    app = await AppFactory.create(QueueModule.forRoot({ url }));
    const queue = app.get(JobPublisher).queue('emails');

    expect(queue.listenerCount('error')).toBeGreaterThan(0);
  });

  /**
   * A queue name is memoised and holds a Redis connection until shutdown, so a
   * name derived from data - `emails:${tenantId}` - reserves one of each per
   * tenant the process ever sees. The warning is the whole mitigation: evicting a
   * `Queue` means an async `close()` racing a publish, and a hard cap would be
   * wrong for the rare app that really has hundreds.
   */
  it('warns once when the queue names look derived from data', async () => {
    const warnings: unknown[] = [];
    const logger = new ConsoleLogger(undefined, 'fatal');
    logger.warn = (message: unknown): void => {
      warnings.push(message);
    };

    @Module({
      imports: [QueueModule.forRoot({ url })],
      providers: [provide(Logger, { useValue: logger })],
    })
    class Root {}

    app = await AppFactory.create(Root);
    const publisher = app.get(JobPublisher);
    for (let i = 0; i < 70; i += 1) publisher.queue(`tenant-${i}`);

    const crossed = warnings.filter(
      (entry) =>
        typeof entry === 'string' && entry.includes('distinct queue names'),
    );
    expect(crossed).toHaveLength(1);
    expect(publisher.opened).toHaveLength(70);
  });

  it('reports a queue error through the bound Logger, with the error', async () => {
    const entries: { message: unknown; params: unknown[] }[] = [];
    // A real ConsoleLogger with `warn` shadowed. Spreading one copied `logLevel`
    // and nothing else - its methods are on the prototype - so the value bound as
    // the Logger had no `info` or `error` on it and a cast to hide that.
    const logger = new ConsoleLogger(undefined, 'fatal');
    logger.warn = (message: unknown, ...params: unknown[]): void => {
      entries.push({ message, params });
    };

    @Module({
      imports: [QueueModule.forRoot({ url })],
      providers: [provide(Logger, { useValue: logger })],
    })
    class Root {}

    app = await AppFactory.create(Root);
    const queue = app.get(JobPublisher).queue('emails');
    const failure = new Error('broker went away');
    queue.emit('error', failure);

    expect(entries[0]?.message).toContain('emails');
    // Positionally, not as `{ error }`: an Error's own properties are
    // non-enumerable, so wrapping it in an object logged `"error":{}` - a line
    // saying something failed without saying what.
    expect(entries[0]?.params[0]).toBe(failure);
  });

  it('defaults the url the same way @dunx/infra/redis does', async () => {
    app = await AppFactory.create(QueueModule.forRoot());

    expect(app.get(QueueOptions).url).toMatch(/^(valkey|redis|rediss):\/\//);
  });

  it('keeps the configured url when bullmq duplicates the connection', async () => {
    // A worker's blocking connection is `connection.duplicate()`, and bullmq's
    // Bun adapter rebuilds it from `this.raw.url` - which `Bun.RedisClient` does
    // not have. Unbound, the duplicate resolves Bun's *default* url instead, so
    // a worker pointed at a remote Redis would block-poll localhost and never
    // see a job. Nothing on the port below listens, so a duplicate that reaches
    // anything at all reached the wrong server.
    app = await AppFactory.create(
      QueueModule.forRoot({ url: 'redis://127.0.0.1:6399' }),
    );
    const adapter = app.get(QueueConnection).client();
    adapter.on('error', () => undefined);
    const duplicate = adapter.duplicate();
    duplicate.on('error', () => undefined);

    await expect(duplicate.get('dunx:duplicate-probe')).rejects.toThrow();
    duplicate.disconnect();
  });
});

describe('JobPublisher eviction', () => {
  it('evicts the least recently used queue past the cap', async () => {
    const logger = new ConsoleLogger(undefined, 'fatal');
    const options = new QueueOptions({ url });
    const connection = new QueueConnection(options, logger);
    const publisher = new JobPublisher(
      connection,
      options,
      logger,
      undefined,
      undefined,
      2,
    );

    publisher.queue('one');
    publisher.queue('two');
    expect(publisher.opened).toEqual(['one', 'two']);

    publisher.queue('three');
    // `one` was the least recently used, so it was closed and evicted.
    expect(publisher.opened).toEqual(['two', 'three']);

    // A queue that comes back is reopened, not recovered from the evicted slot.
    publisher.queue('one');
    expect(publisher.opened).toEqual(['three', 'one']);

    await publisher.onShutdown();
    connection.onShutdown();
  });
});

describe('QueueModule.forRootAsync', () => {
  it('awaits a plain loader', async () => {
    app = await AppFactory.create(
      QueueModule.forRootAsync(async () => {
        await Bun.sleep(1);
        return { url, prefix: 'awaited' };
      }),
    );

    expect(app.get(QueueOptions).prefix).toBe('awaited');
  });

  it('injects, so the url can come from config', async () => {
    class Config {
      readonly redisUrl = 'valkey://127.0.0.1:6379';
    }
    const settings = token<Config>('Settings');

    /**
     * `imports` on the factory config, which is the shape a scoped container needs:
     * the factory is written here but the provider it produces lives in
     * `QueueModule`'s scope, so the module the token comes from has to be named. A
     * token from a `global: true` module - `ConfigService` being the common one -
     * needs nothing.
     */
    @Module({
      providers: [provide(settings, { useValue: new Config() })],
      exports: [settings],
    })
    class SettingsModule {}

    @Module({
      imports: [
        QueueModule.forRootAsync({
          imports: [SettingsModule],
          useFactory: (config: Config) => ({ url: config.redisUrl }),
          inject: [settings] as const,
        }),
      ],
    })
    class Root {}

    app = await AppFactory.create(Root);
    expect(app.get(QueueOptions).url).toBe('valkey://127.0.0.1:6379');
  });

  it('fails boot when the loader rejects', async () => {
    await expect(
      AppFactory.create(
        QueueModule.forRootAsync(() => {
          throw new Error('no config');
        }),
      ),
    ).rejects.toThrow('no config');
  });
});

/**
 * `consume: true` with nothing to consume is a boot error, and the report that
 * asked for this called that refusal correct. What it does not fit is an
 * incremental migration, where the queue wiring lands several commits before the
 * first `@JobHandler`.
 *
 * Neither case reaches the broker: the handler set is decided before a worker
 * opens, so these run without a Redis.
 */
describe('consume with no handlers in the graph', () => {
  it('is a boot error under true', async () => {
    const failure = await AppFactory.create(
      QueueModule.forRoot({ url, consume: true }),
    ).then(
      (created) => {
        app = created;
        return undefined;
      },
      (reason: unknown) => reason,
    );

    expect(failure).toMatchObject({ code: QueueErrorCode.NO_HANDLERS });
  });

  it("stands down with a warning under 'if-any'", async () => {
    const warnings: unknown[] = [];
    const logger = new ConsoleLogger(undefined, 'fatal');
    logger.warn = (message: unknown): void => {
      warnings.push(message);
    };

    @Module({
      imports: [QueueModule.forRoot({ url, consume: 'if-any' })],
      providers: [provide(Logger, { useValue: logger })],
    })
    class Root {}

    app = await AppFactory.create(Root);

    expect(app.get(QueueRunner).consumer).toBeUndefined();
    expect(String(warnings[0])).toContain('no @JobHandler');
  });

  /*
   * The other refusal stays a refusal. Standing down on an ambiguous graph would
   * start a process consuming a wiring nobody had resolved.
   */
  it("keeps a duplicate handler a boot error under 'if-any'", async () => {
    class Duplicated {
      @JobHandler({ queue: 'emails', name: 'welcome' })
      one(): string {
        return 'one';
      }

      @JobHandler({ queue: 'emails', name: 'welcome' })
      two(): string {
        return 'two';
      }
    }

    @Module({
      imports: [QueueModule.forRoot({ url, consume: 'if-any' })],
      providers: [Duplicated],
    })
    class Root {}

    const failure = await AppFactory.create(Root).then(
      (created) => {
        app = created;
        return undefined;
      },
      (reason: unknown) => reason,
    );

    expect(failure).toMatchObject({
      code: QueueErrorCode.DUPLICATE_HANDLER,
    });
  });
});
