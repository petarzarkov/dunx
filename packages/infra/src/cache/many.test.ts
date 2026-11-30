import { AppError } from '@dunx/core';
import { describe, expect, it } from 'bun:test';
import { Cache } from './cache.js';
import { DegradingCacheStore } from './degrading.js';
import { FakeRedis } from './fake-redis.fixture.js';
import { MemoryCacheStore } from './memory.js';
import { CacheMetrics, CacheOperation, MeteredCacheStore } from './metrics.js';
import { CacheOptions } from './options.js';
import { RedisCacheStore } from './redis.js';
import { CacheStore } from './store.js';
import { TieredCacheStore } from './tiered.js';
import { Quiet } from '../quiet.fixture.js';

const STORES: [string, () => CacheStore][] = [
  ['memory', () => new MemoryCacheStore()],
  ['redis', () => new RedisCacheStore(new FakeRedis())],
  [
    'tiered',
    () =>
      new TieredCacheStore(
        new MemoryCacheStore(),
        new RedisCacheStore(new FakeRedis()),
      ),
  ],
];

const sorted = (keys: string[]): string[] => keys.toSorted();

describe.each(STORES)('Cache over %s', (_name, make) => {
  const cacheOver = (prefix?: string) => {
    const store = make();
    const init = prefix === undefined ? { store } : { store, prefix };
    return { store, cache: new Cache(new CacheOptions(init)) };
  };

  it('reads, writes, checks and deletes many keys in input order', async () => {
    const { cache } = cacheOver('app');
    await cache.setMany([
      { key: 'a', value: 1 },
      { key: 'b', value: 2, ttl: 5_000 },
    ]);
    expect(await cache.getMany<number>(['b', 'x', 'a'])).toEqual([
      2,
      undefined,
      1,
    ]);
    expect(await cache.hasMany(['a', 'x'])).toEqual([true, false]);
    expect(await cache.has('b')).toBe(true);
    expect(await cache.delMany(['a', 'x', 'b'])).toBe(2);
    expect(await cache.has('a')).toBe(false);
  });

  it('keeps the last entry of a key given twice to setMany', async () => {
    const { cache } = cacheOver();
    await cache.setMany([
      { key: 'x', value: 'first', tags: ['a'] },
      { key: 'x', value: 'second' },
    ]);
    expect(await cache.get('x')).toBe('second');
    expect(await cache.keysByTag('a')).toEqual([]);
  });

  it('refuses keys under the tag marker root', async () => {
    const { cache } = cacheOver('app');
    await expect(cache.set('__dunx_tag:report', 1)).rejects.toThrow(AppError);
    await expect(cache.wrap('__dunx_tag:x', () => 1)).rejects.toThrow(AppError);
    await expect(cache.delByPrefix('__dunx_tag:')).rejects.toThrow(AppError);
  });

  it('keeps tag markers through a prefix that also starts the marker root', async () => {
    const { cache } = cacheOver('app');
    await cache.set('_private', 1);
    await cache.set('k', 2, { tags: ['t'] });
    const { promise, resolve } = Promise.withResolvers<number>();
    const loading = cache.wrap('_loading', () => promise);
    await Bun.sleep(1);
    expect(await cache.delByPrefix('_')).toBe(1);
    resolve(3);
    expect(await loading).toBe(3);
    expect(await cache.has('_loading')).toBe(false);
    expect(await cache.keysByTag('t')).toEqual(['k']);
  });

  it('takes a value and removes it', async () => {
    const { cache } = cacheOver();
    await cache.setMany([
      { key: 'a', value: 'A' },
      { key: 'b', value: 'B' },
    ]);
    expect(await cache.take('a')).toBe('A');
    expect(await cache.take('a')).toBeUndefined();
    expect(await cache.takeMany(['b', 'x'])).toEqual(['B', undefined]);
    expect(await cache.has('b')).toBe(false);
  });

  it('reports the time left on a key', async () => {
    const { cache } = cacheOver('app');
    await cache.set('k', 1, 10_000);
    const left = await cache.ttl('k');
    expect(left).toBeGreaterThan(9_000);
    expect(left).toBeLessThanOrEqual(10_000);
    expect(await cache.ttl('absent')).toBeUndefined();
    await cache.set('brief', 1, 10);
    await Bun.sleep(30);
    expect(await cache.ttl('brief')).toBeUndefined();
  });

  it('clears its own namespace and nothing outside it', async () => {
    const { store, cache } = cacheOver('app');
    await store.set('other:k', 1, 60_000);
    await cache.set('a', 1, { tags: ['t'] });
    await cache.set('b', 2);
    expect(await cache.clear()).toBe(3);
    expect(await cache.keys('*')).toEqual([]);
    expect(await store.get('other:k')).toBe(1);
  });

  it('clears the whole store when no prefix is configured', async () => {
    const { store, cache } = cacheOver();
    await store.set('foreign', 1, 60_000);
    await cache.set('a', 1);
    expect(await cache.clear()).toBe(2);
    expect(await store.get('foreign')).toBeUndefined();
  });

  it('invalidates every entry written with a tag', async () => {
    const { cache } = cacheOver('app');
    await cache.set('menu:t1:r1', 1, { tags: ['tenant:t1'] });
    await cache.set('menu:t1:r2', 2, { ttl: 5_000, tags: ['tenant:t1'] });
    await cache.setMany([
      { key: 'menu:t2:r1', value: 3, tags: ['tenant:t2', 'menus'] },
    ]);

    expect(sorted(await cache.keysByTag('tenant:t1'))).toEqual([
      'menu:t1:r1',
      'menu:t1:r2',
    ]);
    expect(sorted(await cache.keys('*'))).toEqual([
      'menu:t1:r1',
      'menu:t1:r2',
      'menu:t2:r1',
    ]);

    expect(await cache.invalidateTag('tenant:t1')).toBe(2);
    expect(await cache.getMany(['menu:t1:r1', 'menu:t1:r2'])).toEqual([
      undefined,
      undefined,
    ]);
    expect(await cache.get('menu:t2:r1')).toBe(3);
    expect(await cache.keysByTag('tenant:t1')).toEqual([]);
    expect(await cache.invalidateTag('tenant:t1')).toBe(0);
  });

  it('counts a key under two invalidated tags once', async () => {
    const { cache } = cacheOver();
    await cache.set('a', 1, { tags: ['x', 'y'] });
    await cache.set('b', 2, { tags: ['y'] });
    await cache.set('c', 3, { tags: ['z'] });
    expect(await cache.invalidateTags(['x', 'y'])).toBe(2);
    expect(await cache.keys('*')).toEqual(['c']);
  });

  it('names the tags a key was written with, colons and all', async () => {
    const { cache } = cacheOver('app');
    await cache.set('k:1', 1, { tags: ['a:b', 'c d'] });
    await cache.set('x:k:1', 2, { tags: ['a:b'] });
    expect(sorted(await cache.tagsOf('k:1'))).toEqual(['a:b', 'c d']);
    expect(await cache.tagsOf('absent')).toEqual([]);
  });

  it('tags a value wrap loads', async () => {
    const { cache } = cacheOver();
    expect(await cache.wrap('k', () => 1, { tags: ['t'] })).toBe(1);
    expect(await cache.keysByTag('t')).toEqual(['k']);
    expect(await cache.invalidateTag('t')).toBe(1);
    expect(await cache.wrap('k', () => 2, 1_000)).toBe(2);
    expect(await cache.tagsOf('k')).toEqual([]);
  });

  it('does not store a wrap whose tag was invalidated while loading', async () => {
    const { cache } = cacheOver();
    const { promise, resolve } = Promise.withResolvers<number>();
    const loading = cache.wrap('k', () => promise, { tags: ['t'] });
    await Bun.sleep(1);
    await cache.invalidateTag('t');
    resolve(1);
    expect(await loading).toBe(1);
    expect(await cache.has('k')).toBe(false);
  });

  it('does not store a wrap that clear landed on', async () => {
    const { cache } = cacheOver('app');
    const { promise, resolve } = Promise.withResolvers<number>();
    const loading = cache.wrap('k', () => promise);
    await Bun.sleep(1);
    await cache.clear();
    resolve(1);
    expect(await loading).toBe(1);
    expect(await cache.has('k')).toBe(false);
  });
});

