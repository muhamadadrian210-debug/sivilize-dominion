import 'dart:async';
import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:model_viewer_plus/model_viewer_plus.dart';

import '../theme/sivilize_theme.dart';
import '../game/living_world_background.dart';
import '../game/global_ai_directory.dart';

class MatchmakingScreen extends StatefulWidget {
  const MatchmakingScreen({Key? key}) : super(key: key);

  @override
  State<MatchmakingScreen> createState() => _MatchmakingScreenState();
}

class _MatchmakingScreenState extends State<MatchmakingScreen> with SingleTickerProviderStateMixin {
  late AnimationController _radarController;
  final List<Map<String, dynamic>> _assembledRoster = [];
  String _statusTelemetry = "CALIBRATING ORBITAL SATELLITE RADAR...";
  String _subStatus = "Broadcasting cryptographic challenge across global jurisdictions...";
  bool _isMatchLocked = false;
  int _countdown = 3;
  Timer? _countdownTimer;

  @override
  void initState() {
    super.initState();
    _radarController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 3),
    )..repeat();

    _startEsportsMatchmakingSequence();
  }

  @override
  void dispose() {
    _radarController.dispose();
    _countdownTimer?.cancel();
    super.dispose();
  }

  Future<void> _startEsportsMatchmakingSequence() async {
    final user = FirebaseAuth.instance.currentUser;
    final myName = user?.displayName ?? "Sovereign Delegate";
    final myUid = user?.uid ?? "player_${DateTime.now().millisecondsSinceEpoch}";

    // Step 1: Register Player 1 (Local Human Sovereign)
    setState(() {
      _assembledRoster.add({
        'name': '$myName (YOU)',
        'country': 'Indonesia',
        'flag': '🇮🇩',
        'adminAddress': 'Kelurahan Senayan, Jakarta Pusat, DKI Jakarta',
        'mmr': 1000,
        'tier': 'Novice Associate (Placement)',
        'strategy': 'Human Strategic Pioneer',
        'isHuman': true,
        'uid': myUid,
        'color': const Color(0xFF2563EB),
      });
      _statusTelemetry = "LOCAL SOVEREIGN REGISTERED (1/4)";
      _subStatus = "Scanning for certified regional delegates in East Asia, Europe & Americas...";
    });

    // Fetch 3 random international delegates from authentic Global AI Directory
    final chosenBots = GlobalAIDirectory.getRandomOpponents(3, excludeCountry: 'Indonesia');

    // Step 2: Assemble Opponent 1
    await Future.delayed(const Duration(milliseconds: 1200));
    if (!mounted) return;
    setState(() {
      final b = chosenBots[0];
      _assembledRoster.add({
        'name': b.name,
        'country': b.country,
        'flag': b.flag,
        'adminAddress': b.fullAdministrativeAddress,
        'mmr': b.mmr,
        'tier': b.rankTier,
        'strategy': b.strategyProfile,
        'isHuman': false,
        'uid': b.id,
        'color': b.themeColor,
      });
      _statusTelemetry = "DELEGATE FOUND: ${b.name} ${b.flag} (2/4)";
      _subStatus = "Connected to ${b.localDistrict}, ${b.adminLevel2} (${b.country})...";
    });

    // Step 3: Assemble Opponent 2
    await Future.delayed(const Duration(milliseconds: 1100));
    if (!mounted) return;
    setState(() {
      final b = chosenBots[1];
      _assembledRoster.add({
        'name': b.name,
        'country': b.country,
        'flag': b.flag,
        'adminAddress': b.fullAdministrativeAddress,
        'mmr': b.mmr,
        'tier': b.rankTier,
        'strategy': b.strategyProfile,
        'isHuman': false,
        'uid': b.id,
        'color': b.themeColor,
      });
      _statusTelemetry = "DELEGATE FOUND: ${b.name} ${b.flag} (3/4)";
      _subStatus = "Connected to ${b.localDistrict}, ${b.adminLevel2} (${b.country})...";
    });

    // Step 4: Assemble Opponent 3 (Roster Complete)
    await Future.delayed(const Duration(milliseconds: 1000));
    if (!mounted) return;
    setState(() {
      final b = chosenBots[2];
      _assembledRoster.add({
        'name': b.name,
        'country': b.country,
        'flag': b.flag,
        'adminAddress': b.fullAdministrativeAddress,
        'mmr': b.mmr,
        'tier': b.rankTier,
        'strategy': b.strategyProfile,
        'isHuman': false,
        'uid': b.id,
        'color': b.themeColor,
      });
      _isMatchLocked = true;
      _statusTelemetry = "ARENA ROSTER VERIFIED (4/4)";
      _subStatus = "All 4 Sovereign Jurisdictions synchronized. Initializing 3D Tabletop...";
    });

    // Step 5: Countdown & Match Initiation
    final matchId = 'match_${DateTime.now().millisecondsSinceEpoch}';
    final Map<String, dynamic> playersMap = {};

    for (var r in _assembledRoster) {
      playersMap[r['uid'] as String] = {
        'name': r['name'],
        'country': r['country'],
        'flag': r['flag'],
        'adminAddress': r['adminAddress'],
        'cash': 1500000,
        'position': 0,
        'isBot': !(r['isHuman'] as bool),
      };
    }

    final matchPayload = {
      'matchId': matchId,
      'createdAt': DateTime.now().toIso8601String(),
      'status': 'ACTIVE',
      'currentTurnUid': myUid,
      'turnPhase': 'ROLL',
      'players': playersMap,
      'turnOrder': _assembledRoster.map((r) => r['uid'] as String).toList(),
      'turnIndex': 0,
      'round': 1,
    };

    // Non-blocking Firestore save
    try {
      FirebaseFirestore.instance.collection('matches').doc(matchId).set({
        ...matchPayload,
        'createdAt': FieldValue.serverTimestamp(),
      }).catchError((e) {
        debugPrint("Firestore write note: $e");
      });
    } catch (e) {
      debugPrint("Offline mode note: $e");
    }

    _countdownTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      if (_countdown > 1) {
        setState(() => _countdown--);
      } else {
        timer.cancel();
        _launchBoard(matchId, matchPayload);
      }
    });
  }

  void _launchBoard(String matchId, Map<String, dynamic> payload) {
    _countdownTimer?.cancel();
    if (!mounted) return;
    Navigator.pushReplacementNamed(
      context,
      '/board',
      arguments: {'matchId': matchId, 'matchData': payload},
    );
  }

  @override
  Widget build(BuildContext context) {
    final matchId = 'match_${DateTime.now().millisecondsSinceEpoch}';
    final Map<String, dynamic> matchPayload = {
      'matchId': matchId,
      'status': 'ACTIVE',
      'currentTurnUid': _assembledRoster.isNotEmpty ? _assembledRoster.first['uid'] : 'unknown',
      'turnPhase': 'ROLL',
      'round': 1,
    };

    return Scaffold(
      backgroundColor: SivilizeTheme.obsidian,
      body: Stack(
        fit: StackFit.expand,
        children: [
          // AAA Holographic Background
          Image.asset(
            'assets/images/aaa_matchmaking_loading.jpg',
            fit: BoxFit.cover,
            color: Colors.black.withOpacity(0.3),
            colorBlendMode: BlendMode.darken,
          ),
          SafeArea(
            child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 20),
            child: Column(
              children: [
                // 1. Top Esports Broadcast Header
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(8),
                          decoration: BoxDecoration(
                            color: SivilizeTheme.deepNavy,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: SivilizeTheme.goldBorder),
                          ),
                          child: const Icon(Icons.satellite_alt_rounded, color: SivilizeTheme.champagneGold, size: 20),
                        ),
                        const SizedBox(width: 14),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              "SIVILIZE DOMINION • GLOBAL ESPORTS ARENA",
                              style: SivilizeTheme.headerDisplay.copyWith(
                                fontSize: 16,
                                letterSpacing: 3.0,
                              ),
                            ),
                            const Text(
                              "SATELLITE MATCHMAKING & JURISDICTIONAL PROTOCOL",
                              style: SivilizeTheme.labelMuted,
                            ),
                          ],
                        ),
                      ],
                    ),
                    Row(
                      children: [
                        if (_isMatchLocked)
                          ElevatedButton.icon(
                            style: SivilizeTheme.primaryGoldButton().copyWith(
                              padding: MaterialStateProperty.all(const EdgeInsets.symmetric(horizontal: 16, vertical: 10)),
                            ),
                            icon: const Icon(Icons.play_arrow_rounded, size: 18),
                            label: Text("ENTER 3D BOARD ($_countdown)"),
                            onPressed: () => _launchBoard(matchId, matchPayload),
                          )
                        else
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                            decoration: BoxDecoration(
                              color: SivilizeTheme.charcoal.withOpacity(0.9),
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: SivilizeTheme.goldBorder),
                            ),
                            child: Row(
                              children: [
                                Container(
                                  width: 8,
                                  height: 8,
                                  decoration: const BoxDecoration(
                                    shape: BoxShape.circle,
                                    color: SivilizeTheme.metallicGold,
                                  ),
                                ),
                                const SizedBox(width: 8),
                                const Text(
                                  "RADAR ACTIVE (12ms)",
                                  style: TextStyle(
                                    color: SivilizeTheme.champagneGold,
                                    fontSize: 11,
                                    fontWeight: FontWeight.bold,
                                    letterSpacing: 1.2,
                                  ),
                                ),
                              ],
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 20),

                // 2. Central Radar Hologram & Status Banner
                Expanded(
                  flex: 4,
                  child: Row(
                    children: [
                      // 3D Orbital Globe Radar
                      Expanded(
                        flex: 4,
                        child: Container(
                          decoration: SivilizeTheme.luxuryPanel(
                            isGoldenBorder: true,
                            backgroundColor: SivilizeTheme.charcoal.withOpacity(0.8),
                          ),
                          child: Stack(
                            alignment: Alignment.center,
                            children: [
                              // 3D Rotating Globe
                              const Positioned.fill(
                                child: ClipRRect(
                                  borderRadius: BorderRadius.all(Radius.circular(13)),
                                  child: Opacity(
                                    opacity: 0.75,
                                    child: ModelViewer(
                                      src: 'https://modelviewer.dev/shared-assets/models/Earthcloud.glb',
                                      alt: 'Global Satellite Radar',
                                      autoRotate: true,
                                      rotationPerSecond: '18deg',
                                      cameraControls: false,
                                      disableZoom: true,
                                      disablePan: true,
                                      backgroundColor: Colors.transparent,
                                    ),
                                  ),
                                ),
                              ),

                              // Radar Sweep Rings
                              AnimatedBuilder(
                                animation: _radarController,
                                builder: (context, child) {
                                  return Container(
                                    decoration: BoxDecoration(
                                      shape: BoxShape.circle,
                                      border: Border.all(
                                        color: SivilizeTheme.metallicGold.withOpacity(0.35 * (1.0 - _radarController.value)),
                                        width: 2.0,
                                      ),
                                    ),
                                  );
                                },
                              ),

                              // Radar Grid Crosshair Overlay
                              Positioned(
                                bottom: 12,
                                left: 16,
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: Colors.black87,
                                    borderRadius: BorderRadius.circular(6),
                                    border: Border.all(color: SivilizeTheme.darkBorder),
                                  ),
                                  child: const Text(
                                    "LAT: -6.2088° S | LNG: 106.8456° E [AP-SOUTHEAST]",
                                    style: TextStyle(
                                      color: SivilizeTheme.mutedSlate,
                                      fontSize: 10,
                                      fontFamily: 'Courier',
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),

                      const SizedBox(width: 24),

                      // Status & Telemetry Readout
                      Expanded(
                        flex: 6,
                        child: Container(
                          padding: const EdgeInsets.all(24),
                          decoration: SivilizeTheme.luxuryPanel(
                            backgroundColor: SivilizeTheme.charcoal.withOpacity(0.85),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Row(
                                children: [
                                  const Icon(Icons.flash_on_rounded, color: SivilizeTheme.champagneGold, size: 18),
                                  const SizedBox(width: 8),
                                  Text(
                                    "MATCH PROTOCOL STATUS",
                                    style: SivilizeTheme.goldAccentText.copyWith(fontSize: 11),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 10),
                              Text(
                                _statusTelemetry,
                                style: const TextStyle(
                                  color: SivilizeTheme.ivory,
                                  fontSize: 20,
                                  fontWeight: FontWeight.w900,
                                  letterSpacing: 1.5,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                _subStatus,
                                style: SivilizeTheme.labelMuted.copyWith(fontSize: 12, height: 1.5),
                              ),
                              const SizedBox(height: 20),
                              LinearProgressIndicator(
                                value: _assembledRoster.length / 4.0,
                                color: _isMatchLocked ? SivilizeTheme.emeraldYield : SivilizeTheme.metallicGold,
                                backgroundColor: SivilizeTheme.deepNavy,
                                minHeight: 6,
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 20),

                // 3. 4-Slot Sovereign Roster Cards (AAA Esports Grid)
                Expanded(
                  flex: 5,
                  child: Row(
                    children: List.generate(4, (index) {
                      final hasPlayer = index < _assembledRoster.length;
                      final player = hasPlayer ? _assembledRoster[index] : null;

                      return Expanded(
                        child: Container(
                          margin: EdgeInsets.only(
                            right: index < 3 ? 16 : 0,
                          ),
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: hasPlayer
                                ? SivilizeTheme.charcoal.withOpacity(0.95)
                                : Colors.black.withOpacity(0.35),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: hasPlayer
                                  ? (player!['isHuman'] as bool
                                      ? SivilizeTheme.metallicGold
                                      : SivilizeTheme.goldBorder)
                                  : SivilizeTheme.darkBorder,
                              width: hasPlayer && (player!['isHuman'] as bool) ? 2.0 : 1.0,
                            ),
                            boxShadow: hasPlayer
                                ? [
                                    BoxShadow(
                                      color: (player!['color'] as Color).withOpacity(0.2),
                                      blurRadius: 16,
                                      spreadRadius: 1,
                                    ),
                                  ]
                                : null,
                          ),
                          child: hasPlayer
                              ? Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    // Slot Header & Flag
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text(
                                          player!['flag'] as String,
                                          style: const TextStyle(fontSize: 26),
                                        ),
                                        Container(
                                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                          decoration: BoxDecoration(
                                            color: Colors.black.withOpacity(0.5),
                                            borderRadius: BorderRadius.circular(4),
                                            border: Border.all(color: SivilizeTheme.darkBorder),
                                          ),
                                          child: Text(
                                            "MMR ${player['mmr']}",
                                            style: const TextStyle(
                                              color: SivilizeTheme.champagneGold,
                                              fontSize: 10,
                                              fontWeight: FontWeight.bold,
                                              fontFamily: 'Courier',
                                            ),
                                          ),
                                        ),
                                      ],
                                    ),

                                    // Delegate Name & Badge
                                    Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          player['name'] as String,
                                          style: const TextStyle(
                                            color: SivilizeTheme.ivory,
                                            fontWeight: FontWeight.w900,
                                            fontSize: 13,
                                            letterSpacing: 0.8,
                                          ),
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                        const SizedBox(height: 2),
                                        Text(
                                          player['tier'] as String,
                                          style: TextStyle(
                                            color: player['isHuman'] as bool
                                                ? SivilizeTheme.champagneGold
                                                : SivilizeTheme.mutedSlate,
                                            fontSize: 10,
                                            fontWeight: FontWeight.w600,
                                          ),
                                        ),
                                      ],
                                    ),

                                    // Full Local 4-Tier Administrative Address (Kelurahan / Chome / Kiez)
                                    Container(
                                      padding: const EdgeInsets.all(8),
                                      decoration: BoxDecoration(
                                        color: Colors.black.withOpacity(0.4),
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          const Text(
                                            "LOCAL JURISDICTION:",
                                            style: TextStyle(
                                              color: SivilizeTheme.champagneGold,
                                              fontSize: 8,
                                              fontWeight: FontWeight.bold,
                                            ),
                                          ),
                                          const SizedBox(height: 2),
                                          Text(
                                            player['adminAddress'] as String,
                                            style: const TextStyle(
                                              color: SivilizeTheme.ivory,
                                              fontSize: 10,
                                              height: 1.3,
                                            ),
                                            maxLines: 2,
                                            overflow: TextOverflow.ellipsis,
                                          ),
                                        ],
                                      ),
                                    ),

                                    // Strategy Archetype
                                    Text(
                                      '⚡ ${player['strategy']}',
                                      style: const TextStyle(
                                        color: SivilizeTheme.emeraldYield,
                                        fontSize: 9,
                                        fontWeight: FontWeight.w600,
                                      ),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ],
                                )
                              : const Center(
                                  child: Column(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      SizedBox(
                                        width: 24,
                                        height: 24,
                                        child: CircularProgressIndicator(
                                          strokeWidth: 2,
                                          color: SivilizeTheme.mutedSlate,
                                        ),
                                      ),
                                      SizedBox(height: 12),
                                      Text(
                                        "SEARCHING DELEGATE...",
                                        textAlign: TextAlign.center,
                                        style: TextStyle(
                                          color: SivilizeTheme.mutedSlate,
                                          fontSize: 10,
                                          fontWeight: FontWeight.bold,
                                          letterSpacing: 1.0,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                        ),
                      );
                    }),
                  ),
                ),
              ],
            ),
          ),
          ), // Closes SafeArea
        ],
      ),
    );
  }
}
