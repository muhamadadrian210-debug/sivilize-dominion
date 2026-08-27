import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_auth/firebase_auth.dart';

import 'firebase_options.dart';
import 'screens/landing_page_screen.dart';
import 'screens/board_screen.dart';
import 'screens/tournament_dashboard.dart';
import 'screens/login_screen.dart';
import 'models/player_state.dart';

import 'screens/matchmaking_screen.dart';
import 'screens/social_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  try {
    await Firebase.initializeApp(
      options: DefaultFirebaseOptions.currentPlatform,
    );
  } catch (e) {
    print("Firebase initialization error: $e");
    // Ignore initialization errors for UI prototype if not configured yet
  }

  runApp(const SivilizeDominionApp());
}

class SivilizeDominionApp extends StatelessWidget {
  const SivilizeDominionApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [ChangeNotifierProvider(create: (_) => PlayerState())],
      child: MaterialApp(
        title: 'Sivilize Dominion',
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFF0F172A), // Slate 900
            brightness: Brightness.dark,
          ),
          useMaterial3: true,
        ),
        home: const LandingPageScreen(),
        routes: {
          '/auth': (context) => const AuthWrapper(),
          '/dashboard': (context) => const TournamentDashboard(),
          '/matchmaking': (context) => const MatchmakingScreen(),
          '/board': (context) {
             final args = ModalRoute.of(context)?.settings.arguments as Map<String, dynamic>?;
             final matchId = args?['matchId'] as String? ?? 'mock_match_123';
             final matchData = args?['matchData'] as Map<String, dynamic>?;
             return BoardScreen(matchId: matchId, initialData: matchData);
          },
          '/social': (context) => const SocialScreen(),
        },
      ),
    );
  }
}

class AuthWrapper extends StatelessWidget {
  const AuthWrapper({super.key});

  @override
  Widget build(BuildContext context) {
    return StreamBuilder<User?>(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Scaffold(
            body: Center(child: CircularProgressIndicator()),
          );
        }
        
        if (snapshot.hasData && snapshot.data != null) {
          // User is signed in
          return const TournamentDashboard();
        } else {
          // User is not signed in
          return const LoginScreen();
        }
      },
    );
  }
}

