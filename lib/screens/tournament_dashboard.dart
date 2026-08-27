import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';

import '../theme/sivilize_theme.dart';

class TournamentDashboard extends StatefulWidget {
  const TournamentDashboard({Key? key}) : super(key: key);

  @override
  State<TournamentDashboard> createState() => _TournamentDashboardState();
}

class _TournamentDashboardState extends State<TournamentDashboard> {
  String _tier = "Gold Master III";
  int _mmr = 1450;
  int _matchesPlayed = 24;
  int _wins = 18;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    try {
      final uid = FirebaseAuth.instance.currentUser?.uid;
      if (uid == null) {
        setState(() => _isLoading = false);
        return;
      }
      
      final doc = await FirebaseFirestore.instance.collection('users').doc(uid).get();
      if (doc.exists) {
        final data = doc.data()!;
        setState(() {
          _mmr = data['mmr'] ?? 1450;
          _matchesPlayed = data['matchesPlayed'] ?? 24;
          _wins = data['wins'] ?? 18;
          
          if (_mmr > 1600) _tier = "Grand Champion";
          else if (_mmr > 1400) _tier = "Gold Master III";
          else if (_mmr > 1200) _tier = "Platinum Tycoon";
          else _tier = "Silver Associate";
        });
      }
    } catch (e) {
      debugPrint("Error loading profile: $e");
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final winRate = _matchesPlayed == 0 ? "0.0" : (_wins / _matchesPlayed * 100).toStringAsFixed(1);

    return Scaffold(
      backgroundColor: SivilizeTheme.obsidian,
      body: Stack(
        children: [
          // Ambient Luxury Gradient Background
          Positioned.fill(
            child: Container(
              decoration: const BoxDecoration(
                gradient: SivilizeTheme.tabletopGradient,
              ),
            ),
          ),

          // Central Executive Esports Hub
          Center(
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
                    // Top Bar with Sovereign Title
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            const Text('👑 ', style: TextStyle(fontSize: 22)),
                            Text(
                              "SIVILIZE DOMINION",
                              style: SivilizeTheme.headerDisplay.copyWith(
                                fontSize: 18,
                                letterSpacing: 3.0,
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
                          child: const Text(
                            "ASIA MASTERS CIRCUIT",
                            style: TextStyle(
                              color: SivilizeTheme.champagneGold,
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 1.2,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const Divider(color: SivilizeTheme.darkBorder, height: 36),

                    // Tier Emblem Pedestal
                    Container(
                      width: 120,
                      height: 120,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        gradient: SivilizeTheme.goldGradient,
                        boxShadow: [
                          BoxShadow(
                            color: SivilizeTheme.metallicGold.withOpacity(0.35),
                            blurRadius: 28,
                            spreadRadius: 4,
                          ),
                        ],
                      ),
                      child: const Center(
                        child: Icon(
                          Icons.emoji_events_rounded,
                          size: 64,
                          color: SivilizeTheme.obsidian,
                        ),
                      ),
                    ),
                    const SizedBox(height: 18),

                    // Tier Label & Country
                    Text(
                      _tier.toUpperCase(),
                      style: SivilizeTheme.headerDisplay.copyWith(
                        fontSize: 22,
                        letterSpacing: 2.0,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      "SOVEREIGN INDONESIA DELEGATE 🇮🇩",
                      style: SivilizeTheme.goldAccentText,
                    ),
                    const SizedBox(height: 24),

                    // Statistical Telemetry Grid
                    Row(
                      children: [
                        _buildStatBox("MMR RATING", "$_mmr", SivilizeTheme.champagneGold),
                        const SizedBox(width: 12),
                        _buildStatBox("WIN RATE", "$winRate%", SivilizeTheme.emeraldYield),
                        const SizedBox(width: 12),
                        _buildStatBox("MATCHES", "$_matchesPlayed", SivilizeTheme.ivory),
                      ],
                    ),
                    const SizedBox(height: 32),

                    // Primary Action CTAs
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        style: SivilizeTheme.primaryGoldButton(),
                        icon: const Icon(Icons.play_arrow_rounded, size: 22),
                        label: const Text("ENTER GLOBAL MATCHMAKING ARENA"),
                        onPressed: () {
                          Navigator.pushNamed(context, '/matchmaking');
                        },
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: ElevatedButton.icon(
                            style: SivilizeTheme.secondaryNavyButton(),
                            icon: const Icon(Icons.public, size: 16),
                            label: const Text("WORLD RANKINGS"),
                            onPressed: () {
                              Navigator.pushNamed(context, '/social');
                            },
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: ElevatedButton.icon(
                            style: SivilizeTheme.secondaryNavyButton(),
                            icon: const Icon(Icons.shield_outlined, size: 16),
                            label: const Text("SOVEREIGN GUILD"),
                            onPressed: () {
                              Navigator.pushNamed(context, '/social');
                            },
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatBox(String label, String value, Color valueColor) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 10),
        decoration: BoxDecoration(
          color: Colors.black.withOpacity(0.35),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: SivilizeTheme.darkBorder),
        ),
        child: Column(
          children: [
            Text(label, style: SivilizeTheme.labelMuted),
            const SizedBox(height: 6),
            Text(
              value,
              style: TextStyle(
                color: valueColor,
                fontSize: 18,
                fontWeight: FontWeight.w900,
                fontFamily: 'Courier',
              ),
            ),
          ],
        ),
      ),
    );
  }
}
