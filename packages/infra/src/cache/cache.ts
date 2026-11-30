import { AppError } from '@dunx/core';
import { CacheOptions } from './options.js';
import { escapePattern } from './pattern.js';

/** A write's lifetime and the tags {@link Cache.invalidateTag} drops it by. */
export interface CacheSetOptions {
  /** Milliseconds, defaulting to the module's. */
  readonly ttl?: number;
  readonly tags?: readonly string[];
}

/** One write in a {@link Cache.setMany}. */
export interface CacheEntry<V = unknown> extends CacheSetOptions {
  readonly key: string;
  readonly value: V;
}

/**
 * Where a tag's markers live, below the cache's own prefix. One marker per
 * tagged key, holding no value, written with the entry's lifetime so the index
 * expires with what it points at. The tag is URI-encoded, so it holds no `:` and
 * the first one after it starts the key.
 */
const TAG_ROOT = '__dunx_tag:';

const tagPrefix = (tag: string): string =>
  `${TAG_ROOT}${encodeURIComponent(tag)}:`;

const setOptions = (ttl?: number | CacheSetOptions): CacheSetOptions =>
  typeof ttl === 'number' ? { ttl } : (ttl ?? {});

/** A key under {@link TAG_ROOT} would be hidden from `keys()` and dropped by
 * an invalidation, so it is refused rather than stored. */
const reserved = (key: string): AppError | undefined =>
  key.startsWith(TAG_ROOT)
    ? new AppError(
        `Cache key "${key}" starts with "${TAG_ROOT}", which is reserved for ` +
          'tag markers. Choose another key.',
      )
    : undefined;

/**
 * The injected service. `get`, `set` and `del` are the store behind the
 * configured prefix; `wrap` is read-through with one load per key in flight.
 */
export class Cache {
  readonly #inflight = new Map<string, Promise<unknown>>();
  /** The tags each in-flight `wrap` will write with. */
  readonly #inflightTags = new Map<string, readonly string[]>();
  /** Keys written or dropped while a `wrap` was loading them. */
  readonly #superseded = new Set<string>();

  constructor(private readonly options: CacheOptions) {}

  get<V = unknown>(key: string): Promise<V | undefined> {
    return this.options.store.get<V>(this.options.keyFor(key));
  }

  /** In input order, `undefined` for each miss. */
  getMany<V = unknown>(keys: readonly string[]): Promise<(V | undefined)[]> {
    return Promise.all(keys.map((key) => this.get<V>(key)));
  }

  /** A read, so it counts as a hit or a miss in `CacheMetrics`. */
  async has(key: string): Promise<boolean> {
    return (await this.get(key)) !== undefined;
  }

  hasMany(keys: readonly string[]): Promise<boolean[]> {
    return Promise.all(keys.map((key) => this.has(key)));
  }

  /**
   * `ttl` in milliseconds, defaulting to the module's, or `{ ttl, tags }`.
   *
   * Tags belong to the write that named them: a later `set` of the key without
   * them does not untag it until the first write's lifetime ends.
   */
  set<V>(key: string, value: V, ttl?: number | CacheSetOptions): Promise<void> {
    const refused = reserved(key);
    if (refused !== undefined) return Promise.reject(refused);
    const stored = this.options.keyFor(key);
    this.#supersede(stored);
    return this.#write(key, value, setOptions(ttl));
  }

  /** A key given twice keeps its last entry: the writes run concurrently, and
   * no store promises they land in the order they were sent. */
  async setMany(entries: readonly CacheEntry[]): Promise<void> {
    const last = new Map(entries.map((entry) => [entry.key, entry]));
    await Promise.all(
      [...last.values()].map(({ key, value, ...rest }) =>
        this.set(key, value, rest),
      ),
    );
  }

  del(key: string): Promise<boolean> {
    const stored = this.options.keyFor(key);
    this.#supersede(stored);
    return this.options.store.del(stored);
  }

  /** How many of `keys` held a live entry. */
  async delMany(keys: readonly string[]): Promise<number> {
    const removed = await Promise.all(keys.map((key) => this.del(key)));
    return removed.filter(Boolean).length;
  }

