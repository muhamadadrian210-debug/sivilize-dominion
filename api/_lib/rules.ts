import crypto from 'node:crypto';
import {
  ARENA_META,
  CHANCE_CARDS_BY_ARENA,
  formatMoney,
  getArenaTiles,
  TREASURY_CARDS_BY_ARENA,
  WORLD_EVENTS_BY_ARENA,
  type ArenaTier,
  type ColorGroup,
} from './tiles.js';

export interface MatchPlayer {
  uid: string;
  seat: number;
  name: string;
  domisili: string;
  countryCode: string;
  pawn: 'eagle' | 'vessel' | 'obelisk' | 'locomotive';
  mmr: number;
  tier: string;
  cash: number;
  position: number;
  frozenTurns: number;
  bankrupt: boolean;
  isBot: boolean;
  reputation: number;
  color: string;
}

export interface TileOwnership {
  ownerUid: string | null;
  level: number;
  mortgaged: boolean;
}

export interface LoanContract {
  id: string;
  lenderUid: string;
  borrowerUid: string;
  principal: number;
  dueAmount: number;
  turnsLeft: number;
}

export interface PendingTrade {
  id: string;
  fromUid: string;
  toUid: string;
  offerCash: number;
  offerTileIdx: number | null;
  requestTileIdx: number | null;
}

export interface AuctionState {
  tileIdx: number;
  currentBid: number;
  highestBidderUid: string | null;
  expiresAtMs: number;
}

export interface MatchState {
  matchId: string;
  roomCode: string;
  arena: ArenaTier;
  currency: 'IDR' | 'USD';
  status: 'WAITING' | 'ACTIVE' | 'FINISHED';
  turnNumber: number;
  moveSeq: number;
  currentTurnUid: string;
  phase: 'WAIT_ROLL' | 'ENCOUNTER' | 'CARD' | 'AUCTION' | 'WAIT_END' | 'FINISHED';
  lastRoll: { die1: number; die2: number; total: number; isDouble: boolean };
  lastMove: { uid: string; from: number; to: number; steps: number; seq: number } | null;
  lastLanding: { tileIdx: number; action: string; amount: number; ownerUid?: string; card?: { title: string; desc: string; kind: 'CHANCE' | 'TREASURY' } } | null;
  worldEvent: { name: string; rentMult: number; desc: string };
  players: MatchPlayer[];
  board: Record<string, TileOwnership>;
  loans: LoanContract[];
  activeAuction: AuctionState | null;
  pendingTrade: PendingTrade | null;
  winnerUid: string | null;
  feed: string[];
}

export interface AuditLogEntry {
  turnNumber: number;
  actorUid: string;
  actorName: string;
  actionType: string;
  propertyName: string | null;
  amount: number;
  summary: string;
}

const SEAT_PAWNS: Array<'eagle' | 'vessel' | 'obelisk' | 'locomotive'> = ['eagle', 'vessel', 'obelisk', 'locomotive'];
const SEAT_COLORS = ['#9A3412', '#0F766E', '#1D4ED8', '#6B21A8'];

const AI_BY_ARENA: Record<ArenaTier, Array<{ uid: string; name: string; domisili: string; countryCode: string; mmr: number; tier: string }>> = {
  NTT: [
    { uid: 'bot_oebobo', name: 'Raka Pratama', domisili: 'Kelurahan Oebobo', countryCode: 'OBB', mmr: 1520, tier: 'Pengusaha Kota Kupang' },
    { uid: 'bot_bajo', name: 'Sari Melati', domisili: 'Labuan Bajo', countryCode: 'LBJ', mmr: 1640, tier: 'Juragan Maritim' },
    { uid: 'bot_sumba', name: 'Bima Wijaya', domisili: 'Waingapu, Sumba', countryCode: 'WGP', mmr: 1590, tier: 'Konglomerat Flobamora' },
  ],
  INDONESIA: [
    { uid: 'bot_jkt', name: 'Nadia Kusuma', domisili: 'Jakarta Selatan', countryCode: 'JKT', mmr: 1680, tier: 'Pengembang Nasional' },
    { uid: 'bot_sub', name: 'Dimas Hartono', domisili: 'Surabaya', countryCode: 'SUB', mmr: 1610, tier: 'Kapitalis Nusantara' },
    { uid: 'bot_dps', name: 'Putu Mahendra', domisili: 'Denpasar, Bali', countryCode: 'DPS', mmr: 1710, tier: 'Taipan Koridor Timur' },
  ],
  GLOBAL: [
    { uid: 'bot_jp', name: 'SakuraTrade', domisili: 'Tokyo, Japan', countryCode: 'JP', mmr: 1640, tier: 'Diamond Sovereign' },
    { uid: 'bot_de', name: 'MarktMeister', domisili: 'Frankfurt, Germany', countryCode: 'DE', mmr: 1560, tier: 'Platinum Tycoon' },
    { uid: 'bot_us', name: 'WallStreetKing', domisili: 'New York, USA', countryCode: 'US', mmr: 1720, tier: 'Diamond Sovereign' },
  ],
};

