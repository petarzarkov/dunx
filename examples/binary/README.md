# @dunx/example-binary

How you ship a dunx app as one self-contained executable. A small CLI - the same
container, config and lifecycle a server uses - compiled with `bun build --compile`
into a single file that runs on a host with nothing installed.

From the repository root:

```bash
bun install
bun run build          # every workspace, so the @dunx/* dist/ this links to exists
cd examples/binary
bun run build          # -> dist/pulse (the Bun runtime plus the app, one file)
cd /tmp && "$OLDPWD/dist/pulse" report
```

```bash
bun run --filter '@dunx/example-binary' test
```

The app is a CLI, [`src/main.ts`](./src/main.ts), dispatching three commands over
the container:

| Command          | Shows                                                             |
| ---------------- | ---------------------------------------------------------------- |
| `pulse greet <name>` | An injected `GreeterService` - JSON on stdout, a log on stderr |
| `pulse report`   | A `ReportService` reading the typed config                       |
| `pulse version`  | Answering before the container is built                          |

## The build is one pass

[`scripts/build.ts`](./scripts/build.ts) hands `Bun.build` both the
`@dunx/transform` plugin and `compile`. Constructor injection has no runtime
annotation, so the plugin records each class's dependencies as a statement after
it.

At `bun run` time `bunfig.toml`'s preload does that; a compiled binary has no
load-time plugin, so the records are baked in at build time instead. `bun run test`
compiles the binary and asserts a resolved dependency survived.

Bun 1.4.0 lost these records when the plugin and `compile` ran in one pass, so
you had to bundle first and then compile the output. Bun 1.4.1 fixed it, and it is
the minimum version dunx supports.

## The binary is trimmed

`compile: { trim: true }` leaves out the Bun and Node.js APIs the app never
reaches. On Bun 1.5.0 that takes the file from 153.7 MB to 84.7 MB, and an older Bun
ignores the option. Calling something that was removed throws `ERR_FEATURE_REMOVED`,
which `bun test` on the source cannot catch, so `bun run test` runs the executable.
If a build drops something you need, name it: `trim: { allow: ['sqlite'] }`.

Bun marks `trim` experimental. `aot: true` takes the file to 55.3 MB and is
experimental too; this example does not use it.

## The version comes from a JSON import

[`src/config/settings.ts`](./src/config/settings.ts) reads the version with
`import pkg from '../../package.json'`. A compiled binary resolves `process.env` at
runtime and ignores `--define`, so a JSON import is the stamping that survives
`--compile`: the manifest version and the version the binary prints cannot
disagree.

## Logs go to stderr

[`src/cli.module.ts`](./src/cli.module.ts) points the logger at a single
`StreamTransport` on `process.stderr`. The default console logger splits info to
stdout, but `greet` and `report` print JSON on stdout that a caller parses, and a
log line there would corrupt it. Everything on stderr keeps `pulse report | jq .version`
working.

## Running the binary

A trimmed executable does not read `bunfig.toml`. One built without `trim`, or by a
Bun older than 1.5.0, reads `preload` from the working directory's bunfig and stops
at `preload not found: "@dunx/transform/preload"`. A deployment host has no such
file, and the test runs the binary from a temp directory to match.

## Constructor injection

`bunfig.toml` preloads `@dunx/transform` for `bun run` and `bun test`, which
records each class's constructor parameter types so the container can resolve them.
The compiled binary gets those same records at build time instead.
