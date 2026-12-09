'use strict';
// Which jobs does the worker pick up? Run with: npm test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { WorkerHost } = require('../main/worker-host');

function host(jobs, local = { renders: {}, stills: {} }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-test-'));
  fs.writeFileSync(path.join(dir, 'local-state.json'), JSON.stringify(local));
  const h = new WorkerHost({
    paths: { userData: dir, logsDir: dir, workRoot: dir, stillsRoot: dir },
    queue: { read: () => ({ jobs }) },
    getSettings: () => ({ autoRender: true }),
    hostname: 'LAPTOP',
  });
  return h;
}
const job = (slug, status) => ({ slug, job: { title: slug }, status });

test('a new job with no status, or queued, is rendered', () => {
  const h = host([job('a', null), job('b', { state: 'queued', requestId: 'initial' })]);
  assert.equal(h.needsRender(h.queue.read().jobs[0]), true);
  assert.equal(h.needsRender(h.queue.read().jobs[1]), true);
});

test('done and failed jobs are left alone', () => {
  const h = host([job('a', { state: 'done', requestId: 'initial' }), job('b', { state: 'failed', requestId: 'x' })]);
  for (const j of h.queue.read().jobs) assert.equal(h.needsRender(j), false);
});

test('a job finished here is not rendered again when its status push failed', () => {
  const h = host([job('a', { state: 'queued', requestId: 'initial' })], { renders: { a: { requestId: '2026-12-02T10:00:00.000Z', state: 'done', finishedAt: '2026-12-02T10:30:00.000Z' } }, stills: {} });
  assert.equal(h.needsRender(h.queue.read().jobs[0]), false);
});

test('a newer re-run request is rendered even if this computer rendered it before', () => {
  const h = host([job('a', { state: 'queued', requestId: 'r2', requestedAt: '2026-12-03T08:00:00.000Z' })], { renders: { a: { requestId: 'r1', state: 'done', finishedAt: '2026-12-02T10:30:00.000Z' } }, stills: {} });
  assert.equal(h.needsRender(h.queue.read().jobs[0]), true);
});

test('a render this machine left half done (app closed or crashed) restarts once', () => {
  const h = host([job('a', { state: 'rendering', requestId: 'initial', machine: 'LAPTOP' })]);
  const j = h.queue.read().jobs[0];
  assert.equal(h.needsRender(j), true);
  assert.equal(h.needsRender(j), false);
});

test('a render running on another machine is not touched', () => {
  const h = host([job('a', { state: 'rendering', requestId: 'initial', machine: 'OTHER-PC' })]);
  assert.equal(h.needsRender(h.queue.read().jobs[0]), false);
});

test('overlapping queue checks start a job only once (three renders of cats-choose, 9 Dec 2026)', async () => {
  const jobs = [job('a', { state: 'queued', requestId: 'initial' })];
  const h = host(jobs);
  h.browser.ready = true;
  let syncs = 0, started = 0;
  h.queue.sync = async () => { syncs++; await new Promise((r) => setTimeout(r, 20)); };
  h.queue.read = () => ({ ready: true, jobs });
  h.runRender = async () => { started++; await new Promise((r) => setTimeout(r, 200)); }; // status push + render
  await Promise.all([h.tick(), h.tick(), h.tick()]);
  h.planRenders(); h.next(); // a later check while the first render is still pushing its status
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(syncs, 1);
  assert.equal(started, 1);
  assert.equal(h.pending.length, 0);
});