function sanitizeArena(raw?: string): ArenaTier {
  if (raw === 'INDONESIA' || raw === 'GLOBAL') return raw;
  return 'NTT';
}

export function createInitialMatchState(
  matchId: string,
  roomCode: string,
  host: { uid: string; name: string; domisili?: string; countryCode: string; mmr: number; pawn: string; arena?: ArenaTier }
): MatchState {
  const arena = sanitizeArena(host.arena);
  const meta = ARENA_META[arena];
  const tiles = getArenaTiles(arena);
  const board: Record<string, TileOwnership> = {};
  for (const t of tiles) {
    if (t.price > 0) {
      board[String(t.index)] = { ownerUid: null, level: 0, mortgaged: false };
    }
  }
  const hostPawn = (SEAT_PAWNS.includes(host.pawn as 'eagle') ? host.pawn : 'eagle') as MatchPlayer['pawn'];
  const domisili = (host.domisili || 'Fatululi').slice(0, 32);
  return {
    matchId,
    roomCode,
    arena,
    currency: meta.currency,
    status: 'WAITING',
    turnNumber: 1,
    moveSeq: 0,
    currentTurnUid: host.uid,
    phase: 'WAIT_ROLL',
    lastRoll: { die1: 3, die2: 4, total: 7, isDouble: false },
    lastMove: null,
    lastLanding: null,
    worldEvent: WORLD_EVENTS_BY_ARENA[arena][0],
    players: [
      {
        uid: host.uid,
        seat: 0,
        name: host.name,
        domisili,
        countryCode: host.countryCode || 'FTL',
        pawn: hostPawn,
        mmr: host.mmr,
        tier: arena === 'NTT' ? `Delegasi ${domisili}` : host.mmr >= 1700 ? 'Diamond Sovereign' : 'Gold Executive',
        cash: meta.startingCash,
        position: 0,
        frozenTurns: 0,
        bankrupt: false,
        isBot: false,
        reputation: 100,
        color: SEAT_COLORS[0],
      },
    ],
    board,
    loans: [],
    activeAuction: null,
    pendingTrade: null,
    winnerUid: null,
    feed: [`Ruang ${roomCode} (${meta.title}) dibuka oleh ${host.name} dari ${domisili}.`],
  };
}

export function addHumanToMatch(
  state: MatchState,
  guest: { uid: string; name: string; domisili?: string; countryCode: string; mmr: number; pawn: string }
): boolean {
  if (state.players.some((p) => p.uid === guest.uid)) return true;
  if (state.status !== 'WAITING' || state.players.length >= 4) return false;
  const arena = sanitizeArena(state.arena);
  const meta = ARENA_META[arena];
  const seat = state.players.length;
  const domisili = (guest.domisili || 'Oebobo').slice(0, 32);
  state.players.push({
    uid: guest.uid,
    seat,
    name: guest.name,
    domisili,
    countryCode: guest.countryCode || 'ID',
    pawn: SEAT_PAWNS[seat],
    mmr: guest.mmr,
    tier: `Delegasi ${domisili}`,
    cash: meta.startingCash,
    position: 0,
    frozenTurns: 0,
    bankrupt: false,
    isBot: false,
    reputation: 100,
    color: SEAT_COLORS[seat],
  });
  state.feed.unshift(`${guest.name} (${domisili}) bergabung di Kursi ${seat + 1}.`);
  state.feed = state.feed.slice(0, 18);
  return true;
}

