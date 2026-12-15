import { afterAll, afterEach, describe, expect, it, spyOn } from 'bun:test';
import { Banner } from './banner.js';
import { AppFactory } from './di/app.js';
import { Module } from './di/module.js';

const CSI = '\u001b[';

@Module({})
class EmptyModule {}

describe('Banner', () => {
  it('draws the logo with the Bun version under it', () => {
    const lines = new Banner(false).render().split('\n');

    expect(lines.filter((line) => line.includes('██'))).toHaveLength(5);
    expect(lines).toContain(`  Bun ${Bun.version}`);
  });

  it('prints given text as it is, without trailing newlines', () => {
    expect(new Banner(true).render('my-api\n\n')).toBe('my-api');
  });

  it('drops the trailing CRLF of a file saved on Windows', () => {
    expect(new Banner(false).render('my-api\r\n\r\n')).toBe('my-api');
  });

  it('colours the logo only when colour is on', () => {
    expect(new Banner(true).render()).toContain(CSI);
    expect(new Banner(false).render()).not.toContain(CSI);
  });
});

describe('AppFactory.create({ banner })', () => {
  const log = spyOn(console, 'log').mockImplementation(() => undefined);
  afterEach(() => log.mockClear());
  afterAll(() => log.mockRestore());

  it('prints nothing by default', async () => {
    const app = await AppFactory.create(EmptyModule);
    await app.shutdown();
    expect(log).not.toHaveBeenCalled();
  });

  it('prints the logo for true and the text for a string', async () => {
    await (await AppFactory.create(EmptyModule, { banner: true })).shutdown();
    expect(String(log.mock.calls[0]?.[0])).toContain('Bun ');

    await (
      await AppFactory.create(EmptyModule, { banner: 'my-api' })
    ).shutdown();
    expect(log.mock.calls[1]?.[0]).toBe('my-api');
  });

  it('prints nothing for a blank string, such as an empty banner.txt', async () => {
    await (await AppFactory.create(EmptyModule, { banner: '\n' })).shutdown();
    expect(log).not.toHaveBeenCalled();
  });
});
