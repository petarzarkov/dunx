import { AppError } from '@dunx/core';
import { describe, expect, it } from 'bun:test';
import { Cache } from './cache.js';
import { DegradingCacheStore } from './degrading.js';
import { FakeRedis } from './fake-redis.fixture.js';
import { MemoryCacheStore } from './memory.js';
import { CacheMetrics, MeteredCacheStore } from './metrics.js';
import { CacheOptions } from './options.js';
import { escapePattern, patternMatcher } from './pattern.js';
import { RedisCacheStore } from './redis.js';
import { CacheStore } from './store.js';
import { TieredCacheStore } from './tiered.js';
import { Quiet } from '../quiet.fixture.js';

const MENUS = [
  'sys:menu:menus:tenant-001:role-001',
  'sys:menu:menus:tenant-001:role-002',
  'sys:menu:menus:tenant-002:role-001',
  'sys:user:1',
];

const filled = async <S extends CacheStore>(store: S): Promise<S> => {
  for (const key of MENUS) await store.set(key, key, 60_000);
  return store;
};

const sorted = (keys: string[]): string[] => keys.toSorted();

/** A store written before `keys` existed: only the three abstract methods. */
class LegacyStore extends CacheStore {
  readonly entries = new Map<string, unknown>();
  async get<V>(key: string): Promise<V | undefined> {
    return this.entries.get(key) as V | undefined;
  }
  async set<V>(key: string, value: V): Promise<void> {
    this.entries.set(key, value);
  }
  async del(key: string): Promise<boolean> {
    return this.entries.delete(key);
  }
}

/** A store implementing only `keys`, so `delByPrefix` is the base default. */
class ListingStore extends LegacyStore {
  override async keys(pattern: string): Promise<string[]> {
    const matches = patternMatcher(pattern);
    return [...this.entries.keys()].filter((key) => matches(key));
  }
}

describe('patternMatcher', () => {
  it.each([
    ['sys:*', 'sys:menu:a/b', true],
    ['sys:*', 'xsys:a', false],
    ['h?llo', 'hello', true],
    ['h?llo', 'heello', false],
    ['h[ae]llo', 'hallo', true],
    ['h[^e]llo', 'hello', false],
    ['h[a-c]llo', 'hbllo', true],
    ['a\\*b', 'a*b', true],
    ['a\\*b', 'axb', false],
    ['a[b', 'ab', true],
    ['a[b', 'a[b', false],
    ['[a\\]b]', ']', true],
    ['[a\\]b]', 'b', true],
    ['[a\\]b]', '\\', false],
    ['[z-a]', 'm', true],
    ['[z-a]', 'A', false],
    ['a.b', 'axb', false],
    ['**a**', 'xay', true],
    ['', '', true],
    ['', 'a', false],
  ])('%p against %p is %p', (pattern, key, expected) => {
    expect(patternMatcher(pattern)(key)).toBe(expected);
  });

  it('stays linear on a run of wildcards against a key that misses', () => {
    const matches = patternMatcher(`${'*a'.repeat(30)}b`);
    const started = performance.now();
    expect(matches('a'.repeat(5_000))).toBe(false);
    expect(performance.now() - started).toBeLessThan(500);
  });

  it('round-trips an escaped literal as an exact match', () => {
    const literal = 'a*b?[c]\\d';
    const matches = patternMatcher(escapePattern(literal));
    expect(matches(literal)).toBe(true);
    expect(matches('aXb?[c]\\d')).toBe(false);
  });
});

describe('the CacheStore defaults', () => {
  it('refuses keys() on a store that does not implement it', async () => {
    const store = new LegacyStore();
    await expect(store.keys('*')).rejects.toThrow(/LegacyStore/);
    await expect(store.delByPrefix('a')).rejects.toThrow(AppError);
  });

  it('deletes by prefix through keys() and del() when not overridden', async () => {
    const store = await filled(new ListingStore());
    expect(await store.delByPrefix('sys:menu:menus:tenant-001:')).toBe(2);
    expect(sorted([...store.entries.keys()])).toEqual([
      'sys:menu:menus:tenant-002:role-001',
      'sys:user:1',
    ]);
  });

  it('takes the prefix literally', async () => {
    const store = await filled(new ListingStore());
    expect(await store.delByPrefix('sys:*')).toBe(0);
    expect(store.entries.size).toBe(MENUS.length);
  });
});