export function fillAiAndStart(state: MatchState): void {
  if (state.status === 'ACTIVE') return;
  const arena = sanitizeArena(state.arena);
  const meta = ARENA_META[arena];
  const aiRoster = AI_BY_ARENA[arena];
  let botIdx = 0;
  while (state.players.length < 4 && botIdx < aiRoster.length) {
    const seat = state.players.length;
    const bot = aiRoster[botIdx++];
    state.players.push({
      uid: bot.uid,
      seat,
      name: bot.name,
      domisili: bot.domisili,
      countryCode: bot.countryCode,
      pawn: SEAT_PAWNS[seat],
      mmr: bot.mmr,
      tier: bot.tier,
      cash: meta.startingCash,
      position: 0,
      frozenTurns: 0,
      bankrupt: false,
      isBot: true,
      reputation: 95,
      color: SEAT_COLORS[seat],
    });
  }
  state.status = 'ACTIVE';
  state.phase = 'WAIT_ROLL';
  state.currentTurnUid = state.players[0].uid;
  state.feed.unshift(`Pertandingan 4 pemain dimulai di ${meta.title}.`);
  state.feed = state.feed.slice(0, 18);
}

export function getPlayer(state: MatchState, uid: string): MatchPlayer | undefined {
  return state.players.find((p) => p.uid === uid);
}

export function hasMonopoly(state: MatchState, ownerUid: string, group: ColorGroup): boolean {
  if (!ownerUid || group === 'NONE' || group === 'TRANSIT' || group === 'UTILITY') return false;
  const tiles = getArenaTiles(state.arena);
  const groupTiles = tiles.filter((t) => t.group === group);
  return groupTiles.length > 0 && groupTiles.every((t) => state.board[String(t.index)]?.ownerUid === ownerUid);
}

export function calculateRent(state: MatchState, tileIdx: number): number {
  const arena = sanitizeArena(state.arena);
  const meta = ARENA_META[arena];
  const tiles = getArenaTiles(arena);
  const tile = tiles[tileIdx];
  const st = state.board[String(tileIdx)];
  if (!tile || !st || !st.ownerUid || st.mortgaged) return 0;
  const mult = state.worldEvent.rentMult || 1.0;

  if (tile.category === 'TRANSIT') {
    const count = tiles.filter((t) => t.group === 'TRANSIT' && state.board[String(t.index)]?.ownerUid === st.ownerUid).length;
    return Math.round(tile.rent * Math.pow(2, Math.max(0, count - 1)) * mult);
  }
  if (tile.category === 'UTILITY') {
    const count = tiles.filter((t) => t.group === 'UTILITY' && state.board[String(t.index)]?.ownerUid === st.ownerUid).length;
    const factor = count >= 2 ? meta.utilityFactorPair : meta.utilityFactorSingle;
    return Math.round(state.lastRoll.total * factor * mult);
  }
  const stageMults = [1.0, 2.4, 4.2, 6.8, 10.5];
  let m = stageMults[Math.min(4, Math.max(0, st.level))];
  if (st.level === 0 && hasMonopoly(state, st.ownerUid, tile.group)) m = 2.0;
  return Math.round(tile.rent * m * mult);
}

export function getBuildCost(tileIdx: number, arena: ArenaTier = 'NTT'): number {
  const tiles = getArenaTiles(arena);
  return Math.round((tiles[tileIdx]?.price ?? 0) * 0.45);
}

function pushLog(logs: AuditLogEntry[], state: MatchState, player: MatchPlayer, actionType: string, propertyName: string | null, amount: number, summary: string): void {
  state.feed.unshift(summary);
  state.feed = state.feed.slice(0, 20);
  logs.push({
    turnNumber: state.turnNumber,
    actorUid: player.uid,
    actorName: player.name,
    actionType,
    propertyName,
    amount,
    summary,
  });
}

function checkBankruptcy(state: MatchState, debtor: MatchPlayer, creditorUid: string | null, logs: AuditLogEntry[]): void {
  if (debtor.cash >= 0) return;
  const tiles = getArenaTiles(state.arena);
  for (const [k, own] of Object.entries(state.board)) {
    if (debtor.cash >= 0) break;
    if (own.ownerUid === debtor.uid && !own.mortgaged) {
      own.mortgaged = true;
      debtor.cash += Math.round((tiles[Number(k)]?.price ?? 0) * 0.5);
    }
  }
  if (debtor.cash < 0) {
    debtor.bankrupt = true;
    for (const own of Object.values(state.board)) {
      if (own.ownerUid === debtor.uid) {
        own.ownerUid = creditorUid;
        own.level = 0;
        own.mortgaged = false;
      }
    }
    pushLog(logs, state, debtor, 'BANKRUPTCY', null, debtor.cash, `${debtor.name} bangkrut; aset diambil alih.`);
  }
  const alive = state.players.filter((p) => !p.bankrupt);
  if (alive.length === 1) {
    state.status = 'FINISHED';
    state.phase = 'FINISHED';
    state.winnerUid = alive[0].uid;
    pushLog(logs, state, alive[0], 'VICTORY', null, alive[0].cash, `JUARA: ${alive[0].name} menguasai seluruh wilayah!`);
  }
}

