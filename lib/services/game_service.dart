import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:cloud_functions/cloud_functions.dart';

class GameService {
  final FirebaseFunctions _functions = FirebaseFunctions.instance;
  
  static int _mockPos = 0;

  Future<Map<String, dynamic>> rollDice(String matchId) async {
    try {
      final response = await http.post(
        Uri.parse('/api/rollDice'), // Relative URL because it's hosted on the same domain
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'matchId': matchId, 'uid': 'player_demo_uid'}), // In production we should pass FirebaseAuth.instance.currentUser?.uid
      );
      
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return Map<String, dynamic>.from(data['data']);
      } else {
        throw Exception('Failed to roll dice: \${response.body}');
      }
    } catch (e) {
      print('Error calling rollDice, using offline mock: $e');
      
      final int die1 = 1 + (DateTime.now().millisecondsSinceEpoch % 6);
      final int die2 = 1 + ((DateTime.now().millisecondsSinceEpoch ~/ 2) % 6);
      final int total = die1 + die2;
      
      _mockPos = (_mockPos + total) % 40;
      
      // Simulate real encounter types based on position
      String encounterType = 'UNOWNED_PROPERTY';
      String name = 'Sovereign Territory';
      int price = 100000;
      
      if (_mockPos == 7 || _mockPos == 22 || _mockPos == 36) {
        encounterType = 'CHANCE';
        name = 'Geopolitical Chance';
      } else if (_mockPos == 2 || _mockPos == 17 || _mockPos == 33) {
        encounterType = 'TREASURY';
        name = 'Community Treasury';
      } else if (_mockPos % 10 == 0) {
        encounterType = 'CORNER_TRANSIT';
        name = 'Sovereign Checkpoint';
      } else {
        name = 'Mock Territory $_mockPos';
        price = 150000 + (_mockPos * 5000);
        // Make every even-numbered territory owned by AI to demonstrate the Governor
        if (_mockPos % 2 == 0) {
          encounterType = 'PAY_RENT';
        }
      }
      
      return {
        'die1': die1,
        'die2': die2,
        'total': total,
        'isDouble': die1 == die2,
        'newPosition': _mockPos,
        'encounterType': encounterType,
        'tileData': {
          'name': name,
          'country': 'International',
          'price': price,
          'rent': price ~/ 10,
        },
      };
    }
  }

  Future<Map<String, dynamic>> buyProperty(String matchId, int tileId) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('buyProperty');
      final result = await callable.call(<String, dynamic>{
        'matchId': matchId,
        'tileId': tileId,
      });

      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling buyProperty: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> payRent(String matchId, int tileId) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('payRent');
      final result = await callable.call(<String, dynamic>{
        'matchId': matchId,
        'tileId': tileId,
      });

      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling payRent: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> upgradeProperty(
    String matchId,
    int tileId,
  ) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable(
        'upgradeProperty',
      );
      final result = await callable.call(<String, dynamic>{
        'matchId': matchId,
        'tileId': tileId,
      });

      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling upgradeProperty: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> requestLoan(String matchId, int amount) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('requestLoan');
      final result = await callable.call(<String, dynamic>{
        'matchId': matchId,
        'amount': amount,
      });

      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling requestLoan: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> offerTrade(String matchId, String targetPlayerId, int offerAmount, String requestTileId) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('offerTrade');
      final result = await callable.call(<String, dynamic>{
        'matchId': matchId,
        'targetPlayerId': targetPlayerId,
        'offerAmount': offerAmount,
        'requestTileId': requestTileId,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling offerTrade: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> acceptTrade(String matchId, String tradeId) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('acceptTrade');
      final result = await callable.call(<String, dynamic>{
        'matchId': matchId,
        'tradeId': tradeId,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling acceptTrade: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> drawChanceCard(String matchId) async {
    try {
      final result = await _functions.httpsCallable('drawChanceCard').call({
        'matchId': matchId,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      final amount = 50000;
      return {
        'success': true, 
        'amountEffect': amount, 
        'cardText': 'Bank error in your favor!'
      };
    }
  }

  Future<Map<String, dynamic>> endTurn(String matchId) async {
    try {
      final result = await _functions.httpsCallable('endTurn').call({
        'matchId': matchId,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> recordMatchResult(String matchId, bool isWinner) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('recordMatchResult');
      final result = await callable.call(<String, dynamic>{
        'matchId': matchId,
        'isWinner': isWinner,
      });
      
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling recordMatchResult: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> findMatch() async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('findMatch');
      final result = await callable.call();
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling findMatch: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> initiateAuction(String matchId, int tileId) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('initiateAuction');
      final result = await callable.call(<String, dynamic>{
        'matchId': matchId,
        'tileId': tileId,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling initiateAuction: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> placeBid(String matchId, int bidAmount) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('placeBid');
      final result = await callable.call(<String, dynamic>{
        'matchId': matchId,
        'bidAmount': bidAmount,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling placeBid: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> passAuction(String matchId) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('passAuction');
      final result = await callable.call(<String, dynamic>{
        'matchId': matchId,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling passAuction: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> addFriend(String friendUid) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('addFriend');
      final result = await callable.call(<String, dynamic>{
        'friendUid': friendUid,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling addFriend: $e');
      return {'success': false, 'error': e.toString()};
    }
  }



  Future<Map<String, dynamic>> playBotTurn(String matchId) async {
    try {
      final result = await _functions.httpsCallable('playBotTurn').call({'matchId': matchId});
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      return {'success': false, 'error': e.toString()};
    }
  }
}
