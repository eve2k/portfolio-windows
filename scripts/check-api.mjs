import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, readFile, rm, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { transformWithOxc } from 'vite';

const output = await mkdtemp(join(tmpdir(), 'portfolio-api-'));
const request = new Request('http://localhost/api/games/zzz');
const importBuilt = file => import(pathToFileURL(join(output, file)).href);

try {
  // Transpile only. Node must resolve the emitted imports without Vite's resolver.
  await writeFile(join(output, 'package.json'), '{"type":"module"}\n');
  const files = ['tests/zzz-fixture.ts'];
  for (const folder of ['api', 'shared']) {
    for (const entry of await readdir(folder, { recursive: true, withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith('.ts')) files.push(join(entry.parentPath, entry.name));
    }
  }
  for (const file of files) {
    const { code } = await transformWithOxc(await readFile(file, 'utf8'), file);
    const target = join(output, file.replace(/\.ts$/, '.js'));
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, code);
  }

  const { default: handler } = await importBuilt('api/games/[game].js');
  const { zzzFixture, zzzCatalog } = await importBuilt('tests/zzz-fixture.js');
  const catalogs = new Map([
    ['avatars.json', zzzCatalog.avatars],
    ['weapons.json', zzzCatalog.weapons],
    ['equipments.json', zzzCatalog.equipment],
    ['locs.json', zzzCatalog.locs],
    ['property.json', zzzCatalog.property],
    ['titles.json', zzzCatalog.titles],
  ]);
  const fakeAccount = '0'.repeat(10);
  process.env.ZZZ_UID = fakeAccount;
  globalThis.fetch = async input => {
    const url = new URL(input);
    if (url.hostname === 'enka.network' && url.pathname === `/api/zzz/uid/${fakeAccount}`) {
      return Response.json(zzzFixture);
    }
    const catalog = catalogs.get(url.pathname.split('/').at(-1));
    if (url.hostname === 'raw.githubusercontent.com' && catalog) return Response.json(catalog);
    throw new Error('Unexpected upstream request');
  };

  const response = await handler.fetch(request);
  assert.equal(response.status, 200);
  const body = await response.text();
  const profile = JSON.parse(body);
  assert.equal(profile.source, 'api', 'Node did not load the handler dependencies or normalize the fixture');
  assert.equal(profile.characters[0].name, 'Sample Agent');
  assert.equal(profile.level, 45);
  assert.equal(profile.title, 'Sample Title');
  assert.equal(profile.characters[0].equipment.gear[0].subStats[0].value, 0.072);
  assert.ok(!/"uid"\s*:/i.test(body) && !body.includes(fakeAccount) && !body.includes('FAKE-') &&
    !body.includes('Example Proxy') && !body.includes('Private signature'),
    'The response includes an upstream identifier');

  // Use a fresh Node process so the successful import above cannot cache the adapter.
  await unlink(join(output, 'api/_lib/zzz.js'));
  execFileSync(process.execPath, ['--input-type=module', '-e', `
    import assert from 'node:assert/strict';

    const { default: handler } = await import(process.argv[1]);
    let upstreamCalled = false;
    globalThis.fetch = () => {
      upstreamCalled = true;
      throw new Error('Unexpected upstream request');
    };
    const response = await handler.fetch(new Request(process.argv[2]));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { fallback: true });
    assert.equal(upstreamCalled, false);
  `, pathToFileURL(join(output, 'api/games/[game].js')).href, request.url], { stdio: 'inherit' });
  console.log('API check passed: Node ESM loaded the handler, filtered private data, and returned a safe fallback when the adapter was missing.');
} finally {
  await rm(output, { recursive: true, force: true });
}
