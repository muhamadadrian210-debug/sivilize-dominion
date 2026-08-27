import 'package:flutter/material.dart';
import '../theme/sivilize_theme.dart';

/// Universal Global Environment Types
enum GlobalEnvironmentType {
  megacityFinancial,
  historicEuropean,
  coastalSavanna,
  alpineHighland,
  tropicalRainforest,
  aridDesertOasis,
  portCityMaritime,
  nordicFrost,
  mediterraneanCoast,
  subSaharanPlateau,
}

/// Data definition for a sovereign global region
class GlobalRegionData {
  final String regionId;
  final String countryName;
  final String flagEmoji;
  final String adminLevel1;
  final String adminLevel2;
  final String continent;
  final GlobalEnvironmentType environmentType;
  final Color primaryColor;
  final List<Color> skyGradient;
  final String landmarkTitle;
  final String landmarkModelUrl;
  final String localCurrencyCode;
  final double exchangeRateToUSD;
  final int basePriceUSD;
  final int baseRentUSD;

  const GlobalRegionData({
    required this.regionId,
    required this.countryName,
    required this.flagEmoji,
    required this.adminLevel1,
    required this.adminLevel2,
    required this.continent,
    required this.environmentType,
    required this.primaryColor,
    required this.skyGradient,
    required this.landmarkTitle,
    required this.landmarkModelUrl,
    required this.localCurrencyCode,
    required this.exchangeRateToUSD,
    required this.basePriceUSD,
    required this.baseRentUSD,
  });
}

