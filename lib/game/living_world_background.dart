import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../theme/sivilize_theme.dart';

/// Preset times of day for cinematic lighting
enum TimeOfDayPreset {
  morning,
  noon,
  sunset,
  night,
}

/// Regional living biome themes
enum RegionalBiome {
  nttTropicalSavanna,
  tokyoMetropolis,
  zurichAlpine,
  newYorkWallStreet,
  globalArena,
}

/// Master Living World Background Engine
/// Delivers AAA living environment with animated skybox, city skylines,
/// regional biomes, ambient atmospheric particles, and subtle camera parallax.
class LivingWorldBackground extends StatefulWidget {
  final Widget? child;
  final TimeOfDayPreset timeOfDay;
  final RegionalBiome biome;
  final bool enableParallax;

  const LivingWorldBackground({
    Key? key,
    this.child,
    this.timeOfDay = TimeOfDayPreset.sunset,
    this.biome = RegionalBiome.globalArena,
    this.enableParallax = true,
  }) : super(key: key);

  @override
  State<LivingWorldBackground> createState() => _LivingWorldBackgroundState();
}

class _LivingWorldBackgroundState extends State<LivingWorldBackground>
    with SingleTickerProviderStateMixin {
  late AnimationController _ambientController;
  Offset _pointerOffset = Offset.zero;

  late final List<_LivingParticle> _particles;

  @override
  void initState() {
    super.initState();
    _ambientController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 60),
    )..repeat();

    final random = math.Random(42);
    _particles = List.generate(30, (index) {
      return _LivingParticle(
        x: random.nextDouble(),
        y: random.nextDouble(),
        radius: 1.0 + random.nextDouble() * 2.5,
        speedX: (random.nextDouble() - 0.5) * 0.03,
        speedY: -0.015 - (random.nextDouble() * 0.04),
        alpha: 0.2 + random.nextDouble() * 0.4,
        pulseFrequency: 0.5 + random.nextDouble() * 1.5,
      );
    });
  }

  @override
  void dispose() {
    _ambientController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MouseRegion(
      onHover: (event) {
        if (!widget.enableParallax) return;
        final size = MediaQuery.of(context).size;
        final normalizedX = (event.position.dx / size.width) - 0.5;
        final normalizedY = (event.position.dy / size.height) - 0.5;
        setState(() {
          _pointerOffset = Offset(normalizedX * 12.0, normalizedY * 8.0);
        });
      },
      child: AnimatedBuilder(
        animation: _ambientController,
        builder: (context, child) {
          final time = _ambientController.value * 2 * math.pi;
          final breathingX = math.sin(time * 0.5) * 3.0 + _pointerOffset.dx;
          final breathingY = math.cos(time * 0.3) * 2.0 + _pointerOffset.dy;

          return Stack(
            children: [
              Positioned.fill(
                child: CustomPaint(
                  painter: _LivingWorldPainter(
                    timeProgress: _ambientController.value,
                    timeOfDay: widget.timeOfDay,
                    biome: widget.biome,
                    particles: _particles,
                    cameraOffset: Offset(breathingX, breathingY),
                  ),
                ),
              ),
              if (widget.child != null)
                Positioned.fill(
                  child: widget.child!,
                ),
            ],
          );
        },
      ),
    );
  }
}

class _LivingParticle {
  double x;
  double y;
  final double radius;
  final double speedX;
  final double speedY;
  final double alpha;
  final double pulseFrequency;

  _LivingParticle({
    required this.x,
    required this.y,
    required this.radius,
    required this.speedX,
    required this.speedY,
    required this.alpha,
    required this.pulseFrequency,
  });

  void update(double delta) {
    x += speedX * delta;
    y += speedY * delta;
    if (x < 0.0) x = 1.0;
    if (x > 1.0) x = 0.0;
    if (y < 0.0) y = 1.0;
    if (y > 1.0) y = 0.0;
  }
}