export function rollDiceAndMove(state: MatchState, actorUid: string, logs: AuditLogEntry[]): void {
  const player = getPlayer(state, actorUid);
  if (!player || state.phase !== 'WAIT_ROLL' || state.currentTurnUid !== actorUid) {
    throw new Error('Belum waktunya melempar dadu.');
  }

  const arena = sanitizeArena(state.arena);
  const meta = ARENA_META[arena];
  const tiles = getArenaTiles(arena);
  const cur = meta.currency;

  const die1 = crypto.randomInt(1, 7);
  const die2 = crypto.randomInt(1, 7);
  const total = die1 + die2;
  state.lastRoll = { die1, die2, total, isDouble: die1 === die2 };
  state.moveSeq = (state.moveSeq ?? 0) + 1;

  const oldPos = player.position;
  const newPos = (oldPos + total) % 40;
  const passedStart = oldPos + total >= 40;
  player.position = newPos;
  state.lastMove = { uid: player.uid, from: oldPos, to: newPos, steps: total, seq: state.moveSeq };

  if (passedStart) {
    player.cash += meta.startBonus;
    pushLog(logs, state, player, 'START_PASS', tiles[0].name, meta.startBonus, `${player.name} melewati Start (+${formatMoney(meta.startBonus, cur)}).`);
  }

  const tile = tiles[newPos];
  if (tile.category === 'PROPERTY' || tile.category === 'TRANSIT' || tile.category === 'UTILITY') {
    const st = state.board[String(newPos)];
    if (!st.ownerUid) {
      state.lastLanding = { tileIdx: newPos, action: 'UNOWNED', amount: tile.price };
      state.phase = 'ENCOUNTER';
      pushLog(logs, state, player, 'LAND_UNOWNED', tile.name, tile.price, `${player.name} melempar ${die1}+${die2}=${total} dan mendarat di ${tile.name}.`);
    } else if (st.ownerUid === player.uid) {
      state.lastLanding = { tileIdx: newPos, action: 'OWNED_SELF', amount: getBuildCost(newPos, arena) };
      state.phase = 'ENCOUNTER';
      pushLog(logs, state, player, 'LAND_OWNED', tile.name, 0, `${player.name} tiba kembali di wilayah milik sendiri: ${tile.name}.`);
    } else if (st.mortgaged) {
      state.lastLanding = { tileIdx: newPos, action: 'MORTGAGED_FREE', amount: 0 };
      state.phase = 'WAIT_END';
      pushLog(logs, state, player, 'MORTGAGED_FREE', tile.name, 0, `${player.name} singgah di ${tile.name} (status agunan, bebas sewa).`);
    } else {
      const rent = calculateRent(state, newPos);
      const owner = getPlayer(state, st.ownerUid);
      player.cash -= rent;
      if (owner) owner.cash += rent;
      state.lastLanding = { tileIdx: newPos, action: 'PAY_RENT', amount: rent, ownerUid: st.ownerUid };
      pushLog(logs, state, player, 'PAY_RENT', tile.name, rent, `${player.name} membayar sewa ${formatMoney(rent, cur)} di ${tile.name} ke ${owner?.name ?? 'Pemilik'}.`);
      checkBankruptcy(state, player, st.ownerUid, logs);
      if (state.status !== 'FINISHED') state.phase = 'WAIT_END';
    }
  } else if (tile.category === 'CHANCE') {
    const deck = CHANCE_CARDS_BY_ARENA[arena];
    const c = deck[crypto.randomInt(0, deck.length)];
    player.cash += c.cashDelta;
    if (c.moveTo >= 0) {
      if (c.moveTo < player.position) player.cash += meta.startBonus;
      player.position = c.moveTo;
    }
    state.lastLanding = { tileIdx: player.position, action: 'CHANCE', amount: c.cashDelta, card: { title: c.title, desc: c.desc, kind: 'CHANCE' } };
    pushLog(logs, state, player, 'CHANCE', tile.name, c.cashDelta, `${player.name} menarik kartu Kesempatan: ${c.title}.`);
    checkBankruptcy(state, player, null, logs);
    if (state.status !== 'FINISHED') state.phase = 'CARD';
  } else if (tile.category === 'TREASURY') {
    const deck = TREASURY_CARDS_BY_ARENA[arena];
    const c = deck[crypto.randomInt(0, deck.length)];
    player.cash += c.cashDelta;
    state.lastLanding = { tileIdx: newPos, action: 'TREASURY', amount: c.cashDelta, card: { title: c.title, desc: c.desc, kind: 'TREASURY' } };
    pushLog(logs, state, player, 'TREASURY', tile.name, c.cashDelta, `${player.name} membuka Dana Umum: ${c.title}.`);
    checkBankruptcy(state, player, null, logs);
    if (state.status !== 'FINISHED') state.phase = 'CARD';
  } else if (tile.category === 'TAX') {
    player.cash -= tile.rent;
    state.lastLanding = { tileIdx: newPos, action: 'TAX', amount: tile.rent };
    pushLog(logs, state, player, 'TAX', tile.name, tile.rent, `${player.name} membayar ${tile.name} sebesar ${formatMoney(tile.rent, cur)}.`);
    checkBankruptcy(state, player, null, logs);
    if (state.status !== 'FINISHED') state.phase = 'WAIT_END';
  } else if (tile.category === 'CORNER_ENFORCEMENT') {
    player.position = 10;
    player.frozenTurns = 1;
    state.lastLanding = { tileIdx: 10, action: 'AUDIT_FREEZE', amount: 0 };
    pushLog(logs, state, player, 'AUDIT_FREEZE', tiles[10].name, 0, `${player.name} terkena audit dan ditahan 1 giliran.`);
    state.phase = 'WAIT_END';
  } else {
    state.lastLanding = { tileIdx: newPos, action: 'CORNER', amount: 0 };
    pushLog(logs, state, player, 'CORNER', tile.name, 0, `${player.name} mendarat di ${tile.name}.`);
    state.phase = 'WAIT_END';
  }
}

