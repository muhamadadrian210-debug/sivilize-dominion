import 'package:flutter/material.dart';

class PlayerState extends ChangeNotifier {
  int _position = 0;
  int _die1 = 1;
  int _die2 = 1;
  int _total = 2;
  bool _isRolling = false;
  String _message = "Ready to roll!";
  
  int _cash = 1500;
  String _encounterType = "NONE"; 
  Map<String, dynamic>? _currentTileData;
  Map<String, dynamic>? _currentTileState;

  int get position => _position;
  int get die1 => _die1;
  int get die2 => _die2;
  int get total => _total;
  bool get isRolling => _isRolling;
  String get message => _message;
  int get cash => _cash;
  String get encounterType => _encounterType;
  Map<String, dynamic>? get currentTileData => _currentTileData;
  Map<String, dynamic>? get currentTileState => _currentTileState;

  void setRolling(bool rolling) {
    _isRolling = rolling;
    if (rolling) {
      _encounterType = "NONE";
    }
    notifyListeners();
  }

  void updateState({
    required int newPosition,
    required int die1,
    required int die2,
    required int total,
    required bool isDouble,
    Map<String, dynamic>? tileData,
    Map<String, dynamic>? tileState,
    String encounterType = "NONE",
  }) {
    _position = newPosition;
    _die1 = die1;
    _die2 = die2;
    _total = total;
    _message = isDouble ? "Doubles! You rolled $total." : "You rolled $total.";
    _isRolling = false;
    
    _currentTileData = tileData;
    _currentTileState = tileState;
    _encounterType = encounterType;
    
    notifyListeners();
  }
  
  void updateCash(int newCash) {
    _cash = newCash;
    notifyListeners();
  }
  
  void resolveEncounter() {
    _encounterType = "NONE";
    notifyListeners();
  }
}
