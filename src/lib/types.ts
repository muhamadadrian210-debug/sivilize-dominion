export {
  ARENA_META,
  ARENA_TILES,
  formatMoney,
  formatShortPrice,
  getArenaTiles,
  GLOBAL_TILES,
  GROUP_HEX,
  INDONESIA_TILES,
  KELURAHAN_OPTIONS,
  NTT_TILES,
  type ArenaTier,
  type DioramaType,
  type KelurahanOption,
  type WorldTile as ClientWorldTile,
} from '../../api/_lib/tiles';

export type ScreenView =
  | 'MENU'
  | 'LOBBY'
  | 'BOARD'
  | 'ENCOUNTER'
  | 'AUCTION'
  | 'TRADE'
  | 'VAULT'
  | 'TOURNAMENT';

export interface OnlinePlayerProfile {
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

export interface LedgerItem {
  id: number;
  turn_number: number;
  actor_name: string;
  action_type: string;
  property_name: string | null;
  amount: number;
  summary: string;
  created_at: string;
}
