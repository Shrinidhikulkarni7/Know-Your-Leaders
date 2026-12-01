import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { roster } from './roster.js';
import { leaders, allProfiles } from './leaders.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const dataPath = process.env.DATA_PATH || path.join(root, 'data/forum.json');
const tokenPath = process.env.TOKEN_PATH || path.join(root, '.local-admin-token');
const port = Number(process.env.PORT || 4173);
const ids = new Set(roster.ministers.map(m => m.id));
const allowedFields = new Set(['education', 'settlement', 'citizenship', 'correction']);
let state = { pending: [], published: [] };
let adminToken;

const json = (res, code, body) => {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
};

const clean = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const validSource = raw => {
  try {
    const u = new URL(raw);
    return ['https:', 'http:'].includes(u.protocol) && Boolean(u.hostname);
  } catch { return false; }
};
const authorized = req => {
  const supplied = req.headers['x-admin-token'];
  return typeof supplied === 'string' && supplied.length === adminToken.length &&
    crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(adminToken));
};

async function readBody(req) {
  let content = '';
  for await (const chunk of req) {
    content += chunk;
    if (content.length > 12000) throw new Error('Request too large');
  }
  try { return JSON.parse(content); } catch { throw new Error('Invalid JSON'); }
}

async function save() {
  await fs.mkdir(path.dirname(dataPath), { recursive: true });
  const tmp = `${dataPath}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(state, null, 2));
  await fs.rename(tmp, dataPath);
}

async function init() {
  try { state = JSON.parse(await fs.readFile(dataPath, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  try { adminToken = (await fs.readFile(tokenPath, 'utf8')).trim(); }
  catch (e) {
    if (e.code !== 'ENOENT') throw e;
    adminToken = crypto.randomBytes(24).toString('hex');
    await fs.writeFile(tokenPath, `${adminToken}\n`, { mode: 0o600, flag: 'wx' });
  }
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('referrer-policy', 'no-referrer');
  res.setHeader('content-security-policy', "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'");

  try {
    if (req.method === 'GET' && url.pathname === '/api/data') {
      return json(res, 200, { roster, leaders, profiles: allProfiles, published: state.published, communityEnabled: true });
    }
    if (req.method === 'GET' && url.pathname === '/api/pending') {
      return authorized(req) ? json(res, 200, state.pending) : json(res, 401, { error: 'Admin token required' });
    }
    if (req.method === 'POST' && url.pathname === '/api/submit') {
      const b = await readBody(req);
      const ministerId = clean(b.ministerId, 80);
      const person = clean(b.person, 100);
      const field = clean(b.field, 20);
      const claim = clean(b.claim, 600);
      const source = clean(b.source, 1000);
      if (!ids.has(ministerId) || !person || !allowedFields.has(field) || claim.length < 10 || !validSource(source))
        return json(res, 400, { error: 'Enter a minister, adult name, claim (10+ characters), and public source URL.' });
      const item = { id: crypto.randomUUID(), type: 'evidence', ministerId, person, field, claim, source, submittedAt: new Date().toISOString() };
      state.pending.unshift(item); await save();
      return json(res, 201, { message: 'Submitted for review.' });
    }
    if (req.method === 'POST' && url.pathname === '/api/comment') {
      const b = await readBody(req);
      const ministerId = clean(b.ministerId, 80);
      const name = clean(b.name, 60) || 'Anonymous';
      const comment = clean(b.comment, 600);
      if (!ids.has(ministerId) || comment.length < 10) return json(res, 400, { error: 'Choose a minister and enter at least 10 characters.' });
      state.pending.unshift({ id: crypto.randomUUID(), type: 'comment', ministerId, name, comment, submittedAt: new Date().toISOString() });
      await save();
      return json(res, 201, { message: 'Comment submitted for review.' });
    }
    if (req.method === 'POST' && url.pathname === '/api/moderate') {
      if (!authorized(req)) return json(res, 401, { error: 'Admin token required' });
      const b = await readBody(req);
      if (b.action === 'remove') {
        const publishedIndex = state.published.findIndex(item => item.id === b.id);
        if (publishedIndex < 0) return json(res, 400, { error: 'Published item not found.' });
        state.published.splice(publishedIndex, 1);
        await save(); return json(res, 200, { message: 'Published item removed.' });
      }
      const index = state.pending.findIndex(item => item.id === b.id);
      if (index < 0 || !['approve', 'reject'].includes(b.action)) return json(res, 400, { error: 'Invalid moderation action.' });
      const [item] = state.pending.splice(index, 1);
      if (b.action === 'approve') state.published.unshift({ ...item, reviewedAt: new Date().toISOString() });
      await save(); return json(res, 200, { message: 'Review saved.' });
    }
    if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
    const requested = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
    const asset = path.resolve(root, 'public', requested);
    if (!asset.startsWith(path.join(root, 'public') + path.sep)) return json(res, 404, { error: 'Not found' });
    const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
    const bytes = await fs.readFile(asset);
    res.writeHead(200, { 'content-type': `${types[path.extname(asset)] || 'application/octet-stream'}; charset=utf-8` });
    res.end(bytes);
  } catch (e) {
    json(res, e.code === 'ENOENT' ? 404 : e.message === 'Request too large' ? 413 : 400, { error: e.code === 'ENOENT' ? 'Not found' : e.message });
  }
}

await init();
export { handle };
if (process.env.NO_LISTEN !== '1') {
  const server = http.createServer(handle);
  server.listen(port, '127.0.0.1', () => {
    console.log(`Local: http://localhost:${port}`);
    console.log(`Moderator token: ${tokenPath}`);
  });
}
