import { neon } from '@neondatabase/serverless';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'node:crypto';

export interface PlayerProfile {
  uid: string;
  name: string;
  country: string;
  flag_code: string;
  mmr: number;
  wins: number;
  matches: number;
  crowns: number;
  equipped_pawn: string;
  equipped_dice: string;
  equipped_board: string;
  unlocked_items: string[];
}

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL environment variable is required.');
  }
  return neon(url);
}

export function hashToken(token: string): string {
  const secret = process.env.DOMINION_AUTH_SECRET;
  if (!secret) {
    throw new Error('DOMINION_AUTH_SECRET environment variable is required.');
  }
  return crypto.createHmac('sha256', secret).update(token).digest('hex');
}

export function setCorsAndNoCache(res: VercelResponse): void {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

export async function authenticatePlayer(req: VercelRequest): Promise<PlayerProfile | null> {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (token.length < 16 || token.length > 256) return null;

  const tokenHash = hashToken(token);
  const sql = getSql();
  const rows = await sql`
    SELECT uid, name, country, flag_code, mmr, wins, matches, crowns,
           equipped_pawn, equipped_dice, equipped_board, unlocked_items
    FROM dom_players
    WHERE token_hash = ${tokenHash}
    LIMIT 1
  `;
  if (!rows.length) return null;
  const r = rows[0] as Record<string, unknown>;
  return {
    uid: String(r.uid),
    name: String(r.name),
    country: String(r.country),
    flag_code: String(r.flag_code),
    mmr: Number(r.mmr),
    wins: Number(r.wins),
    matches: Number(r.matches),
    crowns: Number(r.crowns),
    equipped_pawn: String(r.equipped_pawn),
    equipped_dice: String(r.equipped_dice),
    equipped_board: String(r.equipped_board),
    unlocked_items: Array.isArray(r.unlocked_items) ? (r.unlocked_items as string[]) : ['eagle', 'obsidian_gold', 'walnut_obsidian'],
  };
}
