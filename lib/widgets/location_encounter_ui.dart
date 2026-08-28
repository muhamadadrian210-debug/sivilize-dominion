import 'dart:ui';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/player_state.dart';
import '../services/game_service.dart';
import '../theme/sivilize_theme.dart';
import 'ai_governor_ui.dart';

/// Premium AAA Location Encounter UI with dramatic animations,
/// territory-specific visuals, and cinematic property interactions.
class LocationEncounterUI extends StatefulWidget {
  final String matchId;

  const LocationEncounterUI({Key? key, required this.matchId}) : super(key: key);

  @override
  State<LocationEncounterUI> createState() => _LocationEncounterUIState();
}

class _LocationEncounterUIState extends State<LocationEncounterUI>
    with SingleTickerProviderStateMixin {
  late AnimationController _entryController;
  late Animation<double> _slideAnimation;
  late Animation<double> _fadeAnimation;
  late Animation<double> _scaleAnimation;

  @override
  void initState() {
    super.initState();
    _entryController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 600),
    );
    _slideAnimation = Tween<double>(begin: 60, end: 0).animate(
      CurvedAnimation(parent: _entryController, curve: Curves.easeOutCubic),
    );
    _fadeAnimation = Tween<double>(begin: 0, end: 1).animate(
      CurvedAnimation(parent: _entryController, curve: Curves.easeOut),
    );
    _scaleAnimation = Tween<double>(begin: 0.9, end: 1.0).animate(
      CurvedAnimation(parent: _entryController, curve: Curves.easeOutBack),
    );
  }

  @override
  void dispose() {
    _entryController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Consumer<PlayerState>(
      builder: (context, state, child) {
        if (state.encounterType == "NONE") {
          _entryController.reset();
          return const SizedBox.shrink();
        }

        // Trigger entry animation
        if (_entryController.status != AnimationStatus.forward &&
            _entryController.status != AnimationStatus.completed) {
          _entryController.forward();
        }

        final tileData = state.currentTileData ?? {};
        final tileName = tileData['name'] ?? 'Strategic Territory';
        final country = tileData['country'] ?? 'International';
        final currency = tileData['currency'] ?? 'USD';
        final exchangeRate = (tileData['exchangeRate'] as num?)?.toDouble() ?? 1.0;
        final priceUsd = tileData['price'] ?? 0;
        final rentUsd = tileData['rent'] ?? 0;
        final localPrice = (priceUsd * exchangeRate).toStringAsFixed(0);
        final localRent = (rentUsd * exchangeRate).toStringAsFixed(0);

        String flag = _getCountryFlag(country);

        // Encounter-specific visual config
        final encounterConfig = _getEncounterConfig(state.encounterType);

        return AnimatedBuilder(
          animation: _entryController,
          builder: (context, child) {
            return Opacity(
              opacity: _fadeAnimation.value,
              child: Material(
                color: Colors.black.withOpacity(0.75 * _fadeAnimation.value),
                child: BackdropFilter(
                  filter: ImageFilter.blur(
                    sigmaX: 12 * _fadeAnimation.value,
                    sigmaY: 12 * _fadeAnimation.value,
                  ),
                  child: Center(
                    child: Transform.translate(
                      offset: Offset(0, _slideAnimation.value),
                      child: Transform.scale(
                        scale: _scaleAnimation.value,
                        child: Container(
                          width: 480,
                          margin: const EdgeInsets.symmetric(horizontal: 20),
                          decoration: BoxDecoration(
                            color: SivilizeTheme.charcoal.withOpacity(0.96),
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: encounterConfig.borderColor,
                              width: 2.0,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: encounterConfig.glowColor.withOpacity(0.3),
                                blurRadius: 30,
                                spreadRadius: 5,
                              ),
                              BoxShadow(
                                color: Colors.black.withOpacity(0.8),
                                blurRadius: 20,
                                offset: const Offset(0, 10),
                              ),
                            ],
                          ),
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              // Cinematic Header with gradient and icon
                              _buildCinematicHeader(
                                tileName: tileName,
                                country: country,
                                flag: flag,
                                config: encounterConfig,
                              ),

                              // Financial Ledger
                              Padding(
                                padding: const EdgeInsets.all(20),
                                child: Column(
                                  children: [
                                    if (state.encounterType == "UNOWNED_PROPERTY" ||
                                        state.encounterType == "PAY_RENT") ...[
                                      _buildLedgerRow(
                                        title: "ACQUISITION VALUATION",
                                        usdValue: "\$$priceUsd",
                                        localValue: "$currency $localPrice",
                                        isHighlight: state.encounterType == "UNOWNED_PROPERTY",
                                      ),
                                      const SizedBox(height: 10),
                                      _buildLedgerRow(
                                        title: "BASE RENT YIELD",
                                        usdValue: "\$$rentUsd",
                                        localValue: "$currency $localRent",
                                        isHighlight: state.encounterType == "PAY_RENT",
                                        highlightColor: state.encounterType == "PAY_RENT"
                                            ? SivilizeTheme.crimsonHazard
                                            : SivilizeTheme.emeraldYield,
                                      ),
                                      const SizedBox(height: 10),
                                      _buildLedgerRow(
                                        title: "EXCHANGE RATE (LIVE)",
                                        usdValue: "1.00 USD",
                                        localValue: "$exchangeRate $currency",
                                        isSecondary: true,
                                      ),
                                      const SizedBox(height: 20),
                                    ],

                                    if (state.encounterType == "PAY_RENT") ...[
                                      AiGovernorUI(
                                        aiName: "Reza Fahrezi",
                                        location: "Kelurahan Senayan",
                                        message: "Pelanggaran teritorial! Anda telah mendarat di wilayah berdaulat saya. Silakan bayar pajak yurisdiksi sebesar \$$rentUsd, atau hadapi konsekuensi hukum.",
                                      ),
                                      const SizedBox(height: 20),
                                    ],

                                    // Action Buttons
                                    ..._buildActionButtons(state, priceUsd, rentUsd),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildCinematicHeader({
    required String tileName,
    required String country,
    required String flag,
    required _EncounterConfig config,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 18),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: config.headerGradient,
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: const BorderRadius.vertical(top: Radius.circular(14)),
        border: Border(
          bottom: BorderSide(color: config.borderColor, width: 1.5),
        ),
      ),
      child: Column(
        children: [
          // Status badge
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
            decoration: BoxDecoration(
              color: config.glowColor.withOpacity(0.2),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: config.glowColor.withOpacity(0.5)),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(config.icon, color: config.glowColor, size: 14),
                const SizedBox(width: 6),
                Text(
                  config.statusLabel,
                  style: TextStyle(
                    color: config.glowColor,
                    fontSize: 10,
                    fontWeight: FontWeight.w900,
                    letterSpacing: 2.0,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),

          // Territory info
          Row(
            children: [
              // Large flag + landmark icon
              Container(
                width: 56,
                height: 56,
                decoration: BoxDecoration(
                  color: SivilizeTheme.deepNavy.withOpacity(0.8),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: config.borderColor),
                  boxShadow: [
                    BoxShadow(
                      color: config.glowColor.withOpacity(0.2),
                      blurRadius: 10,
                    ),
                  ],
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(flag, style: const TextStyle(fontSize: 22)),
                    Icon(config.landmarkIcon, color: config.glowColor, size: 14),
                  ],
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      tileName.toUpperCase(),
                      style: SivilizeTheme.headerDisplay.copyWith(
                        fontSize: 17,
                        letterSpacing: 1.5,
                        color: config.glowColor,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      '$country • ${config.subtitle}',
                      style: const TextStyle(
                        color: SivilizeTheme.mutedSlate,
                        fontSize: 11,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  List<Widget> _buildActionButtons(PlayerState state, int priceUsd, int rentUsd) {
    final List<Widget> buttons = [];

    if (state.encounterType == "UNOWNED_PROPERTY") {
      buttons.addAll([
        SizedBox(
          width: double.infinity,
          child: ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: SivilizeTheme.metallicGold,
              foregroundColor: SivilizeTheme.obsidian,
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              elevation: 8,
              shadowColor: SivilizeTheme.metallicGold.withOpacity(0.5),
            ),
            icon: const Icon(Icons.emoji_events_rounded, size: 20),
            label: Text(
              state.cash >= priceUsd
                  ? "⚡ SEIZE TERRITORY DEED (\$$priceUsd)"
                  : "INSUFFICIENT SOVEREIGN FUNDS",
              style: const TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1.0),
            ),
            onPressed: state.cash >= priceUsd
                ? () async {
                    final gameService = GameService();
                    final res = await gameService.buyProperty(widget.matchId, state.position);
                    if (res['success'] == true) {
                      state.updateCash(res['newCash']);
                      if (mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            content: const Row(
                              children: [
                                Icon(Icons.verified, color: Colors.white),
                                SizedBox(width: 8),
                                Text("👑 SOVEREIGN TITLE DEED ACQUIRED!",
                                    style: TextStyle(fontWeight: FontWeight.bold)),
                              ],
                            ),
                            backgroundColor: SivilizeTheme.emeraldYield,
                            behavior: SnackBarBehavior.floating,
                          ),
                        );
                      }
                    }
                    state.resolveEncounter();
                  }
                : null,
          ),
        ),
        const SizedBox(height: 10),
        SizedBox(
          width: double.infinity,
          child: OutlinedButton.icon(
            style: OutlinedButton.styleFrom(
              foregroundColor: SivilizeTheme.mutedSlate,
              side: const BorderSide(color: SivilizeTheme.darkBorder),
              padding: const EdgeInsets.symmetric(vertical: 14),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            icon: const Icon(Icons.gavel_rounded, size: 16),
            label: const Text("DECLINE & INITIATE GLOBAL AUCTION"),
            onPressed: () async {
              final gameService = GameService();
              final res = await gameService.initiateAuction(widget.matchId, state.position);
              if (res['success'] != true && mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text("Auction: ${res['error']}"),
                    backgroundColor: SivilizeTheme.crimsonHazard,
                    behavior: SnackBarBehavior.floating,
                  ),
                );
              }
              state.resolveEncounter();
            },
          ),
        ),
      ]);
    }

    if (state.encounterType == "PAY_RENT") {
      buttons.add(
        SizedBox(
          width: double.infinity,
          child: ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: SivilizeTheme.crimsonHazard,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              elevation: 8,
              shadowColor: SivilizeTheme.crimsonHazard.withOpacity(0.5),
            ),
            icon: const Icon(Icons.warning_amber_rounded, size: 20),
            label: Text(
              "⚠️ PAY MANDATORY RENT (\$$rentUsd)",
              style: const TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1.0),
            ),
            onPressed: () async {
              final gameService = GameService();
              final res = await gameService.payRent(widget.matchId, state.position);
              if (res['success'] == true) {
                state.updateCash(state.cash - (res['rentPaid'] as int));
                if (res['isBankrupt'] == true && mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Row(
                        children: [
                          Icon(Icons.dangerous_rounded, color: Colors.white),
                          SizedBox(width: 8),
                          Text("💀 SOVEREIGN BANKRUPTCY DECLARED!",
                              style: TextStyle(fontWeight: FontWeight.bold)),
                        ],
                      ),
                      backgroundColor: SivilizeTheme.crimsonHazard,
                      behavior: SnackBarBehavior.floating,
                    ),
                  );
                }
              }
              state.resolveEncounter();
            },
          ),
        ),
      );
    }

    if (state.encounterType == "OWNED_PROPERTY") {
      buttons.addAll([
        SizedBox(
          width: double.infinity,
          child: ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: SivilizeTheme.emeraldYield,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              elevation: 8,
              shadowColor: SivilizeTheme.emeraldYield.withOpacity(0.5),
            ),
            icon: const Icon(Icons.domain_add_rounded, size: 20),
            label: Text(
              "🏗️ DEVELOP INFRASTRUCTURE (\$$priceUsd)",
              style: const TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1.0),
            ),
            onPressed: () async {
              final gameService = GameService();
              final res = await gameService.upgradeProperty(widget.matchId, state.position);
              if (res['success'] == true) {
                state.updateCash(res['newCash'] as int);
                if (mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text("🏛️ Property Developed to Stage ${res['newLevel']}!"),
                      backgroundColor: SivilizeTheme.emeraldYield,
                      behavior: SnackBarBehavior.floating,
                    ),
                  );
                }
              }
              state.resolveEncounter();
            },
          ),
        ),
        const SizedBox(height: 8),
        TextButton(
          style: TextButton.styleFrom(foregroundColor: SivilizeTheme.mutedSlate),
          onPressed: () => state.resolveEncounter(),
          child: const Text("CLOSE INSPECTION"),
        ),
      ]);
    }

    if (state.encounterType == "CHANCE") {
      buttons.add(
        SizedBox(
          width: double.infinity,
          child: ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: SivilizeTheme.metallicGold,
              foregroundColor: SivilizeTheme.obsidian,
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              elevation: 8,
              shadowColor: SivilizeTheme.metallicGold.withOpacity(0.5),
            ),
            icon: const Icon(Icons.auto_awesome_rounded, size: 20),
            label: const Text(
              "✨ UNSEAL STRATEGIC MANDATE",
              style: TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1.0),
            ),
            onPressed: () async {
              final gameService = GameService();
              final res = await gameService.drawChanceCard(widget.matchId);
              if (res['success'] == true && mounted) {
                final amount = res['amountEffect'] as int;
                final cardText = res['cardText'] as String;
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text("$cardText (${amount >= 0 ? '+' : ''}\$$amount)"),
                    backgroundColor: amount >= 0
                        ? SivilizeTheme.emeraldYield
                        : SivilizeTheme.crimsonHazard,
                    behavior: SnackBarBehavior.floating,
                  ),
                );
              }
              state.resolveEncounter();
            },
          ),
        ),
      );
    }
    if (state.encounterType == "TREASURY") {
      buttons.add(
        SizedBox(
          width: double.infinity,
          child: ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: SivilizeTheme.deepNavy,
              foregroundColor: SivilizeTheme.champagneGold,
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              elevation: 8,
              shadowColor: SivilizeTheme.deepNavy.withOpacity(0.5),
            ),
            icon: const Icon(Icons.account_balance_rounded, size: 20),
            label: const Text(
              "🏛️ COLLECT COMMUNITY DIVIDENDS",
              style: TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1.0),
            ),
            onPressed: () async {
              final gameService = GameService();
              final res = await gameService.drawChanceCard(widget.matchId);
              if (res['success'] == true && mounted) {
                final amount = res['amountEffect'] as int;
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text("Dividend Paid (+\$$amount)"),
                    backgroundColor: SivilizeTheme.emeraldYield,
                    behavior: SnackBarBehavior.floating,
                  ),
                );
              }
              state.resolveEncounter();
            },
          ),
        ),
      );
    }

    if (state.encounterType == "CORNER_TRANSIT") {
       buttons.add(
        SizedBox(
          width: double.infinity,
          child: TextButton(
            style: TextButton.styleFrom(foregroundColor: SivilizeTheme.ivory),
            onPressed: () => state.resolveEncounter(),
            child: const Text("PROCEED", style: TextStyle(fontWeight: FontWeight.bold)),
          ),
        ),
      );
    }

    return buttons;
  }

  Widget _buildLedgerRow({
    required String title,
    required String usdValue,
    required String localValue,
    bool isHighlight = false,
    bool isSecondary = false,
    Color? highlightColor,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: isHighlight
            ? SivilizeTheme.deepNavy.withOpacity(0.6)
            : Colors.black.withOpacity(0.25),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(
          color: isHighlight
              ? (highlightColor ?? SivilizeTheme.goldBorder)
              : SivilizeTheme.darkBorder.withOpacity(0.4),
        ),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            title,
            style: TextStyle(
              color: isHighlight ? SivilizeTheme.champagneGold : SivilizeTheme.mutedSlate,
              fontSize: isSecondary ? 10 : 11,
              fontWeight: FontWeight.bold,
              letterSpacing: 1.0,
            ),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                usdValue,
                style: TextStyle(
                  color: highlightColor ??
                      (isHighlight ? SivilizeTheme.metallicGold : SivilizeTheme.ivory),
                  fontWeight: FontWeight.w900,
                  fontSize: isSecondary ? 12 : 15,
                  fontFamily: 'Courier',
                ),
              ),
              Text(
                localValue,
                style: TextStyle(
                  color: SivilizeTheme.mutedSlate.withOpacity(0.7),
                  fontSize: 10,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  String _getCountryFlag(String country) {
    final flagMap = {
      'Indonesia': '🇮🇩', 'Japan': '🇯🇵', 'Germany': '🇩🇪', 'USA': '🇺🇸',
      'Singapore': '🇸🇬', 'Switzerland': '🇨🇭', 'UK': '🇬🇧', 'France': '🇫🇷',
      'Malaysia': '🇲🇾', 'Thailand': '🇹🇭', 'UAE': '🇦🇪', 'Brazil': '🇧🇷',
      'South Africa': '🇿🇦', 'Australia': '🇦🇺', 'India': '🇮🇳',
    };
    return flagMap[country] ?? '🌍';
  }

  _EncounterConfig _getEncounterConfig(String encounterType) {
    switch (encounterType) {
      case "UNOWNED_PROPERTY":
        return _EncounterConfig(
          statusLabel: "UNCLAIMED TERRITORY",
          subtitle: "Strategic Acquisition Opportunity",
          icon: Icons.flag_rounded,
          landmarkIcon: Icons.location_city_rounded,
          borderColor: SivilizeTheme.metallicGold,
          glowColor: SivilizeTheme.metallicGold,
          headerGradient: [
            const Color(0xFF1A1500),
            const Color(0xFF2A2000),
            const Color(0xFF0F172A),
          ],
        );
      case "PAY_RENT":
        return _EncounterConfig(
          statusLabel: "⚠️ HOSTILE TERRITORY — RENT ENFORCEMENT",
          subtitle: "Sovereign Rent Collection Zone",
          icon: Icons.shield_rounded,
          landmarkIcon: Icons.gavel_rounded,
          borderColor: SivilizeTheme.crimsonHazard,
          glowColor: SivilizeTheme.crimsonHazard,
          headerGradient: [
            const Color(0xFF2A0A0A),
            const Color(0xFF3A1010),
            const Color(0xFF1A0808),
          ],
        );
      case "OWNED_PROPERTY":
        return _EncounterConfig(
          statusLabel: "YOUR DOMINION",
          subtitle: "Infrastructure Development Zone",
          icon: Icons.verified_rounded,
          landmarkIcon: Icons.domain_add_rounded,
          borderColor: SivilizeTheme.emeraldYield,
          glowColor: SivilizeTheme.emeraldYield,
          headerGradient: [
            const Color(0xFF0A1A0A),
            const Color(0xFF0D2A10),
            const Color(0xFF0A1520),
          ],
        );
      case "CHANCE":
        return _EncounterConfig(
          statusLabel: "GEOPOLITICAL MANDATE",
          subtitle: "Strategic Event — Fate Awaits",
          icon: Icons.auto_awesome_rounded,
          landmarkIcon: Icons.auto_awesome_motion_rounded,
          borderColor: SivilizeTheme.metallicGold,
          glowColor: const Color(0xFFFFD54F),
          headerGradient: [
            const Color(0xFF1A1500),
            const Color(0xFF2A2200),
            const Color(0xFF0F172A),
          ],
        );
      case "TREASURY":
        return _EncounterConfig(
          statusLabel: "COMMUNITY TREASURY",
          subtitle: "Sovereign Public Funds",
          icon: Icons.account_balance_rounded,
          landmarkIcon: Icons.museum_rounded,
          borderColor: SivilizeTheme.champagneGold,
          glowColor: SivilizeTheme.champagneGold,
          headerGradient: [
            const Color(0xFF0A102A),
            const Color(0xFF15204A),
            const Color(0xFF0F172A),
          ],
        );
      case "CORNER_TRANSIT":
        return _EncounterConfig(
          statusLabel: "SOVEREIGN CHECKPOINT",
          subtitle: "Transit Zone",
          icon: Icons.shield_rounded,
          landmarkIcon: Icons.local_police_rounded,
          borderColor: SivilizeTheme.mutedSlate,
          glowColor: SivilizeTheme.mutedSlate,
          headerGradient: [
            const Color(0xFF000000),
            const Color(0xFF1A1A1A),
            const Color(0xFF0F172A),
          ],
        );
      default:
        return _EncounterConfig(
          statusLabel: "TERRITORY INSPECTION",
          subtitle: "Sovereign Jurisdiction",
          icon: Icons.explore_rounded,
          landmarkIcon: Icons.public_rounded,
          borderColor: SivilizeTheme.darkBorder,
          glowColor: SivilizeTheme.mutedSlate,
          headerGradient: [
            const Color(0xFF0F172A),
            const Color(0xFF1E293B),
            const Color(0xFF0D131F),
          ],
        );
    }
  }
}

class _EncounterConfig {
  final String statusLabel;
  final String subtitle;
  final IconData icon;
  final IconData landmarkIcon;
  final Color borderColor;
  final Color glowColor;
  final List<Color> headerGradient;

  _EncounterConfig({
    required this.statusLabel,
    required this.subtitle,
    required this.icon,
    required this.landmarkIcon,
    required this.borderColor,
    required this.glowColor,
    required this.headerGradient,
  });
}
