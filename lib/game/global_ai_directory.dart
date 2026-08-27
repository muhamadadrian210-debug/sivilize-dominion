import 'package:flutter/material.dart';

/// Representation of an authentic Sovereign AI Delegate with 4-tier local hierarchy (Kelurahan / Ward / District / Chome / Bairro)
class SovereignAIDelegate {
  final String id;
  final String name;
  final String title;
  final String country;
  final String countryCode;
  final String flag;
  final String adminLevel1;      // Province / State / Prefecture
  final String adminLevel2;      // City / Regency / Borough
  final String localDistrict;    // Kelurahan / Chome / Kiez / Ward / Bairro / District
  final int mmr;
  final String rankTier;
  final String strategyProfile;
  final Color themeColor;

  const SovereignAIDelegate({
    required this.id,
    required this.name,
    required this.title,
    required this.country,
    required this.countryCode,
    required this.flag,
    required this.adminLevel1,
    required this.adminLevel2,
    required this.localDistrict,
    required this.mmr,
    required this.rankTier,
    required this.strategyProfile,
    required this.themeColor,
  });

  String get fullAdministrativeAddress => '$localDistrict, $adminLevel2, $adminLevel1';
}

/// Global Master Directory of AI Delegates per Local Jurisdiction across all continents
class GlobalAIDirectory {
  static const List<SovereignAIDelegate> delegates = [
    // --- INDONESIA (Kelurahan & Kecamatan Hierarchy) ---
    SovereignAIDelegate(
      id: 'ai_id_senayan',
      name: 'Reza Fahrezi',
      title: 'Senior Capital Strategist',
      country: 'Indonesia',
      countryCode: 'IDN',
      flag: '🇮🇩',
      adminLevel1: 'DKI Jakarta',
      adminLevel2: 'Jakarta Pusat',
      localDistrict: 'Kelurahan Senayan',
      mmr: 1045,
      rankTier: 'Novice Associate III',
      strategyProfile: 'Aggressive Capital Monopolist',
      themeColor: Color(0xFF2563EB),
    ),
    SovereignAIDelegate(
      id: 'ai_id_oebobo',
      name: 'Siti Rahmawati',
      title: 'Maritime Trade Delegate',
      country: 'Indonesia',
      countryCode: 'IDN',
      flag: '🇮🇩',
      adminLevel1: 'Nusa Tenggara Timur',
      adminLevel2: 'Kota Kupang',
      localDistrict: 'Kelurahan Oebobo',
      mmr: 1020,
      rankTier: 'Novice Associate II',
      strategyProfile: 'Coastal Yield Maximizer',
      themeColor: Color(0xFF10B981),
    ),
    SovereignAIDelegate(
      id: 'ai_id_menteng',
      name: 'Dimas Setiawan',
      title: 'Heritage Estate Syndicate',
      country: 'Indonesia',
      countryCode: 'IDN',
      flag: '🇮🇩',
      adminLevel1: 'DKI Jakarta',
      adminLevel2: 'Jakarta Pusat',
      localDistrict: 'Kelurahan Menteng',
      mmr: 1060,
      rankTier: 'Novice Associate III',
      strategyProfile: 'High-Rent Concentrator',
      themeColor: Color(0xFF8B5CF6),
    ),

    // --- JAPAN (Chome & Machi Hierarchy) ---
    SovereignAIDelegate(
      id: 'ai_jp_shinjuku',
      name: 'Daiki Shimizu',
      title: 'Metropolitan High-Rise Tycoon',
      country: 'Japan',
      countryCode: 'JPN',
      flag: '🇯🇵',
      adminLevel1: 'Tokyo Metropolis',
      adminLevel2: 'Shinjuku Special Ward',
      localDistrict: 'Kabukicho 1-Chome',
      mmr: 1055,
      rankTier: 'Novice Associate III',
      strategyProfile: 'Urban Landlord Expansionist',
      themeColor: Color(0xFFEC4899),
    ),
    SovereignAIDelegate(
      id: 'ai_jp_ginza',
      name: 'Kaori Takahashi',
      title: 'Prime Commercial Arbitrageur',
      country: 'Japan',
      countryCode: 'JPN',
      flag: '🇯🇵',
      adminLevel1: 'Tokyo Metropolis',
      adminLevel2: 'Chuo Special Ward',
      localDistrict: 'Ginza 4-Chome',
      mmr: 1075,
      rankTier: 'Silver Associate I',
      strategyProfile: 'Luxury Corridor Builder',
      themeColor: Color(0xFFF59E0B),
    ),

    // --- GERMANY (Kiez & Stadtteil Hierarchy) ---
    SovereignAIDelegate(
      id: 'ai_de_mitte',
      name: 'Maximilian Weber',
      title: 'Continental Bourse Analyst',
      country: 'Germany',
      countryCode: 'DEU',
      flag: '🇩🇪',
      adminLevel1: 'State of Berlin',
      adminLevel2: 'Bezirk Mitte',
      localDistrict: 'Kiez Unter den Linden',
      mmr: 1030,
      rankTier: 'Novice Associate II',
      strategyProfile: 'Industrial Holding Stabilizer',
      themeColor: Color(0xFFEAB308),
    ),

    // --- UNITED STATES (Neighborhood & District Hierarchy) ---
    SovereignAIDelegate(
      id: 'ai_us_manhattan',
      name: 'Alexander Vance',
      title: 'Wall Street Sovereign Syndicate',
      country: 'USA',
      countryCode: 'USA',
      flag: '🇺🇸',
      adminLevel1: 'New York State',
      adminLevel2: 'Manhattan Borough',
      localDistrict: 'Financial District (Wall St)',
      mmr: 1080,
      rankTier: 'Silver Associate I',
      strategyProfile: 'Global Asset Aggregator',
      themeColor: Color(0xFF3B82F6),
    ),

    // --- UNITED KINGDOM (Ward & Parish Hierarchy) ---
    SovereignAIDelegate(
      id: 'ai_gb_mayfair',
      name: 'Oliver Wright',
      title: 'City & Crown Sovereign Broker',
      country: 'United Kingdom',
      countryCode: 'GBR',
      flag: '🇬🇧',
      adminLevel1: 'Greater London',
      adminLevel2: 'City of Westminster',
      localDistrict: 'Mayfair Ward',
      mmr: 1065,
      rankTier: 'Novice Associate III',
      strategyProfile: 'Institutional Loan Negotiator',
      themeColor: Color(0xFFD4AF37),
    ),

    // --- BRAZIL (Bairro & Distrito Hierarchy) ---
    SovereignAIDelegate(
      id: 'ai_br_paulista',
      name: 'Gabriel Santos',
      title: 'Latin Trade Sovereign',
      country: 'Brazil',
      countryCode: 'BRA',
      flag: '🇧🇷',
      adminLevel1: 'State of São Paulo',
      adminLevel2: 'São Paulo Municipality',
      localDistrict: 'Bairro Jardins & Paulista',
      mmr: 1040,
      rankTier: 'Novice Associate II',
      strategyProfile: 'Bilateral Swap Specialist',
      themeColor: Color(0xFF10B981),
    ),

    // --- SWITZERLAND (Quartier Hierarchy) ---
    SovereignAIDelegate(
      id: 'ai_ch_zurich',
      name: 'Beatrix von Berg',
      title: 'Alpine Vault Custodian',
      country: 'Switzerland',
      countryCode: 'CHE',
      flag: '🇨🇭',
      adminLevel1: 'Canton of Zürich',
      adminLevel2: 'Kreis 1 Altstadt',
      localDistrict: 'Quartier City-Paradeplatz',
      mmr: 1090,
      rankTier: 'Silver Associate II',
      strategyProfile: 'High-Reserve Safe Play',
      themeColor: Color(0xFFF3E5AB),
    ),

    // --- SOUTH AFRICA (Suburb & Metropolitan Ward) ---
    SovereignAIDelegate(
      id: 'ai_za_sandton',
      name: 'Kagiso Ndlovu',
      title: 'Gold Ridge Syndicate',
      country: 'South Africa',
      countryCode: 'ZAF',
      flag: '🇿🇦',
      adminLevel1: 'Gauteng Province',
      adminLevel2: 'City of Johannesburg',
      localDistrict: 'Sandton Central Ward',
      mmr: 1035,
      rankTier: 'Novice Associate II',
      strategyProfile: 'High-Stakes Auction Bidding',
      themeColor: Color(0xFFF97316),
    ),
  ];

  static List<SovereignAIDelegate> getRandomOpponents(int count, {String? excludeCountry}) {
    final pool = delegates.where((d) => excludeCountry == null || d.country != excludeCountry).toList();
    pool.shuffle();
    return pool.take(count).toList();
  }
}
