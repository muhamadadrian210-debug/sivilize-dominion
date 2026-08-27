import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'dart:ui';

import '../game/living_world_background.dart';
import '../theme/sivilize_theme.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  bool _isLoading = false;

  Future<void> _signInWithGoogle() async {
    setState(() => _isLoading = true);
    try {
      if (kIsWeb) {
        final GoogleAuthProvider googleProvider = GoogleAuthProvider();
        googleProvider.addScope('email');
        googleProvider.addScope('profile');
        googleProvider.setCustomParameters({'prompt': 'select_account'});
        await FirebaseAuth.instance.signInWithPopup(googleProvider);
      } else {
        final GoogleSignIn googleSignIn = GoogleSignIn();
        final GoogleSignInAccount? googleUser = await googleSignIn.signIn();

        if (googleUser != null) {
          final GoogleSignInAuthentication googleAuth = await googleUser.authentication;
          final OAuthCredential credential = GoogleAuthProvider.credential(
            accessToken: googleAuth.accessToken,
            idToken: googleAuth.idToken,
          );
          await FirebaseAuth.instance.signInWithCredential(credential);
        }
      }
    } catch (e) {
      debugPrint("Google Sign-In Exception: $e");
      // If popup was blocked or failed, offer instant guest entry
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Notice: ${e.toString().split(']').last.trim()}'),
            backgroundColor: SivilizeTheme.charcoal,
            action: SnackBarAction(
              label: 'PLAY AS GUEST',
              textColor: SivilizeTheme.champagneGold,
              onPressed: _signInAsGuest,
            ),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _signInAsGuest() async {
    setState(() => _isLoading = true);
    try {
      // Try anonymous auth or directly navigate
      try {
        await FirebaseAuth.instance.signInAnonymously();
      } catch (authError) {
        debugPrint("Anonymous auth error (bypassing): $authError");
      }
      
      if (mounted) {
        Navigator.pushReplacementNamed(context, '/dashboard');
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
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
              width: 480,
              decoration: SivilizeTheme.luxuryPanel(
                isGoldenBorder: true,
                backgroundColor: SivilizeTheme.charcoal.withOpacity(0.95),
              ),
              padding: const EdgeInsets.symmetric(horizontal: 36, vertical: 40),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  // Sivilize Sovereign Crown Emblem
                  Container(
                    width: 76,
                    height: 76,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      gradient: SivilizeTheme.goldGradient,
                      boxShadow: [
                        BoxShadow(
                          color: SivilizeTheme.metallicGold.withOpacity(0.35),
                          blurRadius: 24,
                          spreadRadius: 2,
                        ),
                      ],
                    ),
                    child: const Center(
                      child: Icon(
                        Icons.shield_rounded,
                        size: 40,
                        color: SivilizeTheme.obsidian,
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),

                  // Title & Luxury Badge
                  Text(
                    'SIVILIZE DOMINION',
                    textAlign: TextAlign.center,
                    style: SivilizeTheme.headerDisplay.copyWith(
                      fontSize: 24,
                      letterSpacing: 4.0,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                    decoration: BoxDecoration(
                      color: SivilizeTheme.deepNavy,
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(color: SivilizeTheme.goldBorder),
                    ),
                    child: const Text(
                      'GLOBAL ESPORTS PROPERTY STRATEGY',
                      style: TextStyle(
                        fontSize: 9,
                        fontWeight: FontWeight.bold,
                        color: SivilizeTheme.champagneGold,
                        letterSpacing: 2.0,
                      ),
                    ),
                  ),
                  const SizedBox(height: 32),

                  // Telemetry Status
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                    decoration: BoxDecoration(
                      color: Colors.black.withOpacity(0.4),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: SivilizeTheme.darkBorder),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          width: 8,
                          height: 8,
                          decoration: const BoxDecoration(
                            shape: BoxShape.circle,
                            color: SivilizeTheme.emeraldYield,
                          ),
                        ),
                        const SizedBox(width: 8),
                        const Text(
                          "GLOBAL CIRCUIT ARENA: ONLINE",
                          style: TextStyle(
                            color: SivilizeTheme.mutedSlate,
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1.2,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 28),

                  // 1. Google Sign-In Button
                  SizedBox(
                    width: double.infinity,
                    height: 52,
                    child: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.white,
                        foregroundColor: Colors.black,
                        elevation: 4,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(10),
                        ),
                      ),
                      onPressed: _isLoading ? null : _signInWithGoogle,
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Image.network(
                            'https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg',
                            height: 20,
                            errorBuilder: (_, __, ___) => const Icon(Icons.login, size: 20, color: Colors.black),
                          ),
                          const SizedBox(width: 12),
                          const Text(
                            'SIGN IN WITH GOOGLE',
                            style: TextStyle(
                              fontSize: 13,
                              fontWeight: FontWeight.w800,
                              letterSpacing: 1.5,
                              color: Colors.black87,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),

                  // 2. Instant Sovereign Guest Entry (Frictionless Launch)
                  SizedBox(
                    width: double.infinity,
                    height: 52,
                    child: ElevatedButton.icon(
                      style: SivilizeTheme.secondaryNavyButton(),
                      icon: const Icon(Icons.flash_on_rounded, size: 18, color: SivilizeTheme.champagneGold),
                      label: const Text(
                        'INSTANT SOVEREIGN GUEST ENTRY',
                        style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, letterSpacing: 1.2),
                      ),
                      onPressed: _isLoading ? null : _signInAsGuest,
                    ),
                  ),

                  if (_isLoading)
                    const Padding(
                      padding: EdgeInsets.only(top: 20.0),
                      child: LinearProgressIndicator(
                        color: SivilizeTheme.metallicGold,
                        backgroundColor: SivilizeTheme.deepNavy,
                      ),
                    ),

                  const SizedBox(height: 24),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.lock_outline_rounded, size: 12, color: SivilizeTheme.mutedSlate),
                      const SizedBox(width: 6),
                      Text(
                        "SIVILIZE SECURE SOVEREIGN NETWORK v1.0",
                        style: SivilizeTheme.labelMuted.copyWith(fontSize: 10),
                      ),
                    ],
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
