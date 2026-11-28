import { describe, expect, it } from 'bun:test';
import { act, renderHook } from '@testing-library/react';
import { useChunk } from './chunk.js';

describe('useChunk', () => {
  it('never shows a value that loaded for a key that is no longer current', async () => {
    const pending = new Map<string, PromiseWithResolvers<string | undefined>>();
    const loader = (key: string) => () => {
      const deferred = Promise.withResolvers<string | undefined>();
      pending.set(key, deferred);
      return deferred.promise;
    };

    const { result, rerender } = renderHook(
      ({ key }) => useChunk(loader(key), key),
      { initialProps: { key: 'a' } },
    );
    rerender({ key: 'b' });

    // `a` answers after `b` is current, and `b`'s chunk is missing.
    await act(async () => {
      pending.get('a')?.resolve('from a');
      pending.get('b')?.resolve(undefined);
      await Promise.resolve();
    });

    expect(result.current).toBeUndefined();
  });

  it('shows what the current key loaded', async () => {
    const deferred = Promise.withResolvers<string | undefined>();
    const { result } = renderHook(() => useChunk(() => deferred.promise, 'a'));
    expect(result.current).toBeUndefined();

    await act(async () => {
      deferred.resolve('loaded');
      await Promise.resolve();
    });
    expect(result.current).toBe('loaded');
  });

  it('reads the seed synchronously and keeps it over a missing chunk', async () => {
    const deferred = Promise.withResolvers<string | undefined>();
    const { result } = renderHook(() =>
      useChunk(
        () => deferred.promise,
        'a',
        () => 'seeded',
      ),
    );
    expect(result.current).toBe('seeded');

    await act(async () => {
      deferred.resolve(undefined);
      await Promise.resolve();
    });
    expect(result.current).toBe('seeded');
  });
});
