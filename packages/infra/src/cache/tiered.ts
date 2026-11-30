import { AppError } from '@dunx/core';
import { escapePattern } from './pattern.js';
import { CacheStore } from './store.js';

export interface CacheLayerOptions {
  /** Whether this tier participates in reads, writes and deletes. @default true */
  readonly enabled?: boolean;
  /** Lifetime for writes to this tier, in milliseconds. */
  readonly ttl?: number;
}

export type LocalCacheOptions = CacheLayerOptions;

export type RemoteCacheOptions = CacheLayerOptions;

export interface TieredCacheOptions {
  /**
   * How long a value read out of L2 stays in L1 when local.ttl is omitted,
   * in milliseconds. A promoted entry never outlives the L2 copy it came from,
   * where L2 can say how long that copy has left.
   *
   * @default 30000
   */
  readonly ttl?: number;
  /** Settings for the process-local L1 tier. */
  readonly local?: LocalCacheOptions;
  /** Settings for the shared L2 tier. */
  readonly remote?: RemoteCacheOptions;
}

/**
 * L1 in front of L2. A hit in L1 answers without touching L2; a hit in L2 is
 * copied into L1 for `local.ttl`, falling back to `ttl`. A write goes to both,
 * a delete to both, unless a tier is disabled.
 *
 * A `del` on one node leaves every other node's L1 holding the old value until
 * its local lifetime expires. Configure `local.ttl` to bound this window.
 * Cross-process invalidation over pub/sub is not here: a subscribing
 * `Bun.RedisClient` holds the event loop open after `close()`, which would turn
 * every cache into a process that does not exit.
 */
export class TieredCacheStore extends CacheStore {
  readonly #ttl: number;
  readonly #localEnabled: boolean;
  readonly #remoteEnabled: boolean;
  readonly #localTtl: number | undefined;
  readonly #remoteTtl: number | undefined;
  /** How many L2 reads are in flight per key, and which were invalidated. */
  readonly #promoting = new Map<string, number>();
  readonly #superseded = new Set<string>();
  /**
   * The latest `set` in flight per key. A `del`, a `delByPrefix` or a newer `set`
   * replaces or removes the token, and the write holding the old one skips L1:
   * otherwise a delete landing during the L2 write would clear L1 only for the
   * write to fill it again.
   */
  readonly #writing = new Map<string, symbol>();

  constructor(
    private readonly l1: CacheStore,
    private readonly l2: CacheStore,
    options: TieredCacheOptions = {},
  ) {
    super();
    this.#ttl = this.getTtl('ttl', options.ttl ?? 30_000);
    this.#localEnabled = options.local?.enabled ?? true;
    this.#remoteEnabled = options.remote?.enabled ?? true;
    this.#localTtl = this.getTtl('local', options.local?.ttl);
    this.#remoteTtl = this.getTtl('remote', options.remote?.ttl);
  }

  getTtl(name: string, ttl: number): number;
  getTtl(name: string, ttl: undefined): undefined;
  getTtl(name: string, ttl: number | undefined): number | undefined;
  getTtl(name: string, ttl?: number): number | undefined {
    if (ttl === undefined) return undefined;
    if (!Number.isFinite(ttl) || ttl <= 0) {
      throw new AppError(
        `Cache ${name} must be a positive number of milliseconds, got ${ttl}.`,
      );
    }
    return ttl;
  }

