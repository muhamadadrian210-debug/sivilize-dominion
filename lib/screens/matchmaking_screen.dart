import 'package:flutter/material.dart';
import '../services/game_service.dart';

class MatchmakingScreen extends StatefulWidget {
  const MatchmakingScreen({Key? key}) : super(key: key);

  @override
  State<MatchmakingScreen> createState() => _MatchmakingScreenState();
}

class _MatchmakingScreenState extends State<MatchmakingScreen> with SingleTickerProviderStateMixin {
  late AnimationController _pulseController;
  String _statusMessage = "INITIALIZING RADAR...";
  bool _isSearching = false;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    )..repeat(reverse: true);
    
    _startMatchmaking();
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  Future<void> _startMatchmaking() async {
    setState(() {
      _isSearching = true;
      _statusMessage = "SEARCHING FOR OPPONENTS...";
    });

    final gameService = GameService();
    
    // In a real app, this would listen to a Firestore document stream.
    // For this prototype, we'll poll the findMatch endpoint a few times.
    for (int i = 0; i < 10; i++) {
      if (!mounted) return;
      
      final res = await gameService.findMatch();
      final status = res['status'];
      
      if (status == "MATCH_FOUND") {
        if (!mounted) return;
        setState(() {
          _statusMessage = "MATCH FOUND! DEPLOYING...";
          _isSearching = false;
        });
        
        await Future.delayed(const Duration(seconds: 2));
        if (!mounted) return;
        Navigator.pushReplacementNamed(context, '/board', arguments: {'matchId': res['matchId']});
        return;
      }
      
      // Wait before polling again
      await Future.delayed(const Duration(seconds: 3));
    }
    
    // Fallback if timeout
    if (mounted) {
      setState(() {
        _isSearching = false;
        _statusMessage = "NO OPPONENTS FOUND. TRY AGAIN.";
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0F172A), // Deep Slate
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            // Radar Animation
            AnimatedBuilder(
              animation: _pulseController,
              builder: (context, child) {
                return Container(
                  width: 200 + (_pulseController.value * 50),
                  height: 200 + (_pulseController.value * 50),
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: Colors.amber.withOpacity(1 - _pulseController.value),
                      width: 2,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.amber.withOpacity((1 - _pulseController.value) * 0.3),
                        blurRadius: 50,
                        spreadRadius: 20,
                      )
                    ],
                  ),
                  child: const Center(
                    child: Icon(Icons.radar, size: 80, color: Colors.amber),
                  ),
                );
              },
            ),
            const SizedBox(height: 60),
            
            Text(
              _statusMessage,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 24,
                fontWeight: FontWeight.bold,
                letterSpacing: 3,
              ),
            ),
            
            const SizedBox(height: 40),
            
            if (!_isSearching)
              ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.white12,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
                ),
                onPressed: () {
                  if (_statusMessage.contains("NO OPPONENTS")) {
                    _startMatchmaking();
                  } else {
                    Navigator.pop(context);
                  }
                },
                child: const Text("CANCEL"),
              ),
          ],
        ),
      ),
    );
  }
}