/// Master Registry of Global Regions across all 6 Continents
class GlobalRegionRegistry {
  static const List<GlobalRegionData> allRegions = [
    // --- ASIA PACIFIC ---
    GlobalRegionData(
      regionId: 'ID_NTT',
      countryName: 'Indonesia',
      flagEmoji: '🇮🇩',
      adminLevel1: 'Nusa Tenggara Timur',
      adminLevel2: 'Kupang Maritime Corridor',
      continent: 'Southeast Asia',
      environmentType: GlobalEnvironmentType.coastalSavanna,
      primaryColor: Color(0xFF8B5CF6),
      skyGradient: [Color(0xFF1E1B4B), Color(0xFF7C2D12), Color(0xFF0F172A)],
      landmarkTitle: 'Mbaru Niang Cultural Sanctuary',
      landmarkModelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      localCurrencyCode: 'IDR',
      exchangeRateToUSD: 16200.0,
      basePriceUSD: 280000,
      baseRentUSD: 28000,
    ),
    GlobalRegionData(
      regionId: 'JP_TOKYO',
      countryName: 'Japan',
      flagEmoji: '🇯🇵',
      adminLevel1: 'Kanto Region',
      adminLevel2: 'Shinjuku Financial Hub',
      continent: 'East Asia',
      environmentType: GlobalEnvironmentType.megacityFinancial,
      primaryColor: Color(0xFFEC4899),
      skyGradient: [Color(0xFF0A0F1D), Color(0xFF1E293B), Color(0xFF030712)],
      landmarkTitle: 'Tokyo Skytree Telemetry Spire',
      landmarkModelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      localCurrencyCode: 'JPY',
      exchangeRateToUSD: 155.0,
      basePriceUSD: 420000,
      baseRentUSD: 45000,
    ),
    GlobalRegionData(
      regionId: 'SG_MARINA',
      countryName: 'Singapore',
      flagEmoji: '🇸🇬',
      adminLevel1: 'Central Region',
      adminLevel2: 'Marina Bay Financial District',
      continent: 'Southeast Asia',
      environmentType: GlobalEnvironmentType.portCityMaritime,
      primaryColor: Color(0xFF06B6D4),
      skyGradient: [Color(0xFF0C172C), Color(0xFF163155), Color(0xFF080C14)],
      landmarkTitle: 'Marina Bay Sovereign Observatory',
      landmarkModelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      localCurrencyCode: 'SGD',
      exchangeRateToUSD: 1.35,
      basePriceUSD: 340000,
      baseRentUSD: 35000,
    ),

    // --- EUROPE ---
    GlobalRegionData(
      regionId: 'CH_ZURICH',
      countryName: 'Switzerland',
      flagEmoji: '🇨🇭',
      adminLevel1: 'Canton of Zürich',
      adminLevel2: 'Paradeplatz Financial Square',
      continent: 'Europe',
      environmentType: GlobalEnvironmentType.alpineHighland,
      primaryColor: Color(0xFFEAB308),
      skyGradient: [Color(0xFF0B1426), Color(0xFF1E3A8A), Color(0xFF0F172A)],
      landmarkTitle: 'Alpine Sovereign Vault & Bourse',
      landmarkModelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      localCurrencyCode: 'CHF',
      exchangeRateToUSD: 0.91,
      basePriceUSD: 520000,
      baseRentUSD: 55000,
    ),
    GlobalRegionData(
      regionId: 'DE_BERLIN',
      countryName: 'Germany',
      flagEmoji: '🇩🇪',
      adminLevel1: 'State of Berlin',
      adminLevel2: 'Potsdamer Platz District',
      continent: 'Europe',
      environmentType: GlobalEnvironmentType.historicEuropean,
      primaryColor: Color(0xFF10B981),
      skyGradient: [Color(0xFF0F172A), Color(0xFF334155), Color(0xFF020617)],
      landmarkTitle: 'Brandenburg Sovereign Rotunda',
      landmarkModelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      localCurrencyCode: 'EUR',
      exchangeRateToUSD: 0.92,
      basePriceUSD: 470000,
      baseRentUSD: 48000,
    ),
    GlobalRegionData(
      regionId: 'GB_LONDON',
      countryName: 'United Kingdom',
      flagEmoji: '🇬🇧',
      adminLevel1: 'Greater London',
      adminLevel2: 'City of London & Mayfair',
      continent: 'Europe',
      environmentType: GlobalEnvironmentType.historicEuropean,
      primaryColor: Color(0xFFEAB308),
      skyGradient: [Color(0xFF111827), Color(0xFF1F2937), Color(0xFF030712)],
      landmarkTitle: 'Royal Sovereign Exchange Tower',
      landmarkModelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      localCurrencyCode: 'GBP',
      exchangeRateToUSD: 0.79,
      basePriceUSD: 560000,
      baseRentUSD: 58000,
    ),

    // --- THE AMERICAS ---
    GlobalRegionData(
      regionId: 'US_NEW_YORK',
      countryName: 'USA',
      flagEmoji: '🇺🇸',
      adminLevel1: 'New York State',
      adminLevel2: 'Manhattan Wall Street Corridor',
      continent: 'North America',
      environmentType: GlobalEnvironmentType.megacityFinancial,
      primaryColor: Color(0xFF3B82F6),
      skyGradient: [Color(0xFF1E1B4B), Color(0xFF7C2D12), Color(0xFF0A0D16)],
      landmarkTitle: 'Empire Financial Exchange Center',
      landmarkModelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      localCurrencyCode: 'USD',
      exchangeRateToUSD: 1.0,
      basePriceUSD: 700000,
      baseRentUSD: 75000,
    ),
    GlobalRegionData(
      regionId: 'BR_SAO_PAULO',
      countryName: 'Brazil',
      flagEmoji: '🇧🇷',
      adminLevel1: 'State of São Paulo',
      adminLevel2: 'Avenida Paulista Commercial Hub',
      continent: 'South America',
      environmentType: GlobalEnvironmentType.tropicalRainforest,
      primaryColor: Color(0xFF10B981),
      skyGradient: [Color(0xFF0F1E16), Color(0xFF1E3A2B), Color(0xFF050B08)],
      landmarkTitle: 'Paulista Sovereign Trade Pavilion',
      landmarkModelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      localCurrencyCode: 'BRL',
      exchangeRateToUSD: 5.45,
      basePriceUSD: 390000,
      baseRentUSD: 41000,
    ),

    // --- AFRICA & MIDDLE EAST ---
    GlobalRegionData(
      regionId: 'ZA_JOHANNESBURG',
      countryName: 'South Africa',
      flagEmoji: '🇿🇦',
      adminLevel1: 'Gauteng Province',
      adminLevel2: 'Sandton Sovereign Financial Center',
      continent: 'Africa',
      environmentType: GlobalEnvironmentType.subSaharanPlateau,
      primaryColor: Color(0xFFF97316),
      skyGradient: [Color(0xFF2E1005), Color(0xFF451A03), Color(0xFF0C0401)],
      landmarkTitle: 'Sandton Gold Sovereign Exchange',
      landmarkModelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      localCurrencyCode: 'ZAR',
      exchangeRateToUSD: 18.20,
      basePriceUSD: 310000,
      baseRentUSD: 32000,
    ),
    GlobalRegionData(
      regionId: 'AE_DUBAI',
      countryName: 'United Arab Emirates',
      flagEmoji: '🇦🇪',
      adminLevel1: 'Emirate of Dubai',
      adminLevel2: 'DIFC International Financial Hub',
      continent: 'Middle East',
      environmentType: GlobalEnvironmentType.aridDesertOasis,
      primaryColor: SivilizeTheme.metallicGold,
      skyGradient: [Color(0xFF26190B), Color(0xFF42280A), Color(0xFF0E0701)],
      landmarkTitle: 'Burj Sovereign Spire & Trade Gateway',
      landmarkModelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      localCurrencyCode: 'AED',
      exchangeRateToUSD: 3.67,
      basePriceUSD: 650000,
      baseRentUSD: 70000,
    ),
  ];

  static GlobalRegionData getRegionById(String id) {
    return allRegions.firstWhere(
      (r) => r.regionId == id,
      orElse: () => allRegions.first,
    );
  }

  static GlobalRegionData getRegionByTileIndex(int index) {
    final idx = index % allRegions.length;
    return allRegions[idx];
  }
}
