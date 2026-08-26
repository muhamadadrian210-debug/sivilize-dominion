import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/player_state.dart';
import '../services/game_service.dart';

class LocationEncounterUI extends StatelessWidget {
  final String matchId;

  const LocationEncounterUI({Key? key, required this.matchId})
    : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Consumer<PlayerState>(
      builder: (context, state, child) {
        if (state.encounterType == "NONE") {
          return const SizedBox.shrink(); // Hidden when not active
        }

        final tileData = state.currentTileData ?? {};
        final tileName = tileData['name'] ?? 'Unknown Location';
        final country = tileData['country'] ?? 'International Waters';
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

        return Container(
          color: Colors.black.withOpacity(0.8), // Cinematic dim
          child: Center(
            child: Container(
              width: 400,
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: const Color(0xFF1E1E1E), // Dark premium theme
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: Colors.amber.withOpacity(0.5),
                  width: 2,
                ),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.5),
                    blurRadius: 20,
                    spreadRadius: 5,
                  ),
                ],
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  // Cinematic Title Placeholder
                  Text(
                    "$flag ${tileName.toUpperCase()}",
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 28,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 2,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    "Region: $country | Currency: $currency",
                    style: TextStyle(
                      color: Colors.white.withOpacity(0.7),
                      fontSize: 14,
                      letterSpacing: 1,
                    ),
                  ),
                  const Divider(color: Colors.white24, height: 32),

                  // Property Info
                  if (state.encounterType == "UNOWNED_PROPERTY" ||
                      state.encounterType == "PAY_RENT") ...[
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          "LOCAL PRICE",
                          style: TextStyle(color: Colors.grey),
                        ),
                        Text(
                          "$currency $localPrice",
                          style: const TextStyle(
                            color: Colors.amber,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          "YOUR COST (USD)",
                          style: TextStyle(color: Colors.grey, fontSize: 12),
                        ),
                        Text(
                          "\$$priceUsd",
                          style: const TextStyle(
                            color: Colors.white54,
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          "EXPECTED RENT",
                          style: TextStyle(color: Colors.grey),
                        ),
                        Text(
                          "$currency $localRent",
                          style: const TextStyle(
                            color: Colors.amber,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),
                  ],

                  // Action Buttons based on state
                  if (state.encounterType == "UNOWNED_PROPERTY")
                    _buildActionButton(
                      context,
                      "BUY LAND",
                      "Exchange \$$priceUsd for $currency $localPrice",
                      Icons.landscape,
                      Colors.green,
                      () async {
                        final gameService = GameService();
                        final res = await gameService.buyProperty(
                          matchId,
                          state.position,
                        );
                        if (res['success'] == true) {
                          state.updateCash(res['newCash']);
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text("Property Acquired!"),
                              backgroundColor: Colors.green,
                            ),
                          );
                        }
                        state.resolveEncounter();
                      },
                      isDisabled: state.cash < priceUsd,
                    ),

                  if (state.encounterType == "PAY_RENT")
                    _buildActionButton(
                      context,
                      "PAY RENT",
                      "Auto-convert to pay $currency $localRent",
                      Icons.money_off,
                      Colors.redAccent,
                      () async {
                        final gameService = GameService();
                        final res = await gameService.payRent(
                          matchId,
                          state.position,
                        );
                        if (res['success'] == true) {
                          state.updateCash(
                            state.cash - (res['rentPaid'] as int),
                          );
                          if (res['isBankrupt'] == true) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text(
                                  "BANKRUPT! You have been eliminated.",
                                ),
                              ),
                            );
                          }
                        }
                        state.resolveEncounter();
                      },
                    ),

                  if (state.encounterType == "OWNED_PROPERTY")
                    _buildActionButton(
                      context,
                      "BUILD",
                      "Upgrade your property for \$${priceUsd * 0.5}",
                      Icons.home,
                      Colors.blueAccent,
                      () async {
                        final gameService = GameService();
                        final res = await gameService.upgradeProperty(
                          matchId,
                          state.position,
                        );
                        if (res['success'] == true) {
                          state.updateCash(res['newCash'] as int);
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text(
                                "Property upgraded to Level ${res['newLevel']}",
                              ),
                            ),
                          );
                        } else {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text("Upgrade failed: ${res['error']}"),
                            ),
                          );
                        }
                        state.resolveEncounter();
                      },
                      isDisabled: state.cash < (priceUsd * 0.5),
                    ),

                  if (state.encounterType == "CHANCE_CARD")
                    _buildActionButton(
                      context,
                      "DRAW CARD",
                      "Take a chance card",
                      Icons.style,
                      Colors.purpleAccent,
                      () async {
                        final gameService = GameService();
                        final res = await gameService.drawChanceCard(matchId);
                        if (res['success'] == true) {
                          final amount = res['amountEffect'] as int;
                          final cardText = res['cardText'] as String;
                          
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text(
                                "$cardText\n\n${amount >= 0 ? '+' : ''}\$${amount.abs()}",
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                              ),
                              backgroundColor: amount >= 0 ? Colors.green : Colors.redAccent,
                              duration: const Duration(seconds: 4),
                            ),
                          );
                        } else {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text(
                                "Failed to draw card: ${res['error']}",
                              ),
                            ),
                          );
                        }
                        state.resolveEncounter();
                      },
                    ),

                  const SizedBox(height: 12),

                  // Always allow exploring or skipping (except mandatory rent)
                  if (state.encounterType != "PAY_RENT")
                    _buildActionButton(
                      context,
                      state.encounterType == "UNOWNED_PROPERTY" ? "SKIP & AUCTION" : "EXPLORE",
                      state.encounterType == "UNOWNED_PROPERTY" ? "Auction property to others" : "View location in 3D",
                      state.encounterType == "UNOWNED_PROPERTY" ? Icons.gavel : Icons.visibility,
                      Colors.white54,
                      () async {
                        if (state.encounterType == "UNOWNED_PROPERTY") {
                          final gameService = GameService();
                          final res = await gameService.initiateAuction(matchId, state.position);
                          if (res['success'] != true) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text("Failed to start auction: ${res['error']}"),
                                backgroundColor: Colors.redAccent,
                              ),
                            );
                          }
                        }
                        state.resolveEncounter();
                      },
                      isOutline: true,
                    ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildActionButton(
    BuildContext context,
    String title,
    String subtitle,
    IconData icon,
    Color color,
    VoidCallback onPressed, {
    bool isOutline = false,
    bool isDisabled = false,
  }) {
    final activeColor = isDisabled ? Colors.grey : color;
    
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0),
      child: InkWell(
        onTap: isDisabled ? null : onPressed,
        borderRadius: BorderRadius.circular(8),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 16),
          decoration: BoxDecoration(
            color: isOutline ? Colors.transparent : activeColor.withOpacity(isDisabled ? 0.05 : 0.15),
            border: Border.all(
              color: isOutline ? activeColor : activeColor.withOpacity(isDisabled ? 0.2 : 0.5),
            ),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Row(
            children: [
              Icon(icon, color: activeColor, size: 28),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: TextStyle(
                        color: activeColor,
                        fontWeight: FontWeight.bold,
                        fontSize: 16,
                      ),
                    ),
                    Text(
                      isDisabled ? "Insufficient Funds" : subtitle,
                      style: TextStyle(color: isDisabled ? Colors.grey : Colors.white70, fontSize: 12),
                    ),
                  ],
                ),
              ),
              Icon(Icons.chevron_right, color: activeColor.withOpacity(0.5)),
            ],
          ),
        ),
      ),
    );
  }
}
