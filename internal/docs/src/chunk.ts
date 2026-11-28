import { useEffect, useState } from 'react';

/**
 * A per-route chunk as a value that is `undefined` until it arrives.
 *
 * Deliberately not Suspense: the shell already knows the page's title, source
 * link and headings from the index, so the frame can render immediately and fill
 * the body in. A Suspense boundary would blank all of that instead.
 *
 * Keyed by `key` rather than by the loader, which is a new closure every render.
 * The late-arrival guard matters on a fast hash change: two loads are in flight
 * and the slower one must not overwrite the route that is now current.
 *
 * `peek` is what makes the server-rendered page hold still. The build renders
 * each page with its chunk already loaded, and `main.tsx` files the prose back
 * into the same cache out of the document's own markup before hydrating, so a
 * synchronous read here draws the body React is looking at rather than the
 * skeleton - which would otherwise replace a rendered guide on its first client
 * render. A package's seed is only its readme, so `load` is still what fills the
 * API tab in; a guide's is its whole body, so `load` resolves to it. See
 * `seedProse`.
 */
export const useChunk = <T>(
  load: () => Promise<T | undefined>,
  key: string,
  peek?: () => T | undefined,
): T | undefined => {
  // Each value carries the key it loaded for. A result for an earlier key is never
  // shown, including one queued before that key's effect was cleaned up, which a
  // concurrent render can leave a window for.
  const [loaded, setLoaded] = useState<{
    readonly key: string;
    readonly value: T | undefined;
  }>(() => ({ key, value: peek?.() }));

  useEffect(() => {
    let current = true;
    void load().then((next) => {
      // A seeded value is never dropped for the `undefined` a missing chunk
      // resolves to.
      if (current && next !== undefined) setLoaded({ key, value: next });
    });
    return () => {
      current = false;
    };
    // `load` and `peek` are not dependencies, which is the whole point of `key`:
    // both are new closures on every render, so including them would re-run this
    // effect on every render and re-fetch the chunk forever.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return loaded.key === key ? loaded.value : peek?.();
};