/// Custom Canvas Painter rendering multi-depth living atmospheric layers
/// with vivid city skylines, water reflections, stars, and biome-specific scenery
class _LivingWorldPainter extends CustomPainter {
  final double timeProgress;
  final TimeOfDayPreset timeOfDay;
  final RegionalBiome biome;
  final List<_LivingParticle> particles;
  final Offset cameraOffset;

  _LivingWorldPainter({
    required this.timeProgress,
    required this.timeOfDay,
    required this.biome,
    required this.particles,
    required this.cameraOffset,
  });

  @override
  void paint(Canvas canvas, Size size) {
    // 1. SKY GRADIENT (Vivid, colorful, not just dark)
    _paintSky(canvas, size);

    // 2. CELESTIAL OBJECTS (Sun/Moon/Stars)
    _paintCelestialObjects(canvas, size);

    // 3. DISTANT LIVING CLOUDS
    _paintClouds(canvas, size);

    // 4. REGIONAL BIOME SKYLINE (City buildings, mountains, palm trees, etc.)
    _paintBiomeSkyline(canvas, size);

    // 5. WATER / GROUND REFLECTION LAYER
    _paintWaterReflection(canvas, size);

    // 6. AMBIENT LIVING PARTICLES
    _paintParticles(canvas, size);

    // 7. SUBTLE CINEMATIC VIGNETTE (lighter than before)
    _paintVignette(canvas, size);
  }