  async get<V = unknown>(key: string): Promise<V | undefined> {
    if (this.#localEnabled) {
      const near = await this.l1.get<V>(key);
      if (near !== undefined) return near;
    }
    if (!this.#remoteEnabled) return undefined;

    this.#promoting.set(key, (this.#promoting.get(key) ?? 0) + 1);
    try {
      // Side by side, so one round trip on a pipelining client. A store without
      // `ttl()` rejects it, and the promotion keeps the configured lifetime.
      const [far, left] = await Promise.all([
        this.l2.get<V>(key),
        this.#localEnabled
          ? this.l2.ttl(key).catch(() => undefined)
          : Promise.resolve(undefined),
      ]);
      if (far === undefined) return undefined;
      // A `del` or `set` landing while the L2 read was in flight has already
      // run. Promoting now would put the old value back into L1 and answer
      // from it until the local ttl expired, so the write is dropped instead.
      if (this.#superseded.has(key)) return undefined;
      if (this.#localEnabled) {
        // Capped, so a promoted copy cannot outlive the L2 entry, nor the tag
        // markers written beside it: an invalidation would no longer find it.
        const ttl = Math.min(this.#localTtl ?? this.#ttl, left ?? Infinity);
        await this.l1.set(key, far, ttl);
      }
      return far;
    } finally {
      // Counted, not a flag: the first of several concurrent reads to finish
      // would otherwise clear the mark and let the ones behind it write the
      // value a `del` had already removed.
      const left = (this.#promoting.get(key) ?? 1) - 1;
      if (left > 0) this.#promoting.set(key, left);
      else {
        this.#promoting.delete(key);
        this.#superseded.delete(key);
      }
    }
  }

  /** Bounded by the reads in flight, so it holds nothing between `get` calls. */
  #supersede(key: string): void {
    if (this.#promoting.has(key)) this.#superseded.add(key);
  }

  async set<V>(key: string, value: V, ttl: number): Promise<void> {
    this.#supersede(key);
    const token = Symbol(key);
    this.#writing.set(key, token);
    try {
      if (this.#remoteEnabled) {
        await this.l2.set(key, value, this.#remoteTtl ?? ttl);
      }
      if (this.#localEnabled && this.#writing.get(key) === token) {
        await this.l1.set(key, value, this.#localTtl ?? ttl);
      }
    } finally {
      if (this.#writing.get(key) === token) this.#writing.delete(key);
    }
  }

  async del(key: string): Promise<boolean> {
    this.#supersede(key);
    this.#writing.delete(key);
    const [near, far] = await Promise.all([
      this.#localEnabled ? this.l1.del(key) : Promise.resolve(false),
      this.#remoteEnabled ? this.l2.del(key) : Promise.resolve(false),
    ]);
    return near || far;
  }

  /** L2's when it holds the key, since a promoted L1 copy carries the promotion
   * ttl rather than what is left of the original; L1's otherwise. */
  override async ttl(key: string): Promise<number | undefined> {
    const far = this.#remoteEnabled ? await this.l2.ttl(key) : undefined;
    if (far !== undefined || !this.#localEnabled) return far;
    return this.l1.ttl(key);
  }

  /** The union of both tiers, each key once. */
  override async keys(pattern: string): Promise<string[]> {
    const [near, far] = await Promise.all([
      this.#localEnabled ? this.l1.keys(pattern) : Promise.resolve([]),
      this.#remoteEnabled ? this.l2.keys(pattern) : Promise.resolve([]),
    ]);
    return [...new Set([...near, ...far])];
  }

  /**
   * Both tiers, resolving the number of distinct keys removed: L2's count, plus
   * the L1 keys L2 did not hold. L1 is not a subset of L2 - a longer local ttl
   * outlives the remote copy, and another process writes L2 alone - so with both
   * tiers on, this lists both first. That is one extra L2 `SCAN` pass, which an
   * invalidation can afford and a count that is wrong cannot.
   */
  override async delByPrefix(prefix: string): Promise<number> {
    for (const key of this.#promoting.keys()) {
      if (key.startsWith(prefix)) this.#superseded.add(key);
    }
    for (const key of this.#writing.keys()) {
      if (key.startsWith(prefix)) this.#writing.delete(key);
    }
    if (!this.#remoteEnabled) {
      return this.#localEnabled ? this.l1.delByPrefix(prefix) : 0;
    }
    if (!this.#localEnabled) return this.l2.delByPrefix(prefix);

    const pattern = `${escapePattern(prefix)}*`;
    const [near, held] = await Promise.all([
      this.l1.keys(pattern),
      this.l2.keys(pattern),
    ]);
    const [, far] = await Promise.all([
      this.l1.delByPrefix(prefix),
      this.l2.delByPrefix(prefix),
    ]);
    const remote = new Set(held);
    return far + near.filter((key) => !remote.has(key)).length;
  }
}
