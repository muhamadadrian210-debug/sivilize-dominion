import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

class MatchStateProvider extends ChangeNotifier {
  final String matchId;
  final String currentUid;
  
  Map<String, dynamic> _matchData = {};
  bool _isLoading = true;

  MatchStateProvider({required this.matchId, required this.currentUid}) {
    _listenToMatch();
  }

  void _listenToMatch() {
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
    });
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
    return null;
  }

  Map<String, dynamic>? get opponentData {
    if (_matchData.containsKey('players')) {
      final players = _matchData['players'] as Map<String, dynamic>;
      for (var key in players.keys) {
        if (key != currentUid) {
          return players[key];
        }
      }
    }
    return null;
  }
  
  String? get opponentUid {
     if (_matchData.containsKey('players')) {
      final players = _matchData['players'] as Map<String, dynamic>;
      for (var key in players.keys) {
        if (key != currentUid) {
          return key;
        }
      }
    }
    return null;
  }

  Map<String, dynamic> get boardState => _matchData['board'] ?? {};
}
