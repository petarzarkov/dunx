import { expect, it } from 'bun:test';
import { Banner as Startup } from '../packages/core/src/banner.js';
import { Banner as Wizard } from '../tools/create-app/src/banner.js';
import { Style } from '../tools/create-app/src/style.js';

// `@dunx/create-app` has no dependencies, so it draws its own copy of the logo
// `AppFactory.create({ banner: true })` prints. Both, coloured, row for row.
it('create-app draws the same logo as the startup banner', () => {
  // A blank line, six logo rows, the Bun version, a blank line.
  const startup = new Startup(true).render().split('\n').slice(1, 7);
  const wizard = new Wizard(new Style(true)).lines(100, '0.0.0').slice(0, -1);

  expect(wizard).toEqual(startup);
});
