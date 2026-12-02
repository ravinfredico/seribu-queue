'use strict';
// Every publisher has the same shape, so the scheduler and the UI never care which platform it is.
//   id, name, how          shown on the Schedule screen
//   isConnected()          true once the account is linked
//   connect(ctx)           opens the platform's sign-in (OAuth) and stores the tokens
//   disconnect(ctx)
//   publish(ctx, { job, files: { video, caption, title }, schedule }) -> { url, remoteId }
//   fetchStats(ctx, post)  -> { views, avgWatchedSec, watchedToEndPct, shares } for Analytics
// ctx = { store, secrets, log, openExternal }
class NotConnectedError extends Error {
  constructor(name) { super(`${name} is not connected yet`); this.code = 'NOT_CONNECTED'; }
}
function stub({ id, name, how, needs }) {
  return {
    id, name, how, needs,
    built: false,
    isConnected: () => false,
    async connect() { throw new Error(`${name} posting is not built yet. ${needs}`); },
    async disconnect() {},
    async publish() { throw new NotConnectedError(name); },
    async fetchStats() { return null; },
  };
}
module.exports = { stub, NotConnectedError };
