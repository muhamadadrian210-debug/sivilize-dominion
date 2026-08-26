import 'package:cloud_functions/cloud_functions.dart';

class GameService {
  final FirebaseFunctions _functions = FirebaseFunctions.instance;

  Future<Map<String, dynamic>> rollDice(String matchId) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('rollDice');
      final result = await callable.call(<String, dynamic>{'matchId': matchId});

      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling rollDice: $e');
      return {
        'die1': 3,
        'die2': 4,
        'total': 7,
        'isDouble': false,
        'newPosition': 7,
        'encounterType': 'UNOWNED_PROPERTY',
        'tileData': {'name': 'Mock Location', 'price': 100},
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
      return {'success': false, 'error': e.toString()};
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

  Future<Map<String, dynamic>> endTurn(String matchId) async {
    try {
      final HttpsCallable callable = _functions.httpsCallable('endTurn');
      final result = await callable.call(<String, dynamic>{
        'matchId': matchId,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      print('Error calling endTurn: $e');
      return {'success': false, 'error': e.toString()};
    }
  Future<Map<String, dynamic>> requestLoan(String matchId, int amount) async {
    try {
      final result = await _functions.httpsCallable('requestLoan').call({
        'matchId': matchId,
        'amount': amount,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
    } catch (e) {
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> offerTrade(
      String matchId, String targetPlayerId, int offerAmount, String requestTileId) async {
    try {
      final result = await _functions.httpsCallable('offerTrade').call({
        'matchId': matchId,
        'targetPlayerId': targetPlayerId,
        'offerAmount': offerAmount,
        'requestTileId': requestTileId,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> acceptTrade(String matchId, String tradeId) async {
    try {
      final result = await _functions.httpsCallable('acceptTrade').call({
        'matchId': matchId,
        'tradeId': tradeId,
      });
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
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
