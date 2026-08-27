import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/player_state.dart';
import '../models/match_state_provider.dart';
import '../theme/sivilize_theme.dart';
import '../game/living_world_background.dart';
import '../game/sivilize_3d_engine.dart';

class Sivilize3DGame extends StatefulWidget {
  const Sivilize3DGame({Key? key}) : super(key: key);

  @override
  State<Sivilize3DGame> createState() => _Sivilize3DGameState();
}

class _Sivilize3DGameState extends State<Sivilize3DGame> with TickerProviderStateMixin {
  late AnimationController _tokenPulseController;

  // Camera angles: Default to gentle, perfectly readable 3D perspective
  double _cameraPitch = 0.06; // Gentle 3D perspective
  double _cameraYaw = 0.0;
  double _zoomLevel = 1.0;
  int _selectedTileIndex = 0;

  @override
  void initState() {
    super.initState();
    _tokenPulseController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _tokenPulseController.dispose();
    super.dispose();
  }

  void _setCameraPreset(double pitch, double yaw, double zoom) {
    setState(() {
      _cameraPitch = pitch;
      _cameraYaw = yaw;
      _zoomLevel = zoom;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Consumer2<PlayerState, MatchStateProvider>(
      builder: (context, playerState, matchState, child) {
        final currentPos = playerState.position % 40;
        final currentTile = kGlobalBoardTiles[currentPos];
        final allPlayers = matchState.allPlayers;
        final currentTurnUid = matchState.currentTurnUid;

        // Map regional position to living biome
        RegionalBiome currentBiome = RegionalBiome.globalArena;
        if (currentTile.country == "Indonesia") {
          currentBiome = RegionalBiome.nttTropicalSavanna;
        } else if (currentTile.country == "Japan") {
          currentBiome = RegionalBiome.tokyoMetropolis;
        } else if (currentTile.country == "Switzerland") {
          currentBiome = RegionalBiome.zurichAlpine;
        }

        return LivingWorldBackground(
          timeOfDay: TimeOfDayPreset.sunset,
          biome: currentBiome,
          child: LayoutBuilder(
            builder: (context, constraints) {
              // Ensure board fits cleanly within landscape view, leaving space for HUD docks
              final availableHeight = constraints.maxHeight - 110;
              final availableWidth = constraints.maxWidth - 200;
              final boardDimension = math.max(380.0, math.min(availableWidth, availableHeight) * 0.96);

              return Stack(
                children: [
                  // 1. Luxury Tabletop Background (Obsidian & Walnut PBR Grain)
                  Positioned.fill(
                    child: Container(
                      decoration: const BoxDecoration(
                        gradient: SivilizeTheme.tabletopGradient,
                      ),
                      child: CustomPaint(
                        painter: _TabletopTexturePainter(),
                      ),
                    ),
                  ),

                  // 2. Camera Controls Overlay Bar (Top Center)
                  Positioned(
                    top: 16,
                    left: 0,
                    right: 0,
                    child: Center(
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                          color: SivilizeTheme.charcoal.withOpacity(0.9),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: SivilizeTheme.darkBorder),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            _buildCameraPresetButton("🎯 TOP-DOWN", () => _setCameraPreset(0.0, 0.0, 1.0), _cameraPitch == 0.0),
                            const SizedBox(width: 8),
                            _buildCameraPresetButton("📐 ISOMETRIC 3D", () => _setCameraPreset(0.24, -0.06, 1.0), _cameraPitch > 0.15),
                            const SizedBox(width: 8),
                            _buildCameraPresetButton("🔄 RESET", () => _setCameraPreset(0.06, 0.0, 1.0), _cameraPitch == 0.06),
                          ],
                        ),
                      ),
                    ),
                  ),

                  // 3. Interactive 3D Perspective Board Container
                  Center(
                    child: GestureDetector(
                      onPanUpdate: (details) {
                        setState(() {
                          _cameraYaw = (_cameraYaw + details.delta.dx * 0.003).clamp(-0.25, 0.25);
                          _cameraPitch = (_cameraPitch - details.delta.dy * 0.003).clamp(0.0, 0.35);
                        });
                      },
                      onScaleUpdate: (details) {
                        setState(() {
                          _zoomLevel = (_zoomLevel * details.scale).clamp(0.85, 1.3);
                        });
                      },
                      child: Transform(
                        alignment: Alignment.center,
                        transform: Matrix4.identity()
                          ..setEntry(3, 2, 0.0008) // Smooth 3D Perspective
                          ..rotateX(_cameraPitch)
                          ..rotateZ(_cameraYaw)
                          ..scale(_zoomLevel),
                        child: Container(
                          width: boardDimension,
                          height: boardDimension,
                          decoration: BoxDecoration(
                            color: const Color(0xFF0F1523),
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: SivilizeTheme.metallicGold,
                              width: 3.0,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withOpacity(0.9),
                                blurRadius: 36,
                                spreadRadius: 6,
                                offset: const Offset(0, 18),
                              ),
                              BoxShadow(
                                color: SivilizeTheme.metallicGold.withOpacity(0.25),
                                blurRadius: 16,
                                spreadRadius: 1,
                              ),
                            ],
                          ),
                          child: Stack(
                            children: [
                              // Inner Felt / Suede Board Centerpiece
                              Positioned.fill(
                                child: Container(
                                  margin: EdgeInsets.all(boardDimension * 0.13),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFF090D15),
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(
                                      color: SivilizeTheme.goldBorder,
                                      width: 1.5,
                                    ),
                                    boxShadow: const [
                                      BoxShadow(
                                        color: Colors.black87,
                                        blurRadius: 16,
                                        spreadRadius: -4,
                                        offset: Offset(0, 4),
                                      ),
                                    ],
                                  ),
                                  child: Center(
                                    child: Padding(
                                      padding: const EdgeInsets.all(16.0),
                                      child: Column(
                                        mainAxisAlignment: MainAxisAlignment.center,
                                        children: [
                                          // Sivilize Sovereign Crown Center Seal
                                          Container(
                                            width: 64,
                                            height: 64,
                                            decoration: BoxDecoration(
                                              shape: BoxShape.circle,
                                              gradient: SivilizeTheme.goldGradient,
                                              boxShadow: [
                                                BoxShadow(
                                                  color: SivilizeTheme.metallicGold.withOpacity(0.4),
                                                  blurRadius: 20,
                                                  spreadRadius: 2,
                                                ),
                                              ],
                                            ),
                                            child: const Center(
                                              child: Icon(
                                                Icons.shield_rounded,
                                                color: SivilizeTheme.obsidian,
                                                size: 34,
                                              ),
                                            ),
                                          ),
                                          const SizedBox(height: 12),
                                          Text(
                                            "SIVILIZE DOMINION",
                                            style: SivilizeTheme.headerDisplay.copyWith(
                                              fontSize: 14,
                                              letterSpacing: 3.0,
                                            ),
                                          ),
                                          const SizedBox(height: 4),
                                          const Text(
                                            "GLOBAL PROPERTY STRATEGY ARENA",
                                            style: TextStyle(
                                              color: SivilizeTheme.champagneGold,
                                              fontSize: 8,
                                              fontWeight: FontWeight.bold,
                                              letterSpacing: 1.5,
                                            ),
                                          ),
                                          const SizedBox(height: 16),

                                          // Active Territory Focus Card
                                          Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                                            decoration: BoxDecoration(
                                              color: SivilizeTheme.charcoal.withOpacity(0.9),
                                              borderRadius: BorderRadius.circular(8),
                                              border: Border.all(color: SivilizeTheme.goldBorder),
                                            ),
                                            child: Row(
                                              mainAxisSize: MainAxisSize.min,
                                              children: [
                                                Text(currentTile.flag, style: const TextStyle(fontSize: 18)),
                                                const SizedBox(width: 8),
                                                Column(
                                                  crossAxisAlignment: CrossAxisAlignment.start,
                                                  mainAxisSize: MainAxisSize.min,
                                                  children: [
                                                    Text(
                                                      currentTile.name.toUpperCase(),
                                                      style: const TextStyle(
                                                        color: SivilizeTheme.ivory,
                                                        fontWeight: FontWeight.bold,
                                                        fontSize: 11,
                                                      ),
                                                    ),
                                                    Text(
                                                      '${currentTile.region} • ${currentTile.country}',
                                                      style: const TextStyle(
                                                        color: SivilizeTheme.mutedSlate,
                                                        fontSize: 9,
                                                      ),
                                                    ),
                                                  ],
                                                ),
                                                if (currentTile.price > 0) ...[
                                                  const SizedBox(width: 14),
                                                  Text(
                                                    '\$${(currentTile.price / 1000).toStringAsFixed(0)}K',
                                                    style: SivilizeTheme.goldAccentText.copyWith(fontSize: 11),
                                                  ),
                                                ],
                                              ],
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ),
                                ),
                              ),

                              // 40 3D Perimeter Board Tiles
                              ...List.generate(40, (index) {
                                final tile = kGlobalBoardTiles[index];
                                final isCurrentPlayerTile = (currentPos == index);

                                return _build3DBoardTile(
                                  tile: tile,
                                  boardDimension: boardDimension,
                                  isLanded: isCurrentPlayerTile,
                                  onTap: () {
                                    setState(() => _selectedTileIndex = index);
                                  },
                                );
                              }),

                              // ALL 4 SOVEREIGN PAWNS (BIDAK) RENDERED SIMULTANEOUSLY
                              ..._buildAllPlayerPawns(
                                allPlayers: allPlayers,
                                currentTurnUid: currentTurnUid,
                                boardDimension: boardDimension,
                                pulseAnimation: _tokenPulseController,
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              );
            },
          ),
        );
      },
    );
  }

  Widget _buildCameraPresetButton(String label, VoidCallback onTap, bool isSelected) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
        decoration: BoxDecoration(
          color: isSelected ? SivilizeTheme.deepNavy : Colors.transparent,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: isSelected ? SivilizeTheme.goldBorder : Colors.transparent,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? SivilizeTheme.champagneGold : SivilizeTheme.mutedSlate,
            fontSize: 10,
            fontWeight: FontWeight.bold,
            letterSpacing: 1.0,
          ),
        ),
      ),
    );
  }

  /// Builds an individual 3D physical tile around the perimeter of the board
  Widget _build3DBoardTile({
    required BoardTile3D tile,
    required double boardDimension,
    required bool isLanded,
    required VoidCallback onTap,
  }) {
    final offset = getTileBoardOffset(tile.index);
    final tileSize = boardDimension * 0.098;
    final posX = offset.dx * (boardDimension - tileSize);
    final posY = offset.dy * (boardDimension - tileSize);

    return Positioned(
      left: posX,
      top: posY,
      width: tileSize,
      height: tileSize,
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          margin: const EdgeInsets.all(1.0),
          decoration: BoxDecoration(
            color: isLanded ? SivilizeTheme.deepNavy : const Color(0xFF131A29),
            borderRadius: BorderRadius.circular(4),
            border: Border.all(
              color: isLanded ? SivilizeTheme.metallicGold : SivilizeTheme.darkBorder,
              width: isLanded ? 2.0 : 0.8,
            ),
            boxShadow: isLanded
                ? [
                    BoxShadow(
                      color: SivilizeTheme.metallicGold.withOpacity(0.5),
                      blurRadius: 10,
                      spreadRadius: 1,
                    )
                  ]
                : null,
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              // Color Header Strip
              Container(
                height: tileSize * 0.22,
                width: double.infinity,
                decoration: BoxDecoration(
                  color: tile.groupColor,
                  borderRadius: const BorderRadius.only(
                    topLeft: Radius.circular(3),
                    topRight: Radius.circular(3),
                  ),
                ),
                child: Center(
                  child: Text(
                    tile.flag,
                    style: TextStyle(fontSize: tileSize * 0.15),
                  ),
                ),
              ),

              // Tile Name
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 2, vertical: 1),
                  child: Center(
                    child: Text(
                      tile.name,
                      textAlign: TextAlign.center,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        color: SivilizeTheme.ivory,
                        fontSize: tileSize * 0.11,
                        fontWeight: FontWeight.bold,
                        height: 1.05,
                      ),
                    ),
                  ),
                ),
              ),

              // Price Tag
              if (tile.price > 0)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 3, vertical: 1),
                  decoration: BoxDecoration(
                    color: Colors.black54,
                    borderRadius: BorderRadius.circular(2),
                  ),
                  child: Text(
                    '\$${(tile.price / 1000).toStringAsFixed(0)}K',
                    style: TextStyle(
                      color: SivilizeTheme.champagneGold,
                      fontSize: tileSize * 0.09,
                      fontWeight: FontWeight.bold,
                      fontFamily: 'Courier',
                    ),
                  ),
                )
              else
                const SizedBox(height: 2),
            ],
          ),
        ),
      ),
    );
  }

  /// Builds ALL 4 sovereign player pawns (bidak) with stagger offsets if sharing a tile
  List<Widget> _buildAllPlayerPawns({
    required List<Map<String, dynamic>> allPlayers,
    required String currentTurnUid,
    required double boardDimension,
    required Animation<double> pulseAnimation,
  }) {
    final List<Widget> pawnWidgets = [];
    final Map<int, List<int>> tileOccupancy = {};

    // Group player indices by their board tile position
    for (int i = 0; i < allPlayers.length; i++) {
      final pos = (allPlayers[i]['position'] as num?)?.toInt() ?? 0;
      tileOccupancy.putIfAbsent(pos % 40, () => []).add(i);
    }

    final tileSize = boardDimension * 0.098;

    for (var entry in tileOccupancy.entries) {
      final tilePos = entry.key;
      final playerIndices = entry.value;
      final baseOffset = getTileBoardOffset(tilePos);
      final tileBaseX = baseOffset.dx * (boardDimension - tileSize);
      final tileBaseY = baseOffset.dy * (boardDimension - tileSize);

      for (int slot = 0; slot < playerIndices.length; slot++) {
        final playerIdx = playerIndices[slot];
        final player = allPlayers[playerIdx];
        final uid = player['uid'] as String? ?? '';
        final isTurn = uid == currentTurnUid;
        final flag = player['flag'] as String? ?? '🇮🇩';

        // 2x2 Sub-tile Grid Stagger Offsets
        double subX = (slot % 2 == 0) ? (tileSize * 0.08) : (tileSize * 0.52);
        double subY = (slot < 2) ? (tileSize * 0.08) : (tileSize * 0.52);

        // Custom theme color per player
        final Color pawnColor = (playerIdx == 0)
            ? SivilizeTheme.metallicGold
            : (playerIdx == 1)
                ? const Color(0xFFEC4899)
                : (playerIdx == 2)
                    ? const Color(0xFF10B981)
                    : const Color(0xFF3B82F6);

        pawnWidgets.add(
          AnimatedPositioned(
            key: ValueKey('pawn_$uid'),
            duration: const Duration(milliseconds: 600),
            curve: Curves.easeInOutCubic,
            left: tileBaseX + subX,
            top: tileBaseY + subY,
            width: tileSize * 0.42,
            height: tileSize * 0.42,
            child: AnimatedBuilder(
              animation: pulseAnimation,
              builder: (context, child) {
                return Container(
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: SivilizeTheme.obsidian,
                    border: Border.all(
                      color: isTurn ? Colors.white : pawnColor,
                      width: isTurn ? 2.0 : 1.2,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: pawnColor.withOpacity(isTurn ? 0.9 : 0.4),
                        blurRadius: isTurn ? 8 + (pulseAnimation.value * 6) : 4,
                        spreadRadius: isTurn ? 1 + (pulseAnimation.value * 2) : 0,
                      ),
                      BoxShadow(
                        color: Colors.black.withOpacity(0.9),
                        blurRadius: 6,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Center(
                    child: Text(
                      flag,
                      style: TextStyle(fontSize: tileSize * 0.2),
                    ),
                  ),
                );
              },
            ),
          ),
        );
      }
    }

    return pawnWidgets;
  }
}

/// Custom Painter for PBR Walnut & Obsidian Tabletop Grain
class _TabletopTexturePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = const Color(0xFF1E2638).withOpacity(0.04)
      ..strokeWidth = 1.0;

    for (double i = 0; i < size.width; i += 40) {
      canvas.drawLine(Offset(i, 0), Offset(i, size.height), paint);
    }
    for (double j = 0; j < size.height; j += 40) {
      canvas.drawLine(Offset(0, j), Offset(size.width, j), paint);
    }

    final vignettePaint = Paint()
      ..shader = RadialGradient(
        center: Alignment.center,
        radius: 0.85,
        colors: [
          Colors.transparent,
          Colors.black.withOpacity(0.65),
          Colors.black.withOpacity(0.95),
        ],
        stops: const [0.35, 0.75, 1.0],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));

    canvas.drawRect(Rect.fromLTWH(0, 0, size.width, size.height), vignettePaint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
