import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import {
  ARENA_META,
  formatMoney,
  getArenaTiles,
  KELURAHAN_OPTIONS,
  type ArenaTier,
  type DioramaType,
  type LedgerItem,
  type OnlinePlayerProfile,
  type ScreenView,
} from './lib/types';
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

function getPreviewOverride(): {
  screen: ScreenView;
  arena: ArenaTier;
  diorama?: DioramaType;
  tileIdx?: number;
} | null {
  try {
    const p = new URLSearchParams(window.location.search).get('preview');
    if (!p) return null;
    if (p === 'menu') return { screen: 'MENU', arena: 'NTT' };
    if (p === 'board') return { screen: 'BOARD', arena: 'NTT' };
    if (p === 'diorama_kupang') return { screen: 'ENCOUNTER', arena: 'NTT', diorama: 'KUPANG_URBAN', tileIdx: 1 };
    if (p === 'diorama_bajo') return { screen: 'ENCOUNTER', arena: 'NTT', diorama: 'BAJO_HARBOR', tileIdx: 39 };
    if (p === 'diorama_komodo') return { screen: 'ENCOUNTER', arena: 'NTT', diorama: 'KOMODO_ISLAND', tileIdx: 34 };
    if (p === 'diorama_kelimutu') return { screen: 'ENCOUNTER', arena: 'NTT', diorama: 'FLORES_VOLCANO', tileIdx: 29 };
    if (p === 'diorama_sumba') return { screen: 'ENCOUNTER', arena: 'NTT', diorama: 'SUMBA_SAVANNA', tileIdx: 21 };
    if (p === 'diorama_metropolis') return { screen: 'ENCOUNTER', arena: 'GLOBAL', diorama: 'METROPOLIS', tileIdx: 11 };
  } catch {
    // ignore
  }
  return null;
}

const PREVIEW_STATE: MatchState = {
  matchId: 'preview_ntt',
  roomCode: 'DOM-NTT1',
  arena: 'NTT',
  currency: 'IDR',
  status: 'ACTIVE',
  turnNumber: 1,
  moveSeq: 0,
  currentTurnUid: 'prev_host',
  phase: 'WAIT_ROLL',
  lastRoll: { die1: 3, die2: 4, total: 7, isDouble: false },
  lastMove: null,
  lastLanding: null,
  worldEvent: { name: 'Stabilitas Niaga Flobamora', rentMult: 1, desc: 'Tarif sewa properti wilayah Kupang & NTT berada di kondisi normal.' },
  players: [
    { uid: 'prev_host', seat: 0, name: 'Adrian', domisili: 'Kelurahan Fatululi', countryCode: 'FTL', pawn: 'eagle', mmr: 1520, tier: 'Delegasi Fatululi', cash: 150000000, position: 1, frozenTurns: 0, bankrupt: false, isBot: false, reputation: 100, color: '#9A3412' },
    { uid: 'bot_oebobo', seat: 1, name: 'Raka Pratama', domisili: 'Kelurahan Oebobo', countryCode: 'OBB', pawn: 'vessel', mmr: 1540, tier: 'Pengusaha Kupang', cash: 142000000, position: 3, frozenTurns: 0, bankrupt: false, isBot: true, reputation: 95, color: '#0F766E' },
    { uid: 'bot_bajo', seat: 2, name: 'Sari Melati', domisili: 'Labuan Bajo', countryCode: 'LBJ', pawn: 'obelisk', mmr: 1640, tier: 'Juragan Maritim', cash: 138000000, position: 9, frozenTurns: 0, bankrupt: false, isBot: true, reputation: 95, color: '#1D4ED8' },
    { uid: 'bot_sumba', seat: 3, name: 'Bima Wijaya', domisili: 'Waingapu', countryCode: 'WGP', pawn: 'locomotive', mmr: 1590, tier: 'Konglomerat NTT', cash: 146000000, position: 15, frozenTurns: 0, bankrupt: false, isBot: true, reputation: 95, color: '#6B21A8' },
  ],
  board: {
    '1': { ownerUid: 'prev_host', level: 1, mortgaged: false },
    '3': { ownerUid: 'bot_oebobo', level: 0, mortgaged: false },
  },
  loans: [],
  activeAuction: null,
  pendingTrade: null,
  winnerUid: null,
  feed: ['Adrian (Kelurahan Fatululi) siap melempar dadu pertama di Arena Kupang & NTT.'],
};

