import 'dart:async';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:firebase_auth/firebase_auth.dart';

import '../models/player_state.dart';
import '../models/match_state_provider.dart';
import '../services/game_service.dart';
import '../widgets/dice_widget.dart';
import '../widgets/location_encounter_ui.dart';
import '../widgets/auction_dialog.dart';
import '../widgets/action_menu.dart';
import '../game/sivilize_3d_game.dart';
import '../theme/sivilize_theme.dart';

class BoardScreen extends StatelessWidget {
  final String matchId;
  final Map<String, dynamic>? initialData;
  const BoardScreen({Key? key, required this.matchId, this.initialData}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final currentUid = FirebaseAuth.instance.currentUser?.uid ?? 'unknown_uid';
    
    return ChangeNotifierProvider(
      create: (_) => MatchStateProvider(
        matchId: matchId,
        currentUid: currentUid,
        initialData: initialData,
      ),
      child: const _BoardScreenContent(),
    );
  }
}

class _BoardScreenContent extends StatefulWidget {
  const _BoardScreenContent({Key? key}) : super(key: key);

  @override
  State<_BoardScreenContent> createState() => _BoardScreenContentState();
}

class _BoardScreenContentState extends State<_BoardScreenContent> {
  final GameService _gameService = GameService();
  bool _isAuctionDialogShowing = false;
  int _turnSecondsRemaining = 30;
  Timer? _turnTimer;

  @override
  void initState() {
    super.initState();
    _startTurnTimer();
  }

  @override
  void dispose() {
    _turnTimer?.cancel();
    super.dispose();
  }

