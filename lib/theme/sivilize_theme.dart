import 'package:flutter/material.dart';

/// Master Design System & Luxury Theme Tokens for Sivilize Dominion
class SivilizeTheme {
  // --- PALETTE CONSTANTS ---
  static const Color obsidian = Color(0xFF080C14);
  static const Color charcoal = Color(0xFF121826);
  static const Color deepNavy = Color(0xFF1A2338);
  static const Color cardSurface = Color(0xFF161E2E);
  
  // Metallic Accents
  static const Color metallicGold = Color(0xFFD4AF37);
  static const Color champagneGold = Color(0xFFF3E5AB);
  static const Color darkGold = Color(0xFF997A15);
  static const Color sapphireBlue = Color(0xFF2563EB);
  static const Color skyAccent = Color(0xFF38BDF8);
  
  // Neutrals & Status
  static const Color ivory = Color(0xFFF8FAFC);
  static const Color mutedSlate = Color(0xFF94A3B8);
  static const Color darkBorder = Color(0xFF2E3A52);
  static const Color goldBorder = Color(0x66D4AF37);
  static const Color emeraldYield = Color(0xFF10B981);
  static const Color crimsonHazard = Color(0xFFEF4444);

  // --- GRADIENTS ---
  static const LinearGradient goldGradient = LinearGradient(
    colors: [Color(0xFFF3E5AB), Color(0xFFD4AF37), Color(0xFFAA820A)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient navySurfaceGradient = LinearGradient(
    colors: [Color(0xFF161E2E), Color(0xFF0D131F)],
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
  );

  static const LinearGradient tabletopGradient = LinearGradient(
    colors: [Color(0xFF151922), Color(0xFF0A0D14), Color(0xFF05070A)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  // --- CARD DECORATION ---
  static BoxDecoration luxuryPanel({
    Color? backgroundColor,
    BorderRadius? borderRadius,
    bool isGoldenBorder = false,
  }) {
    return BoxDecoration(
      color: backgroundColor ?? cardSurface.withOpacity(0.92),
      borderRadius: borderRadius ?? BorderRadius.circular(14),
      border: Border.all(
        color: isGoldenBorder ? goldBorder : darkBorder,
        width: 1.2,
      ),
      boxShadow: [
        BoxShadow(
          color: Colors.black.withOpacity(0.55),
          blurRadius: 18,
          offset: const Offset(0, 8),
        ),
        if (isGoldenBorder)
          BoxShadow(
            color: metallicGold.withOpacity(0.12),
            blurRadius: 12,
            spreadRadius: 1,
          ),
      ],
    );
  }

  // --- BUTTON STYLES ---
  static ButtonStyle primaryGoldButton() {
    return ElevatedButton.styleFrom(
      backgroundColor: metallicGold,
      foregroundColor: obsidian,
      elevation: 6,
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(10),
      ),
      textStyle: const TextStyle(
        fontFamily: 'Roboto',
        fontWeight: FontWeight.w800,
        fontSize: 14,
        letterSpacing: 1.2,
      ),
    );
  }

  static ButtonStyle secondaryNavyButton() {
    return ElevatedButton.styleFrom(
      backgroundColor: deepNavy,
      foregroundColor: ivory,
      elevation: 3,
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
      side: const BorderSide(color: darkBorder, width: 1.2),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(10),
      ),
      textStyle: const TextStyle(
        fontWeight: FontWeight.w600,
        fontSize: 13,
        letterSpacing: 1.0,
      ),
    );
  }

  static ButtonStyle ghostButton() {
    return TextButton.styleFrom(
      foregroundColor: mutedSlate,
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      textStyle: const TextStyle(
        fontWeight: FontWeight.w600,
        fontSize: 13,
        letterSpacing: 0.8,
      ),
    );
  }

  // --- TYPOGRAPHY STYLES ---
  static const TextStyle headerDisplay = TextStyle(
    color: ivory,
    fontSize: 24,
    fontWeight: FontWeight.w900,
    letterSpacing: 3.0,
  );

  static const TextStyle goldAccentText = TextStyle(
    color: metallicGold,
    fontSize: 14,
    fontWeight: FontWeight.w800,
    letterSpacing: 1.5,
  );

  static const TextStyle currencyNumber = TextStyle(
    color: champagneGold,
    fontSize: 20,
    fontWeight: FontWeight.w900,
    fontFamily: 'Courier',
    letterSpacing: 1.2,
  );

  static const TextStyle labelMuted = TextStyle(
    color: mutedSlate,
    fontSize: 11,
    fontWeight: FontWeight.w600,
    letterSpacing: 1.2,
  );
}
