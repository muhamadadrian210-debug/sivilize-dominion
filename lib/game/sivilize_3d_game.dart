import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:model_viewer_plus/model_viewer_plus.dart';

import '../theme/sivilize_theme.dart';
import '../models/player_state.dart';
import '../models/match_state_provider.dart';
import 'sivilize_3d_engine.dart';

import 'living_world_background.dart';

/// Luxury 3D Board Game Engine & Interactive Viewport
class Sivilize3DGame extends StatefulWidget {
  final VoidCallback? onRollDiceTrigger;
  const Sivilize3DGame({Key? key, this.onRollDiceTrigger}) : super(key: key);

  @override
  State<Sivilize3DGame> createState() => _Sivilize3DGameState();
}

class _Sivilize3DGameState extends State<Sivilize3DGame> with TickerProviderStateMixin {
  late AnimationController _cameraController;
  late AnimationController _diceController;
  late AnimationController _tokenPulseController;

  double _cameraPitch = 0.52; // ~30 deg isometric elevation
  double _cameraYaw = -0.15;
  double _zoomLevel = 1.0;
  int _selectedTileIndex = 0;

  @override
  void initState() {
    super.initState();
    _cameraController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    );
    _diceController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 700),
    );
    _tokenPulseController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _cameraController.dispose();
    _diceController.dispose();
    _tokenPulseController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Consumer2<PlayerState, MatchStateProvider>(
      builder: (context, playerState, matchState, child) {
        final currentPos = playerState.position % 40;
        final currentTile = kGlobalBoardTiles[currentPos];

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
              final boardDimension = math.min(constraints.maxWidth, constraints.maxHeight) * 0.92;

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

                // 2. Interactive 3D Perspective Board Container
                Center(
                  child: GestureDetector(
                    onScaleUpdate: (details) {
                      setState(() {
                        _zoomLevel = (_zoomLevel * details.scale).clamp(0.85, 1.4);
                      });
                    },
                    child: Transform(
                      alignment: Alignment.center,
                      transform: Matrix4.identity()
                        ..setEntry(3, 2, 0.0012) // 3D Perspective Projection
                        ..rotateX(_cameraPitch)
                        ..rotateZ(_cameraYaw)
                        ..scale(_zoomLevel),
                      child: Container(
                        width: boardDimension,
                        height: boardDimension,
                        decoration: BoxDecoration(
                          color: const Color(0xFF0F1523),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(
                            color: SivilizeTheme.metallicGold,
                            width: 3.5,
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withOpacity(0.85),
                              blurRadius: 40,
                              spreadRadius: 8,
                              offset: const Offset(0, 30),
                            ),
                            BoxShadow(
                              color: SivilizeTheme.metallicGold.withOpacity(0.2),
                              blurRadius: 20,
                              spreadRadius: 1,
                            ),
                          ],
                        ),
                        child: Stack(
                          children: [
                            // Inner Felt / Suede Tray
                            Positioned.fill(
                              child: Container(
                                margin: EdgeInsets.all(boardDimension * 0.14),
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
                                child: Stack(
                                  children: [
                                    // Central 3D Landmark / Sovereign Globe Diorama
                                    Center(
                                      child: SizedBox(
                                        width: boardDimension * 0.45,
                                        height: boardDimension * 0.45,
                                        child: ClipRRect(
                                          borderRadius: BorderRadius.circular(12),
                                          child: const Opacity(
                                            opacity: 0.85,
                                            child: ModelViewer(
                                              src: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
                                              alt: 'Sivilize Global 3D Model',
                                              autoRotate: true,
                                              rotationPerSecond: '12deg',
                                              cameraControls: false,
                                              disableZoom: true,
                                              disablePan: true,
                                              shadowIntensity: 0.8,
                                              backgroundColor: Colors.transparent,
                                            ),
                                          ),
                                        ),
                                      ),
                                    ),

                                    // Central Sivilize Sovereign Seal & Active Territory Banner
                                    Positioned(
                                      bottom: 16,
                                      left: 16,
                                      right: 16,
                                      child: Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                                        decoration: BoxDecoration(
                                          color: SivilizeTheme.charcoal.withOpacity(0.88),
                                          borderRadius: BorderRadius.circular(8),
                                          border: Border.all(color: SivilizeTheme.goldBorder, width: 1),
                                        ),
                                        child: Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                          children: [
                                            Row(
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
                                                        letterSpacing: 1.2,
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
                                              ],
                                            ),
                                            if (currentTile.price > 0)
                                              Text(
                                                '\$${(currentTile.price / 1000).toStringAsFixed(0)}K',
                                                style: SivilizeTheme.goldAccentText.copyWith(fontSize: 12),
                                              ),
                                          ],
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),

                            // 40 3D Perimeter Tiles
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

                            // 3D Player Token Miniature
                            _build3DPlayerToken(
                              currentPos: currentPos,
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

  /// Builds an individual 3D physical tile around the perimeter of the board
  Widget _build3DBoardTile({
    required BoardTile3D tile,
    required double boardDimension,
    required bool isLanded,
    required VoidCallback onTap,
  }) {
    final offset = getTileBoardOffset(tile.index);
    final tileSize = boardDimension * 0.098;

    // Corner tiles are larger
    final isCorner = (tile.index % 10 == 0);
    final width = isCorner ? tileSize * 1.35 : tileSize;
    final height = isCorner ? tileSize * 1.35 : tileSize;

    // Center alignment mapping
    final posX = offset.dx * (boardDimension - width);
    final posY = offset.dy * (boardDimension - height);

    return Positioned(
      left: posX,
      top: posY,
      width: width,
      height: height,
      child: GestureDetector(
        onTap: onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 300),
          margin: const EdgeInsets.all(1.0),
          decoration: BoxDecoration(
            color: isLanded
                ? SivilizeTheme.metallicGold.withOpacity(0.3)
                : const Color(0xFF131A29),
            borderRadius: BorderRadius.circular(isCorner ? 8 : 4),
            border: Border.all(
              color: isLanded
                  ? SivilizeTheme.metallicGold
                  : (tile.category == 'PROPERTY' ? tile.groupColor.withOpacity(0.6) : SivilizeTheme.darkBorder),
              width: isLanded ? 2.0 : 1.0,
            ),
            boxShadow: isLanded
                ? [
                    BoxShadow(
                      color: SivilizeTheme.metallicGold.withOpacity(0.4),
                      blurRadius: 10,
                      spreadRadius: 1,
                    )
                  ]
                : null,
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              // Property Color Accent Stripe
              if (tile.category == 'PROPERTY')
                Container(
                  height: 4,
                  decoration: BoxDecoration(
                    color: tile.groupColor,
                    borderRadius: const BorderRadius.vertical(top: Radius.circular(3)),
                  ),
                )
              else
                const SizedBox(height: 4),

              // Flag & Tile Info
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 2.0),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        tile.flag,
                        style: TextStyle(fontSize: isCorner ? 14 : 10),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        tile.name,
                        maxLines: 2,
                        textAlign: TextAlign.center,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          color: isLanded ? SivilizeTheme.champagneGold : SivilizeTheme.ivory,
                          fontWeight: isLanded ? FontWeight.w900 : FontWeight.w600,
                          fontSize: isCorner ? 8 : 6.5,
                          letterSpacing: 0.3,
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              // Price / Category label
              if (tile.price > 0)
                Container(
                  padding: const EdgeInsets.symmetric(vertical: 1.5),
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: Colors.black.withOpacity(0.4),
                    borderRadius: const BorderRadius.vertical(bottom: Radius.circular(3)),
                  ),
                  child: Text(
                    '\$${(tile.price / 1000).toStringAsFixed(0)}K',
                    style: const TextStyle(
                      color: SivilizeTheme.champagneGold,
                      fontSize: 6.5,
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

  /// 3D Weighted Player Pawn Token
  Widget _build3DPlayerToken({
    required int currentPos,
    required double boardDimension,
    required Animation<double> pulseAnimation,
  }) {
    final offset = getTileBoardOffset(currentPos);
    final tileSize = boardDimension * 0.098;
    final posX = offset.dx * (boardDimension - tileSize) + (tileSize * 0.15);
    final posY = offset.dy * (boardDimension - tileSize) + (tileSize * 0.15);

    return AnimatedPositioned(
      duration: const Duration(milliseconds: 650),
      curve: Curves.easeInOutCubic,
      left: posX,
      top: posY,
      width: tileSize * 0.7,
      height: tileSize * 0.7,
      child: AnimatedBuilder(
        animation: pulseAnimation,
        builder: (context, child) {
          return Container(
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: SivilizeTheme.goldGradient,
              border: Border.all(color: Colors.white, width: 1.5),
              boxShadow: [
                BoxShadow(
                  color: SivilizeTheme.metallicGold.withOpacity(0.8),
                  blurRadius: 10 + (pulseAnimation.value * 6),
                  spreadRadius: 2 + (pulseAnimation.value * 2),
                ),
                BoxShadow(
                  color: Colors.black.withOpacity(0.9),
                  blurRadius: 8,
                  offset: const Offset(0, 6),
                ),
              ],
            ),
            child: const Center(
              child: Icon(
                Icons.account_balance,
                color: SivilizeTheme.obsidian,
                size: 14,
              ),
            ),
          );
        },
      ),
    );
  }
}

/// Custom Painter for PBR Walnut & Obsidian Tabletop Grain with Micro-Speculars
class _TabletopTexturePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = const Color(0xFF1E2638).withOpacity(0.04)
      ..strokeWidth = 1.0;

    // Subtle isometric grid lines on the tabletop
    for (double i = 0; i < size.width; i += 40) {
      canvas.drawLine(Offset(i, 0), Offset(i, size.height), paint);
    }
    for (double j = 0; j < size.height; j += 40) {
      canvas.drawLine(Offset(0, j), Offset(size.width, j), paint);
    }

    // Radial vignette spotlight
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
