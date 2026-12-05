import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'node:crypto';
import { authenticatePlayer, getSql, hashToken, setCorsAndNoCache } from './_lib/db.js';

const COSMETIC_COSTS: Record<string, { type: 'pawn' | 'dice' | 'board'; cost: number }> = {
  eagle: { type: 'pawn', cost: 0 },
  vessel: { type: 'pawn', cost: 400 },
  obelisk: { type: 'pawn', cost: 600 },
  locomotive: { type: 'pawn', cost: 800 },
  obsidian_gold: { type: 'dice', cost: 0 },
  royal_ivory: { type: 'dice', cost: 500 },
  walnut_obsidian: { type: 'board', cost: 0 },
  imperial_emerald: { type: 'board', cost: 750 },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsAndNoCache(res);
  try {
    const sql = getSql();

    if (req.method === 'GET') {
      const player = await authenticatePlayer(req);
      const leaderboard = await sql`
        SELECT uid, name, country, flag_code, mmr, wins, matches, crowns
        FROM dom_players
        ORDER BY mmr DESC, wins DESC
        LIMIT 12
      `;
      return res.status(200).json({ player, leaderboard });
    }

    if (req.method === 'POST') {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const action = String(body.action ?? 'init');

      if (action === 'init') {
        const existing = await authenticatePlayer(req);
        if (existing) {
          return res.status(200).json({ player: existing });
        }
        const rawName = String(body.name ?? 'SovereignPlayer').trim().slice(0, 24) || 'SovereignPlayer';
        const country = String(body.country ?? 'Indonesia').trim().slice(0, 28) || 'Indonesia';
        const flagCode = String(body.flagCode ?? 'ID').trim().slice(0, 3).toUpperCase() || 'ID';
        const uid = `sv_${crypto.randomBytes(8).toString('hex')}`;
        const token = crypto.randomBytes(24).toString('hex');
        const tokenHash = hashToken(token);

        const rows = await sql`
          INSERT INTO dom_players (uid, token_hash, name, country, flag_code)
          VALUES (${uid}, ${tokenHash}, ${rawName}, ${country}, ${flagCode})
          RETURNING uid, name, country, flag_code, mmr, wins, matches, crowns,
                    equipped_pawn, equipped_dice, equipped_board, unlocked_items
        `;
        return res.status(200).json({ player: rows[0], token });
      }

      const player = await authenticatePlayer(req);
      if (!player) return res.status(401).json({ error: 'Unauthorized session' });

      if (action === 'update_profile') {
        const name = String(body.name ?? player.name).trim().slice(0, 24) || player.name;
        const flagCode = String(body.flagCode ?? player.flag_code).trim().slice(0, 3).toUpperCase() || player.flag_code;
        const country = String(body.country ?? player.country).trim().slice(0, 28) || player.country;
        const rows = await sql`
          UPDATE dom_players
          SET name = ${name}, flag_code = ${flagCode}, country = ${country}
          WHERE uid = ${player.uid}
          RETURNING uid, name, country, flag_code, mmr, wins, matches, crowns,
                    equipped_pawn, equipped_dice, equipped_board, unlocked_items
        `;
        return res.status(200).json({ player: rows[0] });
      }

      if (action === 'unlock_or_equip') {
        const itemId = String(body.itemId ?? '');
        const spec = COSMETIC_COSTS[itemId];
        if (!spec) return res.status(400).json({ error: 'Unknown cosmetic item.' });

        const unlocked = new Set(player.unlocked_items);
        let nextCrowns = player.crowns;
        if (!unlocked.has(itemId)) {
          if (player.crowns < spec.cost) return res.status(400).json({ error: 'Not enough Sovereign Crowns.' });
          nextCrowns -= spec.cost;
          unlocked.add(itemId);
        }
        const equippedPawn = spec.type === 'pawn' ? itemId : player.equipped_pawn;
        const equippedDice = spec.type === 'dice' ? itemId : player.equipped_dice;
        const equippedBoard = spec.type === 'board' ? itemId : player.equipped_board;
        const unlockedJson = JSON.stringify(Array.from(unlocked));

        const rows = await sql`
          UPDATE dom_players
          SET crowns = ${nextCrowns},
              unlocked_items = ${unlockedJson}::jsonb,
              equipped_pawn = ${equippedPawn},
              equipped_dice = ${equippedDice},
              equipped_board = ${equippedBoard}
          WHERE uid = ${player.uid}
          RETURNING uid, name, country, flag_code, mmr, wins, matches, crowns,
                    equipped_pawn, equipped_dice, equipped_board, unlocked_items
        `;
        return res.status(200).json({ player: rows[0] });
      }

      return res.status(400).json({ error: 'Invalid session action.' });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Session error';
    return res.status(500).json({ error: msg });
  }
}
