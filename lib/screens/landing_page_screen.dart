import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:model_viewer_plus/model_viewer_plus.dart';

import '../theme/sivilize_theme.dart';
import '../game/living_world_background.dart';

class LandingPageScreen extends StatelessWidget {
  const LandingPageScreen({Key? key}) : super(key: key);

  void _showAndroidDownloadDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) {
        return Dialog(
          backgroundColor: Colors.transparent,
          child: Container(
            width: 520,
            padding: const EdgeInsets.all(28),
            decoration: SivilizeTheme.luxuryPanel(
              isGoldenBorder: true,
              backgroundColor: SivilizeTheme.charcoal.withOpacity(0.96),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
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
                          child: const Icon(Icons.android_rounded, color: SivilizeTheme.emeraldYield, size: 28),
                        ),
                        const SizedBox(width: 14),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text("SIVILIZE DOMINION APK", style: SivilizeTheme.headerDisplay.copyWith(fontSize: 16)),
                            const Text("Android v1.0.0 Production Build (Universal ARM64)", style: SivilizeTheme.labelMuted),
                          ],
                        ),
                      ],
                    ),
                    IconButton(
                      icon: const Icon(Icons.close, color: SivilizeTheme.mutedSlate),
                      onPressed: () => Navigator.pop(context),
                    ),
                  ],
                ),
                const Divider(color: SivilizeTheme.darkBorder, height: 28),

                const Text(
                  "INSTALLATION STEPS:",
                  style: SivilizeTheme.goldAccentText,
                ),
                const SizedBox(height: 12),
                _buildStepRow("1", "Download the official Sivilize Dominion APK package below."),
                _buildStepRow("2", "Open the downloaded file on your Android device."),
                _buildStepRow("3", "Allow 'Install from Unknown Sources' if prompted by Android Security."),
                _buildStepRow("4", "Launch Sivilize Dominion and sign in with your Google account."),

                const SizedBox(height: 24),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    style: SivilizeTheme.primaryGoldButton(),
                    icon: const Icon(Icons.download_rounded, size: 20),
                    label: const Text("START DIRECT APK DOWNLOAD (68 MB)"),
                    onPressed: () {
                      Navigator.pop(context);
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text("Initiating Android APK Download from Vercel Production Mirror..."),
                          backgroundColor: SivilizeTheme.emeraldYield,
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  static Widget _buildStepRow(String number, String text) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 22,
            height: 22,
            decoration: BoxDecoration(
              color: SivilizeTheme.deepNavy,
              shape: BoxShape.circle,
              border: Border.all(color: SivilizeTheme.goldBorder),
            ),
            child: Center(
              child: Text(number, style: const TextStyle(color: SivilizeTheme.champagneGold, fontSize: 11, fontWeight: FontWeight.bold)),
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(text, style: const TextStyle(color: SivilizeTheme.ivory, fontSize: 13, height: 1.4)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: SivilizeTheme.obsidian,
      body: LivingWorldBackground(
        timeOfDay: TimeOfDayPreset.sunset,
        biome: RegionalBiome.globalArena,
        child: SingleChildScrollView(
          child: Column(
            children: [
              // 1. Executive Navigation Bar
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 20),
                decoration: BoxDecoration(
                  color: SivilizeTheme.obsidian.withOpacity(0.85),
                  border: const Border(bottom: BorderSide(color: SivilizeTheme.darkBorder)),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        const Text('👑 ', style: TextStyle(fontSize: 24)),
                        Text(
                          "SIVILIZE DOMINION",
                          style: SivilizeTheme.headerDisplay.copyWith(
                            fontSize: 20,
                            letterSpacing: 3.5,
                          ),
                        ),
                      ],
                    ),
                    Row(
                      children: [
                        ElevatedButton.icon(
                          style: SivilizeTheme.secondaryNavyButton(),
                          icon: const Icon(Icons.android_rounded, size: 18, color: SivilizeTheme.emeraldYield),
                          label: const Text("ANDROID APK"),
                          onPressed: () => _showAndroidDownloadDialog(context),
                        ),
                        const SizedBox(width: 14),
                        ElevatedButton.icon(
                          style: SivilizeTheme.primaryGoldButton(),
                          icon: const Icon(Icons.play_arrow_rounded, size: 20),
                          label: const Text("PLAY ON WEB"),
                          onPressed: () {
                            Navigator.pushNamed(context, '/auth');
                          },
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              // 2. Hero Presentation Section
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 60),
                child: Center(
                  child: Container(
                    constraints: const BoxConstraints(maxWidth: 1100),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        // Left Text & CTA Box
                        Expanded(
                          flex: 6,
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                                decoration: BoxDecoration(
                                  color: SivilizeTheme.deepNavy,
                                  borderRadius: BorderRadius.circular(6),
                                  border: Border.all(color: SivilizeTheme.goldBorder),
                                ),
                                child: const Text(
                                  "GLOBAL 3D PROPERTY STRATEGY ESPORT",
                                  style: TextStyle(
                                    color: SivilizeTheme.champagneGold,
                                    fontSize: 11,
                                    fontWeight: FontWeight.bold,
                                    letterSpacing: 2.0,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 20),
                              const Text(
                                "CONQUER REAL-WORLD\nSOVEREIGN MARKETS",
                                style: TextStyle(
                                  color: SivilizeTheme.ivory,
                                  fontSize: 42,
                                  fontWeight: FontWeight.w900,
                                  height: 1.15,
                                  letterSpacing: 2.0,
                                ),
                              ),
                              const SizedBox(height: 18),
                              Text(
                                "Sivilize Dominion is an elite 3D multiplayer strategy board game. Experience real-world jurisdictions, physical dice mechanics, living environmental biomes, and bilateral financial contracts in a worldwide competitive circuit.",
                                style: SivilizeTheme.labelMuted.copyWith(
                                  fontSize: 14,
                                  height: 1.6,
                                  color: SivilizeTheme.ivory.withOpacity(0.8),
                                ),
                              ),
                              const SizedBox(height: 36),

                              // Big Hero CTAs
                              Row(
                                children: [
                                  ElevatedButton.icon(
                                    style: SivilizeTheme.primaryGoldButton().copyWith(
                                      padding: MaterialStateProperty.all(const EdgeInsets.symmetric(horizontal: 32, vertical: 20)),
                                    ),
                                    icon: const Icon(Icons.public, size: 22),
                                    label: const Text("PLAY INSTANTLY ON WEB", style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
                                    onPressed: () {
                                      Navigator.pushNamed(context, '/auth');
                                    },
                                  ),
                                  const SizedBox(width: 16),
                                  ElevatedButton.icon(
                                    style: SivilizeTheme.secondaryNavyButton().copyWith(
                                      padding: MaterialStateProperty.all(const EdgeInsets.symmetric(horizontal: 24, vertical: 20)),
                                    ),
                                    icon: const Icon(Icons.download_for_offline_rounded, size: 22, color: SivilizeTheme.emeraldYield),
                                    label: const Text("DOWNLOAD ANDROID APK", style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
                                    onPressed: () => _showAndroidDownloadDialog(context),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),

                        const SizedBox(width: 40),

                        // Right 3D Diorama Showcase
                        Expanded(
                          flex: 4,
                          child: Container(
                            height: 380,
                            decoration: SivilizeTheme.luxuryPanel(
                              isGoldenBorder: true,
                              backgroundColor: SivilizeTheme.charcoal.withOpacity(0.7),
                            ),
                            child: ClipRRect(
                              borderRadius: BorderRadius.circular(13),
                              child: const ModelViewer(
                                src: 'https://modelviewer.dev/shared-assets/models/Earthcloud.glb',
                                alt: 'Sivilize Global 3D Globe',
                                autoRotate: true,
                                rotationPerSecond: '8deg',
                                cameraControls: true,
                                disableZoom: true,
                                disablePan: true,
                                backgroundColor: Colors.transparent,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),

              // 3. Global Features Showcase
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 40),
                child: Center(
                  child: Container(
                    constraints: const BoxConstraints(maxWidth: 1100),
                    child: Row(
                      children: [
                        _buildFeatureCard(
                          icon: Icons.public_rounded,
                          title: "GLOBAL-FIRST WORLD",
                          description: "Over 40 authentic international territories across Asia, Europe, the Americas, and Africa with live foreign exchange conversion.",
                        ),
                        const SizedBox(width: 20),
                        _buildFeatureCard(
                          icon: Icons.landscape_rounded,
                          title: "LIVING 3D BIOMES",
                          description: "Dynamic living backgrounds with drifting clouds, animated atmospheric particles, natural lighting, and camera parallax.",
                        ),
                        const SizedBox(width: 20),
                        _buildFeatureCard(
                          icon: Icons.emoji_events_rounded,
                          title: "ESPORTS TOURNAMENTS",
                          description: "From local community tournaments up to continental and global world championships with verified ranking MMR.",
                        ),
                      ],
                    ),
                  ),
                ),
              ),

              // 4. Footer
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 24),
                decoration: const BoxDecoration(
                  border: Border(top: BorderSide(color: SivilizeTheme.darkBorder)),
                ),
                child: Center(
                  child: Text(
                    "© 2026 SIVILIZE. All rights reserved. Sivilize Dominion is a global esports property strategy platform.",
                    style: SivilizeTheme.labelMuted.copyWith(fontSize: 12),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildFeatureCard({
    required IconData icon,
    required String title,
    required String description,
  }) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(24),
        decoration: SivilizeTheme.luxuryPanel(
          backgroundColor: SivilizeTheme.charcoal.withOpacity(0.85),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: SivilizeTheme.deepNavy,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: SivilizeTheme.goldBorder),
              ),
              child: Icon(icon, color: SivilizeTheme.champagneGold, size: 24),
            ),
            const SizedBox(height: 16),
            Text(
              title,
              style: SivilizeTheme.headerDisplay.copyWith(fontSize: 14, letterSpacing: 1.5),
            ),
            const SizedBox(height: 8),
            Text(
              description,
              style: const TextStyle(
                color: SivilizeTheme.mutedSlate,
                fontSize: 12,
                height: 1.5,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
