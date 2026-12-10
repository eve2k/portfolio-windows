import { createHmac, timingSafeEqual } from 'node:crypto';

const folder = 'application/vnd.google-apps.folder';
const shortcut = 'application/vnd.google-apps.shortcut';
const fields = 'id,name,mimeType,parents,resourceKey,trashed,size,modifiedTime,thumbnailLink,webViewLink,webContentLink,capabilities(canDownload)';
const identifier = value => typeof value === 'string' && /^[\w-]{1,100}$/.test(value);
// shortcut: cap ancestry reads at eight levels, revisit if published trees need more.
const maxDepth = 8;

export class DriveError extends Error {
  constructor(code, status) {
    super(code);
    this.status = status;
  }
}

const denied = () => new DriveError('unavailable', 404);
const invalid = () => new DriveError('invalid', 400);
const publicKind = mime => ({
  [folder]: 'folder',
  'application/pdf': 'pdf',
  'application/vnd.google-apps.document': 'docs',
  'application/vnd.google-apps.spreadsheet': 'sheets',
  'application/vnd.google-apps.presentation': 'slides',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
})[mime] ?? (mime.startsWith('image/') ? 'image' : mime.startsWith('video/') ? 'video'
  : /^application\/(?:x-)?(?:zip(?:-compressed)?|7z-compressed|rar(?:-compressed)?|vnd\.rar|tar|gzip)$/.test(mime) ? 'archive' : 'file');

const inlineKinds = ['image', 'video', 'pdf', 'docx'];

function googleUrl(value, allowed) {
  const url = typeof value === 'string' && URL.parse(value);
  if (url?.protocol === 'https:' && !url.username && !url.password && !url.port &&
      allowed(url.hostname)) return url.href;
  return null;
}
const downloadUrl = value => googleUrl(value, host => ['drive.google.com', 'drive.usercontent.google.com'].includes(host));
const viewUrl = value => googleUrl(value, host => ['drive.google.com', 'docs.google.com'].includes(host));
const thumbnailUrl = value => googleUrl(value, host => host === 'drive.google.com' || host.endsWith('.googleusercontent.com'));