  /**
   * The value, and the entry removed. A read then a delete, not one atomic
   * command, so two callers racing on a key can both receive it.
   */
  async take<V = unknown>(key: string): Promise<V | undefined> {
    const value = await this.get<V>(key);
    if (value !== undefined) await this.del(key);
    return value;
  }

  takeMany<V = unknown>(keys: readonly string[]): Promise<(V | undefined)[]> {
    return Promise.all(keys.map((key) => this.take<V>(key)));
  }

  /**
   * Milliseconds left on `key`, `Infinity` for an entry another writer stored
   * without a lifetime, `undefined` for a miss.
   */
  ttl(key: string): Promise<number | undefined> {
    return this.options.store.ttl(this.options.keyFor(key));
  }

  /**
   * Keys matching a Redis `MATCH` glob (`*`, `?`, `[a-z]`, `\` to escape), as
   * passed to `get`: the configured prefix is matched literally and stripped, so
   * a pattern never reaches another app's keys. Tag markers are left out.
   */
  async keys(pattern: string): Promise<string[]> {
    const { prefix } = this.options;
    const own = prefix === undefined ? '' : `${prefix}:`;
    const found = await this.options.store.keys(
      `${escapePattern(own)}${pattern}`,
    );
    return found
      .map((key) => key.slice(own.length))
      .filter((key) => !key.startsWith(TAG_ROOT));
  }

  /**
   * Removes every key starting with `prefix`, taken literally, and resolves how
   * many went. Batched by the store: `RedisCacheStore` pages with `SCAN` and
   * drops each page with one `UNLINK`.
   *
   * An empty `prefix` clears this cache's namespace, and is refused when no
   * module `prefix` is configured: it would match every key in the store,
   * including ones the cache never wrote. Call {@link clear} to mean that. A
   * `wrap` loading a matching key does not store its value, as with `del`.
   */
  delByPrefix(prefix: string): Promise<number> {
    if (prefix === '' && this.options.prefix === undefined) {
      return Promise.reject(
        new AppError(
          'delByPrefix("") with no cache prefix would delete every key in the ' +
            'store. Pass a prefix, configure CacheModule with one, or call ' +
            'clear() to empty the whole store.',
        ),
      );
    }
    const refused = reserved(prefix);
    if (refused !== undefined) return Promise.reject(refused);
    // `_` or `__d` would reach the tag markers too, so only the cache's own keys
    // under it go, one `del` each. Rare enough not to need a batched path.
    if (prefix !== '' && TAG_ROOT.startsWith(prefix)) {
      return this.#dropListed(prefix);
    }
    return this.#dropPrefix(this.options.keyFor(prefix));
  }

  /**
   * Empties this cache's namespace, tag markers included, and resolves how many
   * keys went. **With no module `prefix` that is every key in the store**,
   * including ones another app wrote to a shared Redis.
   */
  clear(): Promise<number> {
    return this.#dropPrefix(this.options.keyFor(''));
  }

  /** Every entry written with `tag` since it was last invalidated. */
  invalidateTag(tag: string): Promise<number> {
    return this.invalidateTags([tag]);
  }