export function buyCurrentProperty(state: MatchState, actorUid: string, logs: AuditLogEntry[]): void {
  const player = getPlayer(state, actorUid);
  if (!player || state.currentTurnUid !== actorUid) throw new Error('Bukan giliran Anda.');
  const arena = sanitizeArena(state.arena);
  const tiles = getArenaTiles(arena);
  const cur = ARENA_META[arena].currency;
  const tidx = player.position;
  const tile = tiles[tidx];
  const st = state.board[String(tidx)];
  if (!tile || !st || st.ownerUid !== null) throw new Error('Wilayah ini sudah dimiliki.');
  if (player.cash < tile.price) throw new Error('Saldo tidak mencukupi.');
  player.cash -= tile.price;
  st.ownerUid = player.uid;
  st.level = 0;
  pushLog(logs, state, player, 'ACQUIRE_PROPERTY', tile.name, tile.price, `${player.name} membeli ${tile.name} seharga ${formatMoney(tile.price, cur)}.`);
  state.phase = 'WAIT_END';
}

export function upgradeProperty(state: MatchState, actorUid: string, tileIdx: number, logs: AuditLogEntry[]): void {
  const player = getPlayer(state, actorUid);
  if (!player || state.currentTurnUid !== actorUid) throw new Error('Bukan giliran Anda.');
  const arena = sanitizeArena(state.arena);
  const tiles = getArenaTiles(arena);
  const cur = ARENA_META[arena].currency;
  const tile = tiles[tileIdx];
  const st = state.board[String(tileIdx)];
  if (!tile || tile.category !== 'PROPERTY' || !st || st.ownerUid !== actorUid || st.mortgaged) {
    throw new Error('Wilayah ini belum bisa dibangun.');
  }
  if (st.level >= 4) throw new Error('Bangunan sudah mencapai tingkat Landmark.');
  const cost = getBuildCost(tileIdx, arena);
  if (player.cash < cost) throw new Error('Saldo tidak mencukupi untuk membangun.');
  player.cash -= cost;
  st.level += 1;
  pushLog(logs, state, player, 'DEVELOP_PROPERTY', tile.name, cost, `${player.name} membangun ${tile.name} ke Tahap ${st.level}.`);
  state.phase = 'WAIT_END';
}

export function passEncounter(state: MatchState, actorUid: string): void {
  if (state.currentTurnUid !== actorUid) throw new Error('Bukan giliran Anda.');
  if (state.phase === 'ENCOUNTER' || state.phase === 'CARD') {
    state.phase = 'WAIT_END';
  }
}

