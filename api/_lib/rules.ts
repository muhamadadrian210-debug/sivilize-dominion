import crypto from 'node:crypto';
import { CHANCE_CARDS, GLOBAL_TILES, TREASURY_CARDS, WORLD_EVENTS, type ColorGroup } from './tiles.js';

export const STARTING_CASH = 1500000;
export const START_BONUS = 200000;

export interface MatchPlayer {
  uid: string;
  seat: number;
  name: string;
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
  lenderUid: string; // 'CENTRAL_BANK' or player uid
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
  status: 'WAITING' | 'ACTIVE' | 'FINISHED';
  turnNumber: number;
  currentTurnUid: string;
  phase: 'WAIT_ROLL' | 'ENCOUNTER' | 'CARD' | 'AUCTION' | 'WAIT_END' | 'FINISHED';
  lastRoll: { die1: number; die2: number; total: number; isDouble: boolean };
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
const SEAT_COLORS = ['#D4AF37', '#EC4899', '#10B981', '#3B82F6'];
const AI_DELEGATES = [
  { uid: 'bot_jp', name: 'SakuraTrade', countryCode: 'JP', mmr: 1640, tier: 'Diamond Sovereign' },
  { uid: 'bot_de', name: 'MarktMeister', countryCode: 'DE', mmr: 1560, tier: 'Platinum Tycoon' },
  { uid: 'bot_us', name: 'WallStreetKing', countryCode: 'US', mmr: 1720, tier: 'Diamond Sovereign' },
];

export function createInitialMatchState(
  matchId: string,
  roomCode: string,
  host: { uid: string; name: string; countryCode: string; mmr: number; pawn: string }
): MatchState {
  const board: Record<string, TileOwnership> = {};
  for (const t of GLOBAL_TILES) {
    if (t.price > 0) {
      board[String(t.index)] = { ownerUid: null, level: 0, mortgaged: false };
    }
  }
  const hostPawn = (SEAT_PAWNS.includes(host.pawn as 'eagle') ? host.pawn : 'eagle') as MatchPlayer['pawn'];
  return {
    matchId,
    roomCode,
    status: 'WAITING',
    turnNumber: 1,
    currentTurnUid: host.uid,
    phase: 'WAIT_ROLL',
    lastRoll: { die1: 6, die2: 4, total: 10, isDouble: false },
    lastLanding: null,
    worldEvent: WORLD_EVENTS[0],
    players: [
      {
        uid: host.uid,
        seat: 0,
        name: host.name,
        countryCode: host.countryCode || 'ID',
        pawn: hostPawn,
        mmr: host.mmr,
        tier: host.mmr >= 1700 ? 'Diamond Sovereign' : 'Gold Executive',
        cash: STARTING_CASH,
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
    feed: [`Room ${roomCode} opened by ${host.name}. Waiting for delegates or AI fill.`],
  };
}

export function addHumanToMatch(
  state: MatchState,
  guest: { uid: string; name: string; countryCode: string; mmr: number; pawn: string }
): boolean {
  if (state.players.some((p) => p.uid === guest.uid)) return true;
  if (state.status !== 'WAITING' || state.players.length >= 4) return false;
  const seat = state.players.length;
  state.players.push({
    uid: guest.uid,
    seat,
    name: guest.name,
    countryCode: guest.countryCode || 'SG',
    pawn: SEAT_PAWNS[seat],
    mmr: guest.mmr,
    tier: guest.mmr >= 1700 ? 'Diamond Sovereign' : 'Gold Executive',
    cash: STARTING_CASH,
    position: 0,
    frozenTurns: 0,
    bankrupt: false,
    isBot: false,
    reputation: 100,
    color: SEAT_COLORS[seat],
  });
  state.feed.unshift(`${guest.name} [${guest.countryCode}] joined Seat ${seat + 1}.`);
  state.feed = state.feed.slice(0, 18);
  return true;
}

export function fillAiAndStart(state: MatchState): void {
  if (state.status === 'ACTIVE') return;
  let botIdx = 0;
  while (state.players.length < 4 && botIdx < AI_DELEGATES.length) {
    const seat = state.players.length;
    const bot = AI_DELEGATES[botIdx++];
    state.players.push({
      uid: bot.uid,
      seat,
      name: bot.name,
      countryCode: bot.countryCode,
      pawn: SEAT_PAWNS[seat],
      mmr: bot.mmr,
      tier: bot.tier,
      cash: STARTING_CASH,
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
  state.feed.unshift('Match locked 4/4. Sovereign Arena initialized.');
  state.feed = state.feed.slice(0, 18);
}

export function getPlayer(state: MatchState, uid: string): MatchPlayer | undefined {
  return state.players.find((p) => p.uid === uid);
}

export function hasMonopoly(state: MatchState, ownerUid: string, group: ColorGroup): boolean {
  if (!ownerUid || group === 'NONE' || group === 'TRANSIT' || group === 'UTILITY') return false;
  const groupTiles = GLOBAL_TILES.filter((t) => t.group === group);
  return groupTiles.length > 0 && groupTiles.every((t) => state.board[String(t.index)]?.ownerUid === ownerUid);
}

export function calculateRent(state: MatchState, tileIdx: number): number {
  const tile = GLOBAL_TILES[tileIdx];
  const st = state.board[String(tileIdx)];
  if (!st || !st.ownerUid || st.mortgaged) return 0;
  const mult = state.worldEvent.rentMult || 1.0;

  if (tile.category === 'TRANSIT') {
    const count = GLOBAL_TILES.filter((t) => t.group === 'TRANSIT' && state.board[String(t.index)]?.ownerUid === st.ownerUid).length;
    return Math.round(tile.rent * Math.pow(2, Math.max(0, count - 1)) * mult);
  }
  if (tile.category === 'UTILITY') {
    const count = GLOBAL_TILES.filter((t) => t.group === 'UTILITY' && state.board[String(t.index)]?.ownerUid === st.ownerUid).length;
    const factor = count >= 2 ? 11000 : 4500;
    return Math.round(state.lastRoll.total * factor * mult);
  }
  const stageMults = [1.0, 2.4, 4.2, 6.8, 10.5];
  let m = stageMults[Math.min(4, Math.max(0, st.level))];
  if (st.level === 0 && hasMonopoly(state, st.ownerUid, tile.group)) m = 2.0;
  return Math.round(tile.rent * m * mult);
}

export function getBuildCost(tileIdx: number): number {
  return Math.round(GLOBAL_TILES[tileIdx].price * 0.45);
}

function pushLog(logs: AuditLogEntry[], state: MatchState, player: MatchPlayer, actionType: string, propertyName: string | null, amount: number, summary: string): void {
  state.feed.unshift(summary);
  state.feed = state.feed.slice(0, 18);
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
  for (const [k, own] of Object.entries(state.board)) {
    if (debtor.cash >= 0) break;
    if (own.ownerUid === debtor.uid && !own.mortgaged) {
      own.mortgaged = true;
      debtor.cash += Math.round(GLOBAL_TILES[Number(k)].price * 0.5);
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
    pushLog(logs, state, debtor, 'BANKRUPTCY', null, debtor.cash, `${debtor.name} declared Sovereign Bankruptcy; assets transferred.`);
  }
  const alive = state.players.filter((p) => !p.bankrupt);
  if (alive.length === 1) {
    state.status = 'FINISHED';
    state.phase = 'FINISHED';
    state.winnerUid = alive[0].uid;
    pushLog(logs, state, alive[0], 'VICTORY', null, alive[0].cash, `CHAMPION: ${alive[0].name} wins Sivilize Dominion!`);
  }
}

export function rollDiceAndMove(state: MatchState, actorUid: string, logs: AuditLogEntry[]): void {
  const player = getPlayer(state, actorUid);
  if (!player || state.phase !== 'WAIT_ROLL' || state.currentTurnUid !== actorUid) {
    throw new Error('Not authorized to roll dice in current phase.');
  }

  const die1 = crypto.randomInt(1, 7);
  const die2 = crypto.randomInt(1, 7);
  const total = die1 + die2;
  state.lastRoll = { die1, die2, total, isDouble: die1 === die2 };

  const oldPos = player.position;
  const newPos = (oldPos + total) % 40;
  const passedStart = oldPos + total >= 40;
  player.position = newPos;
  if (passedStart) {
    player.cash += START_BONUS;
    pushLog(logs, state, player, 'START_PASS', 'SOVEREIGN START', START_BONUS, `${player.name} crossed Start (+$${START_BONUS.toLocaleString()}).`);
  }

  const tile = GLOBAL_TILES[newPos];
  if (tile.category === 'PROPERTY' || tile.category === 'TRANSIT' || tile.category === 'UTILITY') {
    const st = state.board[String(newPos)];
    if (!st.ownerUid) {
      state.lastLanding = { tileIdx: newPos, action: 'UNOWNED', amount: tile.price };
      state.phase = 'ENCOUNTER';
    } else if (st.ownerUid === player.uid) {
      state.lastLanding = { tileIdx: newPos, action: 'OWNED_SELF', amount: getBuildCost(newPos) };
      state.phase = 'ENCOUNTER';
    } else if (st.mortgaged) {
      state.lastLanding = { tileIdx: newPos, action: 'MORTGAGED_FREE', amount: 0 };
      state.phase = 'WAIT_END';
    } else {
      const rent = calculateRent(state, newPos);
      const owner = getPlayer(state, st.ownerUid);
      player.cash -= rent;
      if (owner) owner.cash += rent;
      state.lastLanding = { tileIdx: newPos, action: 'PAY_RENT', amount: rent, ownerUid: st.ownerUid };
      pushLog(logs, state, player, 'PAY_RENT', tile.name, rent, `${player.name} paid $${rent.toLocaleString()} rent on ${tile.name} to ${owner?.name ?? 'Owner'}.`);
      checkBankruptcy(state, player, st.ownerUid, logs);
      if (state.status !== 'FINISHED') state.phase = 'WAIT_END';
    }
  } else if (tile.category === 'CHANCE') {
    const c = CHANCE_CARDS[crypto.randomInt(0, CHANCE_CARDS.length)];
    player.cash += c.cashDelta;
    if (c.moveTo >= 0) {
      if (c.moveTo < player.position) player.cash += START_BONUS;
      player.position = c.moveTo;
    }
    state.lastLanding = { tileIdx: player.position, action: 'CHANCE', amount: c.cashDelta, card: { title: c.title, desc: c.desc, kind: 'CHANCE' } };
    pushLog(logs, state, player, 'CHANCE', tile.name, c.cashDelta, `${player.name} drew Chance: ${c.title}.`);
    checkBankruptcy(state, player, null, logs);
    if (state.status !== 'FINISHED') state.phase = 'CARD';
  } else if (tile.category === 'TREASURY') {
    const c = TREASURY_CARDS[crypto.randomInt(0, TREASURY_CARDS.length)];
    player.cash += c.cashDelta;
    state.lastLanding = { tileIdx: newPos, action: 'TREASURY', amount: c.cashDelta, card: { title: c.title, desc: c.desc, kind: 'TREASURY' } };
    pushLog(logs, state, player, 'TREASURY', tile.name, c.cashDelta, `${player.name} opened Vault: ${c.title}.`);
    checkBankruptcy(state, player, null, logs);
    if (state.status !== 'FINISHED') state.phase = 'CARD';
  } else if (tile.category === 'TAX') {
    player.cash -= tile.rent;
    state.lastLanding = { tileIdx: newPos, action: 'TAX', amount: tile.rent };
    pushLog(logs, state, player, 'TAX', tile.name, tile.rent, `${player.name} paid $${tile.rent.toLocaleString()} at ${tile.name}.`);
    checkBankruptcy(state, player, null, logs);
    if (state.status !== 'FINISHED') state.phase = 'WAIT_END';
  } else if (tile.category === 'CORNER_ENFORCEMENT') {
    player.position = 10;
    player.frozenTurns = 1;
    state.lastLanding = { tileIdx: 10, action: 'AUDIT_FREEZE', amount: 0 };
    pushLog(logs, state, player, 'AUDIT_FREEZE', 'ARBITRATION COURT', 0, `${player.name} frozen 1 turn for Sovereign Audit.`);
    state.phase = 'WAIT_END';
  } else {
    state.lastLanding = { tileIdx: newPos, action: 'CORNER', amount: 0 };
    state.phase = 'WAIT_END';
  }
}

export function buyCurrentProperty(state: MatchState, actorUid: string, logs: AuditLogEntry[]): void {
  const player = getPlayer(state, actorUid);
  if (!player || state.currentTurnUid !== actorUid) throw new Error('Not your turn.');
  const tidx = player.position;
  const tile = GLOBAL_TILES[tidx];
  const st = state.board[String(tidx)];
  if (!st || st.ownerUid !== null) throw new Error('Property is already owned.');
  if (player.cash < tile.price) throw new Error('Insufficient cash.');
  player.cash -= tile.price;
  st.ownerUid = player.uid;
  st.level = 0;
  pushLog(logs, state, player, 'ACQUIRE_PROPERTY', tile.name, tile.price, `${player.name} acquired ${tile.name} for $${tile.price.toLocaleString()}.`);
  state.phase = 'WAIT_END';
}

export function upgradeProperty(state: MatchState, actorUid: string, tileIdx: number, logs: AuditLogEntry[]): void {
  const player = getPlayer(state, actorUid);
  if (!player || state.currentTurnUid !== actorUid) throw new Error('Not your turn.');
  const tile = GLOBAL_TILES[tileIdx];
  const st = state.board[String(tileIdx)];
  if (!tile || tile.category !== 'PROPERTY' || !st || st.ownerUid !== actorUid || st.mortgaged) {
    throw new Error('Cannot upgrade this tile.');
  }
  if (st.level >= 4) throw new Error('Already Sovereign Landmark.');
  const cost = getBuildCost(tileIdx);
  if (player.cash < cost) throw new Error('Insufficient cash to develop.');
  player.cash -= cost;
  st.level += 1;
  pushLog(logs, state, player, 'DEVELOP_PROPERTY', tile.name, cost, `${player.name} developed ${tile.name} to Stage ${st.level}.`);
  state.phase = 'WAIT_END';
}

export function startAuction(state: MatchState, actorUid: string, logs: AuditLogEntry[]): void {
  const player = getPlayer(state, actorUid);
  if (!player || state.currentTurnUid !== actorUid) throw new Error('Not your turn.');
  const tidx = player.position;
  const st = state.board[String(tidx)];
  if (!st || st.ownerUid !== null) throw new Error('Tile is not open for auction.');
  const opening = Math.round(GLOBAL_TILES[tidx].price * 0.5);
  state.activeAuction = {
    tileIdx: tidx,
    currentBid: opening,
    highestBidderUid: null,
    expiresAtMs: Date.now() + 10000,
  };
  state.phase = 'AUCTION';
  pushLog(logs, state, player, 'AUCTION_START', GLOBAL_TILES[tidx].name, opening, `Public Auction opened for ${GLOBAL_TILES[tidx].name} at $${opening.toLocaleString()}.`);
}

export function placeAuctionBid(state: MatchState, actorUid: string, increment: number, logs: AuditLogEntry[]): void {
  const auc = state.activeAuction;
  const player = getPlayer(state, actorUid);
  if (!auc || !player || player.bankrupt) throw new Error('No active auction.');
  const nextBid = auc.highestBidderUid === null ? auc.currentBid + Math.max(0, increment - 10000) : auc.currentBid + increment;
  if (player.cash < nextBid) throw new Error('Insufficient liquidity for bid.');
  auc.currentBid = nextBid;
  auc.highestBidderUid = actorUid;
  auc.expiresAtMs = Date.now() + 7000;
  pushLog(logs, state, player, 'AUCTION_BID', GLOBAL_TILES[auc.tileIdx].name, nextBid, `${player.name} bid $${nextBid.toLocaleString()}.`);

  // Smart AI counter-bid simulation inside server transaction
  const capPrice = Math.round(GLOBAL_TILES[auc.tileIdx].price * 1.12);
  for (const bot of state.players) {
    if (!bot.isBot || bot.bankrupt || bot.uid === auc.highestBidderUid) continue;
    const nextBotBid = auc.currentBid + 25000;
    if (nextBotBid <= Math.min(capPrice, Math.round(bot.cash * 0.6)) && crypto.randomInt(0, 100) < 42) {
      auc.currentBid = nextBotBid;
      auc.highestBidderUid = bot.uid;
      auc.expiresAtMs = Date.now() + 6500;
      pushLog(logs, state, bot, 'AUCTION_BID', GLOBAL_TILES[auc.tileIdx].name, nextBotBid, `${bot.name} counter-bid $${nextBotBid.toLocaleString()}.`);
      break;
    }
  }
}

export function settleAuction(state: MatchState, logs: AuditLogEntry[]): void {
  const auc = state.activeAuction;
  if (!auc) return;
  const tile = GLOBAL_TILES[auc.tileIdx];
  if (auc.highestBidderUid) {
    const winner = getPlayer(state, auc.highestBidderUid);
    if (winner && winner.cash >= auc.currentBid) {
      winner.cash -= auc.currentBid;
      state.board[String(auc.tileIdx)] = { ownerUid: winner.uid, level: 0, mortgaged: false };
      pushLog(logs, state, winner, 'AUCTION_WIN', tile.name, auc.currentBid, `SOLD: ${winner.name} won ${tile.name} at $${auc.currentBid.toLocaleString()}.`);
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
    throw new Error('Invalid bilateral trade terms.');
  }
  const st = state.board[String(requestTileIdx)];
  if (!st || st.ownerUid !== toUid) throw new Error('Requested tile is not owned by target.');

  if (to.isBot) {
    const tile = GLOBAL_TILES[requestTileIdx];
    const valuation = tile.price * (1 + st.level);
    if (offerCash >= Math.round(valuation * 1.1)) {
      from.cash -= offerCash;
      to.cash += offerCash;
      st.ownerUid = from.uid;
      pushLog(logs, state, from, 'TRADE_SETTLED', tile.name, offerCash, `TRADE ACCEPTED: ${from.name} bought ${tile.name} from ${to.name} for $${offerCash.toLocaleString()}.`);
    } else {
      throw new Error(`Counterparty declined: offer must reach $${Math.round(valuation * 1.1).toLocaleString()} (110% valuation).`);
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
    pushLog(logs, state, from, 'TRADE_PROPOSED', GLOBAL_TILES[requestTileIdx].name, offerCash, `${from.name} sent bilateral offer to ${to.name} ($${offerCash.toLocaleString()}).`);
  }
}

export function respondTrade(state: MatchState, actorUid: string, accept: boolean, logs: AuditLogEntry[]): void {
  const tr = state.pendingTrade;
  if (!tr || tr.toUid !== actorUid) throw new Error('No pending bilateral trade for you.');
  const from = getPlayer(state, tr.fromUid);
  const to = getPlayer(state, tr.toUid);
  if (accept && from && to && from.cash >= tr.offerCash && tr.requestTileIdx !== null) {
    const st = state.board[String(tr.requestTileIdx)];
    if (st && st.ownerUid === to.uid) {
      from.cash -= tr.offerCash;
      to.cash += tr.offerCash;
      st.ownerUid = from.uid;
      pushLog(logs, state, to, 'TRADE_SETTLED', GLOBAL_TILES[tr.requestTileIdx].name, tr.offerCash, `${to.name} accepted trade with ${from.name}.`);
    }
  } else if (to) {
    pushLog(logs, state, to, 'TRADE_DECLINED', null, 0, `${to.name} declined bilateral trade offer.`);
  }
  state.pendingTrade = null;
}

export function issueBankLoan(state: MatchState, borrowerUid: string, principal: number, logs: AuditLogEntry[]): void {
  const player = getPlayer(state, borrowerUid);
  if (!player || principal <= 0 || principal > 600000) throw new Error('Invalid loan principal.');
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
  pushLog(logs, state, player, 'LOAN_ISSUED', 'Reserve Bank Credit', principal, `${player.name} executed $${principal.toLocaleString()} Loan Contract (5% due in 5 turns).`);
}

export function endTurnAndStep(state: MatchState, actorUid: string, logs: AuditLogEntry[]): void {
  if (state.currentTurnUid !== actorUid) throw new Error('Not your turn.');
  if (state.status !== 'ACTIVE') return;

  // Settle maturing loans
  for (let i = state.loans.length - 1; i >= 0; i--) {
    const ln = state.loans[i];
    ln.turnsLeft -= 1;
    if (ln.turnsLeft <= 0) {
      const b = getPlayer(state, ln.borrowerUid);
      if (b) {
        if (b.cash >= ln.dueAmount) {
          b.cash -= ln.dueAmount;
          pushLog(logs, state, b, 'LOAN_REPAID', 'Reserve Bank Credit', ln.dueAmount, `${b.name} repaid $${ln.dueAmount.toLocaleString()} loan.`);
        } else {
          b.reputation = Math.max(10, b.reputation - 25);
          // Foreclose highest owned property
          let bestIdx = -1;
          let bestVal = -1;
          for (const [k, st] of Object.entries(state.board)) {
            if (st.ownerUid === b.uid && GLOBAL_TILES[Number(k)].price > bestVal) {
              bestVal = GLOBAL_TILES[Number(k)].price;
              bestIdx = Number(k);
            }
          }
          if (bestIdx >= 0) {
            state.board[String(bestIdx)].ownerUid = null;
            state.board[String(bestIdx)].level = 0;
            pushLog(logs, state, b, 'LOAN_FORECLOSURE', GLOBAL_TILES[bestIdx].name, bestVal, `DEFAULT: ${GLOBAL_TILES[bestIdx].name} foreclosed from ${b.name}!`);
          } else {
            b.cash -= ln.dueAmount;
            checkBankruptcy(state, b, null, logs);
          }
        }
      }
      state.loans.splice(i, 1);
    }
  }

  // Advance turn to next non-bankrupt, non-frozen seat
  const curSeat = state.players.findIndex((p) => p.uid === state.currentTurnUid);
  for (let step = 1; step <= state.players.length; step++) {
    const nextIdx = (curSeat + step) % state.players.length;
    if (nextIdx === 0) {
      state.turnNumber += 1;
      if (state.turnNumber % 8 === 0) {
        state.worldEvent = WORLD_EVENTS[crypto.randomInt(0, WORLD_EVENTS.length)];
        state.feed.unshift(`WORLD EVENT: ${state.worldEvent.name}`);
      }
    }
    const candidate = state.players[nextIdx];
    if (candidate.bankrupt) continue;
    if (candidate.frozenTurns > 0) {
      candidate.frozenTurns -= 1;
      continue;
    }
    state.currentTurnUid = candidate.uid;
    state.phase = 'WAIT_ROLL';
    break;
  }
}

export function runBotTurn(state: MatchState, logs: AuditLogEntry[]): void {
  const cur = getPlayer(state, state.currentTurnUid);
  if (!cur || !cur.isBot || state.status !== 'ACTIVE') return;
  if (state.phase === 'WAIT_ROLL') {
    rollDiceAndMove(state, cur.uid, logs);
  }
  if (state.phase === 'ENCOUNTER' && state.lastLanding) {
    const tidx = state.lastLanding.tileIdx;
    const st = state.board[String(tidx)];
    if (st && st.ownerUid === null && cur.cash - GLOBAL_TILES[tidx].price >= 240000) {
      buyCurrentProperty(state, cur.uid, logs);
    }
  }
  // Bot develops an owned property when flush with cash
  for (const [k, st] of Object.entries(state.board)) {
    const idx = Number(k);
    if (st.ownerUid === cur.uid && GLOBAL_TILES[idx].category === 'PROPERTY' && st.level < 4 && !st.mortgaged) {
      const cost = getBuildCost(idx);
      if (cur.cash - cost >= 380000) {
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