describe('Cache.invalidateTags overlapping a write', () => {
  it('keeps a marker written after its scan', async () => {
    let during: (() => Promise<void>) | undefined;
    class Paused extends MemoryCacheStore {
      override async keys(pattern: string): Promise<string[]> {
        const found = await super.keys(pattern);
        const run = during;
        during = undefined;
        await run?.();
        return found;
      }
    }
    const cache = new Cache(new CacheOptions({ store: new Paused() }));
    await cache.set('early', 1, { tags: ['t'] });
    during = () => cache.set('late', 2, { tags: ['t'] });

    expect(await cache.invalidateTag('t')).toBe(1);
    expect(await cache.get('late')).toBe(2);
    expect(await cache.keysByTag('t')).toEqual(['late']);
  });
});

describe('MemoryCacheStore.del', () => {
  it('drops an expired entry without counting it as removed', async () => {
    const store = new MemoryCacheStore();
    await store.set('k', 1, 5);
    await Bun.sleep(20);
    expect(store.size).toBe(1);
    expect(await store.del('k')).toBe(false);
    expect(store.size).toBe(0);
  });
});

describe('CacheStore.ttl', () => {
  it('rejects on a store that does not override it', async () => {
    class LegacyStore extends CacheStore {
      get<V>(): Promise<V | undefined> {
        return Promise.resolve(undefined);
      }
      set(): Promise<void> {
        return Promise.resolve();
      }
      del(): Promise<boolean> {
        return Promise.resolve(false);
      }
    }
    await expect(new LegacyStore().ttl('k')).rejects.toThrow(AppError);
  });

  it('reads PTTL, mapping -1 to Infinity and -2 to a miss', async () => {
    const redis = new FakeRedis();
    const store = new RedisCacheStore(redis);
    redis.send = (command, args) => {
      redis.commands.push({ command, args });
      return Promise.resolve(args[0] === 'forever' ? -1 : -2);
    };
    expect(await store.ttl('forever')).toBe(Number.POSITIVE_INFINITY);
    expect(await store.ttl('gone')).toBeUndefined();
    expect(redis.commands.map((c) => c.command)).toEqual(['PTTL', 'PTTL']);
  });

  it('falls back to L1 when L2 is off or does not hold the key', async () => {
    const l1 = new MemoryCacheStore();
    const l2 = new MemoryCacheStore();
    await l1.set('k', 1, 5_000);
    await l2.set('k', 1, 50_000);
    expect(await new TieredCacheStore(l1, l2).ttl('k')).toBeGreaterThan(40_000);
    await l2.del('k');
    expect(await new TieredCacheStore(l1, l2).ttl('k')).toBeLessThan(6_000);
    const local = new TieredCacheStore(l1, l2, { local: { enabled: false } });
    expect(await local.ttl('k')).toBeUndefined();
    const remoteOff = new TieredCacheStore(l1, l2, {
      remote: { enabled: false },
    });
    expect(await remoteOff.ttl('k')).toBeLessThan(6_000);
  });

  it('caps an L1 promotion at what the L2 copy has left', async () => {
    const l1 = new MemoryCacheStore();
    const l2 = new MemoryCacheStore();
    await l2.set('k', 1, 1_000);
    expect(await new TieredCacheStore(l1, l2).get('k')).toBe(1);
    expect(await l1.ttl('k')).toBeLessThanOrEqual(1_000);
  });

  it('promotes for the configured lifetime when L2 has no ttl()', async () => {
    class Legacy extends MemoryCacheStore {
      override ttl(): Promise<number | undefined> {
        return Promise.reject(new AppError('no ttl'));
      }
    }
    const l1 = new MemoryCacheStore();
    const l2 = new Legacy();
    await l2.set('k', 1, 1_000);
    expect(await new TieredCacheStore(l1, l2).get('k')).toBe(1);
    expect(await l1.ttl('k')).toBeGreaterThan(20_000);
  });

  it('is timed by MeteredCacheStore and swallowed by DegradingCacheStore', async () => {
    const metrics = new CacheMetrics();
    const metered = new MeteredCacheStore(new MemoryCacheStore(), metrics);
    await metered.ttl('k');
    expect(metrics.snapshot().operations.map((o) => o.operation)).toEqual([
      CacheOperation.TTL,
    ]);

    class Down extends MemoryCacheStore {
      override ttl(): Promise<number | undefined> {
        return Promise.reject(new Error('down'));
      }
    }
    const degrading = new DegradingCacheStore(new Down(), {
      degradable: () => true,
      logger: new Quiet(),
    });
    expect(await degrading.ttl('k')).toBeUndefined();
    expect(degrading.degraded).toBe(true);
  });
});
