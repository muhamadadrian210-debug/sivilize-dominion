import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const buildDir = process.argv[2];
if (!buildDir) throw new Error('Pass compiled api dir');

const sessionMod = await import(pathToFileURL(path.join(buildDir, 'session.js')).href);
const mmMod = await import(pathToFileURL(path.join(buildDir, 'matchmaking.js')).href);
const gameMod = await import(pathToFileURL(path.join(buildDir, 'game.js')).href);

function mockReqRes(method, body = null, query = {}, authToken = null) {
  const req = {
    method,
    body,
    query,
    headers: authToken ? { authorization: `Bearer ${authToken}` } : {},
  };
  let statusCode = 200;
  let jsonBody = null;
  const res = {
    setHeader() {},
    status(c) { statusCode = c; return this; },
    json(j) { jsonBody = j; return this; },
  };
  return { req, res, out: () => ({ status: statusCode, data: jsonBody }) };
}

async function call(handler, method, body, query, token) {
  const ctx = mockReqRes(method, body, query, token);
  await handler(ctx.req, ctx.res);
  const res = ctx.out();
  if (res.status >= 400) {
    throw new Error(`HTTP ${res.status}: ${JSON.stringify(res.data)}`);
  }
  return res.data;
}

// 1. Two independent online human browsers register sessions
const p1 = await call(sessionMod.default, 'POST', { action: 'init', name: 'TestP1_Jakarta', country: 'Indonesia', flagCode: 'ID' });
const p2 = await call(sessionMod.default, 'POST', { action: 'init', name: 'TestP2_Tokyo', country: 'Japan', flagCode: 'JP' });
assert.ok(p1.token && p2.token, 'Both online players received Bearer tokens');
assert.notEqual(p1.player.uid, p2.player.uid);

// 2. Player 1 creates private room -> Player 2 joins by roomCode
const created = await call(mmMod.default, 'POST', { action: 'create_room' }, {}, p1.token);
assert.equal(created.state.players.length, 1);
const joined = await call(mmMod.default, 'POST', { action: 'join_room', roomCode: created.roomCode }, {}, p2.token);
assert.equal(joined.state.players.length, 2, '2 online human players seated in same room');

// 3. Fill remaining 2 seats with AI Delegates & Launch Match
const started = await call(mmMod.default, 'POST', { action: 'start_or_fill', matchId: created.matchId }, {}, p1.token);
assert.equal(started.state.status, 'ACTIVE');
assert.equal(started.state.players.length, 4);

// 4. Player 1 rolls dice authoritatively
const rolled = await call(gameMod.default, 'POST', { matchId: created.matchId, action: 'roll_dice' }, {}, p1.token);
assert.ok(rolled.state.lastRoll.total >= 2 && rolled.state.lastRoll.total <= 12);

// 5. Player 1 executes 5-turn 5% Bank Loan & reads Tribunal ledger
const loaned = await call(gameMod.default, 'POST', { matchId: created.matchId, action: 'take_loan', principal: 300000 }, {}, p1.token);
assert.equal(loaned.state.loans.length, 1);
assert.ok(loaned.ledger.some((l) => l.action_type === 'LOAN_ISSUED'), 'Tribunal audit row recorded in Neon Postgres');

// 6. Verify unauthorized turn hijack by Player 2 on Player 1 turn is blocked (HTTP 400)
let blockedHijack = false;
try {
  await call(gameMod.default, 'POST', { matchId: created.matchId, action: 'roll_dice' }, {}, p2.token);
} catch {
  blockedHijack = true;
}
assert.ok(blockedHijack, 'Server rejected out-of-turn action by another player');

console.log('ONLINE_MULTIPLAYER_NEON_E2E_PASSED', {
  matchId: created.matchId,
  roomCode: created.roomCode,
  p1Uid: p1.player.uid,
  p2Uid: p2.player.uid,
  ledgerRows: loaned.ledger.length,
});
