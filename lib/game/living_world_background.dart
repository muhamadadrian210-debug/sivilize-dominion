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
/// Delivers AAA living environment with animated skybox, drifting clouds,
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

  // Particle pool
  late final List<_LivingParticle> _particles;

  @override
  void initState() {
    super.initState();
    _ambientController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 40),
    )..repeat();

    // Initialize 24 subtle natural particles
    final random = math.Random(42);
    _particles = List.generate(24, (index) {
      return _LivingParticle(
        x: random.nextDouble(),
        y: random.nextDouble(),
        radius: 1.0 + random.nextDouble() * 2.2,
        speedX: (random.nextDouble() - 0.5) * 0.04,
        speedY: -0.02 - (random.nextDouble() * 0.05), // Gentle upward drift
        alpha: 0.15 + random.nextDouble() * 0.35,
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

          // Camera subtle breathing offset
          final breathingX = math.sin(time * 0.5) * 4.0 + _pointerOffset.dx;
          final breathingY = math.cos(time * 0.3) * 3.0 + _pointerOffset.dy;

          return Stack(
            children: [
              // 1. Living Atmospheric Skybox & Cloud Shaders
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

              // 2. Foreground Content / 3D Board / UI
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

/// Particle model representing natural ambient atmospheric motes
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
    // 1. SKY GRADIENT (Deep Atmospheric Backdrop)
    final skyColors = _getSkyGradientColors(timeOfDay);
    final skyPaint = Paint()
      ..shader = LinearGradient(
        colors: skyColors,
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));

    canvas.drawRect(Rect.fromLTWH(0, 0, size.width, size.height), skyPaint);

    // 2. DISTANT LIVING CLOUDS (Slow horizontal drift across the horizon)
    final cloudDrift = (timeProgress * size.width * 0.25) % size.width;
    final cloudPaint = Paint()
      ..color = Colors.white.withOpacity(timeOfDay == TimeOfDayPreset.sunset ? 0.06 : 0.03)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 45);

    for (int i = -1; i <= 2; i++) {
      final cx = (i * size.width * 0.6) + cloudDrift + (cameraOffset.dx * 0.2);
      final cy = size.height * 0.25 + math.sin(timeProgress * 2 * math.pi + i) * 15 + (cameraOffset.dy * 0.2);
      canvas.drawOval(
        Rect.fromCenter(center: Offset(cx, cy), width: size.width * 0.7, height: 180),
        cloudPaint,
      );
    }

    // 3. REGIONAL BIOME SILHOUETTE (Midground Depth Layer)
    _paintRegionalBiome(canvas, size);

    // 4. AMBIENT LIVING PARTICLES (Sunlight Motes / Fireflies)
    final particleColor = timeOfDay == TimeOfDayPreset.night
        ? SivilizeTheme.skyAccent
        : SivilizeTheme.champagneGold;

    for (final p in particles) {
      p.update(0.016); // ~60fps step
      final px = p.x * size.width + (cameraOffset.dx * 0.8);
      final py = p.y * size.height + (cameraOffset.dy * 0.8);

      final pulse = (math.sin(timeProgress * 20 * p.pulseFrequency) + 1) * 0.5;
      final currentAlpha = (p.alpha * (0.6 + 0.4 * pulse)).clamp(0.0, 1.0);

      final pPaint = Paint()
        ..color = particleColor.withOpacity(currentAlpha)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 1.5);

      canvas.drawCircle(Offset(px, py), p.radius, pPaint);
    }

    // 5. CINEMATIC VIGNETTE & FOCUS CONE
    final vignettePaint = Paint()
      ..shader = RadialGradient(
        center: Alignment.center,
        radius: 0.95,
        colors: [
          Colors.transparent,
          Colors.black.withOpacity(0.55),
          Colors.black.withOpacity(0.92),
        ],
        stops: const [0.45, 0.80, 1.0],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));

    canvas.drawRect(Rect.fromLTWH(0, 0, size.width, size.height), vignettePaint);
  }

  void _paintRegionalBiome(Canvas canvas, Size size) {
    final biomePaint = Paint()
      ..color = const Color(0xFF0D1424).withOpacity(0.75)
      ..style = PaintingStyle.fill;

    final path = Path();
    final baseY = size.height * 0.72 + (cameraOffset.dy * 0.4);

    if (biome == RegionalBiome.nttTropicalSavanna) {
      // Coastal rolling savanna hills & traditional conical rooftop silhouettes
      path.moveTo(0, size.height);
      path.lineTo(0, baseY);
      for (double x = 0; x <= size.width; x += 60) {
        final wave = math.sin((x / size.width) * 4 * math.pi + (timeProgress * 2 * math.pi)) * 12;
        path.lineTo(x + (cameraOffset.dx * 0.4), baseY + wave);
      }
      path.lineTo(size.width, size.height);
      path.close();
      canvas.drawPath(path, biomePaint);
    } else {
      // Sovereign Global Boardroom / High-Rise Metropolis Skyline
      path.moveTo(0, size.height);
      path.lineTo(0, baseY + 40);
      for (double x = 0; x <= size.width; x += 80) {
        final heightVariation = math.sin(x * 0.05) * 35;
        path.lineTo(x + (cameraOffset.dx * 0.3), baseY - 20 + heightVariation);
        path.lineTo(x + 50 + (cameraOffset.dx * 0.3), baseY - 20 + heightVariation);
      }
      path.lineTo(size.width, size.height);
      path.close();
      canvas.drawPath(path, biomePaint);
    }
  }

  List<Color> _getSkyGradientColors(TimeOfDayPreset preset) {
    switch (preset) {
      case TimeOfDayPreset.morning:
        return const [Color(0xFF091322), Color(0xFF1E3A8A), Color(0xFF0F172A)];
      case TimeOfDayPreset.noon:
        return const [Color(0xFF0B1426), Color(0xFF162544), Color(0xFF080C14)];
      case TimeOfDayPreset.sunset:
        return const [Color(0xFF13112E), Color(0xFF3B1E28), Color(0xFF0A0D16)];
      case TimeOfDayPreset.night:
        return const [Color(0xFF04060B), Color(0xFF0A0F1D), Color(0xFF030508)];
    }
  }

  @override
  bool shouldRepaint(covariant _LivingWorldPainter oldDelegate) => true;
}