export function startAuction(state: MatchState, actorUid: string, logs: AuditLogEntry[]): void {
  const player = getPlayer(state, actorUid);
  if (!player || state.currentTurnUid !== actorUid) throw new Error('Bukan giliran Anda.');
  const arena = sanitizeArena(state.arena);
  const tiles = getArenaTiles(arena);
  const cur = ARENA_META[arena].currency;
  const tidx = player.position;
  const st = state.board[String(tidx)];
  if (!st || st.ownerUid !== null) throw new Error('Wilayah ini tidak terbuka untuk lelang.');
  const opening = Math.round(tiles[tidx].price * 0.5);
  state.activeAuction = {
    tileIdx: tidx,
    currentBid: opening,
    highestBidderUid: null,
    expiresAtMs: Date.now() + 10000,
  };
  state.phase = 'AUCTION';
  pushLog(logs, state, player, 'AUCTION_START', tiles[tidx].name, opening, `Lelang terbuka dimulai untuk ${tiles[tidx].name} mulai ${formatMoney(opening, cur)}.`);
}

export function placeAuctionBid(state: MatchState, actorUid: string, increment: number, logs: AuditLogEntry[]): void {
  const auc = state.activeAuction;
  const player = getPlayer(state, actorUid);
  if (!auc || !player || player.bankrupt) throw new Error('Tidak ada lelang aktif.');
  const arena = sanitizeArena(state.arena);
  const tiles = getArenaTiles(arena);
  const cur = ARENA_META[arena].currency;
  const baseInc = cur === 'USD' ? 25000 : 1500000;
  const actualInc = increment > 0 ? increment : baseInc;
  const nextBid = auc.highestBidderUid === null ? auc.currentBid : auc.currentBid + actualInc;
  if (player.cash < nextBid) throw new Error('Saldo tidak cukup untuk menawar.');
  auc.currentBid = nextBid;
  auc.highestBidderUid = actorUid;
  auc.expiresAtMs = Date.now() + 7000;
  pushLog(logs, state, player, 'AUCTION_BID', tiles[auc.tileIdx].name, nextBid, `${player.name} menawar ${formatMoney(nextBid, cur)}.`);

  const capPrice = Math.round(tiles[auc.tileIdx].price * 1.12);
  for (const bot of state.players) {
    if (!bot.isBot || bot.bankrupt || bot.uid === auc.highestBidderUid) continue;
    const nextBotBid = auc.currentBid + baseInc;
    if (nextBotBid <= Math.min(capPrice, Math.round(bot.cash * 0.55)) && crypto.randomInt(0, 100) < 42) {
      auc.currentBid = nextBotBid;
      auc.highestBidderUid = bot.uid;
      auc.expiresAtMs = Date.now() + 6500;
      pushLog(logs, state, bot, 'AUCTION_BID', tiles[auc.tileIdx].name, nextBotBid, `${bot.name} menawar balik ${formatMoney(nextBotBid, cur)}.`);
      break;
    }
  }
}

export function settleAuction(state: MatchState, logs: AuditLogEntry[]): void {
  const auc = state.activeAuction;
  if (!auc) return;
  const arena = sanitizeArena(state.arena);
  const tiles = getArenaTiles(arena);
  const cur = ARENA_META[arena].currency;
  const tile = tiles[auc.tileIdx];
  if (auc.highestBidderUid) {
    const winner = getPlayer(state, auc.highestBidderUid);
    if (winner && winner.cash >= auc.currentBid) {
      winner.cash -= auc.currentBid;
      state.board[String(auc.tileIdx)] = { ownerUid: winner.uid, level: 0, mortgaged: false };
      pushLog(logs, state, winner, 'AUCTION_WIN', tile.name, auc.currentBid, `TERJUAL: ${winner.name} memenangkan ${tile.name} di harga ${formatMoney(auc.currentBid, cur)}.`);
    }
  }
  state.activeAuction = null;
  state.phase = 'WAIT_END';
}

