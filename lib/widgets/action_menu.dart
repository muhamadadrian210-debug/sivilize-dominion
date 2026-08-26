import 'package:flutter/material.dart';
import '../models/match_state_provider.dart';
import '../services/game_service.dart';
import 'trade_dialog.dart';

class ActionMenu extends StatelessWidget {
  final MatchStateProvider matchState;
  final GameService gameService;

  const ActionMenu({
    Key? key,
    required this.matchState,
    required this.gameService,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        FloatingActionButton.extended(
          heroTag: 'loan_btn',
          onPressed: () => _requestLoan(context),
          backgroundColor: Colors.blueGrey,
          icon: const Icon(Icons.account_balance),
          label: const Text("Request Loan"),
        ),
        const SizedBox(height: 12),
        FloatingActionButton.extended(
          heroTag: 'trade_btn',
          onPressed: () => _openTradeDialog(context),
          backgroundColor: Colors.purple,
          icon: const Icon(Icons.handshake),
          label: const Text("Propose Trade"),
        ),
      ],
    );
  }

  Future<void> _requestLoan(BuildContext context) async {
    // Show confirmation dialog
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1E1E1E),
        title: const Text("Request Bank Loan", style: TextStyle(color: Colors.amber)),
        content: const Text(
          "Do you want to borrow \$500 from the bank?\n\nInterest rates will apply to your debt.",
          style: TextStyle(color: Colors.white70),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text("CANCEL", style: TextStyle(color: Colors.white54)),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context, true),
            style: ElevatedButton.styleFrom(backgroundColor: Colors.blueGrey),
            child: const Text("BORROW \$500", style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );

    if (confirm != true) return;

    final res = await gameService.requestLoan(matchState.matchId, 500);
    if (res['success'] == true) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Loan approved! \$500 added to balance."), backgroundColor: Colors.green),
        );
      }
    } else {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text("Loan failed: ${res['error']}"), backgroundColor: Colors.redAccent),
        );
      }
    }
  }

  void _openTradeDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => TradeDialog(
        matchState: matchState,
        gameService: gameService,
      ),
    );
  }
}
