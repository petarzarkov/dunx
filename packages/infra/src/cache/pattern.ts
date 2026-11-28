/**
 * Redis `MATCH` glob semantics, so `MemoryCacheStore` answers `keys()` the way
 * `SCAN` does: `*` is any run of characters (a `:` or `/` included), `?` is one,
 * `[abc]`, `[a-z]` and `[^a]` are a class, and `\` makes the next character
 * literal. `Bun.Glob` is path-shaped (`*` stops at `/`, `**` and `{a,b}` exist),
 * which would answer differently from Redis for the same key.
 */
export const patternToRegExp = (pattern: string): RegExp => {
  let source = '';
  for (let i = 0; i < pattern.length; i += 1) {
    const char = pattern.charAt(i);
    if (char === '*') source += '[\\s\\S]*';
    else if (char === '?') source += '[\\s\\S]';
    else if (char === '\\' && i + 1 < pattern.length) {
      i += 1;
      source += RegExp.escape(pattern.charAt(i));
    } else if (char === '[') {
      const close = pattern.indexOf(']', i + 2);
      if (close === -1) {
        source += '\\[';
        continue;
      }
      let body = pattern.slice(i + 1, close);
      const negated = body.startsWith('^');
      if (negated) body = body.slice(1);
      const members = body.replace(/[\\\]^]/g, (c) => `\\${c}`);
      source += `[${negated ? '^' : ''}${members}]`;
      i = close;
    } else source += RegExp.escape(char);
  }
  return new RegExp(`^${source}$`);
};

/** A literal as a pattern that matches only itself. */
export const escapePattern = (literal: string): string =>
  literal.replace(/[*?[\]\\]/g, (c) => `\\${c}`);