export default function App() {
  const preview = useMemo(() => getPreviewOverride(), []);
  const [screen, setScreen] = useState<ScreenView>(preview?.screen ?? 'MENU');
  const [selectedArena, setSelectedArena] = useState<ArenaTier>(preview?.arena ?? 'NTT');
  const [domisili, setDomisili] = useState<string>('Fatululi');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('ISOMETRIC');
  const [profile, setProfile] = useState<OnlinePlayerProfile | null>(null);
  const [leaderboard, setLeaderboard] = useState<OnlinePlayerProfile[]>([]);
  const [openRooms, setOpenRooms] = useState<Array<{ id: string; room_code: string; player_count: number; host_name: string; arena?: string }>>([]);
  const [matchState, setMatchState] = useState<MatchState | null>(() =>
    preview
      ? {
          ...PREVIEW_STATE,
          arena: preview.arena,
          currency: preview.arena === 'GLOBAL' ? 'USD' : 'IDR',
        }
      : null
  );
  const [ledger, setLedger] = useState<LedgerItem[]>([]);
  const [matchId, setMatchId] = useState<string>('');
  const [joinCode, setJoinCode] = useState<string>('');
  const [nameInput, setNameInput] = useState<string>('Adrian');
  const [busy, setBusy] = useState<boolean>(false);
  const [animatingSeq, setAnimatingSeq] = useState<number | null>(null);
  const [animStatus, setAnimStatus] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [vaultInspect, setVaultInspect] = useState<string>('eagle');
  const [tribunalTab, setTribunalTab] = useState<'EVIDENCE' | 'LOGS' | 'BRACKET'>('EVIDENCE');
  const [tradeTargetUid, setTradeTargetUid] = useState<string>('');
  const [tradeCash, setTradeCash] = useState<number>(20000000);
  const [tradeTileIdx, setTradeTileIdx] = useState<number>(-1);
  const [auctionRemainSec, setAuctionRemainSec] = useState<number>(10);

  const botDispatchingRef = useRef<boolean>(false);
  const pendingStateRef = useRef<MatchState | null>(null);
  pendingStateRef.current = matchState;
  const animatingRef = useRef<number | null>(null);
  animatingRef.current = animatingSeq;
  const markAnimating = useCallback((seq: number | null) => {
    animatingRef.current = seq;
    setAnimatingSeq(seq);
  }, []);

  const activeArena: ArenaTier = matchState?.arena ?? selectedArena;
  const activeCurrency: 'IDR' | 'USD' = matchState?.currency ?? ARENA_META[activeArena].currency;
  const activeTiles = useMemo(() => getArenaTiles(activeArena), [activeArena]);

  const loadSession = useCallback(async () => {
    if (preview) return;
    try {
      const { player, leaderboard: lb } = await initOrLoadSession();
      setProfile(player);
      setNameInput(player.name);
      setLeaderboard(lb);
      const rooms = await fetchOpenRooms();
      setOpenRooms(rooms);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal terhubung ke server permainan.');
    }
  }, [preview]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  // Bot turn driver: step 1 -> bot_roll (plays 3D dice & pawn walk), step 2 -> bot_finish (after animation finishes)
  const triggerBotStep = useCallback(
    async (action: 'bot_roll' | 'bot_finish') => {
      if (!matchId || botDispatchingRef.current || preview) return;
      botDispatchingRef.current = true;
      try {
        const stepped = await postGameAction(matchId, action);
        setMatchState(stepped.state);
        setLedger(stepped.ledger);
        if (action === 'bot_roll' && stepped.state.lastMove && stepped.state.moveSeq > 0) {
          markAnimating(stepped.state.moveSeq);
        }
      } catch {
        // Retry gracefully on next poll cycle
      } finally {
        botDispatchingRef.current = false;
      }
    },
    [matchId, preview, markAnimating]
  );

  // Real-time online match synchronization polling
  useEffect(() => {
    if (preview || !matchId || (screen !== 'LOBBY' && screen !== 'BOARD' && screen !== 'ENCOUNTER' && screen !== 'AUCTION' && screen !== 'TRADE' && screen !== 'TOURNAMENT')) {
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

        const curPlayer = res.state.players.find((p) => p.uid === res.state.currentTurnUid);
        const isHost = profile && res.state.players[0]?.uid === profile.uid;
        if (
          res.state.status === 'ACTIVE' &&
          curPlayer?.isBot &&
          isHost &&
          animatingRef.current === null &&
          screen === 'BOARD' &&
          !botDispatchingRef.current
        ) {
          if (res.state.phase === 'WAIT_ROLL') {
            await triggerBotStep('bot_roll');
          } else if (res.state.phase === 'ENCOUNTER' || res.state.phase === 'CARD' || res.state.phase === 'WAIT_END') {
            await triggerBotStep('bot_finish');
          }
        }
      } catch {
        // Silent transient poll retry
      }
    }, 1100);
    return () => window.clearInterval(timer);
  }, [matchId, screen, profile, triggerBotStep, preview]);

  // Trigger next bot roll promptly after previous bot finished ending its turn
  useEffect(() => {
    if (preview || !matchState || matchState.status !== 'ACTIVE' || screen !== 'BOARD' || animatingSeq !== null) return;
    const curPlayer = matchState.players.find((p) => p.uid === matchState.currentTurnUid);
    const isHost = profile && matchState.players[0]?.uid === profile.uid;
    if (curPlayer?.isBot && isHost && matchState.phase === 'WAIT_ROLL' && !botDispatchingRef.current) {
      const t = window.setTimeout(() => {
        void triggerBotStep('bot_roll');
      }, 650);
      return () => window.clearTimeout(t);
    }
  }, [matchState, screen, profile, animatingSeq, triggerBotStep, preview]);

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
    if (!matchState) return null;
    if (preview) return matchState.players[0];
    if (!profile) return null;
    return matchState.players.find((p) => p.uid === profile.uid) ?? null;
  }, [matchState, profile, preview]);

  const activeTurnPlayer = useMemo(() => {
    if (!matchState) return null;
    return matchState.players.find((p) => p.uid === matchState.currentTurnUid) ?? null;
  }, [matchState]);

  const isMyTurn = Boolean(matchState && myPlayer && matchState.currentTurnUid === myPlayer.uid && matchState.status === 'ACTIVE');

  const encounterTile = useMemo(() => {
    if (preview?.tileIdx !== undefined) {
      return activeTiles[preview.tileIdx] ?? activeTiles[1];
    }
    const idx = matchState?.lastLanding?.tileIdx ?? myPlayer?.position ?? 1;
    return activeTiles[idx] ?? activeTiles[1];
  }, [matchState, myPlayer, activeTiles, preview]);

  const encounterDiorama: DioramaType = preview?.diorama ?? encounterTile.diorama;

  const handleTurnAnimationComplete = useCallback(
    (seq: number) => {
      if (animatingRef.current !== seq) return;
      markAnimating(null);
      const latest = pendingStateRef.current;
      if (!latest || latest.status !== 'ACTIVE') return;

      const curPlayer = latest.players.find((p) => p.uid === latest.currentTurnUid);
      const isMe = profile && curPlayer?.uid === profile.uid;

      if (isMe && latest.phase === 'ENCOUNTER') {
        setScreen('ENCOUNTER');
        return;
      }

      // After bot's 3D dice + step-by-step pawn walk completes, let bot decide buy/upgrade & hand off turn
      if (curPlayer?.isBot && profile && latest.players[0]?.uid === profile.uid) {
        window.setTimeout(() => {
          void triggerBotStep('bot_finish');
        }, 420);
      }
    },
    [profile, triggerBotStep, markAnimating]
  );

  // Safety net: if the 3D callback never fires (tab hidden, WebGL lost), release the turn after 9s.
  useEffect(() => {
    if (animatingSeq === null) return;
    const t = window.setTimeout(() => handleTurnAnimationComplete(animatingSeq), 9000);
    return () => window.clearTimeout(t);
  }, [animatingSeq, handleTurnAnimationComplete]);

  const runApi = async <T,>(fn: () => Promise<T>): Promise<T | null> => {
    setBusy(true);
    setErrorMsg('');
    try {
      return await fn();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Permintaan gagal diproses.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  const handleQuickOrCreate = async (mode: 'quick_match' | 'create_room') => {
    await runApi(async () => {
      const kel = KELURAHAN_OPTIONS.find((k) => k.id === domisili)?.label ?? domisili;
      if (profile && (nameInput.trim() !== profile.name || kel !== profile.country)) {
        const upd = await updateProfileName(nameInput.trim() || profile.name, kel);
        setProfile(upd);
      }
      const res = await matchmakingAction(mode, { arena: selectedArena, domisili });
      setMatchId(res.matchId);
      setMatchState(res.state);
      setTradeCash(res.state.currency === 'USD' ? 250000 : 20000000);
      setScreen('LOBBY');
    });
  };

  const handleJoinRoom = async (codeOverride?: string) => {
    const targetCode = (codeOverride ?? joinCode).trim().toUpperCase();
    if (!targetCode) return;
    await runApi(async () => {
      const res = await matchmakingAction('join_room', { roomCode: targetCode, domisili });
      setMatchId(res.matchId);
      setMatchState(res.state);
      setTradeCash(res.state.currency === 'USD' ? 250000 : 20000000);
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

      if (action === 'roll_dice') {
        // Stay on 3D board so cannon-es dice throw & step-by-step pawn walk play visibly!
        setScreen('BOARD');
        markAnimating(res.state.moveSeq);
        return;
      }

      if (nextScreen) {
        setScreen(nextScreen);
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
    if (!matchState || !myPlayer) return [];
    return matchState.players.filter((p) => p.uid !== myPlayer.uid && !p.bankrupt);
  }, [matchState, myPlayer]);

  const targetOwnedTiles = useMemo(() => {
    if (!matchState) return [];
    const effTarget = tradeTargetUid || targetCandidateUids[0]?.uid || '';
    return Object.entries(matchState.board)
      .filter(([, own]) => own.ownerUid === effTarget)
      .map(([idx]) => activeTiles[Number(idx)])
      .filter(Boolean);
  }, [matchState, tradeTargetUid, targetCandidateUids, activeTiles]);

  const canHumanEndTurn = Boolean(
    isMyTurn &&
      animatingSeq === null &&
      matchState &&
      (matchState.phase === 'WAIT_END' || matchState.phase === 'ENCOUNTER' || matchState.phase === 'CARD')
  );

  const loanStep = activeCurrency === 'USD' ? 50000 : 5000000;
  const loanPrincipal = activeCurrency === 'USD' ? 300000 : 25000000;
  const bidIncrements = activeCurrency === 'USD' ? [10000, 50000, 100000] : [1000000, 2500000, 5000000];

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none text-[#181615]">
      <DominionStageCanvas
        screen={screen}
        arena={activeArena}
        matchState={matchState}
        cameraPreset={cameraPreset}
        encounterDiorama={encounterDiorama}
        vaultInspectItem={vaultInspect}
        onTurnAnimationComplete={handleTurnAnimationComplete}
        onAnimationStatus={setAnimStatus}
      />

      {/* Global Error Banner */}
      {errorMsg && (
        <div
          role="alert"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-[#991B1B] text-[#FAF8F5] text-xs font-medium flex items-center gap-3 shadow-lg"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            className="px-2.5 py-1 min-h-0 rounded bg-black/25 hover:bg-black/40 text-[#FAF8F5]"
          >
            Tutup
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCREEN 1: MAIN MENU & ARENA HIERARCHY                               */}
      {/* =================================================================== */}
      {screen === 'MENU' && (
        <main className="relative z-10 w-full h-full flex justify-between items-start p-5 md:p-9 pointer-events-none overflow-y-auto">
          <section className="panel-surface rounded-2xl p-6 w-full max-w-[440px] pointer-events-auto flex flex-col gap-4">
            <div className="space-y-1 border-b border-[#181615]/10 pb-3">
              <p className="text-[11px] font-mono font-bold tracking-[0.18em] text-[#9A3412] uppercase">
                Sivilize Studio · Permainan Strategi Papan 3D
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-[#181615]">
                SIVILIZE DOMINION
              </h1>
              <p className="text-xs text-[#524D46]">
                Mulai dari Kelurahan Anda menuju Liga NTT, Nasional Nusantara, dan Global
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="delegate-name" className="block text-xs font-semibold text-[#181615]">
                  Nama Pemain
                </label>
                <input
                  id="delegate-name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={24}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF8F5] border border-[#181615]/20 text-sm text-[#181615]"
                  placeholder="Nama Anda"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="kelurahan-select" className="block text-xs font-semibold text-[#181615]">
                  Domisili Awal (Kelurahan)
                </label>
                <select
                  id="kelurahan-select"
                  value={domisili}
                  onChange={(e) => setDomisili(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF8F5] border border-[#181615]/20 text-sm text-[#181615]"
                >
                  {KELURAHAN_OPTIONS.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="arena-select" className="block text-xs font-semibold text-[#181615]">
                Pilih Arena Papan 3D
              </label>
              <select
                id="arena-select"
                value={selectedArena}
                onChange={(e) => setSelectedArena(e.target.value as ArenaTier)}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F5] border border-[#181615]/20 text-xs font-semibold text-[#181615]"
              >
                {(['NTT', 'INDONESIA', 'GLOBAL'] as ArenaTier[]).map((tier) => (
                  <option key={tier} value={tier}>
                    {ARENA_META[tier].title}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[#524D46] leading-snug">
                {ARENA_META[selectedArena].subtitle}
              </p>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => handleQuickOrCreate('quick_match')}
              className="cta-primary rounded-lg px-4 py-3 flex items-center justify-center gap-2.5 text-sm"
            >
              <PlayIcon className="w-4 h-4" />
              <span>MAIN SEKARANG (ONLINE / 3 BOT AI)</span>
            </button>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleQuickOrCreate('create_room')}
                className="btn-secondary rounded-lg px-4 py-2.5 flex items-center gap-3 text-xs"
              >
                <GlobeIcon className="w-4 h-4 text-[#9A3412]" />
                <span>BUAT RUANG PRIVAT (UNDANG TEMAN)</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen('TOURNAMENT')}
                className="btn-secondary rounded-lg px-4 py-2.5 flex items-center gap-3 text-xs"
              >
                <TrophyIcon className="w-4 h-4 text-[#9A3412]" />
                <span>KLASEMEN &amp; BUKU AUDIT PERTANDINGAN</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen('VAULT')}
                className="btn-secondary rounded-lg px-4 py-2.5 flex items-center gap-3 text-xs"
              >
                <VaultIcon className="w-4 h-4 text-[#9A3412]" />
                <span>KOLEKSI PION &amp; DADU 3D</span>
              </button>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-[#181615]/10">
              <input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="KODE RUANG (CONTOH: DOM-7K4Q)"
                className="flex-1 px-3 py-2 rounded-lg bg-[#FAF8F5] border border-[#181615]/20 font-mono text-xs text-[#181615]"
              />
              <button
                type="button"
                disabled={busy || !joinCode.trim()}
                onClick={() => handleJoinRoom()}
                className="cta-ink px-4 py-2 rounded-lg text-xs"
              >
                MASUK
              </button>
            </div>
          </section>

          <aside className="hidden md:flex panel-surface rounded-2xl p-4 w-72 pointer-events-auto flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#524D46]">
                IDENTITAS PEMAIN
              </span>
              <span className="px-2 py-0.5 rounded bg-[#EAE5DA] border border-[#181615]/15 font-mono text-[11px] font-bold text-[#9A3412]">
                {KELURAHAN_OPTIONS.find((k) => k.id === domisili)?.code ?? 'FTL'}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-lg bg-[#EAE5DA] border border-[#181615]/15 flex items-center justify-center text-[#9A3412]">
                <CrownIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-[#181615]">{profile?.name ?? nameInput}</div>
                <div className="text-xs font-mono font-bold text-[#166534] tabular-nums">
                  MMR {profile?.mmr ?? 1500} · {profile?.crowns ?? 2500} Mahkota
                </div>
              </div>
            </div>
          </aside>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 2: LOBBY 4 PEMAIN                                            */}
      {/* =================================================================== */}
      {screen === 'LOBBY' && (
        <main className="relative z-10 w-full h-full flex flex-col justify-between p-6 md:p-8 pointer-events-none">
          <header className="panel-surface rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 pointer-events-auto">
            <div className="flex items-center gap-3">
              <CrownIcon className="w-5 h-5 text-[#9A3412]" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#181615]">
                  RUANG PERTANDINGAN · {matchState?.roomCode ?? '---'}
                </h2>
                <p className="text-xs text-[#524D46]">
                  {ARENA_META[activeArena].title} · Bagikan kode ruang atau mulai langsung bersama 3 lawan AI
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1.5 rounded-lg panel-inset font-mono text-xs font-bold text-[#181615] tabular-nums">
                KURSI {matchState?.players.length ?? 1}/4
              </span>
              <button
                type="button"
                onClick={() => setScreen('MENU')}
                className="btn-secondary px-4 py-2 rounded-lg text-xs"
              >
                KEMBALI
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
                      p ? 'bg-[#FAF8F5] border-[#9A3412]/40' : 'panel-inset'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#524D46]">
                      <span>KURSI 0{seatIdx + 1}</span>
                      <span>{p ? `[${p.countryCode}]` : 'SIAP'}</span>
                    </div>
                    <div className="mt-1 text-sm font-bold text-[#181615]">
                      {p ? p.name : 'Lawan AI Regional'}
                    </div>
                    <div className="text-xs font-mono text-[#9A3412] mt-0.5">
                      {p ? p.domisili : 'Otomatis terisi saat mulai'}
                    </div>
                  </div>
                );
              })}
            </div>

            {openRooms.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#524D46]">
                <span>Ruang Online Terbuka:</span>
                {openRooms.slice(0, 4).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleJoinRoom(r.room_code)}
                    className="btn-secondary px-3 py-1.5 min-h-[36px] rounded font-mono text-xs"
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
              className="cta-primary rounded-xl py-3.5 text-sm flex items-center justify-center gap-2"
            >
              <PlayIcon className="w-4 h-4" />
              <span>MULAI PERTANDINGAN DI PAPAN 3D</span>
            </button>
          </footer>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 3: PAPAN PERMAINAN 3D (4 PEMAIN TERLIHAT JELAS)              */}
      {/* =================================================================== */}
      {screen === 'BOARD' && matchState && (
        <main className="relative z-10 w-full h-full pointer-events-none">
          {/* Active Turn / Dice / Pawn Choreography Banner */}
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
            <div className="panel-surface rounded-full px-5 py-2 flex items-center gap-3">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: activeTurnPlayer?.color ?? '#9A3412' }}
              />
              <span className="text-xs font-bold text-[#181615]">
                {animStatus
                  ? animStatus
                  : activeTurnPlayer?.isBot
                  ? `Giliran AI: ${activeTurnPlayer.name} (${activeTurnPlayer.domisili})...`
                  : `Giliran Anda: ${activeTurnPlayer?.name ?? 'Pemain'}`}
              </span>
              <span className="font-mono text-xs font-bold text-[#9A3412] tabular-nums">
                [{matchState.lastRoll.die1} + {matchState.lastRoll.die2} = {matchState.lastRoll.total}]
              </span>
            </div>
          </div>

          {/* 4-Player Live Roster Card (Human + 3 AI Bots Always Visible) */}
          <aside className="fixed top-4 left-4 panel-surface rounded-xl p-3.5 w-72 pointer-events-auto space-y-2">
            <div className="flex items-center justify-between border-b border-[#181615]/10 pb-2">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#524D46]">
                  {ARENA_META[activeArena].title}
                </div>
                <div className="text-xs font-bold text-[#181615]">
                  Putaran {matchState.turnNumber} · {matchState.roomCode}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              {matchState.players.map((pl) => {
                const isActive = matchState.currentTurnUid === pl.uid;
                const posTile = activeTiles[pl.position];
                return (
                  <div
                    key={pl.uid}
                    className={`rounded-lg px-2.5 py-2 border transition-colors ${
                      isActive ? 'bg-[#FAF8F5] border-[#9A3412]' : 'bg-[#EAE5DA]/75 border-[#181615]/10'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-[#181615]">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: pl.color }} />
                        <span>{pl.name}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#181615]/10 text-[#524D46]">
                          {pl.isBot ? 'AI' : 'ANDA'}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-[#166534] tabular-nums">
                        {formatMoney(pl.cash, activeCurrency)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[11px] text-[#524D46] font-mono tabular-nums">
                      <span className="truncate max-w-[140px]">{pl.domisili}</span>
                      <span>
                        {pl.bankrupt ? 'BANGKRUT' : `${ownedCount(pl.uid)} Aset · ${posTile?.short ?? ''}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Top-Right Camera & World Market Telemetry */}
          <div className="fixed top-4 right-4 panel-surface rounded-xl p-3.5 w-80 pointer-events-auto space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#181615]">KAMERA &amp; PASAR</span>
              <span className="font-mono text-[11px] font-bold text-[#9A3412]">{activeCurrency}</span>
            </div>
            <div className="text-xs font-medium text-[#166534] leading-snug">
              {matchState.worldEvent.name}: {matchState.worldEvent.desc}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(['ISOMETRIC', 'TOP', 'CINE'] as CameraPreset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCameraPreset(p)}
                  className={`min-h-[36px] py-1.5 rounded text-[11px] font-mono font-bold border ${
                    cameraPreset === p
                      ? 'cta-primary border-[#7C2D12]'
                      : 'btn-secondary'
                  }`}
                >
                  {p === 'ISOMETRIC' ? 'ISO' : p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setScreen('TOURNAMENT')}
                className="btn-secondary min-h-[36px] py-1.5 rounded text-[11px] font-mono font-bold"
              >
                AUDIT
              </button>
            </div>
          </div>

          {/* Bottom-Left Live Activity Log */}
          <div className="fixed bottom-4 left-4 panel-surface rounded-xl p-3.5 w-[390px] pointer-events-auto">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#524D46] mb-1">
              CATATAN LANGSUNG PERTANDINGAN
            </p>
            <p className="text-xs font-medium text-[#181615] leading-relaxed">
              {matchState.feed[0] ?? 'Menunggu lemparan dadu pertama.'}
            </p>
          </div>

          {/* Bottom-Right Primary Player Controls */}
          <div className="fixed bottom-4 right-4 panel-surface rounded-xl p-2.5 flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              disabled={busy || !isMyTurn || animatingSeq !== null || matchState.phase !== 'WAIT_ROLL'}
              onClick={() => handleGameAction('roll_dice')}
              className="cta-primary rounded-lg px-5 py-2.5 flex items-center gap-2 text-xs"
            >
              <DiceIcon className="w-4 h-4" />
              <span>LEMPAR DADU</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('TRADE')}
              className="btn-secondary rounded-lg px-4 py-2.5 flex items-center gap-2 text-xs"
            >
              <HandshakeIcon className="w-4 h-4 text-[#9A3412]" />
              <span>DAGANG / PINJAM</span>
            </button>

            {isMyTurn && animatingSeq === null && matchState.phase === 'ENCOUNTER' && (
              <button
                type="button"
                onClick={() => setScreen('ENCOUNTER')}
                className="btn-secondary rounded-lg px-4 py-2.5 border-[#9A3412]/60 text-xs font-bold text-[#9A3412]"
              >
                LIHAT WILAYAH
              </button>
            )}

            <button
              type="button"
              disabled={busy || !canHumanEndTurn}
              onClick={() => handleGameAction('end_turn')}
              className="cta-ink rounded-lg px-4 py-2.5 text-xs disabled:opacity-40"
            >
              AKHIRI GILIRAN
            </button>
          </div>

          {/* Chance / Treasury Modal */}
          {matchState.phase === 'CARD' && animatingSeq === null && matchState.lastLanding?.card && (
            <div className="fixed bottom-24 left-1/2 -translate-x-1/2 panel-surface rounded-2xl p-5 w-full max-w-lg border-[#9A3412]/50 pointer-events-auto space-y-3 z-30">
              <p className="text-[11px] font-mono font-bold tracking-widest uppercase text-[#9A3412]">
                {matchState.lastLanding.card.kind === 'CHANCE' ? 'KARTU KESEMPATAN' : 'KARTU DANA UMUM'}
              </p>
              <h3 className="font-display text-xl font-bold text-[#181615]">{matchState.lastLanding.card.title}</h3>
              <p className="text-sm text-[#524D46]">{matchState.lastLanding.card.desc}</p>
              {isMyTurn && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleGameAction('ack_card')}
                  className="cta-primary w-full rounded-lg py-2.5 text-xs"
                >
                  TERIMA &amp; LANJUTKAN
                </button>
              )}
            </div>
          )}

          {/* Incoming Online Trade Banner */}
          {matchState.pendingTrade && myPlayer && matchState.pendingTrade.toUid === myPlayer.uid && (
            <div className="fixed top-28 left-1/2 -translate-x-1/2 panel-surface rounded-xl p-4 w-full max-w-md border-[#9A3412]/60 pointer-events-auto space-y-2.5 z-30">
              <p className="text-xs font-bold text-[#9A3412]">TAWARAN TUKAR WILAYAH MASUK</p>
              <p className="text-xs text-[#181615]">
                Penawaran: {formatMoney(matchState.pendingTrade.offerCash, activeCurrency)} untuk{' '}
                {activeTiles[matchState.pendingTrade.requestTileIdx ?? 0]?.name}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleGameAction('respond_trade', { accept: true })}
                  className="cta-primary flex-1 rounded-lg py-2 text-xs"
                >
                  SETUJUI
                </button>
                <button
                  type="button"
                  onClick={() => handleGameAction('respond_trade', { accept: false })}
                  className="btn-secondary flex-1 rounded-lg py-2 text-xs"
                >
                  TOLAK
                </button>
              </div>
            </div>
          )}

          {/* Match Over Modal */}
          {matchState.status === 'FINISHED' && (
            <div className="fixed inset-0 bg-[#181615]/55 flex items-center justify-center p-6 pointer-events-auto z-40">
              <div className="panel-surface rounded-2xl p-7 max-w-md w-full text-center space-y-4">
                <TrophyIcon className="w-10 h-10 text-[#9A3412] mx-auto" />
                <h2 className="font-display text-2xl font-bold text-[#181615]">
                  PEMENANG: {matchState.players.find((p) => p.uid === matchState.winnerUid)?.name}
                </h2>
                <p className="text-sm text-[#524D46]">
                  Peringkat MMR dan hadiah Mahkota telah disimpan ke server.
                </p>
                <button
                  type="button"
                  onClick={() => { void loadSession(); setScreen('MENU'); }}
                  className="cta-primary w-full rounded-xl py-3 text-sm"
                >
                  KEMBALI KE MENU UTAMA
                </button>
              </div>
            </div>
          )}
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 4: DIORAMA 3D WILAYAH & SERTIFIKAT TANAH                     */}
      {/* =================================================================== */}
      {screen === 'ENCOUNTER' && matchState && (
        <main className="relative z-10 w-full h-full flex justify-end items-center p-6 md:p-10 pointer-events-none">
          <section className="panel-surface rounded-2xl p-6 w-full max-w-[430px] pointer-events-auto space-y-4">
            <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-widest text-[#9A3412]">
              <span>SERTIFIKAT WILAYAH · DIORAMA 3D</span>
              <span>[{encounterTile.regionCode}]</span>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#181615]">{encounterTile.name}</h2>
              <p className="text-xs font-medium text-[#524D46]">
                {encounterTile.region} · {ARENA_META[activeArena].title}
              </p>
            </div>
            <div className="p-3.5 rounded-xl panel-inset">
              <div className="text-[11px] font-mono uppercase text-[#524D46]">Nilai Pembelian Lahan</div>
              <div className="font-mono text-2xl font-bold text-[#181615] tabular-nums">
                {formatMoney(encounterTile.price, activeCurrency)}
              </div>
            </div>
            <div className="space-y-1.5 text-xs font-mono text-[#181615] tabular-nums">
              <div className="flex justify-between"><span>Sewa Dasar</span><span>{formatMoney(encounterTile.rent, activeCurrency)}</span></div>
              <div className="flex justify-between"><span>Set Monopoli (2x)</span><span>{formatMoney(encounterTile.rent * 2, activeCurrency)}</span></div>
              <div className="flex justify-between"><span>Properti Tahap 2</span><span>{formatMoney(Math.round(encounterTile.rent * 4.2), activeCurrency)}</span></div>
              <div className="flex justify-between font-bold text-[#166534]"><span>Landmark Wilayah</span><span>{formatMoney(Math.round(encounterTile.rent * 10.5), activeCurrency)}</span></div>
            </div>

            {(() => {
              const own = matchState.board[String(encounterTile.index)];
              const unowned = !own?.ownerUid;
              const mine = myPlayer && own?.ownerUid === myPlayer.uid;
              const buildCost = Math.round(encounterTile.price * 0.45);
              return (
                <div className="flex flex-col gap-2 pt-1">
                  {unowned && (
                    <button
                      type="button"
                      disabled={busy || !myPlayer || myPlayer.cash < encounterTile.price || preview !== null}
                      onClick={() => handleGameAction('buy_property', undefined, 'BOARD')}
                      className="cta-primary rounded-lg py-3 text-xs"
                    >
                      BELI WILAYAH ({formatMoney(encounterTile.price, activeCurrency)})
                    </button>
                  )}
                  {mine && encounterTile.category === 'PROPERTY' && (own?.level ?? 0) < 4 && (
                    <button
                      type="button"
                      disabled={busy || !myPlayer || myPlayer.cash < buildCost || preview !== null}
                      onClick={() => handleGameAction('upgrade_property', { tileIdx: encounterTile.index }, 'BOARD')}
                      className="cta-primary rounded-lg py-3 flex items-center justify-center gap-2 text-xs"
                    >
                      <BuildingIcon className="w-4 h-4" />
                      <span>BANGUN TAHAP {(own?.level ?? 0) + 1} ({formatMoney(buildCost, activeCurrency)})</span>
                    </button>
                  )}
                  {unowned && (
                    <button
                      type="button"
                      disabled={busy || preview !== null}
                      onClick={() => handleGameAction('start_auction', undefined, 'AUCTION')}
                      className="btn-secondary rounded-lg py-2.5 text-xs"
                    >
                      BUKA LELANG TERBUKA
                    </button>
                  )}
                  {preview === null && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleGameAction('end_turn', undefined, 'BOARD')}
                      className="cta-ink rounded-lg py-2.5 text-xs"
                    >
                      LEWATI &amp; AKHIRI GILIRAN
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setScreen('BOARD')}
                    className="btn-secondary rounded-lg py-2 text-xs"
                  >
                    LIHAT PAPAN 3D
                  </button>
                </div>
              );
            })()}
          </section>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 5: RUANG LELANG TERBUKA                                      */}
      {/* =================================================================== */}
      {screen === 'AUCTION' && matchState?.activeAuction && (
        <main className="relative z-10 w-full h-full flex flex-col justify-between p-6 md:p-8 pointer-events-none">
          <div className="flex justify-between items-start">
            <div className="panel-surface rounded-xl p-4 w-72 pointer-events-auto">
              <div className="flex items-center gap-2 text-xs font-bold text-[#9A3412]">
                <GavelIcon className="w-4 h-4 text-[#9A3412]" />
                <span>LELANG TERBUKA</span>
              </div>
              <div className="mt-2 font-display text-lg font-bold text-[#181615]">
                {activeTiles[matchState.activeAuction.tileIdx]?.name}
              </div>
              <div className="mt-1 text-xs text-[#524D46]">
                Penawar Tertinggi:{' '}
                {matchState.players.find((p) => p.uid === matchState.activeAuction?.highestBidderUid)?.name ?? 'Harga Awal'}
              </div>
            </div>

            <div className="panel-surface rounded-xl p-4 w-44 text-center border-[#991B1B]/40 pointer-events-auto">
              <div className="text-[11px] font-mono text-[#524D46]">SISA WAKTU</div>
              <div className="font-mono text-3xl font-bold text-[#991B1B] tabular-nums">
                {auctionRemainSec.toFixed(1)}s
              </div>
            </div>
          </div>

          <div className="panel-surface rounded-2xl p-5 max-w-xl w-full mx-auto pointer-events-auto space-y-4">
            <div className="text-center">
              <div className="text-xs font-mono text-[#524D46]">TAWARAN TERTINGGI SAAT INI</div>
              <div className="font-mono text-3xl md:text-4xl font-bold text-[#166534] tabular-nums">
                {formatMoney(matchState.activeAuction.currentBid, activeCurrency)}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {bidIncrements.map((inc, i) => (
                <button
                  key={inc}
                  type="button"
                  disabled={busy}
                  onClick={() => handleGameAction('place_bid', { increment: inc })}
                  className={i === 1 ? 'cta-primary rounded-lg text-xs' : 'btn-secondary rounded-lg font-mono text-xs'}
                >
                  +{activeCurrency === 'USD' ? `$${inc / 1000}K` : `${inc / 1000000} JT`}
                </button>
              ))}
              <button
                type="button"
                disabled={busy}
                onClick={() => handleGameAction('settle_auction', undefined, 'BOARD')}
                className="cta-ink rounded-lg text-xs"
              >
                SAHKAN
              </button>
            </div>
          </div>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 6: NEGOSIASI DAGANG & KREDIT BANK                            */}
      {/* =================================================================== */}
      {screen === 'TRADE' && matchState && (
        <main className="relative z-10 w-full h-full flex justify-between items-center p-6 md:p-10 pointer-events-none">
          <section className="panel-surface rounded-2xl p-5 w-80 pointer-events-auto space-y-3">
            <p className="text-[11px] font-mono font-bold text-[#9A3412] uppercase tracking-wider">DANA &amp; KREDIT</p>
            <h3 className="font-display text-lg font-bold text-[#181615]">Penawaran Tunai</h3>
            <div className="font-mono text-xl font-bold text-[#166534] tabular-nums">
              {formatMoney(tradeCash, activeCurrency)}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTradeCash((v) => Math.max(loanStep, v - loanStep))}
                className="btn-secondary flex-1 rounded-lg text-xs font-mono"
              >
                -{activeCurrency === 'USD' ? '$50K' : '5 JT'}
              </button>
              <button
                type="button"
                onClick={() => setTradeCash((v) => v + loanStep)}
                className="btn-secondary flex-1 rounded-lg text-xs font-mono"
              >
                +{activeCurrency === 'USD' ? '$50K' : '5 JT'}
              </button>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleGameAction('take_loan', { principal: loanPrincipal }, 'BOARD')}
              className="btn-secondary w-full py-2.5 px-3 rounded-lg text-xs"
            >
              TARIK KREDIT +{formatMoney(loanPrincipal, activeCurrency)} (5%)
            </button>
          </section>

          <section className="panel-surface rounded-2xl p-5 w-80 pointer-events-auto space-y-3">
            <p className="text-[11px] font-mono font-bold text-[#9A3412] uppercase tracking-wider">TARGET WILAYAH LAWAN</p>
            <select
              aria-label="Pilih pemain lawan"
              value={tradeTargetUid || targetCandidateUids[0]?.uid || ''}
              onChange={(e) => { setTradeTargetUid(e.target.value); setTradeTileIdx(-1); }}
              className="w-full px-3 py-2.5 rounded-lg bg-[#FAF8F5] border border-[#181615]/20 text-xs text-[#181615]"
            >
              {targetCandidateUids.map((c) => (
                <option key={c.uid} value={c.uid}>
                  {c.name} ({c.isBot ? 'AI' : 'Online'})
                </option>
              ))}
            </select>

            <select
              aria-label="Pilih wilayah target"
              value={tradeTileIdx >= 0 ? tradeTileIdx : (targetOwnedTiles[0]?.index ?? -1)}
              onChange={(e) => setTradeTileIdx(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-lg bg-[#FAF8F5] border border-[#181615]/20 text-xs text-[#181615]"
            >
              {targetOwnedTiles.length === 0 ? (
                <option value={-1}>Pemain ini belum punya aset</option>
              ) : (
                targetOwnedTiles.map((t) => (
                  <option key={t.index} value={t.index}>
                    {t.name} ({formatMoney(t.price, activeCurrency)})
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
              className="cta-primary w-full rounded-lg py-2.5 text-xs"
            >
              KIRIM TAWARAN DAGANG
            </button>

            <button
              type="button"
              onClick={() => setScreen('BOARD')}
              className="btn-secondary w-full rounded-lg py-2.5 text-xs"
            >
              KEMBALI KE PAPAN
            </button>
          </section>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 7: KOLEKSI PION & DADU 3D                                    */}
      {/* =================================================================== */}
      {screen === 'VAULT' && (
        <main className="relative z-10 w-full h-full flex items-center p-6 md:p-10 pointer-events-none">
          <section className="panel-surface rounded-2xl p-6 w-full max-w-[440px] pointer-events-auto space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#9A3412]">
                KOLEKSI PION 3D · NON PAY-TO-WIN
              </span>
              <span className="font-mono text-xs font-bold text-[#166534] tabular-nums">
                {profile?.crowns ?? 2500} Mahkota
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#181615]">Edisi Kolektor 3D</h2>
            <div className="space-y-2">
              {[
                { id: 'eagle', label: 'Pion Garuda Emas', cost: 0 },
                { id: 'vessel', label: 'Pion Kapal Phinisi', cost: 400 },
                { id: 'obelisk', label: 'Pion Monumen Obelisk', cost: 600 },
                { id: 'locomotive', label: 'Pion Lokomotif Cepat', cost: 800 },
                { id: 'obsidian_gold', label: 'Dadu Gading & Terakota', cost: 0 },
              ].map((item) => {
                const owned = profile?.unlocked_items?.includes(item.id) || item.cost === 0;
                const active = profile?.equipped_pawn === item.id || profile?.equipped_dice === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3 rounded-xl border ${
                      vaultInspect === item.id ? 'bg-[#FAF8F5] border-[#9A3412]' : 'panel-inset'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setVaultInspect(item.id)}
                      className="text-left flex-1 min-h-0 pr-2"
                    >
                      <div className="text-sm font-semibold text-[#181615]">{item.label}</div>
                      <div className="text-[11px] font-mono text-[#524D46]">
                        {owned ? 'TERBUKA' : `${item.cost} Mahkota`}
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
                      className={active ? 'cta-primary px-3.5 py-2 rounded-lg text-xs min-h-[38px]' : 'btn-secondary px-3.5 py-2 rounded-lg text-xs min-h-[38px]'}
                    >
                      {active ? 'DIPAKAI' : owned ? 'PAKAI' : 'BUKA'}
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setScreen('MENU')}
              className="cta-primary w-full rounded-xl py-3 text-sm"
            >
              KEMBALI KE MENU UTAMA
            </button>
          </section>
        </main>
      )}

      {/* =================================================================== */}
      {/* SCREEN 8: KLASEMEN & AUDIT                                          */}
      {/* =================================================================== */}
      {screen === 'TOURNAMENT' && (
        <main className="relative z-10 w-full h-full flex flex-col justify-between p-6 md:p-8 pointer-events-none">
          <header className="panel-surface rounded-xl px-5 py-3.5 flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-3">
              <ScaleIcon className="w-5 h-5 text-[#9A3412]" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#181615]">
                  KLASEMEN HIERARKI &amp; BUKU AUDIT PERTANDINGAN
                </h2>
                <p className="text-xs text-[#524D46]">
                  Jenjang kompetisi dari Kelurahan, Provinsi NTT, Nasional, hingga Global
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setScreen(matchState ? 'BOARD' : 'MENU')}
              className="cta-primary px-4 py-2 rounded-lg text-xs"
            >
              {matchState ? 'KEMBALI KE PAPAN' : 'KEMBALI KE MENU'}
            </button>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 my-auto pointer-events-none">
            <section className="lg:col-span-4 panel-surface rounded-2xl p-5 pointer-events-auto space-y-2.5">
              <p className="text-[11px] font-mono font-bold text-[#9A3412] uppercase tracking-wider">JENJANG ARENA</p>
              {[
                { tier: 'TINGKAT KELURAHAN', req: 'Fatululi, Oebobo, Naikolan · Liga Lokal' },
                { tier: 'TINGKAT PROVINSI NTT', req: 'Kupang, Sumba, Flores & Labuan Bajo' },
                { tier: 'LIGA NASIONAL NUSANTARA', req: 'Kupang, Bali, Surabaya, IKN & Jakarta' },
                { tier: 'LIGA GLOBAL DUNIA', req: 'Tokyo, Zurich, London & New York' },
              ].map((row) => (
                <div key={row.tier} className="p-3 rounded-lg panel-inset">
                  <div className="text-xs font-bold text-[#181615]">{row.tier}</div>
                  <div className="text-[11px] text-[#524D46]">{row.req}</div>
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
                    className={`flex-1 min-h-[36px] py-1.5 rounded text-xs font-mono font-bold ${
                      tribunalTab === tab ? 'cta-primary' : 'btn-secondary'
                    }`}
                  >
                    {tab === 'EVIDENCE' ? 'BUKTI' : tab === 'LOGS' ? 'RIWAYAT' : 'PERINGKAT'}
                  </button>
                ))}
              </div>

              <div className="overflow-y-auto space-y-2 pr-1 text-xs">
                {tribunalTab === 'BRACKET' || ledger.length === 0 ? (
                  leaderboard.map((row, idx) => (
                    <div key={row.uid} className="flex items-center justify-between p-2.5 rounded-lg panel-inset">
                      <span className="font-semibold text-[#181615]">
                        #{idx + 1} [{row.flag_code}] {row.name}
                      </span>
                      <span className="font-mono font-bold text-[#9A3412] tabular-nums">
                        {row.mmr} MMR ({row.wins}W)
                      </span>
                    </div>
                  ))
                ) : (
                  ledger.map((item) => (
                    <div key={item.id} className="p-2.5 rounded-lg panel-inset flex justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] font-bold text-[#9A3412]">P{item.turn_number} · {item.action_type}</span>
                        <div className="text-[#181615]">{item.summary}</div>
                      </div>
                      <span className="font-mono font-bold text-[#166534] shrink-0 tabular-nums">
                        {formatMoney(item.amount, activeCurrency)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          <div className="text-center text-xs font-mono text-[#524D46]">
            DARI KELURAHAN MENUJU DUNIA.
          </div>
        </main>
      )}
    </div>
  );
}