export function proposeTrade(
  state: MatchState,
  fromUid: string,
  toUid: string,
  offerCash: number,
  requestTileIdx: number,
  logs: AuditLogEntry[]
): void {
  const from = getPlayer(state, fromUid);
  const to = getPlayer(state, toUid);
  if (!from || !to || from.uid === to.uid || offerCash < 0 || from.cash < offerCash) {
    throw new Error('Ketentuan tukar tambah tidak valid.');
  }
  const arena = sanitizeArena(state.arena);
  const tiles = getArenaTiles(arena);
  const cur = ARENA_META[arena].currency;
  const st = state.board[String(requestTileIdx)];
  if (!st || st.ownerUid !== toUid) throw new Error('Wilayah target tidak dimiliki pihak lawan.');

  if (to.isBot) {
    const tile = tiles[requestTileIdx];
    const valuation = tile.price * (1 + st.level);
    const minOffer = Math.round(valuation * 1.1);
    if (offerCash >= minOffer) {
      from.cash -= offerCash;
      to.cash += offerCash;
      st.ownerUid = from.uid;
      pushLog(logs, state, from, 'TRADE_SETTLED', tile.name, offerCash, `SEPAKAT: ${from.name} membeli ${tile.name} dari ${to.name} seharga ${formatMoney(offerCash, cur)}.`);
    } else {
      throw new Error(`Penawaran ditolak: minimal ${formatMoney(minOffer, cur)} (110% valuasi).`);
    }
  } else {
    state.pendingTrade = {
      id: `tr_${crypto.randomBytes(4).toString('hex')}`,
      fromUid,
      toUid,
      offerCash,
      offerTileIdx: null,
      requestTileIdx,
    };
    pushLog(logs, state, from, 'TRADE_PROPOSED', tiles[requestTileIdx].name, offerCash, `${from.name} mengirim tawaran ke ${to.name} (${formatMoney(offerCash, cur)}).`);
  }
}

export function respondTrade(state: MatchState, actorUid: string, accept: boolean, logs: AuditLogEntry[]): void {
  const tr = state.pendingTrade;
  if (!tr || tr.toUid !== actorUid) throw new Error('Tidak ada tawaran dagang aktif.');
  const arena = sanitizeArena(state.arena);
  const tiles = getArenaTiles(arena);
  const from = getPlayer(state, tr.fromUid);
  const to = getPlayer(state, tr.toUid);
  if (accept && from && to && from.cash >= tr.offerCash && tr.requestTileIdx !== null) {
    const st = state.board[String(tr.requestTileIdx)];
    if (st && st.ownerUid === to.uid) {
      from.cash -= tr.offerCash;
      to.cash += tr.offerCash;
      st.ownerUid = from.uid;
      pushLog(logs, state, to, 'TRADE_SETTLED', tiles[tr.requestTileIdx].name, tr.offerCash, `${to.name} menyetujui kontrak dagang dengan ${from.name}.`);
    }
  } else if (to) {
    pushLog(logs, state, to, 'TRADE_DECLINED', null, 0, `${to.name} menolak penawaran dagang.`);
  }
  state.pendingTrade = null;
}

export function issueBankLoan(state: MatchState, borrowerUid: string, principal: number, logs: AuditLogEntry[]): void {
  const player = getPlayer(state, borrowerUid);
  const arena = sanitizeArena(state.arena);
  const meta = ARENA_META[arena];
  const cur = meta.currency;
  const maxLoan = cur === 'USD' ? 600_000 : 50_000_000;
  if (!player || principal <= 0 || principal > maxLoan) throw new Error('Nominal pinjaman melebihi batas kredit.');
  player.cash += principal;
  const dueAmount = Math.round(principal * 1.05);
  state.loans.push({
    id: `ln_${crypto.randomBytes(4).toString('hex')}`,
    lenderUid: 'CENTRAL_BANK',
    borrowerUid,
    principal,
    dueAmount,
    turnsLeft: 5,
  });
  pushLog(logs, state, player, 'LOAN_ISSUED', 'Kredit Bank Daerah', principal, `${player.name} menarik kredit ${formatMoney(principal, cur)} (bunga 5%, jatuh tempo 5 giliran).`);
}

