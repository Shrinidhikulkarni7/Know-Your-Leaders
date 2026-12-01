import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';

const dir = await mkdtemp(path.join(tmpdir(), 'public-record-test-'));
process.env.NO_LISTEN = '1';
process.env.DATA_PATH = path.join(dir, 'forum.json');
process.env.TOKEN_PATH = path.join(dir, 'token');
const { handle } = await import('./local-server.js');

async function request(method, url, body, token) {
  const input = body ? Buffer.from(JSON.stringify(body)) : Buffer.alloc(0);
  const req = Readable.from(input.length ? [input] : []);
  req.method = method; req.url = url; req.headers = token ? { 'x-admin-token': token } : {};
  const headers = {};
  let status;
  let output = '';
  const res = {
    setHeader(name, value) { headers[name] = value; },
    writeHead(code, values) { status = code; Object.assign(headers, values); },
    end(value) { output = value?.toString() || ''; }
  };
  await handle(req, res);
  return { status, headers, body: output ? JSON.parse(output) : null };
}

test('roster, evidence queue, and moderation', async () => {
  const token = (await readFile(process.env.TOKEN_PATH, 'utf8')).trim();
  const initial = await request('GET', '/api/data');
  assert.equal(initial.status, 200);
  assert.equal(initial.body.roster.ministers.length, 30);
  assert.equal(initial.body.profiles.length, 31);
  assert.equal(initial.body.profiles.filter(p => p.settlement).length, 2);
  const profiledMinisters = new Set(initial.body.profiles.map(p => p.ministerId));
  assert.equal(profiledMinisters.size, 22);
  const leaderIds = new Set(initial.body.leaders.map(leader => leader.id));
  assert.equal(initial.body.leaders.length, 726);
  assert.equal(leaderIds.size, 726);
  for (const profile of initial.body.profiles) assert.ok(leaderIds.has(profile.ministerId));
  for (const minister of initial.body.roster.ministers) {
    assert.ok(profiledMinisters.has(minister.id) || minister.familyStatusSource, `${minister.name} lacks context`);
    for (const country of minister.contextStudyCountries) assert.ok(['India', 'United Kingdom', 'United States'].includes(country));
    if (minister.contextEducation) assert.ok(minister.familyStatusSource, `${minister.name} needs a context source`);
  }
  for (const profile of initial.body.profiles) {
    assert.match(profile.educationSource, /^https:\/\//);
    assert.match(profile.relationSource, /^https:\/\//);
    assert.ok(Array.isArray(profile.studyCountries), `${profile.person} needs an explicit study-country value`);
    for (const country of profile.studyCountries) assert.ok(['India', 'United Kingdom', 'United States'].includes(country));
    if (profile.settlement) assert.match(profile.settlementSource, /^https:\/\//);
    if (profile.residenceCountry) assert.ok(profile.settlementSource, `${profile.person} needs a residence source`);
    assert.ok(profile.note);
  }
  const bad = await request('POST', '/api/submit', { ministerId: 's-jaishankar', person: 'Someone', field: 'citizenship', claim: 'Unsupported claim', source: 'javascript:alert(1)' });
  assert.equal(bad.status, 400);
  const submitted = await request('POST', '/api/submit', { ministerId: 's-jaishankar', person: 'Adult Person', field: 'correction', claim: 'This is a test correction.', source: 'https://example.org/public-record' });
  assert.equal(submitted.status, 201);
  assert.equal((await request('GET', '/api/data')).body.published.length, 0);
  assert.equal((await request('GET', '/api/pending')).status, 401);
  const pending = await request('GET', '/api/pending', null, token);
  assert.equal(pending.body.length, 1);
  const approved = await request('POST', '/api/moderate', { id: pending.body[0].id, action: 'approve' }, token);
  assert.equal(approved.status, 200);
  assert.equal((await request('GET', '/api/data')).body.published.length, 1);
  const removed = await request('POST', '/api/moderate', { id: pending.body[0].id, action: 'remove' }, token);
  assert.equal(removed.status, 200);
  assert.equal((await request('GET', '/api/data')).body.published.length, 0);
});

test.after(async () => { await rm(dir, { recursive: true, force: true }); });
