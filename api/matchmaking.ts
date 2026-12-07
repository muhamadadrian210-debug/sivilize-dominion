import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'node:crypto';
import { authenticatePlayer, getSql, setCorsAndNoCache } from './_lib/db.js';
import { addHumanToMatch, createInitialMatchState, fillAiAndStart, type MatchState } from './_lib/rules.js';
import { KELURAHAN_OPTIONS, type ArenaTier } from './_lib/tiles.js';

function genRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'DOM-';
  for (let i = 0; i < 4; i++) {
    out += chars[crypto.randomInt(0, chars.length)];
  }
  return out;
}

function parseArena(v: unknown): ArenaTier {
  if (v === 'INDONESIA' || v === 'GLOBAL') return v;
  return 'NTT';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsAndNoCache(res);
  try {
    const sql = getSql();

    if (req.method === 'GET') {
      const openRooms = await sql`
        SELECT id, room_code, status, version, updated_at,
               jsonb_array_length(state->'players') AS player_count,
               state->'players'->0->>'name' AS host_name,
               COALESCE(state->>'arena', 'NTT') AS arena
        FROM dom_matches
        WHERE status = 'WAITING' AND updated_at > now() - interval '30 minutes'
        ORDER BY updated_at DESC
        LIMIT 8
      `;
      return res.status(200).json({ openRooms });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const player = await authenticatePlayer(req);
    if (!player) return res.status(401).json({ error: 'Missing valid Sovereign Bearer token.' });

    const body = (req.body ?? {}) as Record<string, unknown>;
    const action = String(body.action ?? 'quick_match');
    const arena = parseArena(body.arena);
    const domisili = String(body.domisili ?? 'Fatululi').trim().slice(0, 32) || 'Fatululi';
    const kelOpt = KELURAHAN_OPTIONS.find((k) => k.id === domisili);

    const hostInfo = {
      uid: player.uid,
      name: player.name,
      domisili: kelOpt ? kelOpt.label : domisili,
      countryCode: kelOpt ? kelOpt.code : player.flag_code,
      mmr: player.mmr,
      pawn: player.equipped_pawn,
      arena,
    };

    if (action === 'quick_match') {
      const waiting = await sql`
        SELECT id, version, state FROM dom_matches
        WHERE status = 'WAITING'
          AND COALESCE(state->>'arena', 'NTT') = ${arena}
          AND updated_at > now() - interval '15 minutes'
        ORDER BY updated_at ASC
        LIMIT 1
      `;
      if (waiting.length > 0) {
        const row = waiting[0] as { id: string; version: number; state: MatchState };
        const st = row.state;
        if (addHumanToMatch(st, hostInfo)) {
          const nextVer = row.version + 1;
          await sql`
            UPDATE dom_matches
            SET state = ${JSON.stringify(st)}::jsonb, version = ${nextVer}, updated_at = now()
            WHERE id = ${row.id}
          `;
          return res.status(200).json({ matchId: row.id, roomCode: st.roomCode, version: nextVer, state: st });
        }
      }
    }

    if (action === 'create_room' || action === 'quick_match') {
      const matchId = `m_${crypto.randomBytes(6).toString('hex')}`;
      const roomCode = genRoomCode();
      const st = createInitialMatchState(matchId, roomCode, hostInfo);
      await sql`
        INSERT INTO dom_matches (id, room_code, status, version, host_uid, state)
        VALUES (${matchId}, ${roomCode}, 'WAITING', 1, ${player.uid}, ${JSON.stringify(st)}::jsonb)
      `;
      return res.status(200).json({ matchId, roomCode, version: 1, state: st });
    }

    if (action === 'join_room') {
      const code = String(body.roomCode ?? '').trim().toUpperCase();
      if (!code) return res.status(400).json({ error: 'Room code is required.' });
      const found = await sql`
        SELECT id, version, state FROM dom_matches
        WHERE room_code = ${code}
        LIMIT 1
      `;
      if (!found.length) return res.status(404).json({ error: `Ruang ${code} tidak ditemukan.` });
      const row = found[0] as { id: string; version: number; state: MatchState };
      const st = row.state;
      if (!addHumanToMatch(st, hostInfo)) {
        return res.status(409).json({ error: 'Ruang sudah penuh atau pertandingan sudah berjalan.' });
      }
      const nextVer = row.version + 1;
      await sql`
        UPDATE dom_matches
        SET state = ${JSON.stringify(st)}::jsonb, version = ${nextVer}, updated_at = now()
        WHERE id = ${row.id}
      `;
      return res.status(200).json({ matchId: row.id, roomCode: st.roomCode, version: nextVer, state: st });
    }

    if (action === 'start_or_fill') {
      const matchId = String(body.matchId ?? '');
      const rows = await sql`SELECT id, version, host_uid, state FROM dom_matches WHERE id = ${matchId} LIMIT 1`;
      if (!rows.length) return res.status(404).json({ error: 'Match not found.' });
      const row = rows[0] as { id: string; version: number; host_uid: string; state: MatchState };
      const st = row.state;
      if (!st.players.some((p) => p.uid === player.uid)) {
        return res.status(403).json({ error: 'Anda tidak terdaftar dalam ruang ini.' });
      }
      fillAiAndStart(st);
      const nextVer = row.version + 1;
      await sql`
        UPDATE dom_matches
        SET status = 'ACTIVE', state = ${JSON.stringify(st)}::jsonb, version = ${nextVer}, updated_at = now()
        WHERE id = ${matchId}
      `;
      await sql`
        INSERT INTO dom_transactions (match_id, turn_number, actor_uid, actor_name, action_type, property_name, amount, summary)
        VALUES (${matchId}, 1, ${player.uid}, ${player.name}, 'MATCH_START', ${st.arena}, ${st.players[0]?.cash ?? 150000000}, ${'Pertandingan dimulai dengan ' + st.players.length + ' pemain di arena ' + st.arena})
      `;
      return res.status(200).json({ matchId, roomCode: st.roomCode, version: nextVer, state: st });
    }

    return res.status(400).json({ error: 'Unknown matchmaking action.' });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Matchmaking error';
    return res.status(500).json({ error: msg });
  }
}
