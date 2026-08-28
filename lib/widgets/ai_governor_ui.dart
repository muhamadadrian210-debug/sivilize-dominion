import 'package:flutter/material.dart';
import '../theme/sivilize_theme.dart';

class AiGovernorUI extends StatelessWidget {
  final String aiName;
  final String location;
  final String message;

  const AiGovernorUI({
    Key? key,
    required this.aiName,
    required this.location,
    required this.message,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 400,
      decoration: BoxDecoration(
        color: const Color(0xFF0F172A).withOpacity(0.95),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: SivilizeTheme.goldBorder, width: 2),
        boxShadow: [
          BoxShadow(
            color: SivilizeTheme.metallicGold.withOpacity(0.3),
            blurRadius: 20,
            spreadRadius: 2,
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          // Header with AI Identity
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [Color(0xFF1A1500), Color(0xFF0F172A)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.vertical(top: Radius.circular(14)),
              border: Border(bottom: BorderSide(color: SivilizeTheme.goldBorder)),
            ),
            child: Row(
              children: [
                const Icon(Icons.psychology_rounded, color: SivilizeTheme.champagneGold),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        aiName,
                        style: const TextStyle(
                          color: SivilizeTheme.ivory,
                          fontWeight: FontWeight.bold,
                          fontSize: 14,
                          letterSpacing: 1.5,
                        ),
                      ),
                      Text(
                        "SOVEREIGN AI DELEGATE • $location",
                        style: TextStyle(
                          color: SivilizeTheme.champagneGold.withOpacity(0.8),
                          fontSize: 9,
                          letterSpacing: 1.0,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          
          // Image Avatar & Message
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Avatar Image Container
                Container(
                  width: 100,
                  height: 100,
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: SivilizeTheme.metallicGold, width: 1.5),
                    image: const DecorationImage(
                      image: AssetImage('assets/images/global_ai_governor.jpg'),
                      fit: BoxFit.cover,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.blueAccent.withOpacity(0.4),
                        blurRadius: 15,
                        spreadRadius: 2,
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 16),
                
                // Dialogue Box
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.black.withOpacity(0.4),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: SivilizeTheme.darkBorder),
                    ),
                    child: Text(
                      '"$message"',
                      style: const TextStyle(
                        color: SivilizeTheme.ivory,
                        fontSize: 13,
                        fontStyle: FontStyle.italic,
                        height: 1.4,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
