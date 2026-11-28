type Token =
  | { readonly kind: 'star' }
  | { readonly kind: 'any' }
  | { readonly kind: 'char'; readonly char: string }
  | {
      readonly kind: 'class';
      readonly negated: boolean;
      readonly chars: ReadonlySet<string>;
      readonly ranges: readonly (readonly [string, string])[];
    };

const tokenize = (pattern: readonly string[]): Token[] => {
  const tokens: Token[] = [];
  let i = 0;
  while (i < pattern.length) {
    const char = pattern[i] ?? '';
    i += 1;
    if (char === '*') {
      // A run of stars is one: Redis collapses them, and each extra star would
      // otherwise multiply the work a non-matching key costs.
      if (tokens.at(-1)?.kind !== 'star') tokens.push({ kind: 'star' });
    } else if (char === '?') {
      tokens.push({ kind: 'any' });
    } else if (char === '\\' && i < pattern.length) {
      tokens.push({ kind: 'char', char: pattern[i] ?? '' });
      i += 1;
    } else if (char === '[') {
      const negated = pattern[i] === '^';
      if (negated) i += 1;
      const chars = new Set<string>();
      const ranges: [string, string][] = [];
      // Unterminated, the class runs to the end of the pattern, as in Redis.
      while (i < pattern.length && pattern[i] !== ']') {
        let start = pattern[i] ?? '';
        if (start === '\\' && i + 1 < pattern.length) {
          i += 1;
          start = pattern[i] ?? '';
        }
        if (pattern[i + 1] === '-' && i + 2 < pattern.length) {
          const end = pattern[i + 2] ?? '';
          // Redis swaps a descending range rather than rejecting it.
          ranges.push(start <= end ? [start, end] : [end, start]);
          i += 3;
        } else {
          chars.add(start);
          i += 1;
        }
      }
      i += 1;
      tokens.push({ kind: 'class', negated, chars, ranges });
    } else {
      tokens.push({ kind: 'char', char });
    }
  }
  return tokens;
};

const matchesOne = (token: Token, char: string): boolean => {
  if (token.kind === 'any') return true;
  if (token.kind === 'char') return token.char === char;
  if (token.kind === 'star') return false;
  const member =
    token.chars.has(char) ||
    token.ranges.some(([start, end]) => start <= char && char <= end);
  return member !== token.negated;
};

/**
 * Redis `MATCH` glob semantics, so `MemoryCacheStore` answers `keys()` the way
 * `SCAN` does: `*` is any run of characters (a `:` or `/` included), `?` is one,
 * `[abc]`, `[a-z]` and `[^a]` are a class, and `\` makes the next character
 * literal, inside a class too. `Bun.Glob` is path-shaped (`*` stops at `/`, `**`
 * and `{a,b}` exist), which would answer differently from Redis for the same key.
 *
 * Not a `RegExp`: a pattern is caller input, and a run of wildcards compiled to
 * nested `[\s\S]*` backtracks exponentially against a key that does not match.
 * This walks the key once per star at most, so the cost is bounded by
 * key length times pattern length.
 */
export const patternMatcher = (pattern: string): ((key: string) => boolean) => {
  // By code point on purpose: `?` is one character, as a key is written. A
  // grapheme would be further from Redis, which compares bytes.
  // oxlint-disable-next-line typescript/no-misused-spread
  const tokens = tokenize([...pattern]);
  return (key) => {
    // oxlint-disable-next-line typescript/no-misused-spread
    const chars = [...key];
    let t = 0;
    let c = 0;
    let star = -1;
    let resume = 0;
    while (c < chars.length) {
      const token = tokens[t];
      if (token?.kind === 'star') {
        star = t;
        resume = c;
        t += 1;
      } else if (token !== undefined && matchesOne(token, chars[c] ?? '')) {
        t += 1;
        c += 1;
      } else if (star !== -1) {
        t = star + 1;
        resume += 1;
        c = resume;
      } else {
        return false;
      }
    }
    while (tokens[t]?.kind === 'star') t += 1;
    return t === tokens.length;
  };
};

/** A literal as a pattern that matches only itself. */
export const escapePattern = (literal: string): string =>
  literal.replace(/[*?[\]\\]/g, (c) => `\\${c}`);