describe('MemoryCacheStore', () => {
  it('lists matching keys and skips expired ones', async () => {
    const store = await filled(new MemoryCacheStore());
    await store.set('sys:menu:menus:tenant-001:gone', 1, 1);
    await Bun.sleep(5);
    expect(sorted(await store.keys('sys:menu:menus:tenant-001:*'))).toEqual(
      MENUS.slice(0, 2),
    );
  });

  it('counts live entries removed and drops expired ones uncounted', async () => {
    const store = await filled(new MemoryCacheStore());
    await store.set('sys:menu:menus:tenant-001:gone', 1, 1);
    await Bun.sleep(5);
    expect(await store.delByPrefix('sys:menu:menus:tenant-001:')).toBe(2);
    expect(store.size).toBe(2);
  });
});

describe('RedisCacheStore', () => {
  it('pages with SCAN and never issues KEYS', async () => {
    const redis = new FakeRedis();
    const store = await filled(new RedisCacheStore(redis));
    expect(sorted(await store.keys('sys:menu:*'))).toEqual(MENUS.slice(0, 3));
    const scans = redis.commands.filter((c) => c.command === 'SCAN');
    expect(scans.length).toBeGreaterThan(1);
    expect(scans[0]?.args).toEqual([
      '0',
      'MATCH',
      'sys:menu:*',
      'COUNT',
      '500',
    ]);
    expect(redis.commands.some((c) => c.command === 'KEYS')).toBe(false);
  });

  it('unlinks one SCAN page at a time and sums what went', async () => {
    const redis = new FakeRedis();
    const store = await filled(new RedisCacheStore(redis));
    expect(await store.delByPrefix('sys:menu:')).toBe(3);
    expect([...redis.entries.keys()]).toEqual(['sys:user:1']);
    const unlinks = redis.commands.filter((c) => c.command === 'UNLINK');
    expect(unlinks.length).toBeGreaterThan(1);
    for (const { args } of unlinks) {
      expect(args.length).toBeLessThanOrEqual(redis.page);
    }
  });

  it('escapes glob characters in the prefix', async () => {
    const redis = new FakeRedis();
    const store = new RedisCacheStore(redis);
    await store.set('a*b:1', 1, 60_000);
    await store.set('axb:1', 1, 60_000);
    expect(await store.delByPrefix('a*b:')).toBe(1);
    expect(redis.commands[0]?.args[2]).toBe('a\\*b:*');
    expect([...redis.entries.keys()]).toEqual(['axb:1']);
  });

  it('reports a key SCAN repeats once', async () => {
    const redis = new FakeRedis();
    redis.send = () => Promise.resolve(['0', ['a', 'a']]);
    expect(await new RedisCacheStore(redis).keys('*')).toEqual(['a']);
  });
});

