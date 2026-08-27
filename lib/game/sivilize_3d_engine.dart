import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../theme/sivilize_theme.dart';

/// Data model representing a physical 3D tile on the Sivilize Dominion board
class BoardTile3D {
  final int index;
  final String name;
  final String region;
  final String country;
  final String flag;
  final Color groupColor;
  final int price;
  final int baseRent;
  final String category; // 'PROPERTY', 'CORNER', 'TRANSIT', 'CHANCE', 'TREASURY'
  final String landmarkModel;

  const BoardTile3D({
    required this.index,
    required this.name,
    required this.region,
    required this.country,
    required this.flag,
    required this.groupColor,
    required this.price,
    required this.baseRent,
    this.category = 'PROPERTY',
    this.landmarkModel = 'building.glb',
  });
}

/// 40 Real-World Global Strategic Tiles
final List<BoardTile3D> kGlobalBoardTiles = [
  // Bottom Row: Southeast Asia (0 to 10)
  const BoardTile3D(index: 0, name: 'SOVEREIGN START', region: 'Global', country: 'International', flag: '👑', groupColor: SivilizeTheme.metallicGold, price: 0, baseRent: 0, category: 'CORNER'),
  const BoardTile3D(index: 1, name: 'Jakarta (SCBD)', region: 'Java', country: 'Indonesia', flag: '🇮🇩', groupColor: Color(0xFF8B5CF6), price: 220000, baseRent: 22000),
  const BoardTile3D(index: 2, name: 'COMMUNITY TREASURY', region: 'Treasury', country: 'International', flag: '🏛️', groupColor: SivilizeTheme.champagneGold, price: 0, baseRent: 0, category: 'TREASURY'),
  const BoardTile3D(index: 3, name: 'Nusa Tenggara Timur (NTT)', region: 'Sunda Islands', country: 'Indonesia', flag: '🇮🇩', groupColor: Color(0xFF8B5CF6), price: 280000, baseRent: 28000),
  const BoardTile3D(index: 4, name: 'GLOBAL MARITIME TAX', region: 'Customs', country: 'International', flag: '⚓', groupColor: SivilizeTheme.crimsonHazard, price: 0, baseRent: 0, category: 'TAX'),
  const BoardTile3D(index: 5, name: 'Malacca Strait Transit', region: 'Maritime', country: 'Singapore/ID', flag: '🚢', groupColor: SivilizeTheme.mutedSlate, price: 200000, baseRent: 25000, category: 'TRANSIT'),
  const BoardTile3D(index: 6, name: 'Singapore (Marina Bay)', region: 'Marina', country: 'Singapore', flag: '🇸🇬', groupColor: Color(0xFF06B6D4), price: 340000, baseRent: 35000),
  const BoardTile3D(index: 7, name: 'GEOPOLITICAL CHANCE', region: 'Chance', country: 'International', flag: '📜', groupColor: SivilizeTheme.metallicGold, price: 0, baseRent: 0, category: 'CHANCE'),
  const BoardTile3D(index: 8, name: 'Kuala Lumpur (KLCC)', region: 'Federal', country: 'Malaysia', flag: '🇲🇾', groupColor: Color(0xFF06B6D4), price: 320000, baseRent: 32000),
  const BoardTile3D(index: 9, name: 'Bangkok (Sukhumvit)', region: 'Central', country: 'Thailand', flag: '🇹🇭', groupColor: Color(0xFF06B6D4), price: 300000, baseRent: 30000),
  
  // Left Row: East Asia (10 to 20)
  const BoardTile3D(index: 10, name: 'ARBITRATION COURT', region: 'Court', country: 'Switzerland', flag: '⚖️', groupColor: SivilizeTheme.ivory, price: 0, baseRent: 0, category: 'CORNER'),
  const BoardTile3D(index: 11, name: 'Tokyo (Shinjuku)', region: 'Kanto', country: 'Japan', flag: '🇯🇵', groupColor: Color(0xFFEC4899), price: 420000, baseRent: 45000),
  const BoardTile3D(index: 12, name: 'PACIFIC FIBER UTILITY', region: 'Telecom', country: 'Global', flag: '⚡', groupColor: SivilizeTheme.champagneGold, price: 150000, baseRent: 18000),
  const BoardTile3D(index: 13, name: 'Osaka (Umeda)', region: 'Kansai', country: 'Japan', flag: '🇯🇵', groupColor: Color(0xFFEC4899), price: 380000, baseRent: 39000),
  const BoardTile3D(index: 14, name: 'Seoul (Gangnam)', region: 'Seoul Cap', country: 'South Korea', flag: '🇰🇷', groupColor: Color(0xFFEC4899), price: 400000, baseRent: 42000),
  const BoardTile3D(index: 15, name: 'Shinkansen Rail Corridor', region: 'Transit', country: 'Japan', flag: '🚄', groupColor: SivilizeTheme.mutedSlate, price: 200000, baseRent: 25000, category: 'TRANSIT'),
  const BoardTile3D(index: 16, name: 'Shanghai (Lujiazui)', region: 'East Coast', country: 'China', flag: '🇨🇳', groupColor: Color(0xFFF97316), price: 460000, baseRent: 48000),
  const BoardTile3D(index: 17, name: 'COMMUNITY TREASURY', region: 'Treasury', country: 'International', flag: '🏛️', groupColor: SivilizeTheme.champagneGold, price: 0, baseRent: 0, category: 'TREASURY'),
  const BoardTile3D(index: 18, name: 'Beijing (Chaoyang)', region: 'Northern', country: 'China', flag: '🇨🇳', groupColor: Color(0xFFF97316), price: 450000, baseRent: 47000),
  const BoardTile3D(index: 19, name: 'Hong Kong (Central)', region: 'Bay Area', country: 'Hong Kong', flag: '🇭🇰', groupColor: Color(0xFFF97316), price: 480000, baseRent: 50000),

  // Top Row: Europe (20 to 30)
  const BoardTile3D(index: 20, name: 'FREE TRADE CONCOURSE', region: 'Concourse', country: 'International', flag: '🌐', groupColor: SivilizeTheme.metallicGold, price: 0, baseRent: 0, category: 'CORNER'),
  const BoardTile3D(index: 21, name: 'Zurich (Paradeplatz)', region: 'Financial', country: 'Switzerland', flag: '🇨🇭', groupColor: Color(0xFFEAB308), price: 520000, baseRent: 55000),
  const BoardTile3D(index: 22, name: 'GEOPOLITICAL CHANCE', region: 'Chance', country: 'International', flag: '📜', groupColor: SivilizeTheme.metallicGold, price: 0, baseRent: 0, category: 'CHANCE'),
  const BoardTile3D(index: 23, name: 'Frankfurt (Mainhattan)', region: 'Hesse', country: 'Germany', flag: '🇩🇪', groupColor: Color(0xFFEAB308), price: 490000, baseRent: 50000),
  const BoardTile3D(index: 24, name: 'London (Mayfair)', region: 'Greater London', country: 'UK', flag: '🇬🇧', groupColor: Color(0xFFEAB308), price: 560000, baseRent: 58000),
  const BoardTile3D(index: 25, name: 'Eurostar Transit Hub', region: 'Rail', country: 'Europe', flag: '🚅', groupColor: SivilizeTheme.mutedSlate, price: 200000, baseRent: 25000, category: 'TRANSIT'),
  const BoardTile3D(index: 26, name: 'Paris (Champs-Élysées)', region: 'Île-de-France', country: 'France', flag: '🇫🇷', groupColor: Color(0xFF10B981), price: 540000, baseRent: 56000),
  const BoardTile3D(index: 27, name: 'Amsterdam (Zuidas)', region: 'North Holland', country: 'Netherlands', flag: '🇳🇱', groupColor: Color(0xFF10B981), price: 480000, baseRent: 49000),
  const BoardTile3D(index: 28, name: 'GLOBAL ENERGY GRID', region: 'Utility', country: 'Global', flag: '🔋', groupColor: SivilizeTheme.champagneGold, price: 150000, baseRent: 18000),
  const BoardTile3D(index: 29, name: 'Berlin (Potsdamer Platz)', region: 'Brandenburg', country: 'Germany', flag: '🇩🇪', groupColor: Color(0xFF10B981), price: 470000, baseRent: 48000),

  // Right Row: North America & Global Capitals (30 to 39)
  const BoardTile3D(index: 30, name: 'SOVEREIGN ENFORCEMENT', region: 'Police', country: 'International', flag: '🚨', groupColor: SivilizeTheme.crimsonHazard, price: 0, baseRent: 0, category: 'CORNER'),
  const BoardTile3D(index: 31, name: 'San Francisco (Silicon Valley)', region: 'Bay Area', country: 'USA', flag: '🇺🇸', groupColor: Color(0xFF3B82F6), price: 620000, baseRent: 65000),
  const BoardTile3D(index: 32, name: 'Toronto (Bay Street)', region: 'Ontario', country: 'Canada', flag: '🇨🇦', groupColor: Color(0xFF3B82F6), price: 530000, baseRent: 54000),
  const BoardTile3D(index: 33, name: 'COMMUNITY TREASURY', region: 'Treasury', country: 'International', flag: '🏛️', groupColor: SivilizeTheme.champagneGold, price: 0, baseRent: 0, category: 'TREASURY'),
  const BoardTile3D(index: 34, name: 'Chicago (Loop)', region: 'Illinois', country: 'USA', flag: '🇺🇸', groupColor: Color(0xFF3B82F6), price: 560000, baseRent: 58000),
  const BoardTile3D(index: 35, name: 'Panama Canal Authority', region: 'Maritime', country: 'Panama', flag: '🚢', groupColor: SivilizeTheme.mutedSlate, price: 200000, baseRent: 25000, category: 'TRANSIT'),
  const BoardTile3D(index: 36, name: 'GEOPOLITICAL CHANCE', region: 'Chance', country: 'International', flag: '📜', groupColor: SivilizeTheme.metallicGold, price: 0, baseRent: 0, category: 'CHANCE'),
  const BoardTile3D(index: 37, name: 'New York (Wall Street)', region: 'Manhattan', country: 'USA', flag: '🇺🇸', groupColor: Color(0xFF3B82F6), price: 700000, baseRent: 75000),
  const BoardTile3D(index: 38, name: 'SOVEREIGN WEALTH SURCHARGE', region: 'Treasury', country: 'Global', flag: '💎', groupColor: SivilizeTheme.crimsonHazard, price: 0, baseRent: 0, category: 'TAX'),
  const BoardTile3D(index: 39, name: 'New York (5th Avenue Landmark)', region: 'Manhattan', country: 'USA', flag: '🇺🇸', groupColor: Color(0xFFD4AF37), price: 800000, baseRent: 90000),
];

/// Computes 2D normalized board coordinates (0.0 to 1.0) along the perimeter of the square board
Offset getTileBoardOffset(int tileIndex) {
  final idx = tileIndex % 40;
  const double step = 1.0 / 10.0;
  
  if (idx <= 10) {
    // Bottom Row: moves from bottom-right (1.0, 1.0) to bottom-left (0.0, 1.0)
    return Offset(1.0 - (idx * step), 1.0);
  } else if (idx <= 20) {
    // Left Row: moves from bottom-left (0.0, 1.0) to top-left (0.0, 0.0)
    return Offset(0.0, 1.0 - ((idx - 10) * step));
  } else if (idx <= 30) {
    // Top Row: moves from top-left (0.0, 0.0) to top-right (1.0, 0.0)
    return Offset((idx - 20) * step, 0.0);
  } else {
    // Right Row: moves from top-right (1.0, 0.0) to bottom-right (1.0, 1.0)
    return Offset(1.0, (idx - 30) * step);
  }
}
