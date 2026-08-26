import 'package:flutter/material.dart';
import '../services/game_service.dart';

class AuctionDialog extends StatelessWidget {
  final String matchId;
  final Map<String, dynamic> auctionState;
  final String currentUid;

  const AuctionDialog({
    Key? key,
    required this.matchId,
    required this.auctionState,
    required this.currentUid,
  }) : super(key: key);

  void _placeBid(BuildContext context, int amount) async {
    final newBid = auctionState['highestBid'] + amount;
    final gameService = GameService();
    final res = await gameService.placeBid(matchId, newBid);
    if (res['success'] != true) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Bid failed: ${res['error']}"), backgroundColor: Colors.redAccent),
      );
    }
  }

  void _passAuction(BuildContext context) async {
    final gameService = GameService();
    final res = await gameService.passAuction(matchId);
    if (res['success'] != true) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Pass failed: ${res['error']}"), backgroundColor: Colors.redAccent),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final highestBid = auctionState['highestBid'] ?? 0;
    final highestBidder = auctionState['highestBidder'];
    final activeBidders = List<String>.from(auctionState['activeBidders'] ?? []);
    final isActive = activeBidders.contains(currentUid);
    
    // Calculate time left locally for prototype
    final expiresAt = auctionState['expiresAt'] ?? 0;
    final timeLeftMs = expiresAt - DateTime.now().millisecondsSinceEpoch;
    final secondsLeft = (timeLeftMs > 0 ? timeLeftMs / 1000 : 0).floor();

    return Dialog(
      backgroundColor: Colors.grey[900],
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
              "PROPERTY AUCTION",
              style: TextStyle(color: Colors.amber, fontSize: 24, fontWeight: FontWeight.bold, letterSpacing: 2),
            ),
            const SizedBox(height: 8),
            Text(
              "Tile ${auctionState['tileId']}",
              style: const TextStyle(color: Colors.white70, fontSize: 16),
            ),
            const SizedBox(height: 24),
            Text(
              "\$$highestBid",
              style: const TextStyle(color: Colors.white, fontSize: 48, fontWeight: FontWeight.bold),
            ),
            Text(
              highestBidder != null ? "Highest Bidder: $highestBidder" : "No bids yet",
              style: TextStyle(color: highestBidder == currentUid ? Colors.greenAccent : Colors.white54),
            ),
            const SizedBox(height: 16),
            Text(
              "Time Left: ${secondsLeft}s",
              style: const TextStyle(color: Colors.redAccent, fontWeight: FontWeight.bold, fontSize: 18),
            ),
            const SizedBox(height: 24),
            if (isActive)
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(backgroundColor: Colors.redAccent),
                    onPressed: () => _passAuction(context),
                    child: const Text("PASS"),
                  ),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(backgroundColor: Colors.blueAccent),
                    onPressed: () => _placeBid(context, 10),
                    child: const Text("BID +\$10"),
                  ),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(backgroundColor: Colors.amber, foregroundColor: Colors.black),
                    onPressed: () => _placeBid(context, 50),
                    child: const Text("BID +\$50"),
                  ),
                ],
              )
            else
              const Text("You have passed or are not in this auction.", style: TextStyle(color: Colors.white54)),
          ],
        ),
      ),
    );
  }
}
