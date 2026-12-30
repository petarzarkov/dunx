import { describe, expect, it } from 'bun:test';

const root = new URL('..', import.meta.url).pathname;

const config = Bun.YAML.parse(await Bun.file(`${root}.stagelint.yml`).text());
const commands = Object.values(config as Record<string, string | string[]>);
const lint = commands.flat().find((command) => command.startsWith('bun lint'));

/**
 * The hook appends the staged paths to `bun lint`. Naming a path the config
 * ignores is a warning, and `maxWarnings = 0` makes that a refused commit.
 */
describe('the staged lint command', () => {
  it.each([
    'tools/create-app/templates/features/auth/auth.demo.ts',
    'packages/dashboard/src/ui-bundle.ts',
  ])('lets an ignored file through: %s', async (path) => {
    expect(await Bun.file(root + path).exists()).toBe(true);

    const args = lint?.split(' ').slice(1) ?? [];
    const { exitCode } = Bun.spawnSync([process.execPath, ...args, path], {
      cwd: root,
    });

    expect(exitCode).toBe(0);
  });
});
