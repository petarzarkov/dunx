import { patternMatcher } from './pattern.js';
import type { CacheRedis } from './redis.js';

/** A `CacheRedis` with no server, so the L2 paths are asserted without one. */
export class FakeRedis implements CacheRedis {
  readonly entries = new Map<string, { value: string; expiresAt: number }>();
  readonly writes: { key: string; px: number | undefined }[] = [];
  /** Every `send`, so a test can assert `KEYS` was never issued. */
  readonly commands: { command: string; args: string[] }[] = [];
  /** Keys per `SCAN` page, smaller than any test's keyspace so paging runs. */
  page = 2;
  /** The keyspace as cursor `0` saw it: `SCAN` still returns a key that was
   * present throughout when an earlier page was unlinked. */
  #scanning: string[] = [];

  get(key: string): Promise<string | null> {
    const held = this.entries.get(key);
    if (held === undefined) return Promise.resolve(null);
    if (held.expiresAt <= Date.now()) {
      this.entries.delete(key);
      return Promise.resolve(null);
    }
    return Promise.resolve(held.value);
  }

  set(
    key: string,
    value: string,
    options?: { readonly px?: number },
  ): Promise<string | null> {
    this.writes.push({ key, px: options?.px });
    this.entries.set(key, {
      value,
      expiresAt: Date.now() + (options?.px ?? 60_000),
    });
    return Promise.resolve('OK');
  }

  del(key: string): Promise<number> {
    return Promise.resolve(this.entries.delete(key) ? 1 : 0);
  }

  /** `PTTL key`, `SCAN cursor MATCH p COUNT n` and `UNLINK ...keys`. */
  send(command: string, args: string[]): Promise<unknown> {
    this.commands.push({ command, args });
    if (command === 'PTTL') {
      const held = this.entries.get(args[0] ?? '');
      const left = held === undefined ? 0 : held.expiresAt - Date.now();
      return Promise.resolve(left > 0 ? left : -2);
    }
    if (command === 'UNLINK') {
      return Promise.resolve(
        args.filter((key) => this.entries.delete(key)).length,
      );
    }
    const start = Number(args[0]);
    const matches = patternMatcher(args[2] ?? '*');
    if (start === 0) this.#scanning = [...this.entries.keys()];
    const end = start + this.page;
    const batch = this.#scanning
      .slice(start, end)
      .filter((key) => this.entries.has(key) && matches(key));
    const done = end >= this.#scanning.length;
    return Promise.resolve([done ? '0' : String(end), batch]);
  }
}
