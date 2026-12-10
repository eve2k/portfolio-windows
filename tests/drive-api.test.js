import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import handler from '../api/drive.js';

const folder = 'application/vnd.google-apps.folder';
const item = (id, mimeType, parent, extra) => ({
  id, name: id, mimeType, trashed: false, parents: parent ? [parent] : [],
  capabilities: { canDownload: true }, webContentLink: `https://drive.google.com/uc?id=${id}`, ...extra,
});
let entries, requests;
let omitGetParents;
beforeEach(() => {
  omitGetParents = false;
  vi.stubEnv('VITE_DRIVE_ENABLED', 'true');
  vi.stubEnv('GOOGLE_DRIVE_API_KEY', 'unit-key');
  vi.stubEnv('GOOGLE_DRIVE_ROOT_ID', 'root');
  vi.stubEnv('GOOGLE_DRIVE_ROOT_RESOURCE_KEY', 'rootKey');
  vi.spyOn(console, 'info').mockImplementation(() => {});
  entries = {
    root: item('root', folder),
    child: item('child', folder, 'root', { resourceKey: 'childKey' }),
    movie: item('movie', 'video/mp4', 'child', { resourceKey: 'movieKey' }),
    archive: item('archive', 'application/zip', 'root'),
    docs: item('docs', 'application/vnd.google-apps.document', 'root', { webViewLink: 'https://docs.google.com/document/d/docs/edit', webContentLink: undefined }),
    photo: item('photo', 'image/png', 'child', { size: '1024', modifiedTime: '2026-12-10T00:00:00.000Z', thumbnailLink: 'https://lh3.googleusercontent.com/photo' }),
    shortcut: item('shortcut', 'application/vnd.google-apps.shortcut', 'root'),
    outside: item('outside', 'image/png', 'outsideRoot'),
  };
  requests = vi.fn(async (url, { headers }) => {
    expect(url.origin).toBe('https://www.googleapis.com');
    expect(headers['X-Goog-Api-Key']).toBe('unit-key');
    expect(headers['X-Goog-Drive-Resource-Keys']).toContain('root/rootKey');
    const id = url.pathname.split('/').at(-1);
    if (id !== 'files') return entries[id] ? Response.json(omitGetParents ? { ...entries[id], parents: undefined } : entries[id]) : new Response(null, { status: 404 });
    const query = url.searchParams.get('q');
    const parent = /^'([\w-]+)' in parents/.exec(query)[1];
    if (parent === 'child') expect(headers['X-Goog-Drive-Resource-Keys']).toContain('child/childKey');
    if (query.includes('and name =')) return Response.json({ files: Object.values(entries).filter(entry => entry.parents.includes(parent)) });
    if (parent === 'root' && !url.searchParams.has('pageToken')) return Response.json({
      files: [entries.child, entries.shortcut, entries.outside], nextPageToken: 'page2',
    });
    return Response.json({ files: parent === 'root' ? [entries.archive, entries.docs] : [entries.movie, entries.photo] });
  });
  vi.stubGlobal('fetch', requests);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function drive(body) {
  return handler.fetch(new Request('https://eve2k.test/api/drive', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  }));
}
async function list(item, cursor) { return (await drive({ op: 'list', item, cursor })).json(); }

it('fails closed when disabled or unconfigured, without contacting Google', async () => {
  vi.stubEnv('VITE_DRIVE_ENABLED', 'false');
  expect((await drive({ op: 'list' })).status).toBe(404);
  vi.stubEnv('VITE_DRIVE_ENABLED', 'true');
  vi.stubEnv('GOOGLE_DRIVE_API_KEY', '');
  expect((await drive({ op: 'list' })).status).toBe(503);
  expect(requests).not.toHaveBeenCalled();
});

it('lists nested folders, filters shortcuts and out-of-root items, and binds cursors to the folder', async () => {
  const first = await list();
  expect(first.entries.map(entry => entry.name)).toEqual(['child']);
  const child = first.entries[0].ref;
  expect((await drive({ op: 'list', item: child, cursor: first.next })).status).toBe(400);
  const inner = await list(child);
  expect(inner.entries[0]).toMatchObject({ name: 'movie', kind: 'video', preview: true, download: true });
  const response = await drive({ op: 'list', cursor: first.next });
  expect(response.headers.get('cache-control')).toBe('no-store');
  const [archive, docs] = (await response.json()).entries;
  expect(archive).toMatchObject({ name: 'archive', kind: 'archive', preview: false, download: true });
  expect((await drive({ op: 'preview', item: archive.ref })).status).toBe(404);
  expect(await (await drive({ op: 'download', item: archive.ref })).json()).toEqual({ url: 'https://drive.google.com/uc?id=archive' });
  expect(docs).toMatchObject({ kind: 'docs', preview: false, download: false, open: true, size: null });
  expect(await (await drive({ op: 'open', item: docs.ref })).json()).toEqual({ url: 'https://docs.google.com/document/d/docs/edit' });
  entries.docs.webViewLink = 'https://docs.google.com.attacker.invalid/doc';
  expect((await drive({ op: 'open', item: docs.ref })).status).toBe(404);
});

it('returns useful metadata and only exposes thumbnails on trusted Google hosts', async () => {
  const child = (await list()).entries[0].ref;
  expect((await list(child)).entries[1]).toMatchObject({
    size: 1024, modified: '2026-12-10T00:00:00.000Z', thumbnail: 'https://lh3.googleusercontent.com/photo',
  });
  entries.photo.thumbnailLink = 'https://drive.google.com.attacker.invalid/thumb';
  expect((await list(child)).entries[1].thumbnail).toBeNull();
  entries.photo.thumbnailLink = 'https://lh3.googleusercontent.com/photo';
  entries.photo.capabilities.canDownload = false;
  expect((await list(child)).entries[1]).toMatchObject({ thumbnail: null, preview: false, download: false });
});

it('returns Google URLs only, rechecks ancestry and access, and rejects forged references', async () => {
  const child = (await list()).entries[0].ref;
  const movie = (await list(child)).entries[0].ref;
  expect(await (await drive({ op: 'preview', item: movie })).json()).toEqual({
    url: 'https://drive.google.com/file/d/movie/preview?resourcekey=movieKey',
  });
  expect((await drive({ op: 'preview', item: 'outside' })).status).toBe(400);
  entries.movie.webContentLink = 'https://drive.google.com.attacker.invalid/file';
  expect((await drive({ op: 'download', item: movie })).status).toBe(404);
  entries.movie.webContentLink = 'https://drive.google.com/uc?id=movie';
  entries.movie.capabilities.canDownload = false;
  expect((await drive({ op: 'download', item: movie })).status).toBe(404);
  entries.movie.capabilities.canDownload = true;
  entries.child.parents = ['outsideRoot'];
  const denied = await drive({ op: 'preview', item: movie });
  expect(denied.status).toBe(404);
  expect(await denied.json()).toEqual({ error: 'unavailable', requestId: expect.any(String) });
  expect(JSON.stringify(console.info.mock.calls)).not.toMatch(/unit-key|movie|childKey/);
  entries.child.parents = ['root'];
  delete entries.movie;
  expect((await drive({ op: 'download', item: movie })).status).toBe(404);
});

it('classifies upstream rate limits and timeouts without exposing provider details', async () => {
  requests.mockResolvedValueOnce(Response.json({ error: { errors: [{ reason: 'rateLimitExceeded' }] } }, { status: 403 }));
  const busy = await drive({ op: 'list' });
  expect(busy.status).toBe(429);
  expect(await busy.json()).toMatchObject({ error: 'busy' });
  requests.mockRejectedValueOnce(new Error('private upstream error'));
  const timeout = await drive({ op: 'list' });
  expect(timeout.status).toBe(503);
  expect(await timeout.json()).toEqual({ error: 'provider', requestId: expect.any(String) });
});

it('proves current ancestry by a scoped listing if anonymous metadata does not expose parents', async () => {
  omitGetParents = true;
  const child = (await list()).entries[0].ref;
  const movie = (await list(child)).entries[0].ref;
  expect((await drive({ op: 'preview', item: movie })).status).toBe(200);
  entries.child.parents = ['outsideRoot'];
  expect((await drive({ op: 'preview', item: movie })).status).toBe(404);
});
