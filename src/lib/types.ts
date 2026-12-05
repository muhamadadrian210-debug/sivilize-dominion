export interface ClientWorldTile {
  index: number;
  name: string;
  short: string;
  country: string;
  countryCode: string;
  category:
    | 'CORNER_START'
    | 'CORNER_COURT'
    | 'CORNER_FREE_TRADE'
    | 'CORNER_ENFORCEMENT'
    | 'PROPERTY'
    | 'TRANSIT'
    | 'UTILITY'
    | 'CHANCE'
    | 'TREASURY'
    | 'TAX';
  group: string;
  price: number;
  rent: number;
  biome: 'COASTAL_SAVANNA' | 'MEGACITY' | 'ALPINE';
  currency: string;
  rate: number;
}

export const CLIENT_TILES: ClientWorldTile[] = [
  { index: 0, name: 'SOVEREIGN START', short: 'START', country: 'Global', countryCode: 'GLB', category: 'CORNER_START', group: 'NONE', price: 0, rent: 0, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 1, name: 'Jakarta (SCBD)', short: 'JAKARTA', country: 'Indonesia', countryCode: 'ID', category: 'PROPERTY', group: 'SEA_VIOLET', price: 220000, rent: 22000, biome: 'MEGACITY', currency: 'IDR', rate: 16200 },
  { index: 2, name: 'SOVEREIGN TREASURY', short: 'TREASURY', country: 'Global', countryCode: 'GLB', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 3, name: 'Nusa Tenggara Timur', short: 'NTT', country: 'Indonesia', countryCode: 'ID', category: 'PROPERTY', group: 'SEA_VIOLET', price: 280000, rent: 28000, biome: 'COASTAL_SAVANNA', currency: 'IDR', rate: 16200 },
  { index: 4, name: 'Maritime Customs Tax', short: 'TAX', country: 'Global', countryCode: 'GLB', category: 'TAX', group: 'NONE', price: 0, rent: 120000, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 5, name: 'Malacca Strait Transit', short: 'MALACCA', country: 'Singapore / ID', countryCode: 'SG', category: 'TRANSIT', group: 'TRANSIT', price: 200000, rent: 35000, biome: 'COASTAL_SAVANNA', currency: 'USD', rate: 1.0 },
  { index: 6, name: 'Singapore (Marina Bay)', short: 'SINGAPORE', country: 'Singapore', countryCode: 'SG', category: 'PROPERTY', group: 'SEA_CYAN', price: 340000, rent: 35000, biome: 'MEGACITY', currency: 'SGD', rate: 1.34 },
  { index: 7, name: 'GEOPOLITICAL CHANCE', short: 'CHANCE', country: 'Global', countryCode: 'GLB', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 8, name: 'Kuala Lumpur (KLCC)', short: 'KUALA LUMPUR', country: 'Malaysia', countryCode: 'MY', category: 'PROPERTY', group: 'SEA_CYAN', price: 320000, rent: 32000, biome: 'MEGACITY', currency: 'MYR', rate: 4.45 },
  { index: 9, name: 'Bangkok (Sukhumvit)', short: 'BANGKOK', country: 'Thailand', countryCode: 'TH', category: 'PROPERTY', group: 'SEA_CYAN', price: 300000, rent: 30000, biome: 'COASTAL_SAVANNA', currency: 'THB', rate: 34.5 },

  { index: 10, name: 'ARBITRATION COURT', short: 'COURT', country: 'Switzerland', countryCode: 'CH', category: 'CORNER_COURT', group: 'NONE', price: 0, rent: 0, biome: 'ALPINE', currency: 'CHF', rate: 0.88 },
  { index: 11, name: 'Tokyo (Shinjuku)', short: 'TOKYO', country: 'Japan', countryCode: 'JP', category: 'PROPERTY', group: 'EAST_ROSE', price: 420000, rent: 45000, biome: 'MEGACITY', currency: 'JPY', rate: 152 },
  { index: 12, name: 'Pacific Fiber Utility', short: 'FIBER GRID', country: 'Global', countryCode: 'GLB', category: 'UTILITY', group: 'UTILITY', price: 180000, rent: 22000, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 13, name: 'Osaka (Umeda)', short: 'OSAKA', country: 'Japan', countryCode: 'JP', category: 'PROPERTY', group: 'EAST_ROSE', price: 380000, rent: 39000, biome: 'MEGACITY', currency: 'JPY', rate: 152 },
  { index: 14, name: 'Seoul (Gangnam)', short: 'SEOUL', country: 'South Korea', countryCode: 'KR', category: 'PROPERTY', group: 'EAST_ROSE', price: 400000, rent: 42000, biome: 'MEGACITY', currency: 'KRW', rate: 1380 },
  { index: 15, name: 'Shinkansen Corridor', short: 'SHINKANSEN', country: 'Japan', countryCode: 'JP', category: 'TRANSIT', group: 'TRANSIT', price: 200000, rent: 35000, biome: 'MEGACITY', currency: 'JPY', rate: 152 },
  { index: 16, name: 'Shanghai (Lujiazui)', short: 'SHANGHAI', country: 'China', countryCode: 'CN', category: 'PROPERTY', group: 'EAST_AMBER', price: 460000, rent: 48000, biome: 'MEGACITY', currency: 'CNY', rate: 7.22 },
  { index: 17, name: 'SOVEREIGN TREASURY', short: 'TREASURY', country: 'Global', countryCode: 'GLB', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 18, name: 'Beijing (Chaoyang)', short: 'BEIJING', country: 'China', countryCode: 'CN', category: 'PROPERTY', group: 'EAST_AMBER', price: 450000, rent: 47000, biome: 'MEGACITY', currency: 'CNY', rate: 7.22 },
  { index: 19, name: 'Hong Kong (Central)', short: 'HONG KONG', country: 'Hong Kong', countryCode: 'HK', category: 'PROPERTY', group: 'EAST_AMBER', price: 480000, rent: 50000, biome: 'MEGACITY', currency: 'HKD', rate: 7.80 },

  { index: 20, name: 'FREE TRADE CONCOURSE', short: 'FREE TRADE', country: 'Global', countryCode: 'GLB', category: 'CORNER_FREE_TRADE', group: 'NONE', price: 0, rent: 0, biome: 'ALPINE', currency: 'USD', rate: 1.0 },
  { index: 21, name: 'Zurich (Paradeplatz)', short: 'ZURICH', country: 'Switzerland', countryCode: 'CH', category: 'PROPERTY', group: 'EURO_GOLD', price: 520000, rent: 55000, biome: 'ALPINE', currency: 'CHF', rate: 0.88 },
  { index: 22, name: 'GEOPOLITICAL CHANCE', short: 'CHANCE', country: 'Global', countryCode: 'GLB', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, biome: 'ALPINE', currency: 'USD', rate: 1.0 },
  { index: 23, name: 'Frankfurt (Mainhattan)', short: 'FRANKFURT', country: 'Germany', countryCode: 'DE', category: 'PROPERTY', group: 'EURO_GOLD', price: 490000, rent: 50000, biome: 'ALPINE', currency: 'EUR', rate: 0.92 },
  { index: 24, name: 'London (Mayfair)', short: 'LONDON', country: 'United Kingdom', countryCode: 'GB', category: 'PROPERTY', group: 'EURO_GOLD', price: 560000, rent: 58000, biome: 'ALPINE', currency: 'GBP', rate: 0.79 },
  { index: 25, name: 'Eurostar Rail Hub', short: 'EUROSTAR', country: 'Europe', countryCode: 'EU', category: 'TRANSIT', group: 'TRANSIT', price: 200000, rent: 35000, biome: 'ALPINE', currency: 'EUR', rate: 0.92 },
  { index: 26, name: 'Paris (Champs-Elysees)', short: 'PARIS', country: 'France', countryCode: 'FR', category: 'PROPERTY', group: 'EURO_EMERALD', price: 540000, rent: 56000, biome: 'ALPINE', currency: 'EUR', rate: 0.92 },
  { index: 27, name: 'Amsterdam (Zuidas)', short: 'AMSTERDAM', country: 'Netherlands', countryCode: 'NL', category: 'PROPERTY', group: 'EURO_EMERALD', price: 480000, rent: 49000, biome: 'ALPINE', currency: 'EUR', rate: 0.92 },
  { index: 28, name: 'Global Energy Grid', short: 'ENERGY GRID', country: 'Global', countryCode: 'GLB', category: 'UTILITY', group: 'UTILITY', price: 180000, rent: 22000, biome: 'ALPINE', currency: 'USD', rate: 1.0 },
  { index: 29, name: 'Berlin (Potsdamer)', short: 'BERLIN', country: 'Germany', countryCode: 'DE', category: 'PROPERTY', group: 'EURO_EMERALD', price: 470000, rent: 48000, biome: 'ALPINE', currency: 'EUR', rate: 0.92 },

  { index: 30, name: 'SOVEREIGN AUDIT FREEZE', short: 'AUDIT', country: 'Global', countryCode: 'GLB', category: 'CORNER_ENFORCEMENT', group: 'NONE', price: 0, rent: 0, biome: 'ALPINE', currency: 'USD', rate: 1.0 },
  { index: 31, name: 'San Francisco (Bay)', short: 'SAN FRAN', country: 'United States', countryCode: 'US', category: 'PROPERTY', group: 'NA_SAPPHIRE', price: 620000, rent: 65000, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 32, name: 'Toronto (Bay Street)', short: 'TORONTO', country: 'Canada', countryCode: 'CA', category: 'PROPERTY', group: 'NA_SAPPHIRE', price: 530000, rent: 54000, biome: 'MEGACITY', currency: 'CAD', rate: 1.38 },
  { index: 33, name: 'SOVEREIGN TREASURY', short: 'TREASURY', country: 'Global', countryCode: 'GLB', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 34, name: 'Chicago (Loop)', short: 'CHICAGO', country: 'United States', countryCode: 'US', category: 'PROPERTY', group: 'NA_SAPPHIRE', price: 560000, rent: 58000, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 35, name: 'Panama Canal Hub', short: 'PANAMA HUB', country: 'Panama', countryCode: 'PA', category: 'TRANSIT', group: 'TRANSIT', price: 200000, rent: 35000, biome: 'COASTAL_SAVANNA', currency: 'USD', rate: 1.0 },
  { index: 36, name: 'GEOPOLITICAL CHANCE', short: 'CHANCE', country: 'Global', countryCode: 'GLB', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 37, name: 'New York (Wall Street)', short: 'WALL STREET', country: 'United States', countryCode: 'US', category: 'PROPERTY', group: 'PRIME_GOLD', price: 700000, rent: 75000, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 38, name: 'Sovereign Wealth Levy', short: 'WEALTH LEVY', country: 'Global', countryCode: 'GLB', category: 'TAX', group: 'NONE', price: 0, rent: 180000, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
  { index: 39, name: 'Manhattan (5th Ave)', short: '5TH AVENUE', country: 'United States', countryCode: 'US', category: 'PROPERTY', group: 'PRIME_GOLD', price: 800000, rent: 90000, biome: 'MEGACITY', currency: 'USD', rate: 1.0 },
];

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

export function formatUsd(amount: number): string {
  const neg = amount < 0;
  const formatted = Math.abs(Math.round(amount)).toLocaleString('en-US');
  return `${neg ? '-$' : '$'}${formatted}`;
}

export function formatLocal(usd: number, code: string, rate: number): string {
  if (!code || code === 'USD' || rate <= 0) return formatUsd(usd);
  return `${code} ${Math.round(usd * rate).toLocaleString('en-US')}`;
}
