import 'package:flutter/material.dart';
import '../services/game_service.dart';

class SocialScreen extends StatefulWidget {
  const SocialScreen({Key? key}) : super(key: key);

  @override
  State<SocialScreen> createState() => _SocialScreenState();
}

class _SocialScreenState extends State<SocialScreen> {
  final TextEditingController _friendIdController = TextEditingController();

  Future<void> _addFriend() async {
    final friendId = _friendIdController.text.trim();
    if (friendId.isEmpty) return;

    final gameService = GameService();
    final res = await gameService.addFriend(friendId);
    
    if (res['success'] == true) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Friend added successfully!"), backgroundColor: Colors.green),
      );
      _friendIdController.clear();
    } else {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Failed: ${res['error']}"), backgroundColor: Colors.redAccent),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF121212),
      appBar: AppBar(
        title: const Text("FRIENDS & SPECTATE", style: TextStyle(letterSpacing: 2, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: Center(
        child: Container(
          width: 500,
          padding: const EdgeInsets.all(32),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                "ADD FRIEND",
                style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _friendIdController,
                      decoration: InputDecoration(
                        hintText: "Enter Player UID (e.g. SV 1234567)",
                        filled: true,
                        fillColor: Colors.white.withOpacity(0.05),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(8),
                          borderSide: BorderSide.none,
                        ),
                      ),
                      style: const TextStyle(color: Colors.white),
                    ),
                  ),
                  const SizedBox(width: 16),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.blueAccent,
                      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
                    ),
                    onPressed: _addFriend,
                    child: const Text("ADD"),
                  ),
                ],
              ),
              const SizedBox(height: 48),
              
              const Text(
                "FRIEND LIST (PROTOTYPE)",
                style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 16),
              
              Expanded(
                child: ListView(
                  children: [
                    _buildFriendCard("Player_772 (Online)", true),
                    _buildFriendCard("Taipan_01 (In Match)", true, isPlaying: true),
                    _buildFriendCard("Guest_999 (Offline)", false),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildFriendCard(String name, bool isOnline, {bool isPlaying = false}) {
    return Card(
      color: Colors.white.withOpacity(0.05),
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: isOnline ? Colors.green : Colors.grey,
          radius: 8,
        ),
        title: Text(name, style: const TextStyle(color: Colors.white)),
        trailing: isPlaying
            ? ElevatedButton.icon(
                icon: const Icon(Icons.visibility, size: 16),
                label: const Text("SPECTATE"),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.purpleAccent,
                  foregroundColor: Colors.white,
                ),
                onPressed: () {
                  // In a real app, this would fetch the friend's active matchId
                  // and pass it to the board screen with isSpectator = true.
                  Navigator.pushNamed(context, '/board', arguments: {'isSpectator': true});
                },
              )
            : null,
      ),
    );
  }
}