describe('TieredCacheStore', () => {
  const tiers = async () => {
    const l1 = new MemoryCacheStore();
    const l2 = new MemoryCacheStore();
    const store = new TieredCacheStore(l1, l2);
    await store.set('a:1', 1, 60_000);
    await l2.set('a:2', 2, 60_000);
    return { l1, l2, store };
  };

  it('lists the union of both tiers, each key once', async () => {
    const { store } = await tiers();
    expect(sorted(await store.keys('a:*'))).toEqual(['a:1', 'a:2']);
  });

  it('deletes from both tiers and resolves the larger count', async () => {
    const { l1, l2, store } = await tiers();
    expect(await store.delByPrefix('a:')).toBe(2);
    expect(l1.size + l2.size).toBe(0);
  });

  it('counts keys held by only one tier each', async () => {
    const l1 = new MemoryCacheStore();
    const l2 = new MemoryCacheStore();
    // L1 outlived its remote copy; another process wrote L2 alone.
    await l1.set('a:old', 1, 60_000);
    await l2.set('a:new', 2, 60_000);
    await l1.set('a:both', 3, 60_000);
    await l2.set('a:both', 3, 60_000);
    expect(await new TieredCacheStore(l1, l2).delByPrefix('a:')).toBe(3);
    expect(l1.size + l2.size).toBe(0);
  });

  /** An L2 whose writes wait for `release`, to land a delete mid-write. */
  const slowRemote = () => {
    const l1 = new MemoryCacheStore();
    const l2 = new MemoryCacheStore();
    const gates: (() => void)[] = [];
    const write = l2.set.bind(l2);
    l2.set = async (key, value, ttl) => {
      const { promise, resolve } = Promise.withResolvers<void>();
      gates.push(resolve);
      await promise;
      return write(key, value, ttl);
    };
    return { l1, l2, gates, store: new TieredCacheStore(l1, l2) };
  };

  it.each([
    ['del', (store: TieredCacheStore) => store.del('a:1')],
    ['delByPrefix', (store: TieredCacheStore) => store.delByPrefix('a:')],
  ] as const)(
    'keeps a key out of L1 when %s lands during its L2 write',
    async (_, remove) => {
      const { l1, gates, store } = slowRemote();
      const writing = store.set('a:1', 'stale', 60_000);
      await Bun.sleep(0);
      await remove(store);
      for (const release of gates) release();
      await writing;
      expect(await l1.get('a:1')).toBeUndefined();
    },
  );

  it('lets the later of two overlapping writes reach L1', async () => {
    const { l1, gates, store } = slowRemote();
    const first = store.set('a:1', 'first', 60_000);
    const second = store.set('a:1', 'second', 60_000);
    await Bun.sleep(0);
    for (const release of gates) release();
    await Promise.all([first, second]);
    expect(await l1.get('a:1')).toBe('second');
  });

  it('skips a disabled tier', async () => {
    const l1 = await filled(new MemoryCacheStore());
    const l2 = await filled(new MemoryCacheStore());
    const store = new TieredCacheStore(l1, l2, {
      local: { enabled: false },
      remote: { enabled: false },
    });
    expect(await store.keys('*')).toEqual([]);
    expect(await store.delByPrefix('sys:')).toBe(0);
    expect(l1.size).toBe(MENUS.length);
  });

  it('does not promote a key deleted by prefix while it was being read', async () => {
    const l1 = new MemoryCacheStore();
    const l2 = new MemoryCacheStore();
    await l2.set('a:1', 1, 60_000);
    const { promise: gate, resolve: release } = Promise.withResolvers<void>();
    const slow = new MemoryCacheStore();
    const read = slow.get.bind(l2);
    slow.get = async <V>(key: string) => {
      await gate;
      return read<V>(key);
    };
    slow.delByPrefix = (prefix) => l2.delByPrefix(prefix);
    const store = new TieredCacheStore(l1, slow);
    const reading = store.get('a:1');
    await Bun.sleep(0);
    await store.delByPrefix('a:');
    await l2.set('a:1', 1, 60_000);
    release();
    await reading;
    expect(await l1.get('a:1')).toBeUndefined();
  });
});

describe('DegradingCacheStore', () => {
  const down = (): CacheStore => {
    const store = new ListingStore();
    const lost = () =>
      Promise.reject(
        Object.assign(new Error('closed'), {
          code: 'ERR_REDIS_CONNECTION_CLOSED',
        }),
      );
    store.keys = lost;
    store.delByPrefix = lost;
    return store;
  };

  it('answers empty and zero while the backend is unreachable', async () => {
    const store = new DegradingCacheStore(down(), { logger: new Quiet() });
    expect(await store.keys('*')).toEqual([]);
    expect(await store.delByPrefix('a')).toBe(0);
    expect(store.degraded).toBe(true);
  });

  it('passes both through when it answers', async () => {
    const inner = await filled(new MemoryCacheStore());
    const store = new DegradingCacheStore(inner, { logger: new Quiet() });
    expect(await store.keys('sys:user:*')).toEqual(['sys:user:1']);
    expect(await store.delByPrefix('sys:')).toBe(MENUS.length);
  });

  it('rethrows what it does not degrade', async () => {
    const store = new DegradingCacheStore(new LegacyStore(), {
      logger: new Quiet(),
    });
    await expect(store.keys('*')).rejects.toThrow(AppError);
  });
});

