/**
 * The logo, 35 columns wide. `@dunx/create-app` draws the same rows and has no
 * dependencies to import them through, so it keeps a copy that
 * `scripts/banner-copy.test.ts` holds to this one.
 */
const LOGO: readonly string[] = [
  '██████╗ ██╗   ██╗███╗   ██╗██╗  ██╗',
  '██╔══██╗██║   ██║████╗  ██║╚██╗██╔╝',
  '██║  ██║██║   ██║██╔██╗ ██║ ╚███╔╝ ',
  '██║  ██║██║   ██║██║╚██╗██║ ██╔██╗ ',
  '██████╔╝╚██████╔╝██║ ╚████║██╔╝ ██╗',
  '╚═════╝  ╚═════╝ ╚═╝  ╚═══╝╚═╝  ╚═╝',
];

/** Teal into blue, one entry per logo row. */
const RAMP: readonly string[] = [
  '#00e6b8',
  '#00d4aa',
  '#12bfa4',
  '#1fa89c',
  '#2b8f92',
  '#357788',
];

const RESET = '\u001b[0m';
const tone = (hex: string): string => Bun.color(hex, 'ansi-256') ?? '';
const TONES: readonly string[] = RAMP.map(tone);
const MUTED = tone('#8a8f98');
const INDENT = '  ';

/**
 * What `AppFactory.create(root, { banner })` prints before it builds the graph.
 *
 * `true` draws the logo with the Bun version under it; a string is printed as
 * given, less its trailing whitespace, so an app with its own art reads it from
 * a file: `{ banner: await Bun.file('banner.txt').text() }`. A blank string
 * renders as `''`, which `AppFactory` prints nothing for. Only the logo is
 * coloured, and only when `Bun.enableANSIColors` is true, which is false under
 * `NO_COLOR` and for a non-TTY. `'ansi-256'` pins the encoding so the bytes are
 * the same on every machine.
 */
export class Banner {
  readonly #colour: boolean;

  constructor(colour: boolean = Bun.enableANSIColors) {
    this.#colour = colour;
  }

  render(text?: string): string {
    if (text !== undefined) return text.trimEnd();
    return [
      '',
      ...LOGO.map((row, at) => INDENT + this.#paint(TONES[at] ?? MUTED, row)),
      INDENT + this.#paint(MUTED, `Bun ${Bun.version}`),
      '',
    ].join('\n');
  }

  #paint(code: string, text: string): string {
    return this.#colour ? `${code}${text}${RESET}` : text;
  }
}
