import { escapePattern } from './pattern.js';
import { CacheStore } from './store.js';

/** The `COUNT` hint per `SCAN` call, which is also the most one `UNLINK` takes. */
const SCAN_BATCH = 500;

/**
 * The commands the L2 store needs, restated structurally rather than
 * imported. `RedisConnection` satisfies it, and so does a bare `Bun.RedisClient`,
 * without either being named here - the same split `ThrottleStore` and
 * `ThrottleRedis` take in `@dunx/http`.
 */
export interface CacheRedis {
  get(key: string): Promise<string | null>;
  set(
    key: string,
    value: string,
    options?: { readonly px?: number },
  ): Promise<string | null>;
  del(key: string): Promise<number>;
  /** `PTTL`, `SCAN` and `UNLINK`, through the raw escape hatch both clients share: their
   * typed `scan` signatures differ, so naming one would exclude the other. */
  send(command: string, args: string[]): Promise<unknown>;
}

/**
 * L2: `SET key value PX ttl`, `GET`, `DEL`, `PTTL`, `SCAN` and `UNLINK`, over a
 * connection the app already owns. It opens none of its own and closes none, so it cannot hold the event loop
 * open past shutdown.
 *
 * Values travel as JSON, so what comes back is a copy and anything
 * `JSON.stringify` drops - a `Date`, a `Map`, a function - comes back changed or
 * missing.
 */
export class RedisCacheStore extends CacheStore {
  constructor(private readonly redis: CacheRedis) {
    super();
  }

  async get<V = unknown>(key: string): Promise<V | undefined> {
    const raw = await this.redis.get(key);
    return raw === null ? undefined : (JSON.parse(raw) as V);
  }

  async set<V>(key: string, value: V, ttl: number): Promise<void> {
    const raw = JSON.stringify(value);
    // `JSON.stringify(undefined)` is `undefined`, and a stored `undefined` reads
    // back as a miss anyway, so it removes the key instead of writing "undefined".
    if (raw === undefined) {
      await this.redis.del(key);
      return;
    }
    await this.redis.set(key, raw, { px: Math.max(1, Math.round(ttl)) });
  }

  async del(key: string): Promise<boolean> {
    return (await this.redis.del(key)) > 0;
  }

  /** `PTTL`: `-2` is an absent key, `-1` one written without `PX`. */
  override async ttl(key: string): Promise<number | undefined> {
    const left = Number(await this.redis.send('PTTL', [key]));
    if (left === -1) return Number.POSITIVE_INFINITY;
    return left < 0 ? undefined : left;
  }

  /** `SCAN ... MATCH`, never `KEYS`, which blocks the server for the whole
   * keyspace. A key `SCAN` yields twice is reported once. */
  override async keys(pattern: string): Promise<string[]> {
    const found = new Set<string>();
    for await (const batch of this.#scan(pattern)) {
      for (const key of batch) found.add(key);
    }
    return [...found];
  }

  /** One `UNLINK` per `SCAN` page, so no command carries more than
   * `SCAN_BATCH` keys and the memory is reclaimed off the main thread. */
  override async delByPrefix(prefix: string): Promise<number> {
    let removed = 0;
    for await (const batch of this.#scan(`${escapePattern(prefix)}*`)) {
      if (batch.length === 0) continue;
      removed += Number(await this.redis.send('UNLINK', batch));
    }
    return removed;
  }

  async *#scan(pattern: string): AsyncGenerator<string[]> {
    let cursor = '0';
    do {
      const [next, batch] = (await this.redis.send('SCAN', [
        cursor,
        'MATCH',
        pattern,
        'COUNT',
        String(SCAN_BATCH),
      ])) as [string, string[]];
      cursor = next;
      yield batch;
    } while (cursor !== '0');
  }
}
