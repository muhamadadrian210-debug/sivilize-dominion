export type ArenaTier = 'NTT' | 'INDONESIA' | 'GLOBAL';

export type DioramaType =
  | 'KUPANG_URBAN'
  | 'BAJO_HARBOR'
  | 'KOMODO_ISLAND'
  | 'SUMBA_SAVANNA'
  | 'FLORES_VOLCANO'
  | 'INFRA_TRANSIT'
  | 'METROPOLIS'
  | 'HERITAGE_HIGHLAND';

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
  | 'KUPANG_TERRACOTTA'
  | 'TIMOR_OCHRE'
  | 'ROTE_ALOR_TEAL'
  | 'SUMBA_SAVANNA'
  | 'FLORES_EMERALD'
  | 'NGADA_INDIGO'
  | 'KOMODO_CRIMSON'
  | 'BAJO_GOLD'
  | 'TRANSIT'
  | 'UTILITY';

export interface WorldTile {
  index: number;
  name: string;
  short: string;
  region: string;
  regionCode: string;
  category: TileCategory;
  group: ColorGroup;
  price: number;
  rent: number;
  diorama: DioramaType;
  biome: 'COASTAL_SAVANNA' | 'MEGACITY' | 'ALPINE';
  currency: 'IDR' | 'USD';
}

export interface KelurahanOption {
  id: string;
  label: string;
  kota: string;
  code: string;
}

export const KELURAHAN_OPTIONS: KelurahanOption[] = [
  { id: 'Fatululi', label: 'Kel. Fatululi (Kupang)', kota: 'Kota Kupang, NTT', code: 'FTL' },
  { id: 'Oebobo', label: 'Kel. Oebobo (Kupang)', kota: 'Kota Kupang, NTT', code: 'OBB' },
  { id: 'Naikolan', label: 'Kel. Naikolan (Kupang)', kota: 'Kota Kupang, NTT', code: 'NKL' },
  { id: 'Kelapa Lima', label: 'Kel. Kelapa Lima (Kupang)', kota: 'Kota Kupang, NTT', code: 'KLP' },
  { id: 'Oesapa', label: 'Kel. Oesapa (Kupang)', kota: 'Kota Kupang, NTT', code: 'OSP' },
  { id: 'Lasiana', label: 'Kel. Lasiana (Kupang)', kota: 'Kota Kupang, NTT', code: 'LSN' },
  { id: 'Labuan Bajo', label: 'Labuan Bajo (Mabar)', kota: 'Manggarai Barat, NTT', code: 'LBJ' },
  { id: 'Waingapu', label: 'Waingapu (Sumba Timur)', kota: 'Sumba Timur, NTT', code: 'WGP' },
];

export const ARENA_META: Record<
  ArenaTier,
  {
    title: string;
    subtitle: string;
    currency: 'IDR' | 'USD';
    startingCash: number;
    startBonus: number;
    utilityFactorSingle: number;
    utilityFactorPair: number;
  }
> = {
  NTT: {
    title: 'Arena 1: Kupang & Provinsi NTT',
    subtitle: 'Mulai dari tingkat kelurahan di Kota Kupang hingga Labuan Bajo dan Pulau Komodo',
    currency: 'IDR',
    startingCash: 150_000_000,
    startBonus: 20_000_000,
    utilityFactorSingle: 500_000,
    utilityFactorPair: 1_200_000,
  },
  INDONESIA: {
    title: 'Arena 2: Liga Nasional Nusantara',
    subtitle: 'Koridor ekonomi Indonesia dari Kupang, Denpasar, Surabaya, IKN hingga Jakarta SCBD',
    currency: 'IDR',
    startingCash: 250_000_000,
    startBonus: 30_000_000,
    utilityFactorSingle: 800_000,
    utilityFactorPair: 1_900_000,
  },
  GLOBAL: {
    title: 'Arena 3: Liga Global Dunia',
    subtitle: 'Pasar properti lintas negara di Tokyo, Shanghai, Zurich, London, dan New York',
    currency: 'USD',
    startingCash: 1_500_000,
    startBonus: 200_000,
    utilityFactorSingle: 4_500,
    utilityFactorPair: 11_000,
  },
};

