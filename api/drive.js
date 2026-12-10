import { randomUUID } from 'node:crypto';
import { json, readJson } from './_lib/community.js';
import { createDrive, DriveError } from './_lib/drive.js';

export default {
  async fetch(request) {
    if (process.env.VITE_DRIVE_ENABLED !== 'true') return json({ error: 'unavailable' }, 404);
    if (request.method !== 'POST') return json({ error: 'method' }, 405, { Allow: 'POST' });
    const payload = await readJson(request);
    const op = payload?.op;
    if (!['list', 'preview', 'download', 'open'].includes(op)) return json({ error: 'invalid' }, 400);
    const begin = Date.now();
    const requestId = randomUUID();
    let outcome = 'ok';
    try {
      const drive = createDrive({
        key: process.env.GOOGLE_DRIVE_API_KEY,
        root: process.env.GOOGLE_DRIVE_ROOT_ID,
        resourceKey: process.env.GOOGLE_DRIVE_ROOT_RESOURCE_KEY || undefined,
        signal: AbortSignal.timeout(5000),
      });
      const result = op === 'list'
        ? await drive.list(payload.item, payload.cursor)
        : await drive.action(op, payload.item);
      return json(result);
    } catch (error) {
      outcome = error instanceof DriveError ? error.message : 'provider';
      return json({ error: outcome, requestId }, error instanceof DriveError ? error.status : 503);
    } finally {
      console.info('drive', { requestId, op, outcome, elapsedMs: Date.now() - begin });
    }
  },
};
