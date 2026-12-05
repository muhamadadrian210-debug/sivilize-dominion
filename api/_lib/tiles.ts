export type TileCategory =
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

export type ColorGroup =
  | 'NONE'
  | 'SEA_VIOLET'
  | 'SEA_CYAN'
  | 'EAST_ROSE'
  | 'EAST_AMBER'
  | 'EURO_GOLD'
  | 'EURO_EMERALD'
  | 'NA_SAPPHIRE'
  | 'PRIME_GOLD'
  | 'TRANSIT'
  | 'UTILITY';

export interface WorldTile {
  index: number;
  name: string;
  short: string;
  country: string;
  countryCode: string;
  category: TileCategory;
  group: ColorGroup;
  price: number;
  rent: number;
  biome: 'COASTAL_SAVANNA' | 'MEGACITY' | 'ALPINE';
  currency: string;
  rate: number;
}

export const GLOBAL_TILES: WorldTile[] = [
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

export const CHANCE_CARDS = [
  { title: 'Suez Canal Freight Surge', desc: 'Maritime freight capacity spikes across global lanes. Collect $180,000 sovereign trade dividend.', cashDelta: 180000, moveTo: -1 },
  { title: 'Semiconductor Yield Boom', desc: 'East Asian chip foundries report record margins. Collect $220,000 IP dividend.', cashDelta: 220000, moveTo: -1 },
  { title: 'Tourism Corridor Mandate: NTT', desc: 'Priority executive flight to Nusa Tenggara Timur luxury eco-sanctuary.', cashDelta: 45000, moveTo: 3 },
  { title: 'Reserve Liquidity Adjustment', desc: 'Central Clearing raises capital reserve floor. Pay $110,000 settlement.', cashDelta: -110000, moveTo: -1 },
  { title: 'Jakarta Capital Summit', desc: 'Fly directly to Jakarta SCBD. Pass Start grants $200,000 treasury allowance.', cashDelta: 0, moveTo: 1 },
  { title: 'Sovereign Patent Victory', desc: 'International Arbitration Tribunal awards your conglomerate $160,000.', cashDelta: 160000, moveTo: -1 },
];

export const TREASURY_CARDS = [
  { title: 'Central Vault Bullion Dividend', desc: 'Quarterly gold reserve yield matures cleanly. Collect $240,000.', cashDelta: 240000 },
  { title: 'Heritage Architecture Grant', desc: 'Regional urban preservation fund releases $150,000 stimulus.', cashDelta: 150000 },
  { title: 'Cross-Border Customs Rebate', desc: 'Zurich Clearing refunds $120,000 overpaid transit duties.', cashDelta: 120000 },
  { title: 'Emergency Compliance Audit Fine', desc: 'Cross-border ledger discrepancy triggers $100,000 penalty.', cashDelta: -100000 },
  { title: 'ESG Sovereign Infrastructure Bond', desc: 'Green maritime corridor bond delivers $190,000 coupon.', cashDelta: 190000 },
];

export const WORLD_EVENTS = [
  { name: 'Global Market Equilibrium', rentMult: 1.0, desc: 'Standard sovereign property yields across all hubs.' },
  { name: 'Asia-Pacific Tourism Boom', rentMult: 1.25, desc: 'All regional rental yields elevated by +25%.' },
  { name: 'Reserve Rate Tightening', rentMult: 0.85, desc: 'Tight liquidity temporarily moderates rental yields (-15%).' },
  { name: 'Sovereign Capital Surge', rentMult: 1.40, desc: 'Institutional inflows boost global property yields by +40%.' },
];

export const GROUP_HEX: Record<ColorGroup, string> = {
  NONE: '#D4AF37',
  SEA_VIOLET: '#8B5CF6',
  SEA_CYAN: '#06B6D4',
  EAST_ROSE: '#EC4899',
  EAST_AMBER: '#F97316',
  EURO_GOLD: '#EAB308',
  EURO_EMERALD: '#10B981',
  NA_SAPPHIRE: '#3B82F6',
  PRIME_GOLD: '#D4AF37',
  TRANSIT: '#94A3B8',
  UTILITY: '#F3E5AB',
};