  /**
   * Removes every entry written with any of `tags`, and the markers that led to
   * them, and resolves how many entries went. One `SCAN` per tag on Redis. A
   * marker written after the scan is kept, so a tagged `set` overlapping this
   * stays findable by its tag. A `wrap` loading a value with one of these tags in
   * this process does not store it.
   */
  async invalidateTags(tags: readonly string[]): Promise<number> {
    const wanted = new Set(tags);
    for (const [stored, held] of this.#inflightTags) {
      if (held.some((tag) => wanted.has(tag))) this.#superseded.add(stored);
    }
    const { store } = this.options;
    const markers = (
      await Promise.all(
        tags.map((tag) =>
          store.keys(`${escapePattern(this.options.keyFor(tagPrefix(tag)))}*`),
        ),
      )
    ).flat();
    const keys = new Set(markers.map((marker) => this.#taggedKey(marker)));
    const [removed] = await Promise.all([
      this.delMany([...keys]),
      ...markers.map((marker) => store.del(marker)),
    ]);
    return removed;
  }

  /**
   * Keys written with `tag`, as passed to `get`. A key may since have been
   * deleted or rewritten without the tag; its marker outlives neither the first
   * write's lifetime nor an {@link invalidateTag}.
   */
  async keysByTag(tag: string): Promise<string[]> {
    const marker = this.options.keyFor(tagPrefix(tag));
    const found = await this.options.store.keys(`${escapePattern(marker)}*`);
    return found.map((key) => this.#taggedKey(key));
  }

  /** The tags `key` was written with, in no particular order. A full scan of the
   * tag markers, so meant for tests and debugging rather than a request path. */
  async tagsOf(key: string): Promise<string[]> {
    const own = this.options.keyFor(TAG_ROOT);
    const markers = await this.options.store.keys(
      `${escapePattern(own)}*:${escapePattern(key)}`,
    );
    const tags: string[] = [];
    for (const marker of markers) {
      const rest = marker.slice(own.length);
      const split = rest.indexOf(':');
      if (rest.slice(split + 1) === key) {
        tags.push(decodeURIComponent(rest.slice(0, split)));
      }
    }
    return tags;
  }

  /**
   * The cached value, or `load()` stored and returned. The third argument is a
   * ttl in milliseconds or `{ ttl, tags }`, applied only when `load()` runs.
   *
   * Concurrent calls for one key share a single `load()`: the second caller
   * receives the first one's promise. Per process, so N replicas can still run N
   * loads. A `load()` returning `undefined` is not stored, and runs again next
   * call.
   *
   * A `set`, `del` or matching invalidation while `load()` is running wins: the
   * loaded value reaches the caller but is not stored, so a `del` cannot be undone
   * by a loader that started before it.
   */
  async wrap<V>(
    key: string,
    load: () => V | Promise<V>,
    ttl?: number | CacheSetOptions,
  ): Promise<V> {
    const stored = this.options.keyFor(key);
    const running = this.#inflight.get(stored);
    if (running !== undefined) return (await running) as V;

    const refused = reserved(key);
    if (refused !== undefined) throw refused;
    const options = setOptions(ttl);
    const started = this.#read(key, stored, load, options);
    this.#inflight.set(stored, started);
    if (options.tags !== undefined) {
      this.#inflightTags.set(stored, options.tags);
    }
    try {
      return await started;
    } finally {
      // In `finally`: a rejection left in the map would be handed to every later
      // caller for the life of the process.
      this.#inflight.delete(stored);
      this.#inflightTags.delete(stored);
      this.#superseded.delete(stored);
    }
  }

  /** Bounded by the loads in flight, so it holds nothing between `wrap` calls. */
  #supersede(stored: string): void {
    if (this.#inflight.has(stored)) this.#superseded.add(stored);
  }

  #dropPrefix(stored: string): Promise<number> {
    for (const key of this.#inflight.keys()) {
      if (key.startsWith(stored)) this.#superseded.add(key);
    }
    return this.options.store.delByPrefix(stored);
  }

  /** The key a stored marker points at: past the root, the encoded tag and `:`. */
  #taggedKey(marker: string): string {
    const rest = marker.slice(this.options.keyFor(TAG_ROOT).length);
    return rest.slice(rest.indexOf(':') + 1);
  }

  async #dropListed(prefix: string): Promise<number> {
    for (const key of this.#inflight.keys()) {
      if (key.startsWith(this.options.keyFor(prefix)))
        this.#superseded.add(key);
    }
    return this.delMany(await this.keys(`${escapePattern(prefix)}*`));
  }

  async #write<V>(
    key: string,
    value: V,
    { ttl = this.options.ttl, tags = [] }: CacheSetOptions,
  ): Promise<void> {
    const { store } = this.options;
    await Promise.all([
      store.set(this.options.keyFor(key), value, ttl),
      ...tags.map((tag) =>
        store.set(this.options.keyFor(`${tagPrefix(tag)}${key}`), 1, ttl),
      ),
    ]);
  }

  async #read<V>(
    key: string,
    stored: string,
    load: () => V | Promise<V>,
    options: CacheSetOptions,
  ): Promise<V> {
    const hit = await this.options.store.get<V>(stored);
    if (hit !== undefined) return hit;
    const value = await load();
    if (value !== undefined && !this.#superseded.has(stored)) {
      await this.#write(key, value, options);
    }
    return value;
  }
}
