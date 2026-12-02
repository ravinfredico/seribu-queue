'use strict';
const publishers = [require('./tiktok'), require('./youtube'), require('./meta')];
const byId = Object.fromEntries(publishers.map((p) => [p.id, p]));

function list() {
  return publishers.map((p) => ({ id: p.id, name: p.name, how: p.how, needs: p.needs, built: p.built, connected: p.isConnected() }));
}

// Called every minute by the scheduler for each approved video whose slot has come.
// Returns per-platform results; nothing is posted for platforms that aren't connected.
async function publishDue(ctx, { job, files, platforms }) {
  const results = {};
  for (const [id, on] of Object.entries(platforms || {})) {
    if (!on || !byId[id]) continue;
    const p = byId[id];
    if (!p.isConnected()) { results[id] = { ok: false, waiting: true, message: `${p.name} not connected` }; continue; }
    try { results[id] = { ok: true, ...(await p.publish(ctx, { job, files })) }; }
    catch (e) { results[id] = { ok: false, message: e.message }; }
  }
  return results;
}

module.exports = { list, byId, publishDue };