export function endTurnAndStep(state: MatchState, actorUid: string, logs: AuditLogEntry[]): void {
  if (state.currentTurnUid !== actorUid) throw new Error('Bukan giliran Anda.');
  if (state.status !== 'ACTIVE') return;
  const arena = sanitizeArena(state.arena);
  const tiles = getArenaTiles(arena);
  const cur = ARENA_META[arena].currency;

  for (let i = state.loans.length - 1; i >= 0; i--) {
    const ln = state.loans[i];
    if (ln.borrowerUid !== actorUid) continue;
    ln.turnsLeft -= 1;
    if (ln.turnsLeft <= 0) {
      const b = getPlayer(state, ln.borrowerUid);
      if (b) {
        if (b.cash >= ln.dueAmount) {
          b.cash -= ln.dueAmount;
          pushLog(logs, state, b, 'LOAN_REPAID', 'Kredit Bank', ln.dueAmount, `${b.name} melunasi kredit ${formatMoney(ln.dueAmount, cur)}.`);
        } else {
          b.reputation = Math.max(10, b.reputation - 25);
          let bestIdx = -1;
          let bestVal = -1;
          for (const [k, st] of Object.entries(state.board)) {
            if (st.ownerUid === b.uid && (tiles[Number(k)]?.price ?? 0) > bestVal) {
              bestVal = tiles[Number(k)].price;
              bestIdx = Number(k);
            }
          }
          if (bestIdx >= 0) {
            state.board[String(bestIdx)].ownerUid = null;
            state.board[String(bestIdx)].level = 0;
            pushLog(logs, state, b, 'LOAN_FORECLOSURE', tiles[bestIdx].name, bestVal, `SITA JAMINAN: ${tiles[bestIdx].name} disita dari ${b.name}!`);
          } else {
            b.cash -= ln.dueAmount;
            checkBankruptcy(state, b, null, logs);
          }
        }
      }
      state.loans.splice(i, 1);
    }
  }

  const curSeat = state.players.findIndex((p) => p.uid === state.currentTurnUid);
  for (let step = 1; step <= state.players.length; step++) {
    const nextIdx = (curSeat + step) % state.players.length;
    if (nextIdx <= curSeat) {
      state.turnNumber += 1;
      if (state.turnNumber % 8 === 0) {
        const events = WORLD_EVENTS_BY_ARENA[arena];
        state.worldEvent = events[crypto.randomInt(0, events.length)];
        state.feed.unshift(`KONDISI PASAR: ${state.worldEvent.name}`);
      }
    }
    const candidate = state.players[nextIdx];
    if (candidate.bankrupt) continue;
    if (candidate.frozenTurns > 0) {
      candidate.frozenTurns -= 1;
      pushLog(logs, state, candidate, 'AUDIT_SKIP', 'AUDIT', 0, `${candidate.name} melewati giliran karena pembekuan audit.`);
      continue;
    }
    state.currentTurnUid = candidate.uid;
    state.phase = 'WAIT_ROLL';
    break;
  }
}

export function runBotRoll(state: MatchState, logs: AuditLogEntry[]): void {
  const cur = getPlayer(state, state.currentTurnUid);
  if (!cur || !cur.isBot || state.status !== 'ACTIVE') return;
  if (state.phase === 'WAIT_ROLL') {
    rollDiceAndMove(state, cur.uid, logs);
  }
}

export function runBotFinish(state: MatchState, logs: AuditLogEntry[]): void {
  const cur = getPlayer(state, state.currentTurnUid);
  if (!cur || !cur.isBot || state.status !== 'ACTIVE') return;
  // Duplicate/late bot_finish calls must never skip the next bot's roll.
  if (state.phase === 'WAIT_ROLL' || state.phase === 'AUCTION') return;
  const arena = sanitizeArena(state.arena);
  const tiles = getArenaTiles(arena);
  const reserveFloor = arena === 'GLOBAL' ? 240_000 : 22_000_000;
  const upgradeFloor = arena === 'GLOBAL' ? 380_000 : 32_000_000;

  if (state.phase === 'ENCOUNTER' && state.lastLanding) {
    const tidx = state.lastLanding.tileIdx;
    const st = state.board[String(tidx)];
    const tile = tiles[tidx];
    if (st && st.ownerUid === null && tile && cur.cash - tile.price >= reserveFloor) {
      buyCurrentProperty(state, cur.uid, logs);
    }
  }
  if (state.phase === 'CARD') {
    state.phase = 'WAIT_END';
  }
  for (const [k, st] of Object.entries(state.board)) {
    const idx = Number(k);
    const tile = tiles[idx];
    if (st.ownerUid === cur.uid && tile?.category === 'PROPERTY' && st.level < 4 && !st.mortgaged) {
      const cost = getBuildCost(idx, arena);
      if (cur.cash - cost >= upgradeFloor) {
        upgradeProperty(state, cur.uid, idx, logs);
        break;
      }
    }
  }
  if (state.status === 'ACTIVE') {
    state.phase = 'WAIT_END';
    endTurnAndStep(state, cur.uid, logs);
  }
}

export function runBotStep(state: MatchState, logs: AuditLogEntry[]): void {
  const cur = getPlayer(state, state.currentTurnUid);
  if (!cur || !cur.isBot || state.status !== 'ACTIVE') return;
  if (state.phase === 'WAIT_ROLL') {
    runBotRoll(state, logs);
  } else {
    runBotFinish(state, logs);
  }
}
