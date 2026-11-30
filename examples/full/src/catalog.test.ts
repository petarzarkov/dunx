import { afterAll, beforeAll, expect, it } from 'bun:test';
import type { HttpApp } from '@dunx/http';
import { testClient, type TestClient } from '@dunx/testing';
import { createApp } from './main.js';

/** `Cache.keys`, `delByPrefix`, `invalidateTag` and `ttl` behind the catalog. */
let app: HttpApp;
let client: TestClient;

beforeAll(async () => {
  app = await createApp();
  client = testClient(await app.listen(0));
});

afterAll(async () => {
  await app.shutdown();
});

it('lists and evicts cached quotes by symbol prefix', async () => {
  // Unique per run: every file shares one L2 prefix, so `delByPrefix` on a
  // fixed symbol would drop entries another file is reading.
  const tag = `p${crypto.randomUUID().slice(0, 6)}`;
  const symbols = ['a', 'b', 'c'].map((s) => `${tag}${s}`);
  await Promise.all(symbols.map((s) => client.json(`api/catalog/${s}`)));

  const listed = await client.json<{ symbols: string[] }>(
    `api/catalog/by-prefix/${tag}`,
  );
  expect(listed.body.symbols).toEqual(symbols);

  const evicted = await client.json<{ evicted: number }>(
    `api/catalog/by-prefix/${tag}`,
    { method: 'DELETE' },
  );
  expect(evicted.body.evicted).toBe(3);

  const after = await client.json<{ symbols: string[] }>(
    `api/catalog/by-prefix/${tag}`,
  );
  expect(after.body.symbols).toEqual([]);
});

it("evicts a board by tag and reports a quote's ttl", async () => {
  // A board is one letter, so the run's symbols share a fresh, unlikely one.
  const board = String.fromCodePoint(0x4e00 + Math.floor(Math.random() * 999));
  const symbols = [`${board}x`, `${board}y`];
  await Promise.all(symbols.map((s) => client.json(`api/catalog/${s}`)));

  const ttl = await client.json<{ ttl: number | null }>(
    `api/catalog/ttl/${symbols[0]}`,
  );
  expect(ttl.body.ttl).toBeGreaterThan(0);

  const evicted = await client.json<{ evicted: number }>(
    `api/catalog/boards/${board}`,
    { method: 'DELETE' },
  );
  expect(evicted.body.evicted).toBe(2);

  const gone = await client.json<{ ttl: number | null }>(
    `api/catalog/ttl/${symbols[0]}`,
  );
  expect(gone.body.ttl).toBeNull();
});

it('still reads a symbol named like a catalog route', async () => {
  const quote = await client.json<{ symbol: string }>('api/catalog/cached');
  expect(quote.status).toBe(200);
  expect(quote.body.symbol).toBe('cached');
});