describe('MeteredCacheStore', () => {
  it('records keys and delByPrefix as their own operations', async () => {
    const metrics = new CacheMetrics();
    const store = new MeteredCacheStore(
      await filled(new MemoryCacheStore()),
      metrics,
    );
    await store.keys('*');
    await store.delByPrefix('sys:');
    const report = metrics.snapshot();
    expect(report.operations.map((o) => o.operation)).toEqual([
      'keys',
      'delByPrefix',
    ]);
    expect(report.hits + report.misses).toBe(0);
  });

  it('records a failure and rethrows', async () => {
    const metrics = new CacheMetrics();
    const store = new MeteredCacheStore(new LegacyStore(), metrics);
    await expect(store.keys('*')).rejects.toThrow(AppError);
    expect(metrics.snapshot().errors).toBe(1);
  });
});

describe('Cache', () => {
  const prefixed = async (prefix: string | undefined) => {
    const store = await filled(new MemoryCacheStore());
    await store.set('other:sys:menu:x', 1, 60_000);
    const cache = new Cache(
      new CacheOptions(prefix === undefined ? { store } : { store, prefix }),
    );
    for (const key of MENUS) await cache.set(key, key);
    return { store, cache };
  };

  it('lists keys as get takes them, inside its own prefix only', async () => {
    const { cache } = await prefixed('app');
    expect(sorted(await cache.keys('sys:menu:menus:tenant-001:*'))).toEqual(
      MENUS.slice(0, 2),
    );
    expect(sorted(await cache.keys('*'))).toEqual(sorted(MENUS));
  });

  it('matches the configured prefix literally', async () => {
    const store = new MemoryCacheStore();
    await store.set('a*:k', 1, 60_000);
    await store.set('ab:k', 1, 60_000);
    const cache = new Cache(new CacheOptions({ store, prefix: 'a*' }));
    expect(await cache.keys('*')).toEqual(['k']);
  });

  it('lists the whole store without a prefix', async () => {
    const { cache } = await prefixed(undefined);
    expect(await cache.keys('other:*')).toEqual(['other:sys:menu:x']);
  });

  it('deletes by prefix inside its namespace and counts what went', async () => {
    const { cache, store } = await prefixed('app');
    expect(await cache.delByPrefix('sys:menu:menus:tenant-001:')).toBe(2);
    expect(await cache.get(MENUS[0] ?? '')).toBeUndefined();
    expect(await cache.get(MENUS[2] ?? '')).toBe(MENUS[2]);
    expect(await store.get('other:sys:menu:x')).toBe(1);
  });

  it('clears its namespace on an empty prefix when it has one', async () => {
    const { cache, store } = await prefixed('app');
    expect(await cache.delByPrefix('')).toBe(MENUS.length);
    expect(await store.get('other:sys:menu:x')).toBe(1);
  });

  it('refuses an empty prefix with no namespace to bound it', async () => {
    const { cache, store } = await prefixed(undefined);
    await expect(cache.delByPrefix('')).rejects.toThrow(AppError);
    expect(store.size).toBe(MENUS.length + 1);
  });

  it('does not store a wrap that was loading a key deleted by prefix', async () => {
    const { cache } = await prefixed('app');
    const { promise: gate, resolve: release } = Promise.withResolvers<void>();
    const loading = cache.wrap('fresh:1', async () => {
      await gate;
      return 'stale';
    });
    await Bun.sleep(0);
    await cache.delByPrefix('fresh:');
    release();
    expect(await loading).toBe('stale');
    expect(await cache.get('fresh:1')).toBeUndefined();
  });
});
