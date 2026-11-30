import { ConsoleLogger, type Logger } from '@dunx/core';
import { isConnectionError } from '../redis/errors.js';
import { CacheStore } from './store.js';

export interface DegradingCacheInit {
  /** Where the one line per outage goes. Defaults to core's `ConsoleLogger`. */
  readonly logger?: Logger;
  /** Which failures may be swallowed. `isConnectionError` by default, matching
   * Bun's Redis code alone - **another backend passes its own** or nothing
   * degrades. A serialisation failure is the app's bug and still throws. */
  readonly degradable?: (error: unknown) => boolean;
  /** The key {@link DegradingCacheStore.probe} reads. Its value is never used. */
  readonly probeKey?: string;
  /** What `probe()` reads, when the wrapped store would count it: through a
   * `MeteredCacheStore` that is a miss per health check. */
  readonly probeStore?: CacheStore;
}

/**
 * A cache tier that answers misses instead of throwing while its backend is
 * unreachable, so a cached route costs latency rather than a 500.
 *
 * Opt in through `CacheModule.forRoot(init, { degrade: true })`, or by hand to
 * wrap one tier of a `TieredCacheStore`, which keeps L1 authoritative:
 *
 * ```ts
 * new TieredCacheStore(
 *   new MemoryCacheStore(),
 *   new DegradingCacheStore(new RedisCacheStore(redis), { logger }),
 * );
 * ```
 *
 * `Cache.wrap` needs no change: a `get` of `undefined` is already a miss.
 */
export class DegradingCacheStore extends CacheStore {
  readonly #logger: Logger;
  readonly #degradable: (error: unknown) => boolean;
  readonly #probeKey: string;
  readonly #probeStore: CacheStore;
  #down = false;

  constructor(
    readonly inner: CacheStore,
    init: DegradingCacheInit = {},
  ) {
    super();
    this.#logger = init.logger ?? new ConsoleLogger();
    this.#degradable = init.degradable ?? isConnectionError;
    this.#probeKey = init.probeKey ?? '__dunx_cache_probe__';
    this.#probeStore = init.probeStore ?? inner;
  }

  /**
   * Whether the last operation failed the way this swallows. Optimistic until
   * something has used the store, so ask {@link probe} when it has to mean
   * something.
   */
  get degraded(): boolean {
    return this.#down;
  }

  /** One real read down the same path. A miss is a reachable backend. */
  probe(): Promise<boolean> {
    return this.#attempt(async () => {
      await this.#probeStore.get(this.#probeKey);
      return true;
    }, false);
  }

  get<V = unknown>(key: string): Promise<V | undefined> {
    return this.#attempt(() => this.inner.get<V>(key), undefined);
  }

  /** Dropped rather than queued: a deferred write would report a value the
   * cache never stored. */
  set<V>(key: string, value: V, ttl: number): Promise<void> {
    return this.#attempt(() => this.inner.set(key, value, ttl), undefined);
  }

  /** `false`, the same answer as a key that was not there. */
  del(key: string): Promise<boolean> {
    return this.#attempt(() => this.inner.del(key), false);
  }

  /** Empty, the same answer as a keyspace with nothing matching. */
  override keys(pattern: string): Promise<string[]> {
    return this.#attempt(() => this.inner.keys(pattern), []);
  }

  /** `undefined`, the same answer as an absent key. */
  override ttl(key: string): Promise<number | undefined> {
    return this.#attempt(() => this.inner.ttl(key), undefined);
  }

  /** `0`. The entries are still there and expire on their own lifetimes. */
  override delByPrefix(prefix: string): Promise<number> {
    return this.#attempt(() => this.inner.delByPrefix(prefix), 0);
  }

  async #attempt<T>(run: () => Promise<T>, fallback: T): Promise<T> {
    try {
      const result = await run();
      this.#recovered();
      return result;
    } catch (error) {
      if (!this.#degradable(error)) throw error;
      this.#degrade(error);
      return fallback;
    }
  }

  /** Once per outage. An unreachable cache is touched by every cached route and
   * is otherwise the loudest thing in the log. */
  #degrade(error: unknown): void {
    if (this.#down) return;
    this.#down = true;
    this.#logger.warn(
      'The cache is unreachable, so reads are answering as misses and writes ' +
        'are being dropped. Routes behind it are slower, not failing.',
      { reason: error instanceof Error ? error.message : String(error) },
    );
  }

  /** Cleared on any success, so the next outage says so too. */
  #recovered(): void {
    if (!this.#down) return;
    this.#down = false;
    this.#logger.info('The cache is answering again.');
  }
}
