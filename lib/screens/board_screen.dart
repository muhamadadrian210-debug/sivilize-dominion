import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';

import '../models/player_state.dart';
import '../models/match_state_provider.dart';
import '../services/game_service.dart';
import '../widgets/dice_widget.dart';
import '../widgets/location_encounter_ui.dart';
import '../widgets/auction_dialog.dart';
import '../widgets/action_menu.dart';
import '../game/sivilize_3d_game.dart';

class BoardScreen extends StatelessWidget {
  final String matchId;
  const BoardScreen({Key? key, required this.matchId}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final currentUid = FirebaseAuth.instance.currentUser?.uid ?? 'unknown_uid';
    
    return ChangeNotifierProvider(
      create: (_) => MatchStateProvider(matchId: matchId, currentUid: currentUid),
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

  @override
  void initState() {
    super.initState();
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
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF1E1E1E),
      body: Consumer2<PlayerState, MatchStateProvider>(
        builder: (context, playerState, matchState, child) {
          WidgetsBinding.instance.addPostFrameCallback((_) {
            _checkAuctionState(matchState);
          });
          
          final isMyTurn = matchState.isMyTurn;
          final turnPhase = matchState.turnPhase;

          return Stack(
            children: [
              // 1. AAA 3D Engine rendering canvas
              Center(
                child: Container(
                  width: double.infinity,
                  height: double.infinity,
                  color: Colors.black, // Fallback background
                  child: const Sivilize3DGame(),
                ),
              ),

              // 2. Player Stats Overlay (Top Left)
              Positioned(
                top: 40,
                left: 20,
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 8,
                  ),
                  decoration: BoxDecoration(
                    color: isMyTurn ? Colors.green.withOpacity(0.3) : Colors.black54,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: isMyTurn ? Colors.green : Colors.white24, width: isMyTurn ? 2 : 1),
                  ),
                  child: Row(
                    children: [
                      const CircleAvatar(
                        radius: 20,
                        backgroundColor: Colors.amber,
                        child: Icon(Icons.person, color: Colors.black),
                      ),
                      const SizedBox(width: 12),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            "You",
                            style: TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          Text(
                            "Pos: ${matchState.myData?['position'] ?? 0} | \$${matchState.myData?['cash'] ?? 1500}",
                            style: const TextStyle(
                              color: Colors.white70,
                              fontSize: 12,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),

              // 2.5 Opponent Stats Overlay (Top Right)
              if (matchState.opponentData != null)
                Positioned(
                  top: 40,
                  right: 20,
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 8,
                    ),
                    decoration: BoxDecoration(
                      color: !isMyTurn ? Colors.redAccent.withOpacity(0.3) : Colors.black54,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: !isMyTurn ? Colors.redAccent : Colors.white24, width: !isMyTurn ? 2 : 1),
                    ),
                    child: Row(
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            const Text(
                              "Opponent",
                              style: TextStyle(
                                color: Colors.white,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            Text(
                              "\$${matchState.opponentData?['cash'] ?? 1500} | Pos: ${matchState.opponentData?['position'] ?? 0}",
                              style: const TextStyle(
                                color: Colors.white70,
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(width: 12),
                        const CircleAvatar(
                          radius: 20,
                          backgroundColor: Colors.blueGrey,
                          child: Icon(Icons.person_outline, color: Colors.white),
                        ),
                      ],
                    ),
                  ),
                ),

              // 3. Dice UI (Bottom Center)
              Positioned(
                bottom: 40,
                left: 0,
                right: 0,
                child: Column(
                  children: [
                    Text(
                      !isMyTurn ? "Waiting for Opponent..." : (turnPhase == "ROLL" ? "Your Turn: Roll the Dice!" : "Make a Decision or End Turn"),
                      style: TextStyle(
                        color: isMyTurn ? Colors.greenAccent : Colors.white70,
                        fontSize: 18,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 16),
                    DiceWidget(
                      die1: playerState.die1,
                      die2: playerState.die2,
                      isRolling: playerState.isRolling,
                    ),
                    const SizedBox(height: 24),
                    if (isMyTurn && turnPhase == "ROLL")
                      ElevatedButton(
                        onPressed: () => _handleRollDice(context, matchState),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.amber,
                          foregroundColor: Colors.black87,
                          padding: const EdgeInsets.symmetric(
                            horizontal: 40,
                            vertical: 16,
                          ),
                          textStyle: const TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        child: const Text('ROLL DICE'),
                      )
                    else if (isMyTurn && turnPhase != "ROLL")
                      ElevatedButton(
                        onPressed: () => _handleEndTurn(context, matchState),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.redAccent,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(
                            horizontal: 40,
                            vertical: 16,
                          ),
                          textStyle: const TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        child: const Text('END TURN'),
                      )
                    else
                      ElevatedButton(
                        onPressed: null, // Disabled when it's not my turn
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.grey,
                          foregroundColor: Colors.black38,
                          padding: const EdgeInsets.symmetric(
                            horizontal: 40,
                            vertical: 16,
                          ),
                          textStyle: const TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        child: const Text('WAITING...'),
                      ),
                  ],
                ),
              ),

              // 3.5 Action Menu (Bottom Right)
              if (isMyTurn)
                Positioned(
                  bottom: 40,
                  right: 20,
                  child: ActionMenu(
                    matchState: matchState,
                    gameService: _gameService,
                  ),
                ),

              // 4. Location Encounter Cinematic Overlay
              Positioned.fill(
                child: LocationEncounterUI(matchId: matchState.matchId),
              ),
            ],
          );
        },
      ),
    );
  }

  // Very basic mock logic to move around a 7x7 outer square based on 0-39 position
  // 40 tiles usually means 10 per edge. We scale it down to visually fit the 300x300 box.
  double _calculateX(int pos) {
    int side = pos ~/ 10;
    int step = pos % 10;
    double tileWidth = 300 / 10;

    if (side == 0) return step * tileWidth; // Bottom edge (moving right)
    if (side == 1) return 300 - tileWidth; // Right edge (moving up)
    if (side == 2)
      return 300 - ((step + 1) * tileWidth); // Top edge (moving left)
    return 0; // Left edge (moving down)
  }

  double _calculateY(int pos) {
    int side = pos ~/ 10;
    int step = pos % 10;
    double tileHeight = 300 / 10;

    if (side == 0) return 300 - tileHeight; // Bottom edge
    if (side == 1)
      return 300 - ((step + 1) * tileHeight); // Right edge (moving up)
    if (side == 2) return 0; // Top edge
    return step * tileHeight; // Left edge (moving down)
  }
}
