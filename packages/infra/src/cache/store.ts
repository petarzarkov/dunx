import { AppError } from '@dunx/core';
import { escapePattern } from './pattern.js';

/**
 * What a cache tier does: read a value, write one with a lifetime, drop one.
 *
 * An `abstract class` rather than an interface, since an interface has no runtime
 * value for `@dunx/transform` to record and is a boot error at an injection site.
 *
 * Separate from `@dunx/http`'s `ThrottleStore`, which is a counter -
 * `hit(key, windowSeconds)` and `ttl(key)`, no value channel and no recency. The
 * one literal overlap is `MemoryThrottleStore`'s expiry sweep, which walks the
 * whole Map and clears it at the cap: 59.9 ms of stall at 100k keys, measured, and
 * already flagged for replacement. `@dunx/infra` must not depend on the web layer,
 * so a shared contract could only live in zero-dependency `@dunx/core`.
 */
export abstract class CacheStore {
  constructor() {
    if (new.target === CacheStore) {
      throw new AppError(
        'CacheStore is a contract, not an implementation. Bind one with ' +
          'CacheModule.forRoot({ store: new RedisCacheStore(redis) }), or leave ' +
          'it out for the in-process MemoryCacheStore.',
      );
    }
  }

  /** `undefined` is a miss, so a stored `undefined` cannot be told from one. */
  abstract get<V = unknown>(key: string): Promise<V | undefined>;

  /** `ttl` is milliseconds. */
  abstract set<V>(key: string, value: V, ttl: number): Promise<void>;

  /** Whether a live entry was removed. */
  abstract del(key: string): Promise<boolean>;

  /**
   * Live keys matching a Redis `MATCH` glob: `*`, `?`, `[a-z]`, and `\` to make
   * the next character literal. Order is unspecified and a key appears once.
   *
   * Not abstract, so a store written before this existed still compiles; one that
   * does not override it throws on the call rather than answering empty.
   */
  keys(_pattern: string): Promise<string[]> {
    return Promise.reject(
      new AppError(
        `${this.constructor.name} does not implement keys(), so it cannot ` +
          'list or delete by prefix. Override keys() on the store.',
      ),
    );
  }

  /**
   * Milliseconds left on a live key, `Infinity` for one stored without a
   * lifetime, `undefined` for one that is absent or expired.
   *
   * Not abstract, for the same reason as {@link keys}.
   */
  ttl(_key: string): Promise<number | undefined> {
    return Promise.reject(
      new AppError(
        `${this.constructor.name} does not implement ttl(). Override ttl() on ` +
          'the store.',
      ),
    );
  }

  /**
   * Removes every key that starts with `prefix`, taken literally: a `*` in it is
   * a `*`, not a wildcard. Resolves the number removed.
   *
   * The default lists through {@link keys} and deletes one key at a time; a store
   * with a batched delete overrides it.
   */
  async delByPrefix(prefix: string): Promise<number> {
    const found = await this.keys(`${escapePattern(prefix)}*`);
    const removed = await Promise.all(found.map((key) => this.del(key)));
    return removed.filter(Boolean).length;
  }
}