export const NTT_TILES: WorldTile[] = [
  { index: 0, name: 'BALAI KOTA KUPANG (START)', short: 'START', region: 'Kota Kupang, NTT', regionCode: 'KPG', category: 'CORNER_START', group: 'NONE', price: 0, rent: 0, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 1, name: 'Kelurahan Fatululi', short: 'FATULULI', region: 'Kota Kupang, NTT', regionCode: 'FTL', category: 'PROPERTY', group: 'KUPANG_TERRACOTTA', price: 14_000_000, rent: 1_600_000, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 2, name: 'KAS DAERAH NTT', short: 'DANA UMUM', region: 'Provinsi NTT', regionCode: 'NTT', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 3, name: 'Kelurahan Oebobo', short: 'OEBOBO', region: 'Kota Kupang, NTT', regionCode: 'OBB', category: 'PROPERTY', group: 'KUPANG_TERRACOTTA', price: 16_000_000, rent: 1_900_000, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 4, name: 'Retribusi Tata Kota Kupang', short: 'PAJAK KOTA', region: 'Kota Kupang, NTT', regionCode: 'KPG', category: 'TAX', group: 'NONE', price: 0, rent: 8_000_000, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 5, name: 'Pelabuhan Tenau Kupang', short: 'TENAU', region: 'Kota Kupang, NTT', regionCode: 'TNU', category: 'TRANSIT', group: 'TRANSIT', price: 20_000_000, rent: 3_200_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 6, name: 'Kelurahan Naikolan', short: 'NAIKOLAN', region: 'Kota Kupang, NTT', regionCode: 'NKL', category: 'PROPERTY', group: 'TIMOR_OCHRE', price: 18_000_000, rent: 2_100_000, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 7, name: 'MANDAT KESEMPATAN', short: 'KESEMPATAN', region: 'Provinsi NTT', regionCode: 'NTT', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 8, name: 'Kelurahan Kelapa Lima', short: 'KELAPA LIMA', region: 'Kota Kupang, NTT', regionCode: 'KLP', category: 'PROPERTY', group: 'TIMOR_OCHRE', price: 20_000_000, rent: 2_400_000, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 9, name: 'Pantai Lasiana & Oesapa', short: 'LASIANA', region: 'Kota Kupang, NTT', regionCode: 'LSN', category: 'PROPERTY', group: 'TIMOR_OCHRE', price: 22_000_000, rent: 2_600_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },

  { index: 10, name: 'PENGADILAN NIAGA KUPANG', short: 'PENGADILAN', region: 'Kota Kupang, NTT', regionCode: 'KPG', category: 'CORNER_COURT', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'IDR' },
  { index: 11, name: 'Kota Soe (Timor Tengah Selatan)', short: 'KOTA SOE', region: 'TTS, NTT', regionCode: 'SOE', category: 'PROPERTY', group: 'ROTE_ALOR_TEAL', price: 24_000_000, rent: 2_800_000, diorama: 'FLORES_VOLCANO', biome: 'ALPINE', currency: 'IDR' },
  { index: 12, name: 'PLTS & Jaringan Listrik Timor', short: 'PLN TIMOR', region: 'Pulau Timor, NTT', regionCode: 'PLN', category: 'UTILITY', group: 'UTILITY', price: 18_000_000, rent: 2_200_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 13, name: 'Kefamenanu (Timor Tengah Utara)', short: 'KEFAMENANU', region: 'TTU, NTT', regionCode: 'KFM', category: 'PROPERTY', group: 'ROTE_ALOR_TEAL', price: 25_000_000, rent: 3_000_000, diorama: 'FLORES_VOLCANO', biome: 'ALPINE', currency: 'IDR' },
  { index: 14, name: 'Atambua Pos Lintas Batas', short: 'ATAMBUA', region: 'Belu, NTT', regionCode: 'ATB', category: 'PROPERTY', group: 'ROTE_ALOR_TEAL', price: 27_000_000, rent: 3_200_000, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 15, name: 'Bandara Internasional El Tari', short: 'EL TARI', region: 'Kota Kupang, NTT', regionCode: 'KOE', category: 'TRANSIT', group: 'TRANSIT', price: 20_000_000, rent: 3_200_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 16, name: 'Pantai Nembrala (Pulau Rote)', short: 'ROTE', region: 'Rote Ndao, NTT', regionCode: 'RTE', category: 'PROPERTY', group: 'SUMBA_SAVANNA', price: 30_000_000, rent: 3_500_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 17, name: 'KAS DAERAH NTT', short: 'DANA UMUM', region: 'Provinsi NTT', regionCode: 'NTT', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 18, name: 'Kalabahi & Taman Laut Alor', short: 'ALOR', region: 'Alor, NTT', regionCode: 'ALR', category: 'PROPERTY', group: 'SUMBA_SAVANNA', price: 32_000_000, rent: 3_800_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 19, name: 'Lewoleba (Lembata)', short: 'LEMBATA', region: 'Lembata, NTT', regionCode: 'LMB', category: 'PROPERTY', group: 'SUMBA_SAVANNA', price: 34_000_000, rent: 4_000_000, diorama: 'FLORES_VOLCANO', biome: 'COASTAL_SAVANNA', currency: 'IDR' },

  { index: 20, name: 'ZONA NIAGA BEBAS FLOBAMORA', short: 'ZONA BEBAS', region: 'NTT Archipelago', regionCode: 'FLB', category: 'CORNER_FREE_TRADE', group: 'NONE', price: 0, rent: 0, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 21, name: 'Waingapu & Bukit Wairinding', short: 'WAINGAPU', region: 'Sumba Timur, NTT', regionCode: 'WGP', category: 'PROPERTY', group: 'FLORES_EMERALD', price: 38_000_000, rent: 4_400_000, diorama: 'SUMBA_SAVANNA', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 22, name: 'MANDAT KESEMPATAN', short: 'KESEMPATAN', region: 'Provinsi NTT', regionCode: 'NTT', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, diorama: 'SUMBA_SAVANNA', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 23, name: 'Waikabubak (Sumba Barat)', short: 'WAIKABUBAK', region: 'Sumba Barat, NTT', regionCode: 'WKB', category: 'PROPERTY', group: 'FLORES_EMERALD', price: 40_000_000, rent: 4_700_000, diorama: 'SUMBA_SAVANNA', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 24, name: 'Kampung Adat Ratenggaro', short: 'RATENGGARO', region: 'Sumba Barat Daya', regionCode: 'RTG', category: 'PROPERTY', group: 'FLORES_EMERALD', price: 44_000_000, rent: 5_200_000, diorama: 'SUMBA_SAVANNA', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 25, name: 'Feri Cepat Bolok - Larantuka', short: 'FERI ASDP', region: 'Laut Sawu, NTT', regionCode: 'ASDP', category: 'TRANSIT', group: 'TRANSIT', price: 20_000_000, rent: 3_200_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 26, name: 'Larantuka (Flores Timur)', short: 'LARANTUKA', region: 'Flores Timur, NTT', regionCode: 'LRT', category: 'PROPERTY', group: 'NGADA_INDIGO', price: 46_000_000, rent: 5_400_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 27, name: 'Maumere (Teluk Sikka)', short: 'MAUMERE', region: 'Sikka, NTT', regionCode: 'MOF', category: 'PROPERTY', group: 'NGADA_INDIGO', price: 48_000_000, rent: 5_700_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 28, name: 'Kabel Laut Palapa Timur', short: 'FIBER NTT', region: 'Lintas Flores-Timor', regionCode: 'PLP', category: 'UTILITY', group: 'UTILITY', price: 18_000_000, rent: 2_200_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 29, name: 'Ende & Danau Tiga Warna Kelimutu', short: 'KELIMUTU', region: 'Ende, NTT', regionCode: 'ENE', category: 'PROPERTY', group: 'NGADA_INDIGO', price: 52_000_000, rent: 6_200_000, diorama: 'FLORES_VOLCANO', biome: 'ALPINE', currency: 'IDR' },

  { index: 30, name: 'AUDIT PAJAK & PEMBEKUAN', short: 'AUDIT', region: 'Provinsi NTT', regionCode: 'NTT', category: 'CORNER_ENFORCEMENT', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'IDR' },
  { index: 31, name: 'Bajawa & Kampung Bena', short: 'BAJAWA', region: 'Ngada, NTT', regionCode: 'BJW', category: 'PROPERTY', group: 'KOMODO_CRIMSON', price: 56_000_000, rent: 6_600_000, diorama: 'FLORES_VOLCANO', biome: 'ALPINE', currency: 'IDR' },
  { index: 32, name: 'Ruteng & Desa Wae Rebo', short: 'WAE REBO', region: 'Manggarai, NTT', regionCode: 'RTG', category: 'PROPERTY', group: 'KOMODO_CRIMSON', price: 60_000_000, rent: 7_200_000, diorama: 'FLORES_VOLCANO', biome: 'ALPINE', currency: 'IDR' },
  { index: 33, name: 'KAS DAERAH NTT', short: 'DANA UMUM', region: 'Provinsi NTT', regionCode: 'NTT', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 34, name: 'Puncak Pulau Padar', short: 'PULAU PADAR', region: 'Manggarai Barat, NTT', regionCode: 'PDR', category: 'PROPERTY', group: 'KOMODO_CRIMSON', price: 68_000_000, rent: 8_100_000, diorama: 'KOMODO_ISLAND', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 35, name: 'Bandara Internasional Komodo', short: 'BANDARA LBJ', region: 'Labuan Bajo, NTT', regionCode: 'LBJ', category: 'TRANSIT', group: 'TRANSIT', price: 20_000_000, rent: 3_200_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 36, name: 'MANDAT KESEMPATAN', short: 'KESEMPATAN', region: 'Manggarai Barat', regionCode: 'LBJ', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, diorama: 'KOMODO_ISLAND', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 37, name: 'Taman Nasional Komodo', short: 'TN KOMODO', region: 'Manggarai Barat, NTT', regionCode: 'KMD', category: 'PROPERTY', group: 'BAJO_GOLD', price: 76_000_000, rent: 9_200_000, diorama: 'KOMODO_ISLAND', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 38, name: 'Pajak Konservasi Maritim', short: 'PAJAK LAUT', region: 'Perairan Komodo', regionCode: 'NTT', category: 'TAX', group: 'NONE', price: 0, rent: 14_000_000, diorama: 'KOMODO_ISLAND', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 39, name: 'Labuan Bajo Marina Terpadu', short: 'LABUAN BAJO', region: 'Manggarai Barat, NTT', regionCode: 'LBJ', category: 'PROPERTY', group: 'BAJO_GOLD', price: 85_000_000, rent: 10_500_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
];

export const INDONESIA_TILES: WorldTile[] = [
  { index: 0, name: 'GERBANG NUSANTARA (START)', short: 'START', region: 'Indonesia', regionCode: 'ID', category: 'CORNER_START', group: 'NONE', price: 0, rent: 0, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'IDR' },
  { index: 1, name: 'Kupang (Fatululi - El Tari)', short: 'KUPANG', region: 'Nusa Tenggara Timur', regionCode: 'NTT', category: 'PROPERTY', group: 'KUPANG_TERRACOTTA', price: 22_000_000, rent: 2_400_000, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 2, name: 'PERBENDAHARAAN NEGARA', short: 'DANA UMUM', region: 'Indonesia', regionCode: 'ID', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'IDR' },
  { index: 3, name: 'Labuan Bajo & Komodo', short: 'LABUAN BAJO', region: 'Nusa Tenggara Timur', regionCode: 'LBJ', category: 'PROPERTY', group: 'KUPANG_TERRACOTTA', price: 28_000_000, rent: 3_100_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 4, name: 'Pajak Bea Pelabuhan', short: 'PAJAK BEA', region: 'Indonesia', regionCode: 'ID', category: 'TAX', group: 'NONE', price: 0, rent: 12_000_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 5, name: 'Pelabuhan Makassar New Port', short: 'MKS PORT', region: 'Sulawesi Selatan', regionCode: 'MKS', category: 'TRANSIT', group: 'TRANSIT', price: 32_000_000, rent: 4_500_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 6, name: 'Makassar (Pantai Losari)', short: 'MAKASSAR', region: 'Sulawesi Selatan', regionCode: 'MKS', category: 'PROPERTY', group: 'TIMOR_OCHRE', price: 34_000_000, rent: 3_800_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 7, name: 'MANDAT KESEMPATAN', short: 'KESEMPATAN', region: 'Indonesia', regionCode: 'ID', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'IDR' },
  { index: 8, name: 'Manado & Bunaken', short: 'MANADO', region: 'Sulawesi Utara', regionCode: 'MDC', category: 'PROPERTY', group: 'TIMOR_OCHRE', price: 36_000_000, rent: 4_100_000, diorama: 'KOMODO_ISLAND', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 9, name: 'Mataram & Sirkuit Mandalika', short: 'MANDALIKA', region: 'NTB', regionCode: 'LOP', category: 'PROPERTY', group: 'TIMOR_OCHRE', price: 40_000_000, rent: 4_600_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },

  { index: 10, name: 'MAHKAMAH ARBITRASE', short: 'PENGADILAN', region: 'Indonesia', regionCode: 'ID', category: 'CORNER_COURT', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'IDR' },
  { index: 11, name: 'Denpasar & Sanur', short: 'DENPASAR', region: 'Bali', regionCode: 'DPS', category: 'PROPERTY', group: 'ROTE_ALOR_TEAL', price: 46_000_000, rent: 5_200_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 12, name: 'PLN Transmisi Jawa-Bali', short: 'PLN GRID', region: 'Indonesia', regionCode: 'PLN', category: 'UTILITY', group: 'UTILITY', price: 28_000_000, rent: 3_400_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 13, name: 'Nusa Dua Marina', short: 'NUSA DUA', region: 'Bali', regionCode: 'DPS', category: 'PROPERTY', group: 'ROTE_ALOR_TEAL', price: 50_000_000, rent: 5_800_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 14, name: 'IKN Nusantara (Sepaku)', short: 'IKN KIPP', region: 'Kalimantan Timur', regionCode: 'IKN', category: 'PROPERTY', group: 'ROTE_ALOR_TEAL', price: 54_000_000, rent: 6_300_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'IDR' },
  { index: 15, name: 'Bandara Internasional Ngurah Rai', short: 'NGURAH RAI', region: 'Bali', regionCode: 'DPS', category: 'TRANSIT', group: 'TRANSIT', price: 32_000_000, rent: 4_500_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 16, name: 'Yogyakarta (Malioboro)', short: 'YOGYAKARTA', region: 'DI Yogyakarta', regionCode: 'YOG', category: 'PROPERTY', group: 'SUMBA_SAVANNA', price: 58_000_000, rent: 6_700_000, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'IDR' },
  { index: 17, name: 'PERBENDAHARAAN NEGARA', short: 'DANA UMUM', region: 'Indonesia', regionCode: 'ID', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'IDR' },
  { index: 18, name: 'Semarang (Kota Lama)', short: 'SEMARANG', region: 'Jawa Tengah', regionCode: 'SRG', category: 'PROPERTY', group: 'SUMBA_SAVANNA', price: 60_000_000, rent: 7_000_000, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'IDR' },
  { index: 19, name: 'Bandung (Gedung Sate)', short: 'BANDUNG', region: 'Jawa Barat', regionCode: 'BDO', category: 'PROPERTY', group: 'SUMBA_SAVANNA', price: 64_000_000, rent: 7_500_000, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'IDR' },

  { index: 20, name: 'ZONA EKONOMI KHUSUS', short: 'ZONA BEBAS', region: 'Indonesia', regionCode: 'ID', category: 'CORNER_FREE_TRADE', group: 'NONE', price: 0, rent: 0, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 21, name: 'Medan (Kesawan Business)', short: 'MEDAN', region: 'Sumatera Utara', regionCode: 'MES', category: 'PROPERTY', group: 'FLORES_EMERALD', price: 68_000_000, rent: 8_000_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'IDR' },
  { index: 22, name: 'MANDAT KESEMPATAN', short: 'KESEMPATAN', region: 'Indonesia', regionCode: 'ID', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'IDR' },
  { index: 23, name: 'Batam Nagoya Tech Hub', short: 'BATAM', region: 'Kepulauan Riau', regionCode: 'BTH', category: 'PROPERTY', group: 'FLORES_EMERALD', price: 72_000_000, rent: 8_500_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 24, name: 'Surabaya (Tunjungan Plaza)', short: 'SURABAYA', region: 'Jawa Timur', regionCode: 'SUB', category: 'PROPERTY', group: 'FLORES_EMERALD', price: 78_000_000, rent: 9_200_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'IDR' },
  { index: 25, name: 'Kereta Cepat Whoosh JKT-BDO', short: 'WHOOSH HSR', region: 'Jawa Barat', regionCode: 'KCIC', category: 'TRANSIT', group: 'TRANSIT', price: 32_000_000, rent: 4_500_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 26, name: 'Balikpapan Gateway', short: 'BALIKPAPAN', region: 'Kalimantan Timur', regionCode: 'BPN', category: 'PROPERTY', group: 'NGADA_INDIGO', price: 82_000_000, rent: 9_600_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 27, name: 'Jakarta Utara (PIK 2)', short: 'PIK 2', region: 'DKI Jakarta', regionCode: 'JKT', category: 'PROPERTY', group: 'NGADA_INDIGO', price: 88_000_000, rent: 10_400_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'IDR' },
  { index: 28, name: 'Palapa Ring Fiber Backbone', short: 'PALAPA RING', region: 'Indonesia', regionCode: 'PLP', category: 'UTILITY', group: 'UTILITY', price: 28_000_000, rent: 3_400_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 29, name: 'Jakarta Selatan (Kemang)', short: 'KEMANG', region: 'DKI Jakarta', regionCode: 'JKT', category: 'PROPERTY', group: 'NGADA_INDIGO', price: 94_000_000, rent: 11_200_000, diorama: 'KUPANG_URBAN', biome: 'MEGACITY', currency: 'IDR' },

  { index: 30, name: 'AUDIT KEUANGAN NEGARA', short: 'AUDIT', region: 'Indonesia', regionCode: 'ID', category: 'CORNER_ENFORCEMENT', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'IDR' },
  { index: 31, name: 'Jakarta (Kuningan Mega)', short: 'KUNINGAN', region: 'DKI Jakarta', regionCode: 'JKT', category: 'PROPERTY', group: 'KOMODO_CRIMSON', price: 102_000_000, rent: 12_200_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'IDR' },
  { index: 32, name: 'Jakarta (Thamrin Bundaran HI)', short: 'THAMRIN', region: 'DKI Jakarta', regionCode: 'JKT', category: 'PROPERTY', group: 'KOMODO_CRIMSON', price: 110_000_000, rent: 13_400_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'IDR' },
  { index: 33, name: 'PERBENDAHARAAN NEGARA', short: 'DANA UMUM', region: 'Indonesia', regionCode: 'ID', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'IDR' },
  { index: 34, name: 'Bromo & Tengger Highland', short: 'BROMO', region: 'Jawa Timur', regionCode: 'MLG', category: 'PROPERTY', group: 'KOMODO_CRIMSON', price: 116_000_000, rent: 14_200_000, diorama: 'FLORES_VOLCANO', biome: 'ALPINE', currency: 'IDR' },
  { index: 35, name: 'Bandara Soekarno-Hatta', short: 'SOETTA T3', region: 'Banten', regionCode: 'CGK', category: 'TRANSIT', group: 'TRANSIT', price: 32_000_000, rent: 4_500_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'IDR' },
  { index: 36, name: 'MANDAT KESEMPATAN', short: 'KESEMPATAN', region: 'Indonesia', regionCode: 'ID', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'IDR' },
  { index: 37, name: 'Jakarta (Menteng Heritage)', short: 'MENTENG', region: 'DKI Jakarta', regionCode: 'JKT', category: 'PROPERTY', group: 'BAJO_GOLD', price: 128_000_000, rent: 15_800_000, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'IDR' },
  { index: 38, name: 'Pajak Properti Mewah', short: 'PAJAK MEWAH', region: 'Indonesia', regionCode: 'ID', category: 'TAX', group: 'NONE', price: 0, rent: 22_000_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'IDR' },
  { index: 39, name: 'Jakarta (Sudirman SCBD)', short: 'SCBD JKT', region: 'DKI Jakarta', regionCode: 'JKT', category: 'PROPERTY', group: 'BAJO_GOLD', price: 142_000_000, rent: 18_500_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'IDR' },
];

export const GLOBAL_TILES: WorldTile[] = [
  { index: 0, name: 'SOVEREIGN START', short: 'START', region: 'Global', regionCode: 'GLB', category: 'CORNER_START', group: 'NONE', price: 0, rent: 0, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 1, name: 'Jakarta (SCBD)', short: 'JAKARTA', region: 'Indonesia', regionCode: 'ID', category: 'PROPERTY', group: 'KUPANG_TERRACOTTA', price: 220_000, rent: 22_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 2, name: 'SOVEREIGN TREASURY', short: 'TREASURY', region: 'Global', regionCode: 'GLB', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'MEGACITY', currency: 'USD' },
  { index: 3, name: 'Labuan Bajo & Komodo', short: 'NTT BAJO', region: 'Indonesia', regionCode: 'ID', category: 'PROPERTY', group: 'KUPANG_TERRACOTTA', price: 280_000, rent: 28_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'USD' },
  { index: 4, name: 'Maritime Customs Tax', short: 'TAX', region: 'Global', regionCode: 'GLB', category: 'TAX', group: 'NONE', price: 0, rent: 120_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'USD' },
  { index: 5, name: 'Malacca Strait Transit', short: 'MALACCA', region: 'Singapore / ID', regionCode: 'SG', category: 'TRANSIT', group: 'TRANSIT', price: 200_000, rent: 35_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'USD' },
  { index: 6, name: 'Singapore (Marina Bay)', short: 'SINGAPORE', region: 'Singapore', regionCode: 'SG', category: 'PROPERTY', group: 'TIMOR_OCHRE', price: 340_000, rent: 35_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 7, name: 'GEOPOLITICAL CHANCE', short: 'CHANCE', region: 'Global', regionCode: 'GLB', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 8, name: 'Kuala Lumpur (KLCC)', short: 'KUALA LUMPUR', region: 'Malaysia', regionCode: 'MY', category: 'PROPERTY', group: 'TIMOR_OCHRE', price: 320_000, rent: 32_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 9, name: 'Bangkok (Sukhumvit)', short: 'BANGKOK', region: 'Thailand', regionCode: 'TH', category: 'PROPERTY', group: 'TIMOR_OCHRE', price: 300_000, rent: 30_000, diorama: 'KUPANG_URBAN', biome: 'COASTAL_SAVANNA', currency: 'USD' },

  { index: 10, name: 'ARBITRATION COURT', short: 'COURT', region: 'Switzerland', regionCode: 'CH', category: 'CORNER_COURT', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'USD' },
  { index: 11, name: 'Tokyo (Shinjuku)', short: 'TOKYO', region: 'Japan', regionCode: 'JP', category: 'PROPERTY', group: 'ROTE_ALOR_TEAL', price: 420_000, rent: 45_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 12, name: 'Pacific Fiber Utility', short: 'FIBER GRID', region: 'Global', regionCode: 'GLB', category: 'UTILITY', group: 'UTILITY', price: 180_000, rent: 22_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'USD' },
  { index: 13, name: 'Osaka (Umeda)', short: 'OSAKA', region: 'Japan', regionCode: 'JP', category: 'PROPERTY', group: 'ROTE_ALOR_TEAL', price: 380_000, rent: 39_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 14, name: 'Seoul (Gangnam)', short: 'SEOUL', region: 'South Korea', regionCode: 'KR', category: 'PROPERTY', group: 'ROTE_ALOR_TEAL', price: 400_000, rent: 42_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 15, name: 'Shinkansen Corridor', short: 'SHINKANSEN', region: 'Japan', regionCode: 'JP', category: 'TRANSIT', group: 'TRANSIT', price: 200_000, rent: 35_000, diorama: 'INFRA_TRANSIT', biome: 'MEGACITY', currency: 'USD' },
  { index: 16, name: 'Shanghai (Lujiazui)', short: 'SHANGHAI', region: 'China', regionCode: 'CN', category: 'PROPERTY', group: 'SUMBA_SAVANNA', price: 460_000, rent: 48_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 17, name: 'SOVEREIGN TREASURY', short: 'TREASURY', region: 'Global', regionCode: 'GLB', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'MEGACITY', currency: 'USD' },
  { index: 18, name: 'Beijing (Chaoyang)', short: 'BEIJING', region: 'China', regionCode: 'CN', category: 'PROPERTY', group: 'SUMBA_SAVANNA', price: 450_000, rent: 47_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 19, name: 'Hong Kong (Central)', short: 'HONG KONG', region: 'Hong Kong', regionCode: 'HK', category: 'PROPERTY', group: 'SUMBA_SAVANNA', price: 480_000, rent: 50_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },

  { index: 20, name: 'FREE TRADE CONCOURSE', short: 'FREE TRADE', region: 'Global', regionCode: 'GLB', category: 'CORNER_FREE_TRADE', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'USD' },
  { index: 21, name: 'Zurich (Paradeplatz)', short: 'ZURICH', region: 'Switzerland', regionCode: 'CH', category: 'PROPERTY', group: 'FLORES_EMERALD', price: 520_000, rent: 55_000, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'USD' },
  { index: 22, name: 'GEOPOLITICAL CHANCE', short: 'CHANCE', region: 'Global', regionCode: 'GLB', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'USD' },
  { index: 23, name: 'Frankfurt (Mainhattan)', short: 'FRANKFURT', region: 'Germany', regionCode: 'DE', category: 'PROPERTY', group: 'FLORES_EMERALD', price: 490_000, rent: 50_000, diorama: 'METROPOLIS', biome: 'ALPINE', currency: 'USD' },
  { index: 24, name: 'London (Mayfair)', short: 'LONDON', region: 'United Kingdom', regionCode: 'GB', category: 'PROPERTY', group: 'FLORES_EMERALD', price: 560_000, rent: 58_000, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'USD' },
  { index: 25, name: 'Eurostar Rail Hub', short: 'EUROSTAR', region: 'Europe', regionCode: 'EU', category: 'TRANSIT', group: 'TRANSIT', price: 200_000, rent: 35_000, diorama: 'INFRA_TRANSIT', biome: 'ALPINE', currency: 'USD' },
  { index: 26, name: 'Paris (Champs-Elysees)', short: 'PARIS', region: 'France', regionCode: 'FR', category: 'PROPERTY', group: 'NGADA_INDIGO', price: 540_000, rent: 56_000, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'USD' },
  { index: 27, name: 'Amsterdam (Zuidas)', short: 'AMSTERDAM', region: 'Netherlands', regionCode: 'NL', category: 'PROPERTY', group: 'NGADA_INDIGO', price: 480_000, rent: 49_000, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'USD' },
  { index: 28, name: 'Global Energy Grid', short: 'ENERGY GRID', region: 'Global', regionCode: 'GLB', category: 'UTILITY', group: 'UTILITY', price: 180_000, rent: 22_000, diorama: 'INFRA_TRANSIT', biome: 'ALPINE', currency: 'USD' },
  { index: 29, name: 'Berlin (Potsdamer)', short: 'BERLIN', region: 'Germany', regionCode: 'DE', category: 'PROPERTY', group: 'NGADA_INDIGO', price: 470_000, rent: 48_000, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'USD' },

  { index: 30, name: 'SOVEREIGN AUDIT FREEZE', short: 'AUDIT', region: 'Global', regionCode: 'GLB', category: 'CORNER_ENFORCEMENT', group: 'NONE', price: 0, rent: 0, diorama: 'HERITAGE_HIGHLAND', biome: 'ALPINE', currency: 'USD' },
  { index: 31, name: 'San Francisco (Bay)', short: 'SAN FRAN', region: 'United States', regionCode: 'US', category: 'PROPERTY', group: 'KOMODO_CRIMSON', price: 620_000, rent: 65_000, diorama: 'BAJO_HARBOR', biome: 'MEGACITY', currency: 'USD' },
  { index: 32, name: 'Toronto (Bay Street)', short: 'TORONTO', region: 'Canada', regionCode: 'CA', category: 'PROPERTY', group: 'KOMODO_CRIMSON', price: 530_000, rent: 54_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 33, name: 'SOVEREIGN TREASURY', short: 'TREASURY', region: 'Global', regionCode: 'GLB', category: 'TREASURY', group: 'NONE', price: 0, rent: 0, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 34, name: 'Chicago (Loop)', short: 'CHICAGO', region: 'United States', regionCode: 'US', category: 'PROPERTY', group: 'KOMODO_CRIMSON', price: 560_000, rent: 58_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 35, name: 'Panama Canal Hub', short: 'PANAMA HUB', region: 'Panama', regionCode: 'PA', category: 'TRANSIT', group: 'TRANSIT', price: 200_000, rent: 35_000, diorama: 'BAJO_HARBOR', biome: 'COASTAL_SAVANNA', currency: 'USD' },
  { index: 36, name: 'GEOPOLITICAL CHANCE', short: 'CHANCE', region: 'Global', regionCode: 'GLB', category: 'CHANCE', group: 'NONE', price: 0, rent: 0, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 37, name: 'New York (Wall Street)', short: 'WALL STREET', region: 'United States', regionCode: 'US', category: 'PROPERTY', group: 'BAJO_GOLD', price: 700_000, rent: 75_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 38, name: 'Sovereign Wealth Levy', short: 'WEALTH LEVY', region: 'Global', regionCode: 'GLB', category: 'TAX', group: 'NONE', price: 0, rent: 180_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
  { index: 39, name: 'Manhattan (5th Ave)', short: '5TH AVENUE', region: 'United States', regionCode: 'US', category: 'PROPERTY', group: 'BAJO_GOLD', price: 800_000, rent: 90_000, diorama: 'METROPOLIS', biome: 'MEGACITY', currency: 'USD' },
];

export const ARENA_TILES: Record<ArenaTier, WorldTile[]> = {
  NTT: NTT_TILES,
  INDONESIA: INDONESIA_TILES,
  GLOBAL: GLOBAL_TILES,
};

export function getArenaTiles(arena?: ArenaTier): WorldTile[] {
  return ARENA_TILES[arena ?? 'NTT'] ?? NTT_TILES;
}

export function formatMoney(amount: number, currency: 'IDR' | 'USD' = 'IDR'): string {
  const neg = amount < 0;
  const abs = Math.abs(Math.round(amount));
  if (currency === 'USD') {
    return `${neg ? '-$' : '$'}${abs.toLocaleString('en-US')}`;
  }
  return `${neg ? '-Rp ' : 'Rp '}${abs.toLocaleString('id-ID')}`;
}

export function formatShortPrice(amount: number, currency: 'IDR' | 'USD' = 'IDR'): string {
  if (amount <= 0) return '';
  if (currency === 'USD') return `$${Math.round(amount / 1000)}K`;
  if (amount >= 1_000_000) return `${Math.round(amount / 1_000_000)} JT`;
  return `${Math.round(amount / 1_000)}K`;
}

export const CHANCE_CARDS_BY_ARENA: Record<ArenaTier, Array<{ title: string; desc: string; cashDelta: number; moveTo: number }>> = {
  NTT: [
    { title: 'Festival Tenun Ikat Kupang', desc: 'Lonjakan kunjungan wisata di Kota Kupang memberi dividen perdagangan daerah Rp 16.000.000.', cashDelta: 16_000_000, moveTo: -1 },
    { title: 'Penerbangan Prioritas ke Labuan Bajo', desc: 'Terbang langsung ke Labuan Bajo Marina Terpadu.', cashDelta: 4_000_000, moveTo: 39 },
    { title: 'Program Listrik Desa Timor', desc: 'Kapasitas energi terbarukan meningkat. Terima insentif Rp 18.000.000.', cashDelta: 18_000_000, moveTo: -1 },
    { title: 'Penyesuaian Cadangan Kas Daerah', desc: 'Setoran cadangan likuiditas wilayah sebesar Rp 9.000.000.', cashDelta: -9_000_000, moveTo: -1 },
    { title: 'Musyawarah Pembangunan Fatululi', desc: 'Kembali ke Kelurahan Fatululi untuk meninjau properti Anda.', cashDelta: 0, moveTo: 1 },
    { title: 'Ekspor Rumput Laut Rote Ndao', desc: 'Panen raya maritim Rote menyumbang laba Rp 14.000.000.', cashDelta: 14_000_000, moveTo: -1 },
  ],
  INDONESIA: [
    { title: 'Lonjakan Ekspor Maritim Nusantara', desc: 'Kargo antar-pulau meningkat pesat. Terima dividen Rp 24.000.000.', cashDelta: 24_000_000, moveTo: -1 },
    { title: 'KTT Investasi Labuan Bajo', desc: 'Terbang ke Labuan Bajo & Komodo untuk konsesi pariwisata.', cashDelta: 6_000_000, moveTo: 3 },
    { title: 'Kupon Obligasi Infrastruktur', desc: 'Proyek koridor timur cair tepat waktu. Terima Rp 22.000.000.', cashDelta: 22_000_000, moveTo: -1 },
    { title: 'Penyesuaian Giro Wajib Minimum', desc: 'Setoran cadangan kliring nasional Rp 14.000.000.', cashDelta: -14_000_000, moveTo: -1 },
    { title: 'Rapat Utama Jakarta SCBD', desc: 'Menuju langsung ke Jakarta (Sudirman SCBD).', cashDelta: 0, moveTo: 39 },
    { title: 'Kemenangan Arbitrase Paten', desc: 'Mahkamah Niaga mengabulkan klaim Rp 20.000.000.', cashDelta: 20_000_000, moveTo: -1 },
  ],
  GLOBAL: [
    { title: 'Suez Canal Freight Surge', desc: 'Maritime freight capacity spikes across global lanes. Collect $180,000 sovereign trade dividend.', cashDelta: 180_000, moveTo: -1 },
    { title: 'Semiconductor Yield Boom', desc: 'East Asian chip foundries report record margins. Collect $220,000 IP dividend.', cashDelta: 220_000, moveTo: -1 },
    { title: 'Tourism Corridor Mandate: NTT', desc: 'Priority executive flight to Labuan Bajo & Komodo.', cashDelta: 45_000, moveTo: 3 },
    { title: 'Reserve Liquidity Adjustment', desc: 'Central Clearing raises capital reserve floor. Pay $110,000 settlement.', cashDelta: -110_000, moveTo: -1 },
    { title: 'Jakarta Capital Summit', desc: 'Fly directly to Jakarta SCBD. Pass Start grants $200,000 allowance.', cashDelta: 0, moveTo: 1 },
    { title: 'Sovereign Patent Victory', desc: 'Arbitration Tribunal awards $160,000.', cashDelta: 160_000, moveTo: -1 },
  ],
};

export const TREASURY_CARDS_BY_ARENA: Record<ArenaTier, Array<{ title: string; desc: string; cashDelta: number }>> = {
  NTT: [
    { title: 'Dividen Dana Pembangunan Flobamora', desc: 'Imbal hasil kas daerah jatuh tempo. Terima Rp 20.000.000.', cashDelta: 20_000_000 },
    { title: 'Hibah Pelestarian Desa Adat Wae Rebo', desc: 'Dana budaya cair sebesar Rp 14.000.000.', cashDelta: 14_000_000 },
    { title: 'Restitusi Retribusi Pelabuhan Tenau', desc: 'Kelebihan bea tambat dikembalikan Rp 11.000.000.', cashDelta: 11_000_000 },
    { title: 'Audit Administrasi Daerah', desc: 'Pembayaran selisih audit sebesar Rp 9.000.000.', cashDelta: -9_000_000 },
    { title: 'Kupon Obligasi Hijau Komodo', desc: 'Obligasi konservasi maritim membayar Rp 17.000.000.', cashDelta: 17_000_000 },
  ],
  INDONESIA: [
    { title: 'Dividen Saham BUMN Infrastruktur', desc: 'Pembagian hasil tahunan cair Rp 28.000.000.', cashDelta: 28_000_000 },
    { title: 'Hibah Revitalisasi Kawasan Cagar', desc: 'Dukungan tata kota bersejarah Rp 18.000.000.', cashDelta: 18_000_000 },
    { title: 'Restitusi Bea Lintas Nusantara', desc: 'Pengembalian kelebihan pajak Rp 15.000.000.', cashDelta: 15_000_000 },
    { title: 'Sanksi Keterlambatan Pelaporan', desc: 'Denda administrasi sebesar Rp 12.000.000.', cashDelta: -12_000_000 },
    { title: 'Kupon Sukuk Koridor Timur', desc: 'Imbal hasil kuartalan sebesar Rp 22.000.000.', cashDelta: 22_000_000 },
  ],
  GLOBAL: [
    { title: 'Central Vault Bullion Dividend', desc: 'Quarterly gold reserve yield matures cleanly. Collect $240,000.', cashDelta: 240_000 },
    { title: 'Heritage Architecture Grant', desc: 'Regional urban preservation fund releases $150,000 stimulus.', cashDelta: 150_000 },
    { title: 'Cross-Border Customs Rebate', desc: 'Zurich Clearing refunds $120,000 overpaid transit duties.', cashDelta: 120_000 },
    { title: 'Emergency Compliance Audit Fine', desc: 'Cross-border ledger discrepancy triggers $100,000 penalty.', cashDelta: -100_000 },
    { title: 'ESG Sovereign Infrastructure Bond', desc: 'Green maritime corridor bond delivers $190,000 coupon.', cashDelta: 190_000 },
  ],
};

export const WORLD_EVENTS_BY_ARENA: Record<ArenaTier, Array<{ name: string; rentMult: number; desc: string }>> = {
  NTT: [
    { name: 'Stabilitas Niaga Flobamora', rentMult: 1.0, desc: 'Tarif sewa properti wilayah Kupang & NTT berada di kondisi normal.' },
    { name: 'Festival Wisata Labuan Bajo & Komodo', rentMult: 1.25, desc: 'Arus wisatawan naik; seluruh tarif sewa wilayah +25%.' },
    { name: 'Pengetatan Likuiditas Regional', rentMult: 0.85, desc: 'Daya beli melambat sementara; tarif sewa turun -15%.' },
    { name: 'Lonjakan Investasi Timur Indonesia', rentMult: 1.35, desc: 'Ekspansi pelabuhan & bandara menaikkan nilai sewa +35%.' },
  ],
  INDONESIA: [
    { name: 'Keseimbangan Pasar Nusantara', rentMult: 1.0, desc: 'Tarif sewa properti nasional berjalan stabil.' },
    { name: 'Musim Liburan Nasional', rentMult: 1.25, desc: 'Kunjungan antar-provinsi menaikkan sewa +25%.' },
    { name: 'Suku Bunga Acuan Ketat', rentMult: 0.85, desc: 'Tarif sewa sementara terkoreksi -15%.' },
    { name: 'Arus Modal Asing Langsung', rentMult: 1.4, desc: 'Investasi industri & kawasan bisnis menaikkan sewa +40%.' },
  ],
  GLOBAL: [
    { name: 'Global Market Equilibrium', rentMult: 1.0, desc: 'Standard sovereign property yields across all hubs.' },
    { name: 'Asia-Pacific Tourism Boom', rentMult: 1.25, desc: 'All regional rental yields elevated by +25%.' },
    { name: 'Reserve Rate Tightening', rentMult: 0.85, desc: 'Tight liquidity temporarily moderates rental yields (-15%).' },
    { name: 'Sovereign Capital Surge', rentMult: 1.4, desc: 'Institutional inflows boost global property yields by +40%.' },
  ],
};

export const GROUP_HEX: Record<ColorGroup, string> = {
  NONE: '#9A3412',
  KUPANG_TERRACOTTA: '#B45309',
  TIMOR_OCHRE: '#0F766E',
  ROTE_ALOR_TEAL: '#1D4ED8',
  SUMBA_SAVANNA: '#A16207',
  FLORES_EMERALD: '#166534',
  NGADA_INDIGO: '#4338CA',
  KOMODO_CRIMSON: '#991B1B',
  BAJO_GOLD: '#7C2D12',
  TRANSIT: '#374151',
  UTILITY: '#6B5B45',
};
