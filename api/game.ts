import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authenticatePlayer, getSql, setCorsAndNoCache } from './_lib/db.js';
import {
  buyCurrentProperty,
  endTurnAndStep,
  issueBankLoan,
  passEncounter,
  placeAuctionBid,
  proposeTrade,
  respondTrade,
  rollDiceAndMove,
  runBotFinish,
  runBotRoll,
  runBotStep,
  settleAuction,
  startAuction,
  upgradeProperty,
  type AuditLogEntry,
  type MatchState,
} from './_lib/rules.js';

async function appendAuditLogs(matchId: string, logs: AuditLogEntry[]) {
  if (!logs.length) return;
  const sql = getSql();
  for (const log of logs) {
    await sql`
      INSERT INTO dom_transactions (match_id, turn_number, actor_uid, actor_name, action_type, property_name, amount, summary)
      VALUES (${matchId}, ${log.turnNumber}, ${log.actorUid}, ${log.actorName}, ${log.actionType}, ${log.propertyName}, ${log.amount}, ${log.summary})
    `;
  }
}

async function applyWinnerRewardsIfFinished(state: MatchState) {
  if (state.status !== 'FINISHED' || !state.winnerUid) return;
  const sql = getSql();
  for (const p of state.players) {
    if (p.isBot) continue;
    const isWin = p.uid === state.winnerUid;
    await sql`
      UPDATE dom_players
      SET mmr = GREATEST(800, mmr + ${isWin ? 35 : -15}),
          wins = wins + ${isWin ? 1 : 0},
          matches = matches + 1,
          crowns = crowns + ${isWin ? 250 : 60}
      WHERE uid = ${p.uid}
    `;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsAndNoCache(res);
  try {
    const sql = getSql();

    if (req.method === 'GET') {
      const matchId = String(req.query.matchId ?? '');
      if (!matchId) return res.status(400).json({ error: 'matchId required' });

      const rows = await sql`SELECT id, version, status, state FROM dom_matches WHERE id = ${matchId} LIMIT 1`;
      if (!rows.length) return res.status(404).json({ error: 'Match not found' });

      const row = rows[0] as { id: string; version: number; status: string; state: MatchState };
      const state = row.state;
      let version = row.version;

      if (state.phase === 'AUCTION' && state.activeAuction && Date.now() >= state.activeAuction.expiresAtMs) {
        const logs: AuditLogEntry[] = [];
        settleAuction(state, logs);
        const upd = await sql`
          UPDATE dom_matches
          SET state = ${JSON.stringify(state)}::jsonb, version = ${version + 1}, status = ${state.status}, updated_at = now()
          WHERE id = ${matchId} AND version = ${version}
          RETURNING version
        `;
        if (upd.length > 0) {
          version += 1;
          await appendAuditLogs(matchId, logs);
        }
      }

      const ledger = await sql`
        SELECT id, turn_number, actor_name, action_type, property_name, amount, summary, created_at
        FROM dom_transactions
        WHERE match_id = ${matchId}
        ORDER BY id DESC
        LIMIT 25
      `;
      return res.status(200).json({ version, state, ledger });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const player = await authenticatePlayer(req);
    if (!player) return res.status(401).json({ error: 'Unauthorized session' });

    const body = (req.body ?? {}) as Record<string, unknown>;
    const matchId = String(body.matchId ?? '');
    const action = String(body.action ?? '');
    if (!matchId || !action) return res.status(400).json({ error: 'matchId and action are required.' });

    const rows = await sql`SELECT id, version, state FROM dom_matches WHERE id = ${matchId} LIMIT 1`;
    if (!rows.length) return res.status(404).json({ error: 'Match not found.' });

    const row = rows[0] as { id: string; version: number; state: MatchState };
    const state = row.state;
    const isSeated = state.players.some((p) => p.uid === player.uid);
    if (!isSeated) return res.status(403).json({ error: 'Not a participant in this match.' });

    const prevStatus = state.status;
    const logs: AuditLogEntry[] = [];

    switch (action) {
      case 'roll_dice':
        rollDiceAndMove(state, player.uid, logs);
        break;
      case 'buy_property':
        buyCurrentProperty(state, player.uid, logs);
        break;
      case 'upgrade_property':
        upgradeProperty(state, player.uid, Number(body.tileIdx ?? state.players.find((p) => p.uid === player.uid)?.position ?? 0), logs);
        break;
      case 'pass_encounter':
        passEncounter(state, player.uid);
        break;
      case 'start_auction':
        startAuction(state, player.uid, logs);
        break;
      case 'place_bid':
        placeAuctionBid(state, player.uid, Number(body.increment ?? 0), logs);
        break;
      case 'settle_auction':
        settleAuction(state, logs);
        break;
      case 'ack_card':
        if (state.currentTurnUid === player.uid && state.phase === 'CARD') state.phase = 'WAIT_END';
        break;
      case 'propose_trade':
        proposeTrade(state, player.uid, String(body.toUid ?? ''), Number(body.offerCash ?? 0), Number(body.requestTileIdx ?? -1), logs);
        break;
      case 'respond_trade':
        respondTrade(state, player.uid, Boolean(body.accept), logs);
        break;
      case 'take_loan':
        issueBankLoan(state, player.uid, Number(body.principal ?? 20_000_000), logs);
        break;
      case 'end_turn':
        endTurnAndStep(state, player.uid, logs);
        break;
      case 'bot_roll':
        runBotRoll(state, logs);
        break;
      case 'bot_finish':
        runBotFinish(state, logs);
        break;
      case 'step_bot':
        runBotStep(state, logs);
        break;
      default:
        return res.status(400).json({ error: `Unsupported action: ${action}` });
    }

    const nextVer = row.version + 1;
    const upd = await sql`
      UPDATE dom_matches
      SET state = ${JSON.stringify(state)}::jsonb, version = ${nextVer}, status = ${state.status}, updated_at = now()
      WHERE id = ${matchId} AND version = ${row.version}
      RETURNING version
    `;
    if (!upd.length) {
      return res.status(409).json({ error: 'Concurrent state update detected; retry.' });
    }

    await appendAuditLogs(matchId, logs);
    if (prevStatus !== 'FINISHED' && state.status === 'FINISHED') {
      await applyWinnerRewardsIfFinished(state);
    }

    const ledger = await sql`
      SELECT id, turn_number, actor_name, action_type, property_name, amount, summary, created_at
      FROM dom_transactions
      WHERE match_id = ${matchId}
      ORDER BY id DESC
      LIMIT 25
    `;

    return res.status(200).json({ version: nextVer, state, ledger });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Game engine error';
    return res.status(400).json({ error: msg });
  }
}
