import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/player_state.dart';
import '../services/game_service.dart';
import '../theme/sivilize_theme.dart';

class LocationEncounterUI extends StatelessWidget {
  final String matchId;

  const LocationEncounterUI({Key? key, required this.matchId}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Consumer<PlayerState>(
      builder: (context, state, child) {
        if (state.encounterType == "NONE") {
          return const SizedBox.shrink();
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

        String flag = "🌍";
        if (country == "Indonesia") flag = "🇮🇩";
        if (country == "Japan") flag = "🇯🇵";
        if (country == "Germany") flag = "🇩🇪";
        if (country == "USA") flag = "🇺🇸";
        if (country == "Singapore") flag = "🇸🇬";
        if (country == "Switzerland") flag = "🇨🇭";
        if (country == "UK") flag = "🇬🇧";
        if (country == "France") flag = "🇫🇷";

        return Material(
          color: Colors.black.withOpacity(0.72),
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 10, sigmaY: 10),
            child: Center(
              child: Container(
                width: 440,
                margin: const EdgeInsets.symmetric(horizontal: 20),
                decoration: SivilizeTheme.luxuryPanel(
                  isGoldenBorder: true,
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    // Gilded Header Deed Banner
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
                      decoration: const BoxDecoration(
                        gradient: LinearGradient(
                          colors: [Color(0xFF1E293B), Color(0xFF0F172A)],
                          begin: Alignment.topCenter,
                          end: Alignment.bottomCenter,
                        ),
                        borderRadius: BorderRadius.vertical(top: Radius.circular(13)),
                        border: Border(
                          bottom: BorderSide(color: SivilizeTheme.goldBorder, width: 1),
                        ),
                      ),
                      child: Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: SivilizeTheme.deepNavy,
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: SivilizeTheme.darkBorder),
                            ),
                            child: Text(flag, style: const TextStyle(fontSize: 24)),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  tileName.toUpperCase(),
                                  style: SivilizeTheme.headerDisplay.copyWith(
                                    fontSize: 16,
                                    letterSpacing: 1.5,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  '$country • Sovereign Real Estate Jurisdiction',
                                  style: SivilizeTheme.labelMuted,
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),

                    // Financial Ledger & Yield Breakdown
                    Padding(
                      padding: const EdgeInsets.all(20),
                      child: Column(
                        children: [
                          if (state.encounterType == "UNOWNED_PROPERTY" || state.encounterType == "PAY_RENT") ...[
                            _buildLedgerRow(
                              title: "ACQUISITION VALUATION",
                              usdValue: "\$$priceUsd",
                              localValue: "$currency $localPrice",
                              isHighlight: state.encounterType == "UNOWNED_PROPERTY",
                            ),
                            const SizedBox(height: 12),
                            _buildLedgerRow(
                              title: "BASE RENT YIELD",
                              usdValue: "\$$rentUsd",
                              localValue: "$currency $localRent",
                              isHighlight: state.encounterType == "PAY_RENT",
                              highlightColor: state.encounterType == "PAY_RENT" ? SivilizeTheme.crimsonHazard : SivilizeTheme.emeraldYield,
                            ),
                            const SizedBox(height: 12),
                            _buildLedgerRow(
                              title: "EXCHANGE RATE (LIVE)",
                              usdValue: "1.00 USD",
                              localValue: "$exchangeRate $currency",
                              isSecondary: true,
                            ),
                            const SizedBox(height: 20),
                          ],

                          // Action Buttons
                          if (state.encounterType == "UNOWNED_PROPERTY") ...[
                            SizedBox(
                              width: double.infinity,
                              child: ElevatedButton.icon(
                                style: SivilizeTheme.primaryGoldButton(),
                                icon: const Icon(Icons.account_balance, size: 18),
                                label: Text(
                                  state.cash >= priceUsd
                                      ? "ACQUIRE DEED (\$$priceUsd)"
                                      : "INSUFFICIENT FUNDS",
                                ),
                                onPressed: state.cash >= priceUsd
                                    ? () async {
                                        final gameService = GameService();
                                        final res = await gameService.buyProperty(matchId, state.position);
                                        if (res['success'] == true) {
                                          state.updateCash(res['newCash']);
                                          ScaffoldMessenger.of(context).showSnackBar(
                                            const SnackBar(
                                              content: Text("Sovereign Title Deed Acquired!"),
                                              backgroundColor: SivilizeTheme.emeraldYield,
                                            ),
                                          );
                                        }
                                        state.resolveEncounter();
                                      }
                                    : null,
                              ),
                            ),
                            const SizedBox(height: 10),
                            SizedBox(
                              width: double.infinity,
                              child: ElevatedButton.icon(
                                style: SivilizeTheme.secondaryNavyButton(),
                                icon: const Icon(Icons.gavel, size: 16),
                                label: const Text("PASS & INITIATE GLOBAL AUCTION"),
                                onPressed: () async {
                                  final gameService = GameService();
                                  final res = await gameService.initiateAuction(matchId, state.position);
                                  if (res['success'] != true) {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(
                                        content: Text("Auction initiation: ${res['error']}"),
                                        backgroundColor: SivilizeTheme.crimsonHazard,
                                      ),
                                    );
                                  }
                                  state.resolveEncounter();
                                },
                              ),
                            ),
                          ],

                          if (state.encounterType == "PAY_RENT") ...[
                            SizedBox(
                              width: double.infinity,
                              child: ElevatedButton.icon(
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: SivilizeTheme.crimsonHazard,
                                  foregroundColor: Colors.white,
                                  padding: const EdgeInsets.symmetric(vertical: 14),
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                ),
                                icon: const Icon(Icons.payment, size: 18),
                                label: Text("PAY MANDATORY RENT (\$$rentUsd)"),
                                onPressed: () async {
                                  final gameService = GameService();
                                  final res = await gameService.payRent(matchId, state.position);
                                  if (res['success'] == true) {
                                    state.updateCash(state.cash - (res['rentPaid'] as int));
                                    if (res['isBankrupt'] == true) {
                                      ScaffoldMessenger.of(context).showSnackBar(
                                        const SnackBar(
                                          content: Text("SOVEREIGN BANKRUPTCY DECLARED!"),
                                          backgroundColor: SivilizeTheme.crimsonHazard,
                                        ),
                                      );
                                    }
                                  }
                                  state.resolveEncounter();
                                },
                              ),
                            ),
                          ],

                          if (state.encounterType == "OWNED_PROPERTY") ...[
                            SizedBox(
                              width: double.infinity,
                              child: ElevatedButton.icon(
                                style: SivilizeTheme.primaryGoldButton(),
                                icon: const Icon(Icons.domain, size: 18),
                                label: Text("CONSTRUCT UPGRADE (\$$priceUsd)"),
                                onPressed: () async {
                                  final gameService = GameService();
                                  final res = await gameService.upgradeProperty(matchId, state.position);
                                  if (res['success'] == true) {
                                    state.updateCash(res['newCash'] as int);
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(
                                        content: Text("Property Developed to Stage ${res['newLevel']}!"),
                                        backgroundColor: SivilizeTheme.emeraldYield,
                                      ),
                                    );
                                  }
                                  state.resolveEncounter();
                                },
                              ),
                            ),
                            const SizedBox(height: 8),
                            TextButton(
                              style: SivilizeTheme.ghostButton(),
                              onPressed: () => state.resolveEncounter(),
                              child: const Text("CLOSE INSPECTION"),
                            ),
                          ],

                          if (state.encounterType == "CHANCE_CARD") ...[
                            SizedBox(
                              width: double.infinity,
                              child: ElevatedButton.icon(
                                style: SivilizeTheme.primaryGoldButton(),
                                icon: const Icon(Icons.auto_awesome, size: 18),
                                label: const Text("UNSEAL STRATEGIC MANDATE"),
                                onPressed: () async {
                                  final gameService = GameService();
                                  final res = await gameService.drawChanceCard(matchId);
                                  if (res['success'] == true) {
                                    final amount = res['amountEffect'] as int;
                                    final cardText = res['cardText'] as String;
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(
                                        content: Text("$cardText (${amount >= 0 ? '+' : ''}\$$amount)"),
                                        backgroundColor: amount >= 0 ? SivilizeTheme.emeraldYield : SivilizeTheme.crimsonHazard,
                                      ),
                                    );
                                  }
                                  state.resolveEncounter();
                                },
                              ),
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
        );
      },
    );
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
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: isHighlight
            ? SivilizeTheme.deepNavy.withOpacity(0.5)
            : Colors.black.withOpacity(0.2),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: isHighlight ? SivilizeTheme.goldBorder : SivilizeTheme.darkBorder.withOpacity(0.5),
        ),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            title,
            style: SivilizeTheme.labelMuted.copyWith(
              fontSize: isSecondary ? 10 : 11,
              color: isHighlight ? SivilizeTheme.champagneGold : SivilizeTheme.mutedSlate,
            ),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                usdValue,
                style: TextStyle(
                  color: highlightColor ?? (isHighlight ? SivilizeTheme.metallicGold : SivilizeTheme.ivory),
                  fontWeight: FontWeight.w900,
                  fontSize: isSecondary ? 12 : 14,
                  fontFamily: 'Courier',
                ),
              ),
              Text(
                localValue,
                style: TextStyle(
                  color: SivilizeTheme.mutedSlate.withOpacity(0.8),
                  fontSize: 10,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