  void _paintSky(Canvas canvas, Size size) {
    final skyColors = _getSkyGradientColors();
    final skyPaint = Paint()
      ..shader = LinearGradient(
        colors: skyColors,
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        stops: const [0.0, 0.4, 0.7, 1.0],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));
    canvas.drawRect(Rect.fromLTWH(0, 0, size.width, size.height), skyPaint);
  }

  void _paintCelestialObjects(Canvas canvas, Size size) {
    if (timeOfDay == TimeOfDayPreset.night || timeOfDay == TimeOfDayPreset.sunset) {
      // Stars
      final starRandom = math.Random(77);
      final starPaint = Paint()..style = PaintingStyle.fill;
      final starCount = timeOfDay == TimeOfDayPreset.night ? 80 : 30;
      for (int i = 0; i < starCount; i++) {
        final sx = starRandom.nextDouble() * size.width;
        final sy = starRandom.nextDouble() * size.height * 0.45;
        final twinkle = (math.sin(timeProgress * 2 * math.pi * 3 + i * 0.7) + 1) * 0.5;
        final alpha = (0.3 + twinkle * 0.6).clamp(0.0, 1.0);
        starPaint.color = Colors.white.withOpacity(alpha);
        canvas.drawCircle(Offset(sx, sy), 0.8 + starRandom.nextDouble() * 1.2, starPaint);
      }
    }

    if (timeOfDay == TimeOfDayPreset.sunset) {
      // Setting sun
      final sunX = size.width * 0.75 + cameraOffset.dx * 0.3;
      final sunY = size.height * 0.32 + cameraOffset.dy * 0.2;
      // Sun glow halo
      final glowPaint = Paint()
        ..shader = RadialGradient(
          colors: [
            const Color(0xFFFF6B35).withOpacity(0.5),
            const Color(0xFFFF6B35).withOpacity(0.15),
            Colors.transparent,
          ],
          stops: const [0.0, 0.4, 1.0],
        ).createShader(Rect.fromCenter(center: Offset(sunX, sunY), width: 200, height: 200));
      canvas.drawCircle(Offset(sunX, sunY), 100, glowPaint);
      // Sun disc
      final sunPaint = Paint()
        ..shader = RadialGradient(
          colors: [
            const Color(0xFFFFF176),
            const Color(0xFFFF8A65),
            const Color(0xFFFF6B35).withOpacity(0.6),
          ],
        ).createShader(Rect.fromCenter(center: Offset(sunX, sunY), width: 50, height: 50));
      canvas.drawCircle(Offset(sunX, sunY), 22, sunPaint);
    }

    if (timeOfDay == TimeOfDayPreset.night) {
      // Moon
      final moonX = size.width * 0.8 + cameraOffset.dx * 0.3;
      final moonY = size.height * 0.15 + cameraOffset.dy * 0.2;
      final moonGlow = Paint()
        ..shader = RadialGradient(
          colors: [
            const Color(0xFFE8E8FF).withOpacity(0.3),
            Colors.transparent,
          ],
        ).createShader(Rect.fromCenter(center: Offset(moonX, moonY), width: 120, height: 120));
      canvas.drawCircle(Offset(moonX, moonY), 60, moonGlow);
      canvas.drawCircle(Offset(moonX, moonY), 16, Paint()..color = const Color(0xFFF0F0FF));
      // Moon shadow crescent
      canvas.drawCircle(Offset(moonX + 5, moonY - 3), 13, Paint()..color = const Color(0xFF1A1A3E));
    }

    if (timeOfDay == TimeOfDayPreset.morning) {
      // Rising sun
      final sunX = size.width * 0.3 + cameraOffset.dx * 0.3;
      final sunY = size.height * 0.45 + cameraOffset.dy * 0.2;
      final glowPaint = Paint()
        ..shader = RadialGradient(
          colors: [
            const Color(0xFFFFD54F).withOpacity(0.5),
            const Color(0xFFFF8A65).withOpacity(0.15),
            Colors.transparent,
          ],
        ).createShader(Rect.fromCenter(center: Offset(sunX, sunY), width: 250, height: 250));
      canvas.drawCircle(Offset(sunX, sunY), 125, glowPaint);
      canvas.drawCircle(Offset(sunX, sunY), 20, Paint()..color = const Color(0xFFFFF59D));
    }
  }

  void _paintClouds(Canvas canvas, Size size) {
    final cloudDrift = (timeProgress * size.width * 0.3) % size.width;
    final opacity = timeOfDay == TimeOfDayPreset.sunset
        ? 0.15
        : timeOfDay == TimeOfDayPreset.morning
            ? 0.12
            : 0.06;
    final cloudColor = timeOfDay == TimeOfDayPreset.sunset
        ? const Color(0xFFFF9E80)
        : Colors.white;
    final cloudPaint = Paint()
      ..color = cloudColor.withOpacity(opacity)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 40);

    for (int i = -1; i <= 3; i++) {
      final cx = (i * size.width * 0.45) + cloudDrift + (cameraOffset.dx * 0.15);
      final cy = size.height * 0.2 + math.sin(timeProgress * 2 * math.pi + i * 1.3) * 12 + (cameraOffset.dy * 0.15);
      canvas.drawOval(
        Rect.fromCenter(center: Offset(cx, cy), width: size.width * 0.5, height: 90),
        cloudPaint,
      );
    }
  }

  void _paintBiomeSkyline(Canvas canvas, Size size) {
    final baseY = size.height * 0.55 + (cameraOffset.dy * 0.3);
    final random = math.Random(biome.index * 100 + 42);

    switch (biome) {
      case RegionalBiome.globalArena:
        _paintGlobalMetropolisSkyline(canvas, size, baseY, random);
        break;
      case RegionalBiome.tokyoMetropolis:
        _paintTokyoSkyline(canvas, size, baseY, random);
        break;
      case RegionalBiome.newYorkWallStreet:
        _paintNewYorkSkyline(canvas, size, baseY, random);
        break;
      case RegionalBiome.zurichAlpine:
        _paintAlpineMountains(canvas, size, baseY, random);
        break;
      case RegionalBiome.nttTropicalSavanna:
        _paintTropicalCoast(canvas, size, baseY, random);
        break;
    }
  }

  /// Global Arena: Mixed world metropolis skyline with glowing windows
  void _paintGlobalMetropolisSkyline(Canvas canvas, Size size, double baseY, math.Random random) {
    // Far layer (darker, smaller buildings)
    _paintBuildingRow(canvas, size, baseY + 20, 0.08, 0.22,
        const Color(0xFF0A1428), const Color(0xFF1A2A44), random, 18, windowAlpha: 0.4);
    // Mid layer
    _paintBuildingRow(canvas, size, baseY + 5, 0.12, 0.35,
        const Color(0xFF0D1B30), const Color(0xFF15243D), random, 14, windowAlpha: 0.6);
    // Near layer (brighter, taller buildings)
    _paintBuildingRow(canvas, size, baseY, 0.15, 0.42,
        const Color(0xFF111D33), const Color(0xFF1C2E4A), random, 10, windowAlpha: 0.8);
  }

  void _paintTokyoSkyline(Canvas canvas, Size size, double baseY, math.Random random) {
    // Tokyo neon glow strip at horizon
    final neonGlow = Paint()
      ..shader = LinearGradient(
        colors: [
          const Color(0xFFFF0066).withOpacity(0.08),
          const Color(0xFF00CCFF).withOpacity(0.06),
          Colors.transparent,
        ],
        begin: Alignment.bottomCenter,
        end: Alignment.topCenter,
      ).createShader(Rect.fromLTWH(0, baseY - 80, size.width, 100));
    canvas.drawRect(Rect.fromLTWH(0, baseY - 80, size.width, 100), neonGlow);

    _paintBuildingRow(canvas, size, baseY + 15, 0.08, 0.2,
        const Color(0xFF0A0F1E), const Color(0xFF161E30), random, 20, windowAlpha: 0.5);
    _paintBuildingRow(canvas, size, baseY, 0.14, 0.45,
        const Color(0xFF0E1525), const Color(0xFF1A243A), random, 12, windowAlpha: 0.85);

    // Tokyo Tower silhouette
    final towerX = size.width * 0.65 + cameraOffset.dx * 0.2;
    final towerPaint = Paint()..color = const Color(0xFFCC3300).withOpacity(0.7);
    final towerPath = Path()
      ..moveTo(towerX, baseY - size.height * 0.28)
      ..lineTo(towerX - 8, baseY)
      ..lineTo(towerX + 8, baseY)
      ..close();
    canvas.drawPath(towerPath, towerPaint);
    // Red beacon light
    canvas.drawCircle(
      Offset(towerX, baseY - size.height * 0.28),
      3,
      Paint()..color = const Color(0xFFFF3333).withOpacity(
          (math.sin(timeProgress * 2 * math.pi * 4) + 1) * 0.5),
    );
  }

  void _paintNewYorkSkyline(Canvas canvas, Size size, double baseY, math.Random random) {
    _paintBuildingRow(canvas, size, baseY + 15, 0.08, 0.2,
        const Color(0xFF0A1020), const Color(0xFF182840), random, 18, windowAlpha: 0.4);
    _paintBuildingRow(canvas, size, baseY, 0.15, 0.48,
        const Color(0xFF0D1525), const Color(0xFF1B2C45), random, 10, windowAlpha: 0.8);

    // Empire State style spire
    final spireX = size.width * 0.4 + cameraOffset.dx * 0.2;
    final spireTop = baseY - size.height * 0.38;
    final spireP = Paint()..color = const Color(0xFF1A2640);
    final path = Path()
      ..moveTo(spireX - 12, baseY)
      ..lineTo(spireX - 10, spireTop + 40)
      ..lineTo(spireX - 4, spireTop + 30)
      ..lineTo(spireX, spireTop)
      ..lineTo(spireX + 4, spireTop + 30)
      ..lineTo(spireX + 10, spireTop + 40)
      ..lineTo(spireX + 12, baseY)
      ..close();
    canvas.drawPath(path, spireP);
    // Beacon
    canvas.drawCircle(Offset(spireX, spireTop), 2,
        Paint()..color = Colors.white.withOpacity(0.9));
  }

  void _paintAlpineMountains(Canvas canvas, Size size, double baseY, math.Random random) {
    // Far mountains (blue-grey)
    _paintMountainRange(canvas, size, baseY - 20, const Color(0xFF1A2844), 5, 0.3, random);
    // Near mountains (darker)
    _paintMountainRange(canvas, size, baseY, const Color(0xFF0F1D33), 4, 0.4, random);
    // Snow caps
    _paintSnowCaps(canvas, size, baseY - 20, 5, 0.3, random);
    // Alpine lake at bottom
    final lakePaint = Paint()
      ..shader = LinearGradient(
        colors: [
          const Color(0xFF0A2040).withOpacity(0.7),
          const Color(0xFF1E3A5F).withOpacity(0.5),
        ],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(Rect.fromLTWH(0, baseY + 30, size.width, size.height - baseY - 30));
    canvas.drawRect(Rect.fromLTWH(0, baseY + 30, size.width, size.height - baseY - 30), lakePaint);
  }

  void _paintTropicalCoast(Canvas canvas, Size size, double baseY, math.Random random) {
    // Tropical beach
    final beachPaint = Paint()..color = const Color(0xFF2A1A0A).withOpacity(0.6);
    canvas.drawRect(Rect.fromLTWH(0, baseY + 20, size.width, size.height - baseY - 20), beachPaint);

    // Ocean
    final oceanPaint = Paint()
      ..shader = LinearGradient(
        colors: [
          const Color(0xFF0077B6).withOpacity(0.3),
          const Color(0xFF00B4D8).withOpacity(0.15),
        ],
      ).createShader(Rect.fromLTWH(0, baseY + 30, size.width, 60));
    canvas.drawRect(Rect.fromLTWH(0, baseY + 30, size.width, 60), oceanPaint);

    // Palm tree silhouettes
    for (int i = 0; i < 6; i++) {
      final px = random.nextDouble() * size.width;
      final trunkHeight = 40 + random.nextDouble() * 60;
      _paintPalmTree(canvas, px + cameraOffset.dx * 0.2, baseY + 15, trunkHeight);
    }

    // Gentle rolling hills
    final hillPaint = Paint()..color = const Color(0xFF1A3A1A).withOpacity(0.4);
    final hillPath = Path()..moveTo(0, size.height);
    hillPath.lineTo(0, baseY + 10);
    for (double x = 0; x <= size.width; x += 50) {
      final wave = math.sin(x / size.width * 3 * math.pi + timeProgress * 2 * math.pi * 0.3) * 8;
      hillPath.lineTo(x, baseY + 10 + wave);
    }
    hillPath.lineTo(size.width, size.height);
    hillPath.close();
    canvas.drawPath(hillPath, hillPaint);
  }

  void _paintPalmTree(Canvas canvas, double x, double groundY, double height) {
    // Trunk
    final trunkPaint = Paint()
      ..color = const Color(0xFF3E2723).withOpacity(0.6)
      ..strokeWidth = 3
      ..style = PaintingStyle.stroke;
    final trunkPath = Path()
      ..moveTo(x, groundY)
      ..quadraticBezierTo(x + 5, groundY - height * 0.5, x + 3, groundY - height);
    canvas.drawPath(trunkPath, trunkPaint);

    // Fronds (leaves)
    final leafPaint = Paint()
      ..color = const Color(0xFF1B5E20).withOpacity(0.5)
      ..style = PaintingStyle.fill;
    final topX = x + 3;
    final topY = groundY - height;
    for (int f = 0; f < 5; f++) {
      final angle = -math.pi * 0.8 + f * (math.pi * 1.6 / 4);
      final lx = topX + math.cos(angle) * 25;
      final ly = topY + math.sin(angle) * 18 + 8;
      final leafPath = Path()
        ..moveTo(topX, topY)
        ..quadraticBezierTo(topX + math.cos(angle) * 12, topY + math.sin(angle) * 6,
            lx, ly);
      canvas.drawPath(leafPath, leafPaint..strokeWidth = 3..style = PaintingStyle.stroke);
    }
  }

  void _paintMountainRange(Canvas canvas, Size size, double baseY, Color color,
      int peakCount, double maxHeightFraction, math.Random random) {
    final paint = Paint()..color = color;
    final path = Path()..moveTo(0, size.height);
    path.lineTo(0, baseY);

    final segmentWidth = size.width / peakCount;
    for (int i = 0; i <= peakCount; i++) {
      final px = i * segmentWidth;
      final peakHeight = (0.5 + random.nextDouble() * 0.5) * maxHeightFraction * size.height;
      if (i % 1 == 0) {
        path.lineTo(px + segmentWidth * 0.5 + cameraOffset.dx * 0.3, baseY - peakHeight);
      }
      path.lineTo(px + segmentWidth + cameraOffset.dx * 0.3, baseY - random.nextDouble() * peakHeight * 0.3);
    }
    path.lineTo(size.width, size.height);
    path.close();
    canvas.drawPath(path, paint);
  }

  void _paintSnowCaps(Canvas canvas, Size size, double baseY,
      int peakCount, double maxHeightFraction, math.Random rng) {
    final snowPaint = Paint()..color = Colors.white.withOpacity(0.25);
    final segmentWidth = size.width / peakCount;
    for (int i = 0; i <= peakCount; i++) {
      final px = i * segmentWidth + segmentWidth * 0.5;
      final peakHeight = (0.5 + rng.nextDouble() * 0.5) * maxHeightFraction * size.height;
      final peakY = baseY - peakHeight;
      final snowPath = Path()
        ..moveTo(px - 8 + cameraOffset.dx * 0.3, peakY + 15)
        ..lineTo(px + cameraOffset.dx * 0.3, peakY)
        ..lineTo(px + 8 + cameraOffset.dx * 0.3, peakY + 15)
        ..close();
      canvas.drawPath(snowPath, snowPaint);
    }
  }

  /// Draws a row of buildings with glowing windows
  void _paintBuildingRow(Canvas canvas, Size size, double baseY,
      double minHeightFrac, double maxHeightFrac, Color darkColor, Color lightColor,
      math.Random random, int count, {double windowAlpha = 0.6}) {
    final buildingWidth = size.width / count;

    for (int i = 0; i < count; i++) {
      final h = (minHeightFrac + random.nextDouble() * (maxHeightFrac - minHeightFrac)) * size.height;
      final bx = i * buildingWidth + cameraOffset.dx * 0.15;
      final by = baseY - h;
      final bw = buildingWidth * (0.6 + random.nextDouble() * 0.35);
      final gap = (buildingWidth - bw) / 2;

      // Building body
      final buildPaint = Paint()..color = Color.lerp(darkColor, lightColor, random.nextDouble())!;
      canvas.drawRect(Rect.fromLTWH(bx + gap, by, bw, h + (size.height - baseY)), buildPaint);

      // Glowing windows
      final windowPaint = Paint()..color = const Color(0xFFFFD54F).withOpacity(windowAlpha);
      final windowSize = bw * 0.12;
      final windowGap = bw * 0.08;
      final cols = ((bw - windowGap) / (windowSize + windowGap)).floor().clamp(1, 6);
      final rows = ((h - 8) / (windowSize + windowGap * 1.5)).floor().clamp(1, 12);

      for (int row = 0; row < rows; row++) {
        for (int col = 0; col < cols; col++) {
          if (random.nextDouble() > 0.35) {
            final wx = bx + gap + windowGap + col * (windowSize + windowGap);
            final wy = by + 6 + row * (windowSize + windowGap * 1.5);
            canvas.drawRect(
              Rect.fromLTWH(wx, wy, windowSize, windowSize * 0.7),
              windowPaint,
            );
          }
        }
      }
    }
  }

  void _paintWaterReflection(Canvas canvas, Size size) {
    if (biome == RegionalBiome.zurichAlpine || biome == RegionalBiome.nttTropicalSavanna) return;

    final reflectionY = size.height * 0.78;
    final reflPaint = Paint()
      ..shader = LinearGradient(
        colors: [
          const Color(0xFF0A1A30).withOpacity(0.5),
          const Color(0xFF0D2040).withOpacity(0.3),
          Colors.transparent,
        ],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(Rect.fromLTWH(0, reflectionY, size.width, size.height - reflectionY));
    canvas.drawRect(Rect.fromLTWH(0, reflectionY, size.width, size.height - reflectionY), reflPaint);

    // Horizontal shimmer lines
    final shimmerPaint = Paint()
      ..color = const Color(0xFFFFD54F).withOpacity(0.04)
      ..strokeWidth = 0.8;
    for (double y = reflectionY; y < size.height; y += 8) {
      final wave = math.sin(y * 0.1 + timeProgress * 2 * math.pi * 2) * 20;
      canvas.drawLine(
        Offset(wave + cameraOffset.dx * 0.1, y),
        Offset(size.width + wave + cameraOffset.dx * 0.1, y),
        shimmerPaint,
      );
    }
  }

  void _paintParticles(Canvas canvas, Size size) {
    final particleColor = timeOfDay == TimeOfDayPreset.night
        ? SivilizeTheme.skyAccent
        : SivilizeTheme.champagneGold;

    for (final p in particles) {
      p.update(0.016);
      final px = p.x * size.width + (cameraOffset.dx * 0.6);
      final py = p.y * size.height + (cameraOffset.dy * 0.6);
      final pulse = (math.sin(timeProgress * 20 * p.pulseFrequency) + 1) * 0.5;
      final currentAlpha = (p.alpha * (0.5 + 0.5 * pulse)).clamp(0.0, 1.0);
      final pPaint = Paint()
        ..color = particleColor.withOpacity(currentAlpha)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 1.5);
      canvas.drawCircle(Offset(px, py), p.radius, pPaint);
    }
  }

  void _paintVignette(Canvas canvas, Size size) {
    final vignettePaint = Paint()
      ..shader = RadialGradient(
        center: Alignment.center,
        radius: 1.0,
        colors: [
          Colors.transparent,
          Colors.black.withOpacity(0.3),
          Colors.black.withOpacity(0.7),
        ],
        stops: const [0.5, 0.85, 1.0],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));
    canvas.drawRect(Rect.fromLTWH(0, 0, size.width, size.height), vignettePaint);
  }

  List<Color> _getSkyGradientColors() {
    switch (timeOfDay) {
      case TimeOfDayPreset.morning:
        return const [
          Color(0xFF0A1628),
          Color(0xFF1E3A6A),
          Color(0xFF4A90D9),
          Color(0xFFFFCC80),
        ];
      case TimeOfDayPreset.noon:
        return const [
          Color(0xFF0B1426),
          Color(0xFF1A3660),
          Color(0xFF2E6DB4),
          Color(0xFF87CEEB),
        ];
      case TimeOfDayPreset.sunset:
        return const [
          Color(0xFF0D0B2E),
          Color(0xFF3B1A3F),
          Color(0xFF8B3A62),
          Color(0xFFFF7043),
        ];
      case TimeOfDayPreset.night:
        return const [
          Color(0xFF020510),
          Color(0xFF0A1428),
          Color(0xFF0F1E3A),
          Color(0xFF152238),
        ];
    }
  }

  @override
  bool shouldRepaint(covariant _LivingWorldPainter oldDelegate) => true;
}
