import 'dart:async';
import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

import '../theme/sivilize_theme.dart';
import '../game/living_world_background.dart';

class MatchmakingScreen extends StatefulWidget {
  const MatchmakingScreen({Key? key}) : super(key: key);

  @override
  State<MatchmakingScreen> createState() => _MatchmakingScreenState();
}

class _MatchmakingScreenState extends State<MatchmakingScreen> with SingleTickerProviderStateMixin {
  late AnimationController _pulseController;
  final List<Map<String, String>> _assembledPlayers = [];
  String _statusHeader = "SCANNING GLOBAL SATELLITE RADAR...";
  bool _isMatchFound = false;

  // Pool of authentic international AI sovereign delegates
  final List<Map<String, String>> _botCandidates = [
    {'name': 'Kenji Tanaka', 'country': 'Japan', 'flag': '🇯🇵', 'city': 'Tokyo Financial Hub', 'mmr': '1040'},
    {'name': 'Hans Gruber', 'country': 'Germany', 'flag': '🇩🇪', 'city': 'Berlin Potsdamer Platz', 'mmr': '1025'},
    {'name': 'Evelyn Vance', 'country': 'USA', 'flag': '🇺🇸', 'city': 'Manhattan Wall Street', 'mmr': '1070'},
    {'name': 'Arya Pratama', 'country': 'Indonesia', 'flag': '🇮🇩', 'city': 'Jakarta SCBD Gateway', 'mmr': '1015'},
    {'name': 'Lucas Silva', 'country': 'Brazil', 'flag': '🇧🇷', 'city': 'Avenida Paulista', 'mmr': '1035'},
    {'name': 'Liam O\'Connor', 'country': 'United Kingdom', 'flag': '🇬🇧', 'city': 'City of London', 'mmr': '1060'},
    {'name': 'Priya Sharma', 'country': 'India', 'flag': '🇮🇳', 'city': 'Mumbai Commercial Port', 'mmr': '1045'},
  ];

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    )..repeat(reverse: true);
    
    _startMatchmakingSequence();
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  Future<void> _startMatchmakingSequence() async {
    final user = FirebaseAuth.instance.currentUser;
    final myName = user?.displayName ?? "Sovereign Player";
    final myUid = user?.uid ?? "player_guest_${DateTime.now().millisecondsSinceEpoch}";

    // Add Player 1 (User)
    setState(() {
      _assembledPlayers.add({
        'name': '$myName (YOU)',
        'country': 'Indonesia',
        'flag': '🇮🇩',
        'city': 'Sovereign Delegate',
        'mmr': '1000',
        'isHuman': 'true',
        'uid': myUid,
      });
      _statusHeader = "CONNECTING TO GLOBAL ASIA-PACIFIC ARENA (1/4)...";
    });

    // Step 2: Assemble Bot 1 (After 1.0s)
    await Future.delayed(const Duration(milliseconds: 1100));
    if (!mounted) return;
    setState(() {
      _assembledPlayers.add(_botCandidates[0]);
      _statusHeader = "OPPONENT DETECTED: ${_botCandidates[0]['name']} ${_botCandidates[0]['flag']} (2/4)...";
    });

    // Step 3: Assemble Bot 2 (After 1.0s)
    await Future.delayed(const Duration(milliseconds: 1000));
    if (!mounted) return;
    setState(() {
      _assembledPlayers.add(_botCandidates[1]);
      _statusHeader = "OPPONENT DETECTED: ${_botCandidates[1]['name']} ${_botCandidates[1]['flag']} (3/4)...";
    });

    // Step 4: Assemble Bot 3 (After 1.0s)
    await Future.delayed(const Duration(milliseconds: 1000));
    if (!mounted) return;
    setState(() {
      _assembledPlayers.add(_botCandidates[2]);
      _statusHeader = "FINAL OPPONENT: ${_botCandidates[2]['name']} ${_botCandidates[2]['flag']} (4/4)...";
      _isMatchFound = true;
    });

    // Create Match in Firestore & Launch 3D Board
    await Future.delayed(const Duration(milliseconds: 1200));
    if (!mounted) return;

    final matchId = 'match_${DateTime.now().millisecondsSinceEpoch}';
    final Map<String, dynamic> playersMap = {
      myUid: {
        'name': myName,
        'country': 'Indonesia',
        'flag': '🇮🇩',
        'cash': 1500000,
        'position': 0,
        'isBot': false,
        'color': '#2563EB',
      }
    };

    for (int i = 0; i < 3; i++) {
      final bot = _botCandidates[i];
      final botUid = 'bot_${i + 1}_${bot['name']!.toLowerCase().replaceAll(' ', '_')}';
      playersMap[botUid] = {
        'name': bot['name'],
        'country': bot['country'],
        'flag': bot['flag'],
        'cash': 1500000,
        'position': 0,
        'isBot': true,
        'color': (i == 0) ? '#EC4899' : (i == 1) ? '#10B981' : '#F59E0B',
      };
    }

    try {
      await FirebaseFirestore.instance.collection('matches').doc(matchId).set({
        'matchId': matchId,
        'createdAt': FieldValue.serverTimestamp(),
        'status': 'ACTIVE',
        'currentTurnUid': myUid,
        'turnPhase': 'ROLL',
        'players': playersMap,
        'turnOrder': [myUid, ...playersMap.keys.where((k) => k != myUid)],
        'turnIndex': 0,
        'round': 1,
      });
    } catch (e) {
      debugPrint("Offline match fallback mode: $e");
    }

    if (!mounted) return;
    Navigator.pushReplacementNamed(context, '/board', arguments: {'matchId': matchId});
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: SivilizeTheme.obsidian,
      body: LivingWorldBackground(
        timeOfDay: TimeOfDayPreset.sunset,
        biome: RegionalBiome.globalArena,
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
            child: Container(
              width: 680,
              decoration: SivilizeTheme.luxuryPanel(
                isGoldenBorder: true,
                backgroundColor: SivilizeTheme.charcoal.withOpacity(0.95),
              ),
              padding: const EdgeInsets.all(32),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  // Top Title
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        children: [
                          const Text('🛰️ ', style: TextStyle(fontSize: 20)),
                          Text(
                            "GLOBAL SATELLITE MATCHMAKING",
                            style: SivilizeTheme.headerDisplay.copyWith(
                              fontSize: 16,
                              letterSpacing: 2.5,
                            ),
                          ),
                        ],
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: SivilizeTheme.deepNavy,
                          borderRadius: BorderRadius.circular(6),
                          border: Border.all(color: SivilizeTheme.goldBorder),
                        ),
                        child: Text(
                          _isMatchFound ? "ARENA READY" : "SCANNING...",
                          style: TextStyle(
                            color: _isMatchFound ? SivilizeTheme.emeraldYield : SivilizeTheme.champagneGold,
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1.2,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const Divider(color: SivilizeTheme.darkBorder, height: 32),

                  // Radar Pulsar Display
                  AnimatedBuilder(
                    animation: _pulseController,
                    builder: (context, child) {
                      return Container(
                        width: 130 + (_pulseController.value * 20),
                        height: 130 + (_pulseController.value * 20),
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          gradient: RadialGradient(
                            colors: [
                              SivilizeTheme.metallicGold.withOpacity(0.2),
                              SivilizeTheme.deepNavy.withOpacity(0.6),
                              Colors.transparent,
                            ],
                          ),
                          border: Border.all(
                            color: SivilizeTheme.metallicGold.withOpacity(1.0 - (_pulseController.value * 0.4)),
                            width: 2.0,
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: SivilizeTheme.metallicGold.withOpacity(0.35 * (1.0 - _pulseController.value)),
                              blurRadius: 30,
                              spreadRadius: 6,
                            ),
                          ],
                        ),
                        child: Center(
                          child: Icon(
                            _isMatchFound ? Icons.verified_user_rounded : Icons.radar_rounded,
                            size: 54,
                            color: _isMatchFound ? SivilizeTheme.emeraldYield : SivilizeTheme.metallicGold,
                          ),
                        ),
                      );
                    },
                  ),
                  const SizedBox(height: 24),

                  // Status Message
                  Text(
                    _statusHeader,
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      color: SivilizeTheme.ivory,
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      letterSpacing: 1.5,
                    ),
                  ),
                  const SizedBox(height: 24),

                  // 4-Player Assemble Grid
                  Column(
                    children: List.generate(4, (index) {
                      final hasPlayer = index < _assembledPlayers.length;
                      final player = hasPlayer ? _assembledPlayers[index] : null;

                      return Container(
                        margin: const EdgeInsets.only(bottom: 10),
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                        decoration: BoxDecoration(
                          color: hasPlayer ? SivilizeTheme.deepNavy.withOpacity(0.7) : Colors.black.withOpacity(0.3),
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(
                            color: hasPlayer ? SivilizeTheme.goldBorder : SivilizeTheme.darkBorder,
                          ),
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Row(
                              children: [
                                Text(
                                  hasPlayer ? player!['flag']! : "⏳",
                                  style: const TextStyle(fontSize: 20),
                                ),
                                const SizedBox(width: 12),
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      hasPlayer ? player!['name']! : "Searching Sovereign Delegate...",
                                      style: TextStyle(
                                        color: hasPlayer ? SivilizeTheme.ivory : SivilizeTheme.mutedSlate,
                                        fontWeight: FontWeight.bold,
                                        fontSize: 13,
                                      ),
                                    ),
                                    Text(
                                      hasPlayer ? '${player!['city']} • ${player['country']}' : 'Global Satellite Queue',
                                      style: const TextStyle(
                                        color: SivilizeTheme.mutedSlate,
                                        fontSize: 10,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            if (hasPlayer)
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: Colors.black.withOpacity(0.4),
                                  borderRadius: BorderRadius.circular(4),
                                  border: Border.all(color: SivilizeTheme.darkBorder),
                                ),
                                child: Text(
                                  "MMR ${player!['mmr']}",
                                  style: const TextStyle(
                                    color: SivilizeTheme.champagneGold,
                                    fontSize: 10,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                          ],
                        ),
                      );
                    }),
                  ),
                  const SizedBox(height: 20),

                  // Cancel / Back Button
                  if (!_isMatchFound)
                    ElevatedButton(
                      style: SivilizeTheme.secondaryNavyButton(),
                      onPressed: () => Navigator.pop(context),
                      child: const Text("CANCEL SEARCH"),
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
