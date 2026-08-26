import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/player_state.dart';
import '../services/game_service.dart';

class InstitutionalDashboard extends StatefulWidget {
  final String matchId;

  const InstitutionalDashboard({Key? key, required this.matchId}) : super(key: key);

  @override
  State<InstitutionalDashboard> createState() => _InstitutionalDashboardState();
}

class _InstitutionalDashboardState extends State<InstitutionalDashboard> {
  bool _isLoading = false;

  Future<void> _handleRequestLoan(BuildContext context) async {
    setState(() => _isLoading = true);
    final gameService = GameService();
    final res = await gameService.requestLoan(widget.matchId, 500);
    
    if (!mounted) return;
    setState(() => _isLoading = false);

    if (res['success'] == true) {
      final state = Provider.of<PlayerState>(context, listen: false);
      state.updateCash(res['newCash']);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Loan of \$500 approved by Financial Regulator.")),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Loan request failed: ${res['error']}")),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      color: Colors.black.withOpacity(0.85),
      child: Center(
        child: Container(
          width: 500,
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: const Color(0xFF1E1E1E),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: Colors.blueGrey.withOpacity(0.5), width: 2),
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
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    "INSTITUTIONAL DASHBOARD",
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1.5,
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close, color: Colors.white),
                    onPressed: () => Navigator.of(context).pop(),
                  )
                ],
              ),
              const Divider(color: Colors.white24, height: 32),
              
              if (_isLoading)
                const Padding(
                  padding: EdgeInsets.all(32.0),
                  child: CircularProgressIndicator(color: Colors.amber),
                )
              else ...[
                _buildInstitutionCard(
                  title: "FINANCIAL REGULATOR",
                  subtitle: "Central Bank & Loan Services",
                  icon: Icons.account_balance,
                  color: Colors.amber,
                  actionText: "REQUEST \$500 LOAN",
                  onAction: () => _handleRequestLoan(context),
                ),
                const SizedBox(height: 16),
                _buildInstitutionCard(
                  title: "MEDIATION CENTER",
                  subtitle: "Trade & Dispute Resolution",
                  icon: Icons.handshake,
                  color: Colors.blueAccent,
                  actionText: "VIEW PENDING TRADES",
                  onAction: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text("No pending trades available.")),
                    );
                  },
                ),
                const SizedBox(height: 16),
                _buildInstitutionCard(
                  title: "PROPERTY AUTHORITY",
                  subtitle: "Land Registry & Zoning",
                  icon: Icons.map,
                  color: Colors.green,
                  actionText: "VIEW REGISTRY",
                  onAction: () {
                     ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text("Property registry is currently secure.")),
                    );
                  },
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInstitutionCard({
    required String title,
    required String subtitle,
    required IconData icon,
    required Color color,
    required String actionText,
    required VoidCallback onAction,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Row(
        children: [
          Icon(icon, color: color, size: 36),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: TextStyle(color: color, fontWeight: FontWeight.bold, fontSize: 16)),
                Text(subtitle, style: const TextStyle(color: Colors.white70, fontSize: 12)),
              ],
            ),
          ),
          ElevatedButton(
            onPressed: onAction,
            style: ElevatedButton.styleFrom(
              backgroundColor: color,
              foregroundColor: Colors.black87,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            ),
            child: Text(actionText, style: const TextStyle(fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }
}
