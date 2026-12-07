import type { MatchState } from '../../api/_lib/rules';
import type { ArenaTier, LedgerItem, OnlinePlayerProfile } from './types';

const TOKEN_KEY = 'sivilize_dominion_token_v2';

function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function setToken(t: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, t);
  } catch {
    // ignore storage restriction
  }
}

async function reqJson<T>(url: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const resp = await fetch(url, { ...init, headers });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(String((data as { error?: string }).error || `Request failed (${resp.status})`));
  }
  return data as T;
}

export async function initOrLoadSession(name?: string): Promise<{ player: OnlinePlayerProfile; leaderboard: OnlinePlayerProfile[] }> {
  const postRes = await reqJson<{ player: OnlinePlayerProfile; token?: string }>('/api/session', {
    method: 'POST',
    body: JSON.stringify({ action: 'init', name }),
  });
  if (postRes.token) setToken(postRes.token);
  const getRes = await reqJson<{ player: OnlinePlayerProfile; leaderboard: OnlinePlayerProfile[] }>('/api/session');
  return { player: getRes.player ?? postRes.player, leaderboard: getRes.leaderboard ?? [] };
}

export async function equipCosmetic(itemId: string): Promise<OnlinePlayerProfile> {
  const res = await reqJson<{ player: OnlinePlayerProfile }>('/api/session', {
    method: 'POST',
    body: JSON.stringify({ action: 'unlock_or_equip', itemId }),
  });
  return res.player;
}

export async function updateProfileName(name: string, domisili?: string): Promise<OnlinePlayerProfile> {
  const res = await reqJson<{ player: OnlinePlayerProfile }>('/api/session', {
    method: 'POST',
    body: JSON.stringify({ action: 'update_profile', name, country: domisili }),
  });
  return res.player;
}

export async function fetchOpenRooms(): Promise<Array<{ id: string; room_code: string; player_count: number; host_name: string; arena?: string }>> {
  const res = await reqJson<{ openRooms: Array<{ id: string; room_code: string; player_count: number; host_name: string; arena?: string }> }>('/api/matchmaking');
  return res.openRooms ?? [];
}

export async function matchmakingAction(
  action: 'quick_match' | 'create_room' | 'join_room' | 'start_or_fill',
  payload?: { roomCode?: string; matchId?: string; arena?: ArenaTier; domisili?: string }
): Promise<{ matchId: string; roomCode: string; version: number; state: MatchState }> {
  return reqJson('/api/matchmaking', {
    method: 'POST',
    body: JSON.stringify({ action, ...payload }),
  });
}

export async function fetchMatchState(matchId: string): Promise<{ version: number; state: MatchState; ledger: LedgerItem[] }> {
  return reqJson(`/api/game?matchId=${encodeURIComponent(matchId)}`);
}

export async function postGameAction(
  matchId: string,
  action: string,
  payload?: Record<string, unknown>
): Promise<{ version: number; state: MatchState; ledger: LedgerItem[] }> {
  return reqJson('/api/game', {
    method: 'POST',
    body: JSON.stringify({ matchId, action, ...payload }),
  });
}
