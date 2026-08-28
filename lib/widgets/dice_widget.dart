import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../theme/sivilize_theme.dart';

/// Premium 3D Dice Widget with classic dot pattern, rolling animation,
/// and metallic gold accents — AAA board game quality.
class DiceWidget extends StatefulWidget {
  final int die1;
  final int die2;
  final bool isRolling;

  const DiceWidget({
    Key? key,
    required this.die1,
    required this.die2,
    this.isRolling = false,
  }) : super(key: key);

  @override
  State<DiceWidget> createState() => _DiceWidgetState();
}

class _DiceWidgetState extends State<DiceWidget> with SingleTickerProviderStateMixin {
  late AnimationController _rollController;

  @override
  void initState() {
    super.initState();
    _rollController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 500),
    );
  }

  @override
  void didUpdateWidget(DiceWidget oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.isRolling && !oldWidget.isRolling) {
      _rollController.repeat();
    } else if (!widget.isRolling && oldWidget.isRolling) {
      _rollController.stop();
      _rollController.reset();
    }
  }

  @override
  void dispose() {
    _rollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      mainAxisSize: MainAxisSize.min,
      children: [
        _buildPremiumDie(widget.die1, 0),
        const SizedBox(width: 12),
        _buildPremiumDie(widget.die2, 1),
      ],
    );
  }

  Widget _buildPremiumDie(int value, int dieIndex) {
    return AnimatedBuilder(
      animation: _rollController,
      builder: (context, child) {
        final isRolling = widget.isRolling;
        final angle = isRolling ? _rollController.value * 2 * math.pi : 0.0;
        final bounce = isRolling ? math.sin(_rollController.value * math.pi * 4) * 4.0 : 0.0;
        final displayValue = isRolling
            ? (math.Random().nextInt(6) + 1)
            : value;

        return Transform.translate(
          offset: Offset(0, bounce),
          child: Transform(
            alignment: Alignment.center,
            transform: Matrix4.identity()
              ..setEntry(3, 2, 0.002)
              ..rotateX(isRolling ? angle * 0.5 : 0.0)
              ..rotateZ(isRolling ? angle * 0.3 * (dieIndex == 0 ? 1 : -1) : 0.0),
            child: Container(
              width: 52,
              height: 52,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(10),
                gradient: const LinearGradient(
                  colors: [Color(0xFFFFF8E7), Color(0xFFF5E6C8), Color(0xFFE8D5A8)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                border: Border.all(
                  color: SivilizeTheme.metallicGold,
                  width: 2.0,
                ),
                boxShadow: [
                  BoxShadow(
                    color: SivilizeTheme.metallicGold.withOpacity(0.35),
                    blurRadius: 8,
                    spreadRadius: 1,
                  ),
                  BoxShadow(
                    color: Colors.black.withOpacity(0.6),
                    blurRadius: 8,
                    offset: const Offset(2, 4),
                  ),
                ],
              ),
              child: CustomPaint(
                painter: _DieDotsPainter(
                  value: displayValue,
                  dotColor: const Color(0xFF1A1A2E),
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

/// CustomPainter that draws classic dice dot patterns (1-6)
class _DieDotsPainter extends CustomPainter {
  final int value;
  final Color dotColor;

  _DieDotsPainter({required this.value, required this.dotColor});

  @override
  void paint(Canvas canvas, Size size) {
    final dotRadius = size.width * 0.09;
    final paint = Paint()
      ..color = dotColor
      ..style = PaintingStyle.fill;

    // Shadow for each dot
    final shadowPaint = Paint()
      ..color = Colors.black.withOpacity(0.3)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 1.5);

    final cx = size.width / 2;
    final cy = size.height / 2;
    final inset = size.width * 0.24;

    final List<Offset> positions = _getDotPositions(value, cx, cy, inset);

    for (final pos in positions) {
      canvas.drawCircle(pos + const Offset(0.5, 0.5), dotRadius, shadowPaint);
      canvas.drawCircle(pos, dotRadius, paint);
    }
  }

  List<Offset> _getDotPositions(int val, double cx, double cy, double inset) {
    final tl = Offset(cx - inset, cy - inset); // top-left
    final tr = Offset(cx + inset, cy - inset); // top-right
    final ml = Offset(cx - inset, cy);         // mid-left
    final mr = Offset(cx + inset, cy);         // mid-right
    final bl = Offset(cx - inset, cy + inset); // bottom-left
    final br = Offset(cx + inset, cy + inset); // bottom-right
    final center = Offset(cx, cy);

    switch (val) {
      case 1:
        return [center];
      case 2:
        return [tl, br];
      case 3:
        return [tl, center, br];
      case 4:
        return [tl, tr, bl, br];
      case 5:
        return [tl, tr, center, bl, br];
      case 6:
        return [tl, tr, ml, mr, bl, br];
      default:
        return [center];
    }
  }

  @override
  bool shouldRepaint(covariant _DieDotsPainter oldDelegate) =>
      oldDelegate.value != value;
}
