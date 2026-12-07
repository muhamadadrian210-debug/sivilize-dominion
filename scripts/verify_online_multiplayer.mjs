// Live E2E: node scripts/verify_online_multiplayer.mjs [baseUrl]
// Exercises the real Vercel API + Neon Postgres: NTT arena, Kelurahan domisili,
// 2 online humans + 2 AI bots, full round with split bot_roll / bot_finish.
import assert from 'node:assert/strict';

const BASE = (process.argv[2] || 'https://sivilize-dominion.vercel.app').replace(/\/$/, '');

async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status} ${path}: ${JSON.stringify(data)}`);
  return data;
}

const game = (token, matchId, action, extra = {}) =>
  api('/api/game', { method: 'POST', token, body: { matchId, action, ...extra } });

// 1. Two independent online players
const p1 = await api('/api/session', { method: 'POST', body: { action: 'init', name: 'E2E_Fatululi' } });
const p2 = await api('/api/session', { method: 'POST', body: { action: 'init', name: 'E2E_Oebobo' } });
assert.ok(p1.token && p2.token, 'both players got bearer tokens');

// 2. P1 creates NTT room from Kelurahan Fatululi, P2 joins from Oebobo
const created = await api('/api/matchmaking', {
  method: 'POST',
  token: p1.token,
  body: { action: 'create_room', arena: 'NTT', domisili: 'Fatululi' },
});
assert.equal(created.state.arena, 'NTT');
assert.equal(created.state.currency, 'IDR');
assert.equal(created.state.players[0].cash, 150_000_000, 'NTT starting cash is Rp 150 juta');
assert.match(created.state.players[0].domisili, /Fatululi/);

const joined = await api('/api/matchmaking', {
  method: 'POST',
  token: p2.token,
  body: { action: 'join_room', roomCode: created.roomCode, domisili: 'Oebobo' },
});
assert.equal(joined.state.players.length, 2);

// 3. Fill with NTT regional bots and start
const started = await api('/api/matchmaking', {
  method: 'POST',
  token: p1.token,
  body: { action: 'start_or_fill', matchId: created.matchId },
});
const { matchId } = created;
assert.equal(started.state.status, 'ACTIVE');
assert.equal(started.state.players.length, 4);
const botNames = started.state.players.filter((p) => p.isBot).map((p) => p.name);
assert.deepEqual(botNames, ['Raka Pratama', 'Sari Melati'], 'NTT bots fill the empty seats');

// 4. Out-of-turn hijack must be rejected
await assert.rejects(game(p2.token, matchId, 'roll_dice'), /HTTP 400/, 'P2 cannot roll on P1 turn');

// 5. P1 rolls: lastMove must describe exact tile-by-tile path for the 3D walk
const r1 = await game(p1.token, matchId, 'roll_dice');
const mv = r1.state.lastMove;
assert.ok(mv && mv.from === 0 && mv.steps === r1.state.lastRoll.total, 'lastMove from/steps present');
assert.equal(mv.seq, r1.state.moveSeq);
assert.ok(r1.state.moveSeq >= 1);

// 6. Ending the turn straight from ENCOUNTER/CARD/WAIT_END must work (old stuck-turn bug)
const phaseBeforeEnd = r1.state.phase;
const e1 = await game(p1.token, matchId, 'end_turn');
assert.equal(e1.state.currentTurnUid, p2.player.uid, `end_turn worked from phase ${phaseBeforeEnd}`);

// 7. P2 takes a loan, rolls, ends
const loan = await game(p2.token, matchId, 'take_loan', { principal: 20_000_000 });
assert.equal(loan.state.loans.length, 1);
assert.ok(loan.ledger.some((l) => l.action_type === 'LOAN_ISSUED'), 'ledger row written to Neon');
await game(p2.token, matchId, 'roll_dice');
let st = (await game(p2.token, matchId, 'end_turn')).state;

// 8. Each bot: bot_roll (visible move) then bot_finish (decision + hand-off)
for (const expected of ['Raka Pratama', 'Sari Melati']) {
  const cur = st.players.find((p) => p.uid === st.currentTurnUid);
  assert.equal(cur.name, expected, `turn passed to ${expected}`);
  assert.equal(st.phase, 'WAIT_ROLL');

  const rolled = (await game(p1.token, matchId, 'bot_roll')).state;
  assert.equal(rolled.currentTurnUid, cur.uid, 'bot_roll keeps the turn so the client can animate');
  assert.equal(rolled.lastMove.uid, cur.uid);
  assert.notEqual(rolled.phase, 'WAIT_ROLL');

  st = (await game(p1.token, matchId, 'bot_finish')).state;
  assert.notEqual(st.currentTurnUid, cur.uid, 'bot_finish hands the turn on');

  // Duplicate bot_finish must be a no-op (must not skip the next player's roll)
  const dup = (await game(p1.token, matchId, 'bot_finish')).state;
  assert.equal(dup.currentTurnUid, st.currentTurnUid);
  assert.equal(dup.phase, st.phase);
}

// 9. Back to P1, round 2
assert.equal(st.currentTurnUid, p1.player.uid, 'full round returned to human host');
assert.equal(st.turnNumber, 2);
assert.equal(st.phase, 'WAIT_ROLL');

console.log('LIVE_E2E_PASSED', {
  base: BASE,
  matchId,
  roomCode: created.roomCode,
  bots: botNames,
  feedTop: st.feed.slice(0, 3),
});
