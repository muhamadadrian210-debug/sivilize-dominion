import 'package:flutter/material.dart';
import '../models/match_state_provider.dart';
import '../services/game_service.dart';

class TradeDialog extends StatefulWidget {
  final MatchStateProvider matchState;
  final GameService gameService;

  const TradeDialog({
    Key? key,
    required this.matchState,
    required this.gameService,
  }) : super(key: key);

  @override
  State<TradeDialog> createState() => _TradeDialogState();
}

class _TradeDialogState extends State<TradeDialog> {
  String? selectedProperty;
  final TextEditingController _offerController = TextEditingController();
  bool isLoading = false;

  @override
  Widget build(BuildContext context) {
    final opponentUid = widget.matchState.opponentUid;
    final board = widget.matchState.boardState;
    
    // Find properties owned by opponent
    final opponentProperties = <String, Map<String, dynamic>>{};
    if (opponentUid != null) {
      board.forEach((key, value) {
        if (value['owner'] == opponentUid) {
          opponentProperties[key] = value;
        }
      });
    }

    return AlertDialog(
      backgroundColor: const Color(0xFF1E1E1E),
      title: const Text('PROPOSE TRADE', style: TextStyle(color: Colors.amber)),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              "Select Opponent's Property to Buy:",
              style: TextStyle(color: Colors.white70),
            ),
            const SizedBox(height: 8),
            if (opponentProperties.isEmpty)
              const Text("Opponent owns no properties.", style: TextStyle(color: Colors.redAccent))
            else
              DropdownButton<String>(
                value: selectedProperty,
                isExpanded: true,
                dropdownColor: Colors.black87,
                hint: const Text("Select a Property", style: TextStyle(color: Colors.grey)),
                items: opponentProperties.keys.map((tileId) {
                  return DropdownMenuItem<String>(
                    value: tileId,
                    child: Text(
                      "Tile $tileId (Lvl ${opponentProperties[tileId]!['level']})",
                      style: const TextStyle(color: Colors.white),
                    ),
                  );
                }).toList(),
                onChanged: (val) {
                  setState(() {
                    selectedProperty = val;
                  });
                },
              ),
            const SizedBox(height: 16),
            const Text(
              "Your Cash Offer (\$):",
              style: TextStyle(color: Colors.white70),
            ),
            const SizedBox(height: 8),
            TextField(
              controller: _offerController,
              keyboardType: TextInputType.number,
              style: const TextStyle(color: Colors.white),
              decoration: InputDecoration(
                filled: true,
                fillColor: Colors.black54,
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                hintText: 'e.g. 500',
                hintStyle: const TextStyle(color: Colors.grey),
              ),
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: isLoading ? null : () => Navigator.pop(context),
          child: const Text('CANCEL', style: TextStyle(color: Colors.white54)),
        ),
        ElevatedButton(
          onPressed: (isLoading || selectedProperty == null || opponentUid == null)
              ? null
              : _submitTrade,
          style: ElevatedButton.styleFrom(backgroundColor: Colors.amber, foregroundColor: Colors.black),
          child: isLoading 
              ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(color: Colors.black)) 
              : const Text('SEND OFFER'),
        ),
      ],
    );
  }

  Future<void> _submitTrade() async {
    final amount = int.tryParse(_offerController.text);
    if (amount == null || amount <= 0) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Enter a valid offer amount"), backgroundColor: Colors.redAccent),
      );
      return;
    }

    final myCash = widget.matchState.myData?['cash'] ?? 0;
    if (amount > myCash) {
       ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("You don't have enough cash"), backgroundColor: Colors.redAccent),
      );
      return;
    }

    setState(() { isLoading = true; });

    final res = await widget.gameService.offerTrade(
      widget.matchState.matchId,
      widget.matchState.opponentUid!,
      amount,
      selectedProperty!,
    );

    setState(() { isLoading = false; });

    if (res['success'] == true) {
      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Trade offer sent!"), backgroundColor: Colors.green),
        );
      }
    } else {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text("Trade failed: ${res['error']}"), backgroundColor: Colors.redAccent),
        );
      }
    }
  }
}
