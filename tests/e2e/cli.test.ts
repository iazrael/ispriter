import { execFile } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { expect, it } from 'vitest';

const run = promisify(execFile);
const cli = fileURLToPath(new URL('../../packages/ispriter/bin/ispriter.mjs', import.meta.url));

it('runs the consumer CLI with the workspace core, optional defaults and compression options', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'ispriter-cli-'));
  try {
    await sharp({ create: { width: 8, height: 6, channels: 4, background: '#468' } })
      .png()
      .toFile(join(cwd, 'icon.png'));
    await writeFile(join(cwd, 'input.css'), '.icon{background-image:url(icon.png)}');
    await writeFile(
      join(cwd, 'config.json'),
      JSON.stringify({
        input: { cssSource: 'input.css' },
        output: { cssDist: 'out', compress: { level: 1 } },
      }),
    );

    await run(process.execPath, [cli, '-c', 'config.json'], { cwd });
    const sprites = await readdir(join(cwd, 'out', 'img'));
    expect(sprites).toHaveLength(1);
    const css = await readFile(join(cwd, 'out', 'input.css'), 'utf8');
    expect(css).toContain(sprites[0]);
    expect(await sharp(join(cwd, 'out', 'img', sprites[0])).metadata()).toMatchObject({
      format: 'png',
    });
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});
