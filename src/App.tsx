import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { MatchState } from '../api/_lib/rules';
import {
  equipCosmetic,
  fetchMatchState,
  fetchOpenRooms,
  initOrLoadSession,
  matchmakingAction,
  postGameAction,
  updateProfileName,
} from './lib/apiClient';
import { CLIENT_TILES, formatLocal, formatUsd, type LedgerItem, type OnlinePlayerProfile, type ScreenView } from './lib/types';
import { DominionStageCanvas, type CameraPreset } from './three/DominionStageCanvas';
import {
  BuildingIcon,
  CrownIcon,
  DiceIcon,
  GavelIcon,
  GlobeIcon,
  HandshakeIcon,
  PlayIcon,
  ScaleIcon,
  TrophyIcon,
  VaultIcon,
} from './ui/Icons';

export default function App() {
  const [screen, setScreen] = useState<ScreenView>('MENU');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('ISOMETRIC');
  const [profile, setProfile] = useState<OnlinePlayerProfile | null>(null);
  const [leaderboard, setLeaderboard] = useState<OnlinePlayerProfile[]>([]);
  const [openRooms, setOpenRooms] = useState<Array<{ id: string; room_code: string; player_count: number; host_name: string }>>([]);
  const [matchState, setMatchState] = useState<MatchState | null>(null);
  const [ledger, setLedger] = useState<LedgerItem[]>([]);
  const [matchId, setMatchId] = useState<string>('');
  const [joinCode, setJoinCode] = useState<string>('');
  const [nameInput, setNameInput] = useState<string>('Adrian');
  const [busy, setBusy] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [vaultInspect, setVaultInspect] = useState<string>('eagle');
  const [tribunalTab, setTribunalTab] = useState<'EVIDENCE' | 'LOGS' | 'BRACKET'>('EVIDENCE');
  const [tradeTargetUid, setTradeTargetUid] = useState<string>('');
  const [tradeCash, setTradeCash] = useState<number>(250000);
  const [tradeTileIdx, setTradeTileIdx] = useState<number>(-1);
  const [auctionRemainSec, setAuctionRemainSec] = useState<number>(10);

  // Boot authenticated session from Neon Postgres
  const loadSession = useCallback(async () => {
    try {
      const { player, leaderboard: lb } = await initOrLoadSession();
      setProfile(player);
      setNameInput(player.name);
      setLeaderboard(lb);
      const rooms = await fetchOpenRooms();
      setOpenRooms(rooms);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach game server.');
    }
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  // Real-time online match synchronization polling
  useEffect(() => {
    if (!matchId || (screen !== 'LOBBY' && screen !== 'BOARD' && screen !== 'ENCOUNTER' && screen !== 'AUCTION' && screen !== 'TRADE' && screen !== 'TOURNAMENT')) {
      return;
    }
    const timer = window.setInterval(async () => {
      try {
        const res = await fetchMatchState(matchId);
        setMatchState(res.state);
        setLedger(res.ledger);

        if (screen === 'LOBBY' && res.state.status === 'ACTIVE') {
          setScreen('BOARD');
        } else if (res.state.phase === 'AUCTION' && res.state.activeAuction && screen === 'BOARD') {
          setScreen('AUCTION');
        } else if (res.state.phase !== 'AUCTION' && screen === 'AUCTION') {
          setScreen('BOARD');
        }

        // Host browser drives AI Bot turns cleanly when seated active player is a bot
        const curPlayer = res.state.players.find((p) => p.uid === res.state.currentTurnUid);
        if (
          res.state.status === 'ACTIVE' &&
          curPlayer?.isBot &&
          profile &&
          res.state.players[0]?.uid === profile.uid
        ) {
          const stepped = await postGameAction(matchId, 'step_bot');
          setMatchState(stepped.state);
          setLedger(stepped.ledger);
        }
      } catch {
        // Silent transient poll retry
      }
    }, 1250);
    return () => window.clearInterval(timer);
  }, [matchId, screen, profile]);

  // Countdown visual for active Auction
  useEffect(() => {
    if (!matchState?.activeAuction) return;
    const t = window.setInterval(() => {
      const rem = Math.max(0, ((matchState.activeAuction?.expiresAtMs ?? Date.now()) - Date.now()) / 1000);
      setAuctionRemainSec(Number(rem.toFixed(1)));
    }, 200);
    return () => window.clearInterval(t);
  }, [matchState?.activeAuction]);

  const myPlayer = useMemo(() => {
    if (!matchState || !profile) return null;
    return matchState.players.find((p) => p.uid === profile.uid) ?? null;
  }, [matchState, profile]);

  const isMyTurn = Boolean(matchState && myPlayer && matchState.currentTurnUid === myPlayer.uid && matchState.status === 'ACTIVE');

  const encounterTile = useMemo(() => {
    const idx = matchState?.lastLanding?.tileIdx ?? myPlayer?.position ?? 3;
    return CLIENT_TILES[idx] ?? CLIENT_TILES[3];
  }, [matchState, myPlayer]);

  const runApi = async <T,>(fn: () => Promise<T>): Promise<T | null> => {
    setBusy(true);
    setErrorMsg('');
    try {
      return await fn();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Action failed.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  const handleQuickOrCreate = async (mode: 'quick_match' | 'create_room') => {
    await runApi(async () => {
      if (profile && nameInput.trim() && nameInput.trim() !== profile.name) {
        const upd = await updateProfileName(nameInput.trim());
        setProfile(upd);
      }
      const res = await matchmakingAction(mode);
      setMatchId(res.matchId);
      setMatchState(res.state);
      setScreen('LOBBY');
    });
  };

  const handleJoinRoom = async (codeOverride?: string) => {
    const targetCode = (codeOverride ?? joinCode).trim().toUpperCase();
    if (!targetCode) return;
    await runApi(async () => {
      const res = await matchmakingAction('join_room', { roomCode: targetCode });
      setMatchId(res.matchId);
      setMatchState(res.state);
      setScreen('LOBBY');
    });
  };

  const handleLaunchMatch = async () => {
    if (!matchId) return;
    await runApi(async () => {
      const res = await matchmakingAction('start_or_fill', { matchId });
      setMatchState(res.state);
      setScreen('BOARD');
    });
  };

  const handleGameAction = async (action: string, payload?: Record<string, unknown>, nextScreen?: ScreenView) => {
    if (!matchId) return;
    await runApi(async () => {
      const res = await postGameAction(matchId, action, payload);
      setMatchState(res.state);
      setLedger(res.ledger);
      if (nextScreen) {
        setScreen(nextScreen);
      } else if (action === 'roll_dice' && res.state.phase === 'ENCOUNTER') {
        setScreen('ENCOUNTER');
      } else if (res.state.phase === 'AUCTION') {
        setScreen('AUCTION');
      }
    });
  };

  const ownedCount = (uid: string) => {
    if (!matchState) return 0;
    return Object.values(matchState.board).filter((b) => b.ownerUid === uid).length;
  };

  const targetCandidateUids = useMemo(() => {
    if (!matchState || !profile) return [];
    return matchState.players.filter((p) => p.uid !== profile.uid && !p.bankrupt);
  }, [matchState, profile]);

  const targetOwnedTiles = useMemo(() => {
    if (!matchState) return [];
    const effTarget = tradeTargetUid || targetCandidateUids[0]?.uid || '';
    return Object.entries(matchState.board)
      .filter(([, own]) => own.ownerUid === effTarget)
      .map(([idx]) => CLIENT_TILES[Number(idx)]);
  }, [matchState, tradeTargetUid, targetCandidateUids]);

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none text-[#F8FAFC]">
      {/* Persistent Ultra-Realistic Three.js PBR Stage */}
      <DominionStageCanvas
        screen={screen}
        matchState={matchState}
        cameraPreset={cameraPreset}
        encounterBiome={encounterTile.biome}
        vaultInspectItem={vaultInspect}
        boardTheme={profile?.equipped_board ?? 'walnut_obsidian'}
      />

      {/* Global Error Toast */}
      {errorMsg && (
        <div
          role="alert"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-[#7F1D1D]/95 border border-[#EF4444] text-xs font-medium text-[#FEE2E2] flex items-center gap-3 shadow-2xl"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            className="px-2 py-1 min-h-0 rounded bg-black/30 hover:bg-black/50 text-[#FEE2E2]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCREEN 1: MAIN MENU & STRATEGIC HUB                                 */}
      {/* =================================================================== */}
      {screen === 'MENU' && (
        <main className="relative z-10 w-full h-full flex justify-between items-start p-6 md:p-10 pointer-events-none">
          <section className="panel-surface rounded-2xl p-6 w-full max-w-[420px] pointer-events-auto flex flex-col gap-4">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#D4AF37] uppercase">
                Sivilize Corp · Online 3D Esport
              </p>
              <h1 className="font-display text-3xl md:text-4xl font-bold tracking-wide text-[#F3E5AB]">
                SIVILIZE DOMINION
              </h1>
              <p className="text-sm text-[#94A3B8]">
                Global 3D Property Trading &amp; Sovereign Strategy
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="delegate-name" className="block text-xs font-medium text-[#CBD5E1]">
                Sovereign Delegate Handle
              </label>
              <input
                id="delegate-name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={24}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#080C14] border border-white/15 text-sm text-[#F8FAFC]"
                placeholder="Enter delegate name"
              />
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => handleQuickOrCreate('quick_match')}
              className="cta-gold rounded-lg px-4 py-3 flex items-center justify-center gap-2.5 text-sm"
            >
              <PlayIcon className="w-4 h-4" />
              <span>PLAY ONLINE MATCH</span>
            </button>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleQuickOrCreate('create_room')}
                className="px-4 py-2.5 rounded-lg bg-[#1A2338] hover:bg-[#232F4A] border border-white/15 flex items-center gap-3 text-sm font-semibold text-[#F8FAFC]"
              >
                <GlobeIcon className="w-4 h-4 text-[#D4AF37]" />
                <span>CREATE PRIVATE ROOM (INVITE FRIENDS)</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen('TOURNAMENT')}
                className="px-4 py-2.5 rounded-lg bg-[#1A2338] hover:bg-[#232F4A] border border-white/15 flex items-center gap-3 text-sm font-semibold text-[#F8FAFC]"
              >
                <TrophyIcon className="w-4 h-4 text-[#D4AF37]" />
                <span>GLOBAL TOURNAMENTS &amp; TRIBUNAL</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen('VAULT')}
                className="px-4 py-2.5 rounded-lg bg-[#1A2338] hover:bg-[#232F4A] border border-white/15 flex items-center gap-3 text-sm font-semibold text-[#F8FAFC]"
              >
                <VaultIcon className="w-4 h-4 text-[#D4AF37]" />
                <span>SOVEREIGN VAULT (3D COSMETICS)</span>
              </button>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-white/10">
              <input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="ROOM CODE (E.G. DOM-7K4Q)"
                className="flex-1 px-3 py-2.5 rounded-lg bg-[#080C14] border border-white/15 font-mono text-xs text-[#F8FAFC]"
              />
              <button
                type="button"
                disabled={busy || !joinCode.trim()}
                onClick={() => handleJoinRoom()}
                className="px-4 py-2.5 rounded-lg bg-[#1E293B] hover:bg-[#2A3950] border border-[#D4AF37]/40 text-xs font-bold text-[#F3E5AB]"
              >
                JOIN
              </button>
            </div>
          </section>

          {/* Top-Right Sovereign Profile Badge */}
          <aside className="hidden md:flex panel-surface rounded-2xl p-4 w-72 pointer-events-auto flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
                SOVEREIGN ID
              </span>
              <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/40 font-mono text-[11px] text-[#F3E5AB]">
                [{profile?.flag_code ?? 'ID'}]
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-lg bg-[#1A2338] border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                <CrownIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-[#F8FAFC]">{profile?.name ?? 'Connecting...'}</div>
                <div className="text-xs font-mono text-[#10B981] tabular-nums">
                  MMR {profile?.mmr ?? 1500} · {profile?.crowns ?? 2500} Crowns
                </div>
              </div>
            </div>
          </aside>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 2: ONLINE MATCHMAKING & ROOM LOBBY                           */}
      {/* =================================================================== */}
      {screen === 'LOBBY' && (
        <main className="relative z-10 w-full h-full flex flex-col justify-between p-6 md:p-8 pointer-events-none">
          <header className="panel-surface rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 pointer-events-auto">
            <div className="flex items-center gap-3">
              <CrownIcon className="w-5 h-5 text-[#D4AF37]" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#F3E5AB]">
                  RANKED ARENA LOBBY · ROOM {matchState?.roomCode ?? '---'}
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Share Room Code with online players or launch immediately with Sovereign AI Delegates
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1.5 rounded-lg bg-[#1A2338] border border-[#D4AF37]/30 font-mono text-xs text-[#F3E5AB] tabular-nums">
                SEATS {matchState?.players.length ?? 1}/4
              </span>
              <button
                type="button"
                onClick={() => setScreen('MENU')}
                className="px-4 py-2 rounded-lg bg-[#1E293B] hover:bg-[#27364F] border border-white/15 text-xs font-semibold"
              >
                BACK TO HUB
              </button>
            </div>
          </header>

          <footer className="panel-surface rounded-2xl p-5 pointer-events-auto flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((seatIdx) => {
                const p = matchState?.players[seatIdx];
                return (
                  <div
                    key={seatIdx}
                    className={`rounded-xl p-3.5 border ${
                      p ? 'bg-[#1A2338]/90 border-[#D4AF37]/40' : 'bg-[#080C14]/70 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#94A3B8]">
                      <span>SEAT 0{seatIdx + 1}</span>
                      <span>{p ? `[${p.countryCode}]` : 'OPEN'}</span>
                    </div>
                    <div className="mt-1 text-sm font-bold text-[#F8FAFC]">
                      {p ? p.name : 'AI Delegate Ready'}
                    </div>
                    <div className="text-xs font-mono text-[#F3E5AB] tabular-nums mt-0.5">
                      {p ? `MMR ${p.mmr} · ${p.pawn.toUpperCase()}` : 'Auto-fills on Launch'}
                    </div>
                  </div>
                );
              })}
            </div>

            {openRooms.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                <span>Open Online Rooms:</span>
                {openRooms.slice(0, 4).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleJoinRoom(r.room_code)}
                    className="px-3 py-1.5 min-h-[36px] rounded bg-[#1A2338] hover:bg-[#232F4A] border border-white/15 font-mono text-[#F3E5AB]"
                  >
                    {r.room_code} ({r.player_count}/4 · {r.host_name})
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleLaunchMatch}
              className="cta-gold rounded-xl py-3.5 text-sm flex items-center justify-center gap-2"
            >
              <PlayIcon className="w-4 h-4" />
              <span>LOCK ROSTER &amp; LAUNCH 3D BOARD</span>
            </button>
          </footer>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 3: IN-GAME 3D LUXURY BOARD HUD                               */}
      {/* =================================================================== */}
      {screen === 'BOARD' && matchState && (
        <main className="relative z-10 w-full h-full pointer-events-none">
          {/* Top-Left Sovereign Player Card */}
          <div className="fixed top-4 left-4 panel-surface rounded-xl p-4 w-72 pointer-events-auto">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#94A3B8]">
              <span>{myPlayer?.name ?? profile?.name} [{myPlayer?.countryCode ?? 'ID'}]</span>
              <span className="text-[#10B981]">REP {myPlayer?.reputation ?? 100}</span>
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#D4AF37] tabular-nums">
              {formatUsd(myPlayer?.cash ?? 1500000)}
            </div>
            <div className="mt-0.5 text-xs text-[#CBD5E1] font-mono tabular-nums">
              {ownedCount(myPlayer?.uid ?? '')} Territories · {matchState.loans.filter((l) => l.borrowerUid === myPlayer?.uid).length} Active Loans
            </div>
          </div>

          {/* Left-Rail Opponents List */}
          <div className="fixed top-36 left-4 panel-surface rounded-xl p-3.5 w-64 space-y-2.5 pointer-events-auto">
            {matchState.players
              .filter((p) => p.uid !== myPlayer?.uid)
              .map((opp) => (
                <div
                  key={opp.uid}
                  className={`flex items-center justify-between text-xs pb-2 border-b border-white/10 last:border-0 last:pb-0 ${
                    matchState.currentTurnUid === opp.uid ? 'text-[#F3E5AB]' : 'text-[#CBD5E1]'
                  }`}
                >
                  <div>
                    <div className="font-semibold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: opp.color }} />
                      <span>[{opp.countryCode}] {opp.name}</span>
                    </div>
                    <div className="text-[11px] text-[#94A3B8] font-mono tabular-nums">
                      {opp.bankrupt ? 'BANKRUPT' : `${ownedCount(opp.uid)} Props · Pos #${opp.position}`}
                    </div>
                  </div>
                  <span className="font-mono font-bold tabular-nums">{formatUsd(opp.cash)}</span>
                </div>
              ))}
          </div>

          {/* Top-Right Turn, Market & Camera Telemetry */}
          <div className="fixed top-4 right-4 panel-surface rounded-xl p-3.5 w-80 pointer-events-auto space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#F3E5AB] tabular-nums">
                TURN {matchState.turnNumber} · {matchState.players.find((p) => p.uid === matchState.currentTurnUid)?.name.toUpperCase()}
              </span>
              <span className="font-mono text-[11px] text-[#94A3B8]">{matchState.roomCode}</span>
            </div>
            <div className="text-xs text-[#10B981]">
              {matchState.worldEvent.name}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(['ISOMETRIC', 'TOP', 'CINE'] as CameraPreset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCameraPreset(p)}
                  className={`min-h-[36px] py-1.5 rounded text-[11px] font-mono font-semibold border ${
                    cameraPreset === p
                      ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F3E5AB]'
                      : 'bg-[#1A2338] border-white/10 text-[#CBD5E1]'
                  }`}
                >
                  {p === 'ISOMETRIC' ? 'ISO' : p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setScreen('TOURNAMENT')}
                className="min-h-[36px] py-1.5 rounded text-[11px] font-mono font-semibold bg-[#1A2338] border border-white/10 text-[#CBD5E1]"
              >
                LEDGER
              </button>
            </div>
          </div>

          {/* Bottom-Left Live Telemetry Feed */}
          <div className="fixed bottom-4 left-4 panel-surface rounded-xl p-3.5 w-[380px] pointer-events-auto">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] mb-1">
              LIVE SOVEREIGN FEED · ROLL [{matchState.lastRoll.die1} + {matchState.lastRoll.die2}]
            </p>
            <p className="text-xs text-[#F8FAFC] leading-relaxed">
              {matchState.feed[0] ?? 'Awaiting sovereign action.'}
            </p>
          </div>

          {/* Bottom-Right Primary Action Dock */}
          <div className="fixed bottom-4 right-4 panel-surface rounded-xl p-2.5 flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              disabled={busy || !isMyTurn || matchState.phase !== 'WAIT_ROLL'}
              onClick={() => handleGameAction('roll_dice')}
              className="cta-gold rounded-lg px-5 py-2.5 flex items-center gap-2 text-xs"
            >
              <DiceIcon className="w-4 h-4" />
              <span>ROLL DICE</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('TRADE')}
              className="px-4 py-2.5 rounded-lg bg-[#1A2338] hover:bg-[#232F4A] border border-white/15 flex items-center gap-2 text-xs font-semibold"
            >
              <HandshakeIcon className="w-4 h-4 text-[#D4AF37]" />
              <span>TRADE / LOAN</span>
            </button>

            {isMyTurn && matchState.phase === 'ENCOUNTER' && (
              <button
                type="button"
                onClick={() => setScreen('ENCOUNTER')}
                className="px-4 py-2.5 rounded-lg bg-[#1A2338] hover:bg-[#232F4A] border border-[#D4AF37]/50 text-xs font-semibold text-[#F3E5AB]"
              >
                INSPECT DEED
              </button>
            )}

            <button
              type="button"
              disabled={busy || !isMyTurn || matchState.phase !== 'WAIT_END'}
              onClick={() => handleGameAction('end_turn')}
              className="px-4 py-2.5 rounded-lg bg-[#1E293B] hover:bg-[#2A3950] disabled:opacity-40 border border-white/15 text-xs font-semibold"
            >
              END TURN
            </button>
          </div>

          {/* Chance / Treasury 3D Mandate Modal */}
          {matchState.phase === 'CARD' && matchState.lastLanding?.card && (
            <div className="fixed bottom-24 left-1/2 -translate-x-1/2 panel-surface rounded-2xl p-5 w-full max-w-lg border-[#D4AF37]/60 pointer-events-auto space-y-3">
              <p className="text-[11px] font-mono tracking-widest uppercase text-[#D4AF37]">
                {matchState.lastLanding.card.kind === 'CHANCE' ? 'GEOPOLITICAL CHANCE MANDATE' : 'SOVEREIGN TREASURY VAULT'}
              </p>
              <h3 className="font-display text-xl font-bold text-[#F3E5AB]">{matchState.lastLanding.card.title}</h3>
              <p className="text-sm text-[#E2E8F0]">{matchState.lastLanding.card.desc}</p>
              {isMyTurn && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleGameAction('ack_card')}
                  className="cta-gold w-full rounded-lg py-2.5 text-xs"
                >
                  ACKNOWLEDGE MANDATE
                </button>
              )}
            </div>
          )}

          {/* Incoming Online Trade Offer Banner for Human Players */}
          {matchState.pendingTrade && myPlayer && matchState.pendingTrade.toUid === myPlayer.uid && (
            <div className="fixed top-28 left-1/2 -translate-x-1/2 panel-surface rounded-xl p-4 w-full max-w-md border-[#D4AF37]/60 pointer-events-auto space-y-2.5">
              <p className="text-xs font-bold text-[#F3E5AB]">INCOMING BILATERAL TRADE OFFER</p>
              <p className="text-xs text-[#CBD5E1]">
                Offer: {formatUsd(matchState.pendingTrade.offerCash)} for{' '}
                {CLIENT_TILES[matchState.pendingTrade.requestTileIdx ?? 0]?.name}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleGameAction('respond_trade', { accept: true })}
                  className="cta-gold flex-1 rounded-lg py-2 text-xs"
                >
                  ACCEPT TRADE
                </button>
                <button
                  type="button"
                  onClick={() => handleGameAction('respond_trade', { accept: false })}
                  className="flex-1 rounded-lg py-2 bg-[#1E293B] border border-white/15 text-xs font-semibold"
                >
                  DECLINE
                </button>
              </div>
            </div>
          )}

          {/* Match Over Winner Modal */}
          {matchState.status === 'FINISHED' && (
            <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-6 pointer-events-auto z-40">
              <div className="panel-surface rounded-2xl p-7 max-w-md w-full text-center space-y-4 border-[#D4AF37]">
                <TrophyIcon className="w-10 h-10 text-[#D4AF37] mx-auto" />
                <h2 className="font-display text-2xl font-bold text-[#F3E5AB]">
                  CHAMPION: {matchState.players.find((p) => p.uid === matchState.winnerUid)?.name}
                </h2>
                <p className="text-sm text-[#CBD5E1]">
                  Global Dominion Rating and Sovereign Crowns updated in permanent archive.
                </p>
                <button
                  type="button"
                  onClick={() => { void loadSession(); setScreen('MENU'); }}
                  className="cta-gold w-full rounded-xl py-3 text-sm"
                >
                  RETURN TO STRATEGIC HUB
                </button>
              </div>
            </div>
          )}
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 4: PROPERTY ENCOUNTER & 3D LIVING DIORAMA                    */}
      {/* =================================================================== */}
      {screen === 'ENCOUNTER' && matchState && (
        <main className="relative z-10 w-full h-full flex justify-end items-center p-6 md:p-10 pointer-events-none">
          <section className="panel-surface rounded-2xl p-6 w-full max-w-[430px] border-[#D4AF37]/45 pointer-events-auto space-y-4">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-[#D4AF37]">
              <span>TITLE DEED · 3D ENCOUNTER</span>
              <span>[{encounterTile.countryCode}]</span>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#F3E5AB]">{encounterTile.name}</h2>
              <p className="text-xs text-[#94A3B8]">
                {encounterTile.country} · {encounterTile.biome.replace('_', ' ')}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#080C14]/80 border border-white/10">
              <div className="text-[11px] text-[#94A3B8] uppercase">Purchase Valuation</div>
              <div className="font-mono text-2xl font-bold text-[#F8FAFC] tabular-nums">
                {formatUsd(encounterTile.price)}
              </div>
              <div className="font-mono text-xs text-[#F3E5AB] tabular-nums">
                {formatLocal(encounterTile.price, encounterTile.currency, encounterTile.rate)}
              </div>
            </div>
            <div className="space-y-1.5 text-xs font-mono text-[#CBD5E1] tabular-nums">
              <div className="flex justify-between"><span>Base Yield</span><span>{formatUsd(encounterTile.rent)}</span></div>
              <div className="flex justify-between"><span>Monopoly Set (2x)</span><span>{formatUsd(encounterTile.rent * 2)}</span></div>
              <div className="flex justify-between"><span>Estate (Stage 2)</span><span>{formatUsd(Math.round(encounterTile.rent * 4.2))}</span></div>
              <div className="flex justify-between text-[#10B981]"><span>Sovereign Landmark</span><span>{formatUsd(Math.round(encounterTile.rent * 10.5))}</span></div>
            </div>

            {(() => {
              const own = matchState.board[String(encounterTile.index)];
              const unowned = !own?.ownerUid;
              const mine = myPlayer && own?.ownerUid === myPlayer.uid;
              const buildCost = Math.round(encounterTile.price * 0.45);
              return (
                <div className="flex flex-col gap-2.5 pt-2">
                  {unowned && (
                    <button
                      type="button"
                      disabled={busy || !myPlayer || myPlayer.cash < encounterTile.price}
                      onClick={() => handleGameAction('buy_property', undefined, 'BOARD')}
                      className="cta-gold rounded-lg py-3 text-sm"
                    >
                      BUY LAND ({formatUsd(encounterTile.price)})
                    </button>
                  )}
                  {mine && encounterTile.category === 'PROPERTY' && (own?.level ?? 0) < 4 && (
                    <button
                      type="button"
                      disabled={busy || !myPlayer || myPlayer.cash < buildCost}
                      onClick={() => handleGameAction('upgrade_property', { tileIdx: encounterTile.index }, 'BOARD')}
                      className="cta-gold rounded-lg py-3 flex items-center justify-center gap-2 text-sm"
                    >
                      <BuildingIcon className="w-4 h-4" />
                      <span>BUILD STAGE {(own?.level ?? 0) + 1} ({formatUsd(buildCost)})</span>
                    </button>
                  )}
                  {unowned && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleGameAction('start_auction', undefined, 'AUCTION')}
                      className="px-4 py-2.5 rounded-lg bg-[#1A2338] hover:bg-[#232F4A] border border-white/15 text-xs font-semibold"
                    >
                      SEND TO PUBLIC AUCTION
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setScreen('BOARD')}
                    className="px-4 py-2.5 rounded-lg bg-[#080C14]/70 hover:bg-[#1E293B] border border-white/15 text-xs font-semibold text-[#CBD5E1]"
                  >
                    RETURN TO BOARD
                  </button>
                </div>
              );
            })()}
          </section>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 5: LIVE 3D AUCTION CHAMBER                                   */}
      {/* =================================================================== */}
      {screen === 'AUCTION' && matchState?.activeAuction && (
        <main className="relative z-10 w-full h-full flex flex-col justify-between p-6 md:p-8 pointer-events-none">
          <div className="flex justify-between items-start">
            <div className="panel-surface rounded-xl p-4 w-72 pointer-events-auto">
              <div className="flex items-center gap-2 text-xs font-bold text-[#F3E5AB]">
                <GavelIcon className="w-4 h-4 text-[#D4AF37]" />
                <span>LIVE PUBLIC AUCTION</span>
              </div>
              <div className="mt-2 font-display text-lg font-bold">
                {CLIENT_TILES[matchState.activeAuction.tileIdx]?.name}
              </div>
              <div className="mt-1 text-xs text-[#94A3B8]">
                Highest Bidder:{' '}
                {matchState.players.find((p) => p.uid === matchState.activeAuction?.highestBidderUid)?.name ?? 'Opening Reserve'}
              </div>
            </div>

            <div className="panel-surface rounded-xl p-4 w-44 text-center border-[#EF4444]/60 pointer-events-auto">
              <div className="text-[11px] font-mono text-[#94A3B8]">TIME REMAINING</div>
              <div className="font-mono text-3xl font-bold text-[#EF4444] tabular-nums">
                {auctionRemainSec.toFixed(1)}s
              </div>
            </div>
          </div>

          <div className="panel-surface rounded-2xl p-5 max-w-xl w-full mx-auto pointer-events-auto space-y-4">
            <div className="text-center">
              <div className="text-xs font-mono text-[#94A3B8]">CURRENT HIGHEST BID</div>
              <div className="font-mono text-4xl font-bold text-[#10B981] tabular-nums">
                {formatUsd(matchState.activeAuction.currentBid)}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[10000, 50000, 100000].map((inc) => (
                <button
                  key={inc}
                  type="button"
                  disabled={busy}
                  onClick={() => handleGameAction('place_bid', { increment: inc })}
                  className={inc === 50000 ? 'cta-gold rounded-lg text-xs' : 'rounded-lg bg-[#1A2338] hover:bg-[#232F4A] border border-white/15 font-mono text-xs font-bold'}
                >
                  +${inc / 1000}K
                </button>
              ))}
              <button
                type="button"
                disabled={busy}
                onClick={() => handleGameAction('settle_auction', undefined, 'BOARD')}
                className="rounded-lg bg-[#1E293B] border border-white/15 text-xs font-semibold"
              >
                SETTLE
              </button>
            </div>
          </div>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 6: BILATERAL TRADE & RESERVE LOAN CONTRACT                   */}
      {/* =================================================================== */}
      {screen === 'TRADE' && matchState && (
        <main className="relative z-10 w-full h-full flex justify-between items-center p-6 md:p-10 pointer-events-none">
          <section className="panel-surface rounded-2xl p-5 w-80 pointer-events-auto space-y-3">
            <p className="text-[11px] font-mono text-[#D4AF37] uppercase tracking-wider">PLAYER OFFER</p>
            <h3 className="font-display text-lg font-bold text-[#F3E5AB]">Reserve &amp; Liquidity</h3>
            <div className="font-mono text-xl font-bold tabular-nums">{formatUsd(tradeCash)}</div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTradeCash((v) => Math.max(50000, v - 50000))}
                className="flex-1 rounded-lg bg-[#1A2338] border border-white/15 text-xs font-mono"
              >
                -$50K
              </button>
              <button
                type="button"
                onClick={() => setTradeCash((v) => v + 50000)}
                className="flex-1 rounded-lg bg-[#1A2338] border border-white/15 text-xs font-mono"
              >
                +$50K
              </button>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleGameAction('take_loan', { principal: 300000 }, 'BOARD')}
              className="w-full py-2.5 px-3 rounded-lg bg-[#1E293B] hover:bg-[#27364F] border border-[#D4AF37]/40 text-xs font-semibold text-[#F3E5AB]"
            >
              ISSUE BANK LOAN +$300,000 (5% · 5 TURNS)
            </button>
          </section>

          <section className="panel-surface rounded-2xl p-5 w-80 pointer-events-auto space-y-3">
            <p className="text-[11px] font-mono text-[#D4AF37] uppercase tracking-wider">COUNTERPARTY REQUEST</p>
            <select
              aria-label="Counterparty player"
              value={tradeTargetUid || targetCandidateUids[0]?.uid || ''}
              onChange={(e) => { setTradeTargetUid(e.target.value); setTradeTileIdx(-1); }}
              className="w-full px-3 py-2.5 rounded-lg bg-[#080C14] border border-white/15 text-xs text-[#F8FAFC]"
            >
              {targetCandidateUids.map((c) => (
                <option key={c.uid} value={c.uid}>
                  [{c.countryCode}] {c.name} ({c.isBot ? 'AI' : 'Online'})
                </option>
              ))}
            </select>

            <select
              aria-label="Requested property"
              value={tradeTileIdx >= 0 ? tradeTileIdx : (targetOwnedTiles[0]?.index ?? -1)}
              onChange={(e) => setTradeTileIdx(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-lg bg-[#080C14] border border-white/15 text-xs text-[#F8FAFC]"
            >
              {targetOwnedTiles.length === 0 ? (
                <option value={-1}>Target holds 0 territories</option>
              ) : (
                targetOwnedTiles.map((t) => (
                  <option key={t.index} value={t.index}>
                    {t.name} ({formatUsd(t.price)})
                  </option>
                ))
              )}
            </select>

            <button
              type="button"
              disabled={busy || targetOwnedTiles.length === 0}
              onClick={() =>
                handleGameAction(
                  'propose_trade',
                  {
                    toUid: tradeTargetUid || targetCandidateUids[0]?.uid,
                    offerCash: tradeCash,
                    requestTileIdx: tradeTileIdx >= 0 ? tradeTileIdx : targetOwnedTiles[0]?.index,
                  },
                  'BOARD'
                )
              }
              className="cta-gold w-full rounded-lg py-2.5 text-xs"
            >
              EXECUTE BILATERAL TRADE
            </button>

            <button
              type="button"
              onClick={() => setScreen('BOARD')}
              className="w-full rounded-lg py-2.5 bg-[#080C14]/80 border border-white/15 text-xs font-semibold"
            >
              RETURN TO BOARD
            </button>
          </section>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 7: SOVEREIGN VAULT COSMETIC SHOP                             */}
      {/* =================================================================== */}
      {screen === 'VAULT' && (
        <main className="relative z-10 w-full h-full flex items-center p-6 md:p-10 pointer-events-none">
          <section className="panel-surface rounded-2xl p-6 w-full max-w-[440px] pointer-events-auto space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#D4AF37]">
                SOVEREIGN VAULT · NON PAY-TO-WIN
              </span>
              <span className="font-mono text-xs text-[#10B981] tabular-nums">
                {profile?.crowns ?? 2500} Crowns
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#F3E5AB]">3D Collector Editions</h2>
            <div className="space-y-2.5">
              {[
                { id: 'eagle', label: 'Golden Eagle Pawn', cost: 0 },
                { id: 'vessel', label: 'Maritime Clipper Vessel', cost: 400 },
                { id: 'obelisk', label: 'Obsidian Financial Obelisk', cost: 600 },
                { id: 'locomotive', label: 'High-Speed Bullet Locomotive', cost: 800 },
                { id: 'obsidian_gold', label: 'Obsidian & Gold Pips Dice', cost: 0 },
                { id: 'walnut_obsidian', label: 'Supertall Landmark Finish', cost: 0 },
              ].map((item) => {
                const owned = profile?.unlocked_items?.includes(item.id) || item.cost === 0;
                const active = profile?.equipped_pawn === item.id || profile?.equipped_dice === item.id || profile?.equipped_board === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3 rounded-xl border ${
                      vaultInspect === item.id ? 'bg-[#1A2338] border-[#D4AF37]' : 'bg-[#080C14]/70 border-white/10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setVaultInspect(item.id)}
                      className="text-left flex-1 min-h-0 pr-2"
                    >
                      <div className="text-sm font-semibold">{item.label}</div>
                      <div className="text-[11px] font-mono text-[#94A3B8]">
                        {owned ? 'UNLOCKED' : `${item.cost} Sovereign Crowns`}
                      </div>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setVaultInspect(item.id);
                        const upd = await runApi(() => equipCosmetic(item.id));
                        if (upd) setProfile(upd);
                      }}
                      className={active ? 'cta-gold px-3.5 py-2 rounded-lg text-xs min-h-[38px]' : 'px-3.5 py-2 rounded-lg bg-[#1E293B] border border-white/15 text-xs font-semibold min-h-[38px]'}
                    >
                      {active ? 'EQUIPPED' : owned ? 'EQUIP' : 'UNLOCK'}
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setScreen('MENU')}
              className="cta-gold w-full rounded-xl py-3 text-sm"
            >
              RETURN TO MAIN HUB
            </button>
          </section>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 8: ESPORTS TOURNAMENTS & INTERNATIONAL ARBITRATION TRIBUNAL  */}
      {/* =================================================================== */}
      {screen === 'TOURNAMENT' && (
        <main className="relative z-10 w-full h-full flex flex-col justify-between p-6 md:p-8 pointer-events-none">
          <header className="panel-surface rounded-xl px-5 py-3.5 flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-3">
              <ScaleIcon className="w-5 h-5 text-[#D4AF37]" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#F3E5AB]">
                  GLOBAL ESPORTS &amp; INTERNATIONAL ARBITRATION TRIBUNAL
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Server-verified Competitive Ladder &amp; Cryptographic Ledger Audits
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setScreen(matchState ? 'BOARD' : 'MENU')}
              className="cta-gold px-4 py-2 rounded-lg text-xs"
            >
              {matchState ? 'RETURN TO MATCH' : 'RETURN TO HUB'}
            </button>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 my-auto pointer-events-none">
            <section className="lg:col-span-4 panel-surface rounded-2xl p-5 pointer-events-auto space-y-3">
              <p className="text-[11px] font-mono text-[#D4AF37] uppercase tracking-wider">CHAMPIONSHIP PROGRESSION</p>
              {[
                { tier: 'LOCAL DISTRICT CUP', req: '1,200 MMR · Best of 1' },
                { tier: 'CITY / REGENCY MASTERS', req: '1,500 MMR · Swiss 3R' },
                { tier: 'NATIONAL CHAMPIONSHIP', req: '1,800 MMR · Group Stage' },
                { tier: 'GLOBAL FINALS', req: '2,100 MMR · Best of 5' },
              ].map((row) => (
                <div key={row.tier} className="p-3 rounded-lg bg-[#080C14]/75 border border-white/10">
                  <div className="text-xs font-bold text-[#F8FAFC]">{row.tier}</div>
                  <div className="text-[11px] font-mono text-[#94A3B8]">{row.req}</div>
                </div>
              ))}
            </section>

            <section className="lg:col-span-5 lg:col-start-8 panel-surface rounded-2xl p-5 pointer-events-auto space-y-3 max-h-[420px] flex flex-col">
              <div className="flex gap-2">
                {(['EVIDENCE', 'LOGS', 'BRACKET'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setTribunalTab(tab)}
                    className={`flex-1 min-h-[36px] py-1.5 rounded text-xs font-mono font-bold border ${
                      tribunalTab === tab
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F3E5AB]'
                        : 'bg-[#1A2338] border-white/10 text-[#94A3B8]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="overflow-y-auto space-y-2 pr-1 text-xs">
                {tribunalTab === 'BRACKET' || ledger.length === 0 ? (
                  leaderboard.map((row, idx) => (
                    <div key={row.uid} className="flex items-center justify-between p-2.5 rounded-lg bg-[#080C14]/70 border border-white/10">
                      <span className="font-semibold">
                        #{idx + 1} [{row.flag_code}] {row.name}
                      </span>
                      <span className="font-mono text-[#F3E5AB] tabular-nums">
                        {row.mmr} MMR ({row.wins}W)
                      </span>
                    </div>
                  ))
                ) : (
                  ledger.map((item) => (
                    <div key={item.id} className="p-2.5 rounded-lg bg-[#080C14]/70 border border-white/10 flex justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] text-[#D4AF37]">T{item.turn_number} · {item.action_type}</span>
                        <div className="text-[#E2E8F0]">{item.summary}</div>
                      </div>
                      <span className="font-mono text-[#10B981] shrink-0 tabular-nums">
                        {formatUsd(item.amount)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          <div className="text-center text-xs font-mono text-[#94A3B8]">
            THE WORLD COMPETES. ONE SOVEREIGN REIGNS.
          </div>
        </main>
      )}
    </div>
  );
}