export function createDrive({ key, root, resourceKey, signal }) {
  if (!key || !identifier(root) || (resourceKey && !identifier(resourceKey))) {
    throw new DriveError('not_configured', 503);
  }

  const sign = body => createHmac('sha256', key).update(`eve2k-drive-v1:${root}:${body}`).digest();
  const pathTag = path => sign(JSON.stringify(path)).toString('base64url');
  function reference(path, page = null) {
    const body = Buffer.from(JSON.stringify({ path, page })).toString('base64url');
    return `${body}.${sign(body).toString('base64url')}`;
  }
  function decode(value, cursor = false) {
    if (typeof value !== 'string' || value.length > 2800) throw invalid();
    const match = /^([\w-]+)\.([\w-]{43})$/.exec(value);
    if (!match || !timingSafeEqual(sign(match[1]), Buffer.from(match[2], 'base64url'))) throw invalid();
    try {
      const { path, page } = JSON.parse(Buffer.from(match[1], 'base64url').toString());
      if (cursor) {
        if (!identifier(path) || typeof page !== 'string' || !page || page.length > 1024) throw invalid();
      } else if (!Array.isArray(path) || path.length > maxDepth || !path.every(node => node &&
        identifier(node.id) && (node.key === null || identifier(node.key))) || page !== null) throw invalid();
      return { path, page };
    } catch {
      throw invalid();
    }
  }

  async function read(id, params, nodes) {
    const url = new URL(id ? `https://www.googleapis.com/drive/v3/files/${id}` : 'https://www.googleapis.com/drive/v3/files');
    url.search = new URLSearchParams(params);
    const headers = { 'X-Goog-Api-Key': key };
    const resourceKeys = nodes.filter(node => node.key).map(node => `${node.id}/${node.key}`);
    if (resourceKeys.length) headers['X-Goog-Drive-Resource-Keys'] = resourceKeys.join(',');
    const response = await fetch(url, { headers, signal, redirect: 'error' });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const reason = body?.error?.errors?.[0]?.reason;
      if (response.status === 429 || ['rateLimitExceeded', 'userRateLimitExceeded', 'dailyLimitExceeded'].includes(reason)) {
        throw new DriveError('busy', 429);
      }
      if ([403, 404].includes(response.status) && !['accessNotConfigured', 'keyInvalid', 'ipRefererBlocked'].includes(reason)) throw denied();
      throw new DriveError('provider', 503);
    }
    return response.json();
  }

  async function current(path) {
    const nodes = [{ id: root, key: resourceKey ?? null }, ...path];
    const files = await Promise.all(nodes.map(node => read(node.id, { fields }, nodes)));
    for (let i = 0; i < nodes.length; i++) {
      const file = files[i];
      if (file.id !== nodes[i].id || file.trashed !== false || typeof file.mimeType !== 'string' ||
          file.mimeType === shortcut || (i < nodes.length - 1 && file.mimeType !== folder)) throw denied();
    }
    if (files[0].mimeType !== folder) throw denied();
    // Anonymous files.get can omit parents even when a parent-scoped files.list includes them.
    await Promise.all(files.slice(1).map(async (file, index) => {
      const parent = nodes[index].id;
      if (Array.isArray(file.parents)) {
        if (!file.parents.includes(parent)) throw denied();
        return;
      }
      if (typeof file.name !== 'string') throw denied();
      const name = file.name.replaceAll('\\', '\\\\').replaceAll("'", "\\'");
      const params = { q: `'${parent}' in parents and trashed = false and name = '${name}'`,
        pageSize: '100', fields: 'nextPageToken,files(id,parents)' };
      // shortcut: check at most two pages of same-name siblings, revisit if shared trees exceed that.
      for (let page = 0; page < 2; page++) {
        const result = await read(null, params, nodes);
        if (result.files.some(candidate => candidate.id === file.id && candidate.parents?.includes(parent))) return;
        if (!result.nextPageToken) break;
        params.pageToken = result.nextPageToken;
      }
      throw denied();
    }));
    return { file: files.at(-1), nodes };
  }

  return {
    async list(item, cursor) {
      const path = item === undefined ? [] : decode(item).path;
      const next = cursor === undefined ? null : decode(cursor, true);
      if (next && next.path !== pathTag(path)) throw invalid();
      const { file, nodes } = await current(path);
      if (file.mimeType !== folder) throw denied();
      if (path.length >= maxDepth) throw new DriveError('depth', 400);
      const params = { q: `'${file.id}' in parents and trashed = false`, pageSize: '24',
        orderBy: 'folder,name_natural', fields: `nextPageToken,files(${fields})` };
      if (next) params.pageToken = next.page;
      const result = await read(null, params, nodes);
      const entries = result.files.filter(child =>
        identifier(child.id) && typeof child.name === 'string' && typeof child.mimeType === 'string' &&
        child.trashed === false && child.mimeType !== shortcut && child.parents?.includes(file.id) &&
        (!child.resourceKey || identifier(child.resourceKey))
      ).map(child => {
        const kind = publicKind(child.mimeType);
        const size = child.size === undefined ? null : Number(child.size);
        return { ref: reference([...path, { id: child.id, key: child.resourceKey ?? null }]),
          name: child.name, kind, preview: inlineKinds.includes(kind) && child.capabilities?.canDownload === true,
          download: kind !== 'folder' && child.capabilities?.canDownload === true && !!downloadUrl(child.webContentLink),
          open: !!viewUrl(child.webViewLink),
          size: Number.isSafeInteger(size) && size >= 0 ? size : null,
          modified: typeof child.modifiedTime === 'string' && Number.isFinite(Date.parse(child.modifiedTime)) ? child.modifiedTime : null,
          thumbnail: ['image', 'video'].includes(kind) && child.capabilities?.canDownload === true ? thumbnailUrl(child.thumbnailLink) : null };
      });
      return { entries, next: result.nextPageToken ? reference(pathTag(path), result.nextPageToken) : null };
    },
    async action(op, item) {
      const { path } = decode(item);
      if (!path.length) throw denied();
      const { file } = await current(path);
      const kind = publicKind(file.mimeType);
      if (op === 'open') {
        const url = viewUrl(file.webViewLink);
        if (!url) throw denied();
        return { url };
      }
      if (op === 'download') {
        const url = kind !== 'folder' && file.capabilities?.canDownload === true && downloadUrl(file.webContentLink);
        if (!url) throw denied();
        return { url };
      }
      if (!inlineKinds.includes(kind) || file.capabilities?.canDownload !== true) throw denied();
      const url = new URL(`https://drive.google.com/file/d/${file.id}/preview`);
      const currentKey = file.resourceKey ?? path.at(-1).key;
      if (identifier(currentKey)) url.searchParams.set('resourcekey', currentKey);
      return { url: url.href };
    },
  };
}