  void _startTurnTimer() {
    _turnTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (mounted) {
        setState(() {
          if (_turnSecondsRemaining > 0) {
            _turnSecondsRemaining--;
          } else {
            _turnSecondsRemaining = 30;
          }
        });
      }
    });
  }

  void _checkAuctionState(MatchStateProvider matchState) {
    final currentAuction = matchState.matchData['currentAuction'];
    
    if (currentAuction != null && !_isAuctionDialogShowing) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        setState(() { _isAuctionDialogShowing = true; });
        showDialog(
          context: context,
          barrierDismissible: false,
          builder: (context) {
            return AuctionDialog(
              matchId: matchState.matchId,
              auctionState: currentAuction,
              currentUid: matchState.currentUid,
            );
          },
        ).then((_) {
           if (mounted) {
             setState(() { _isAuctionDialogShowing = false; });
           }
        });
      });
    } else if (currentAuction == null && _isAuctionDialogShowing) {
      if (Navigator.canPop(context)) {
        Navigator.pop(context);
      }
      _isAuctionDialogShowing = false;
    }
  }

  Future<void> _handleRollDice(BuildContext context, MatchStateProvider matchState) async {
    final playerState = Provider.of<PlayerState>(context, listen: false);
    if (playerState.isRolling) return;
    playerState.setRolling(true);

    await Future.delayed(const Duration(milliseconds: 600));

    final result = await _gameService.rollDice(matchState.matchId);

    playerState.updateState(
      newPosition: result['newPosition'],
      die1: result['die1'],
      die2: result['die2'],
      total: result['total'],
      isDouble: result['isDouble'] ?? false,
      tileData: result['tileData'],
      tileState: result['tileState'],
      encounterType: result['encounterType'] ?? 'NONE',
    );
  }

  Future<void> _handleEndTurn(BuildContext context, MatchStateProvider matchState) async {
    await _gameService.endTurn(matchState.matchId);
    setState(() {
      _turnSecondsRemaining = 30;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: SivilizeTheme.obsidian,
      body: Consumer2<PlayerState, MatchStateProvider>(
        builder: (context, playerState, matchState, child) {
          WidgetsBinding.instance.addPostFrameCallback((_) {
            _checkAuctionState(matchState);
          });
          
          final isMyTurn = matchState.isMyTurn;
          final turnPhase = matchState.turnPhase;
          final myCash = (matchState.myData?['cash'] as num?)?.toInt() ?? 1500000;
          final oppCash = (matchState.opponentData?['cash'] as num?)?.toInt() ?? 1500000;

          return Stack(
            children: [
              // 1. AAA 3D Luxury Board Viewport
              const Positioned.fill(
                child: Sivilize3DGame(),
              ),

              // 2. Broadcast Header (Top Left - Player Sovereign Ledger)
              Positioned(
                top: 20,
                left: 20,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                  decoration: SivilizeTheme.luxuryPanel(
                    isGoldenBorder: isMyTurn,
                    backgroundColor: isMyTurn ? SivilizeTheme.deepNavy.withOpacity(0.92) : null,
                  ),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(3),
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          border: Border.all(
                            color: isMyTurn ? SivilizeTheme.metallicGold : SivilizeTheme.darkBorder,
                            width: 1.5,
                          ),
                        ),
                        child: const CircleAvatar(
                          radius: 18,
                          backgroundColor: SivilizeTheme.charcoal,
                          child: Icon(Icons.person, color: SivilizeTheme.champagneGold, size: 20),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Row(
                            children: [
                              const Text('🇮🇩 ', style: TextStyle(fontSize: 13)),
                              const Text(
                                'SOVEREIGN PLAYER',
                                style: TextStyle(
                                  color: SivilizeTheme.ivory,
                                  fontWeight: FontWeight.w900,
                                  fontSize: 13,
                                  letterSpacing: 1.2,
                                ),
                              ),
                              const SizedBox(width: 6),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1.5),
                                decoration: BoxDecoration(
                                  color: SivilizeTheme.metallicGold.withOpacity(0.2),
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: const Text(
                                  'MASTER III',
                                  style: TextStyle(
                                    color: SivilizeTheme.metallicGold,
                                    fontSize: 9,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 2),
                          Row(
                            children: [
                              Text(
                                '\$${(myCash / 1000).toStringAsFixed(0)}K LIQUID',
                                style: SivilizeTheme.currencyNumber.copyWith(fontSize: 13),
                              ),
                              const SizedBox(width: 8),
                              Text(
                                '• POS: ${matchState.myData?['position'] ?? 0}',
                                style: SivilizeTheme.labelMuted.copyWith(fontSize: 10),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),

              // 3. Match Telemetry & Turn Timer (Top Right)
              Positioned(
                top: 20,
                right: 20,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                  decoration: SivilizeTheme.luxuryPanel(
                    isGoldenBorder: !isMyTurn,
                  ),
                  child: Row(
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Row(
                            children: [
                              Text(
                                isMyTurn ? 'YOUR TURN' : 'OPPONENT TURN',
                                style: TextStyle(
                                  color: isMyTurn ? SivilizeTheme.emeraldYield : SivilizeTheme.crimsonHazard,
                                  fontWeight: FontWeight.w900,
                                  fontSize: 11,
                                  letterSpacing: 1.2,
                                ),
                              ),
                              const SizedBox(width: 8),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                decoration: BoxDecoration(
                                  color: Colors.black.withOpacity(0.4),
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: Text(
                                  '00:${_turnSecondsRemaining.toString().padLeft(2, '0')}',
                                  style: const TextStyle(
                                    color: SivilizeTheme.champagneGold,
                                    fontFamily: 'Courier',
                                    fontWeight: FontWeight.bold,
                                    fontSize: 11,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'OPPONENT: \$${(oppCash / 1000).toStringAsFixed(0)}K',
                            style: SivilizeTheme.labelMuted.copyWith(fontSize: 10),
                          ),
                        ],
                      ),
                      const SizedBox(width: 12),
                      Container(
                        padding: const EdgeInsets.all(3),
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          border: Border.all(
                            color: !isMyTurn ? SivilizeTheme.crimsonHazard : SivilizeTheme.darkBorder,
                            width: 1.5,
                          ),
                        ),
                        child: const CircleAvatar(
                          radius: 18,
                          backgroundColor: SivilizeTheme.charcoal,
                          child: Icon(Icons.person_outline, color: SivilizeTheme.mutedSlate, size: 20),
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              // 4. Tactical Action Dock (Bottom Center)
              Positioned(
                bottom: 24,
                left: 0,
                right: 0,
                child: Center(
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                    decoration: SivilizeTheme.luxuryPanel(
                      backgroundColor: SivilizeTheme.charcoal.withOpacity(0.95),
                      isGoldenBorder: isMyTurn,
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        // 3D Mini Dice Visual
                        DiceWidget(
                          die1: playerState.die1,
                          die2: playerState.die2,
                          isRolling: playerState.isRolling,
                        ),
                        const SizedBox(width: 20),

                        // Action Primary CTA
                        if (isMyTurn && turnPhase == "ROLL")
                          ElevatedButton.icon(
                            style: SivilizeTheme.primaryGoldButton(),
                            icon: const Icon(Icons.casino, size: 18),
                            label: const Text('EXECUTE ROLL'),
                            onPressed: () => _handleRollDice(context, matchState),
                          )
                        else if (isMyTurn && turnPhase != "ROLL")
                          ElevatedButton.icon(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: SivilizeTheme.crimsonHazard,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                            ),
                            icon: const Icon(Icons.check_circle_outline, size: 18),
                            label: const Text('CONCLUDE TURN'),
                            onPressed: () => _handleEndTurn(context, matchState),
                          )
                        else
                          ElevatedButton.icon(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: SivilizeTheme.deepNavy,
                              foregroundColor: SivilizeTheme.mutedSlate,
                              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                            ),
                            icon: const SizedBox(
                              width: 14,
                              height: 14,
                              child: CircularProgressIndicator(strokeWidth: 2, color: SivilizeTheme.mutedSlate),
                            ),
                            label: const Text('AWAITING ADVERSARY'),
                            onPressed: null,
                          ),
                      ],
                    ),
                  ),
                ),
              ),

              // 5. Strategic Trade & Finance Drawer (Bottom Right)
              if (isMyTurn)
                Positioned(
                  bottom: 24,
                  right: 20,
                  child: ActionMenu(
                    matchState: matchState,
                    gameService: _gameService,
                  ),
                ),

              // 6. Luxury Location Encounter Modal Overlay
              Positioned.fill(
                child: LocationEncounterUI(matchId: matchState.matchId),
              ),
            ],
          );
        },
      ),
    );
  }
}
