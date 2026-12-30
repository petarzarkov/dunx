import { describe, expect, it } from 'bun:test';

const root = new URL('..', import.meta.url).pathname;

const config = Bun.YAML.parse(await Bun.file(`${root}.stagelint.yml`).text());
const lint = Object.values(config as Record<string, string | string[]>)
  .flat()
  .filter((command) => command.startsWith('bun lint'));

/**
 * The hook appends the staged paths to `bun lint`. Naming a path the config
 * ignores is a warning, and `maxWarnings = 0` makes that a refused commit.
 */
describe('the staged lint command', () => {
  // Without it there is nothing to run below, and every path would pass.
  it('is in the config', () => {
    expect(lint).not.toBeEmpty();
  });

  it.each([
    'tools/create-app/templates/features/auth/auth.demo.ts',
    'packages/dashboard/src/ui-bundle.ts',
  ])('lets an ignored file through: %s', async (path) => {
    expect(await Bun.file(root + path).exists()).toBe(true);

    for (const command of lint) {
      const args = command.split(' ').slice(1);
      const { exitCode } = Bun.spawnSync([process.execPath, ...args, path], {
        cwd: root,
      });

      expect(exitCode).toBe(0);
    }
  });
});
