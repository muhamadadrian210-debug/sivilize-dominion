import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

class MatchStateProvider extends ChangeNotifier {
  final String matchId;
  final String currentUid;
  
  Map<String, dynamic> _matchData = {};
  bool _isLoading = false;

  MatchStateProvider({
    required this.matchId,
    required this.currentUid,
    Map<String, dynamic>? initialData,
  }) {
    if (initialData != null) {
      _matchData = initialData;
      _isLoading = false;
    }
    _listenToMatch();
  }

  void _listenToMatch() {
    try {
      FirebaseFirestore.instance
          .collection('matches')
          .doc(matchId)
          .snapshots()
          .listen((snapshot) {
        if (snapshot.exists && snapshot.data() != null) {
          _matchData = snapshot.data()!;
          _isLoading = false;
          notifyListeners();
        }
      }, onError: (e) {
        debugPrint("Firestore match listener info: $e");
      });
    } catch (e) {
      debugPrint("Offline mode: $e");
    }
  }

  bool get isLoading => _isLoading;
  Map<String, dynamic> get matchData => _matchData;

  String get currentTurnUid => _matchData['currentTurnUid'] ?? '';
  String get turnPhase => _matchData['turnPhase'] ?? 'UNKNOWN';
  
  bool get isMyTurn => currentTurnUid == currentUid;

  Map<String, dynamic>? get myData {
    if (_matchData.containsKey('players') && _matchData['players'][currentUid] != null) {
      return _matchData['players'][currentUid];
    }
    return {
      'name': 'Sovereign Player',
      'country': 'Indonesia',
      'flag': '🇮🇩',
      'cash': 1500000,
      'position': 0,
      'isBot': false,
    };
  }

  List<Map<String, dynamic>> get allPlayers {
    if (_matchData.containsKey('players')) {
      final players = _matchData['players'] as Map<String, dynamic>;
      return players.entries.map((e) {
        final val = Map<String, dynamic>.from(e.value);
        val['uid'] = e.key;
        return val;
      }).toList();
    }
    return [
      {'uid': currentUid, 'name': 'You', 'flag': '🇮🇩', 'cash': 1500000, 'position': 0},
      {'uid': 'bot_1', 'name': 'Kenji Tanaka', 'flag': '🇯🇵', 'cash': 1500000, 'position': 0},
      {'uid': 'bot_2', 'name': 'Hans Gruber', 'flag': '🇩🇪', 'cash': 1500000, 'position': 0},
      {'uid': 'bot_3', 'name': 'Evelyn Vance', 'flag': '🇺🇸', 'cash': 1500000, 'position': 0},
    ];
  }

  Map<String, dynamic>? get opponentData {
    final opponents = allPlayers.where((p) => p['uid'] != currentUid).toList();
    return opponents.isNotEmpty ? opponents.first : null;
  }
  
  String? get opponentUid {
    final opp = opponentData;
    return opp?['uid'] as String?;
  }

  Map<String, dynamic> get boardState => _matchData['board'] ?? {};
}
