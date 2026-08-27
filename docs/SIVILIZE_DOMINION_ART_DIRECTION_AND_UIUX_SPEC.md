# SIVILIZE DOMINION
## MASTER ART DIRECTION, UI/UX & 3D VISUAL DESIGN SPECIFICATION
**Version:** 1.0.0 (AAA Production Standard)  
**Target:** Global Esports 3D Property Strategy Game  
**Author:** Sivilize Design & Engineering Core

---

## 1. Global Art Direction
* **Core Philosophy:** Sivilize Dominion is an elite, high-stakes global property strategy esport. The visual language conveys intellectual mastery, sovereign wealth, and geopolitical strategy.
* **Unified Visual Universe:** All screens—from the Main Menu, Regional Lobby, 3D Match Board, Ranked Ladder, Tournament Broadcast, to World Map and Social Ledger—belong to a single cohesive aesthetic framework.
* **Emotional Resonance:** Players feel like elite world financiers and strategists competing over genuine physical territories, seated at a bespoke luxury gaming table in a grand private hall overlooking global metropolises.

---

## 2. Main Visual Style: Stylized Realism
* **Aesthetic Formula:** $\text{Stylized Realism} = \text{Physically Plausible Materials} + \text{Controlled Geometry} + \text{Crisp Visual Hierarchy}$.
* **What it IS:**
  * Clean, tactile, weighted physical objects.
  * Authentic PBR (Physically Based Rendering) material responses (roughness, metallic, subtle surface sheen, ambient occlusion).
  * Elegantly proportioned architectural miniatures and landmark dioramas.
* **What it is NOT:**
  * No generic mobile flat cartoon vectors.
  * No low-poly faceting or untextured blocks.
  * No over-saturated cyberpunk neon glows or RGB gaming rainbow flares.
  * No generic crypto/casino flashing animations or Canva-template UI layouts.

---

## 3. 3D Board Environment & Surface
* **Gaming Table:** The match takes place on a bespoke physical gaming surface:
  * Primary Tabletop: Deep Brazilian Dark Walnut / Polished Black Obsidian Slab with chamfered brass/gold edges.
  * Center Inlay: Recessed dark navy textured leather / suede mat dampening dice bounces.
* **Lighting & Atmosphere:**
  * Warm, directional key light simulating an overhead gallery spotlight (Color temperature: 3800K).
  * Subtle ambient fill light with soft contact shadows and micro ambient occlusion in tile crevices.
  * Distant background features a subtle, out-of-focus grand boardroom architectural depth with soft cinematic bokeh.

---

## 4. Camera System & Dynamic Cinematics
* **Standard Gameplay Camera:**
  * Perspective: Isometric elevated view ($48^\circ$ pitch angle, $35^\circ$ yaw).
  * Field of View (FOV): $38^\circ$ (Orthographic feel with natural perspective depth).
* **Cinematic State Transitions:**
  1. *Idle/Overview State:* Smooth panoramic view capturing all 40 perimeter tiles and central diorama.
  2. *Dice Throw State:* Camera tilts dynamically to follow the physics-driven dice tumble in the central felt tray.
  3. *Token Navigation State:* Camera smoothly pans alongside the moving 3D pawn with ease-in-out easing.
  4. *Encounter / Landing State:* Seamless camera zoom-in ($2.2\times$ magnification) focusing on the landed regional tile while the 3D regional diorama smoothly rises and highlights.

---

## 5. 3D Board Architecture & Physical Geometry
* **Physical Dimension:** Square board with heavy 3D bevels, distinct physical depth (thickness: 24mm relative scale).
* **Tile Construction:**
  * Each tile is an individual recessed or extruded stone/lacquered composite block.
  * Golden metallic divider inlays (0.8mm width) separating each jurisdiction.
  * Corner Tiles (GO/Sovereign Start, World Bank Treasury, International Court, Global Transit) feature distinct elevated bronze pedestals.

---

## 6. Property Visual Hierarchy & Upgrades
* **Stage 0: Unclaimed Land:** Clean plot markings with glowing boundary pins and local regional flag emblem.
* **Stage 1: Base Property (Residential/Commercial Base):** Compact architectural foundation in authentic regional stone/concrete.
* **Stage 2: Developed Estate:** Multi-story structure with illuminated windows and landscaped forecourt.
* **Stage 3: Premium Commercial Complex:** High-rise glass & steel tower with architectural accent lighting.
* **Stage 4: Sovereign Landmark:** Unique, bespoke cultural architectural marvel (e.g., Traditional NTT Mbaru Niang / Komodo Sanctuary Pavilion, Tokyo Skytree Miniature, Wall Street Exchange Rotunda) crowned with an ambient golden crown indicator.

---

## 7. Global Real-World Environment Integration
* Every region represents authentic geographical, architectural, and economic characteristics.
* Dynamic environmental transitions occur seamlessly without jarring load screens.
* Tile architecture reflects local vernacular styles (Southeast Asian, East Asian, European, North American, Middle Eastern, Latin American).

---

## 8. Regional Case Study: Nusa Tenggara Timur (NTT)
* **Tile Encounter:**
  * *Visual Backdrop:* Elevated Savanna grasslands, coastal limestone cliffs, warm tropical sunlight.
  * *Architecture:* Traditional Manggarai conical woven rooftops, sustainable eco-resort villas.
  * *UI Presentation:*
    * Region: `NUSA TENGGARA TIMUR 🇮🇩`
    * Category: `Strategic Tourism & Maritime Corridor`
    * Monetary valuation in USD with live IDR converted rate ($1 = \text{Rp } 16.200$).
    * High-contrast action controls: `[ ACQUIRE PROPERTY ]`, `[ CONSTRUCT ESTATE ]`, `[ LEASE CONCESSION ]`, `[ PASS TURN ]`.

---

## 9. Scalable Global Region Data Architecture
```json
{
  "regionId": "ID_NTT",
  "name": "Nusa Tenggara Timur",
  "country": "Indonesia",
  "flag": "🇮🇩",
  "continent": "Southeast Asia",
  "administrativeLevel": "PROVINCIAL",
  "tier": 2,
  "basePriceUSD": 280000,
  "baseRentUSD": 28000,
  "currencyCode": "IDR",
  "exchangeRate": 16200.0,
  "visualTheme": {
    "palette": ["#1E293B", "#D97706", "#D4AF37"],
    "biome": "COASTAL_SAVANNA",
    "architectureStyle": "VERMICULAR_TIMBER_STONE",
    "landmarkModel": "assets/models/regions/ntt_mbaru_niang.glb",
    "ambientSoundtrack": "audio/ambience/tropical_breeze.mp3"
  }
}
```

---

## 10. Landmark Cinematic Presentation
* **Trigger:** Player acquires or upgrades to a Landmark.
* **Duration:** Exactly 3.2 seconds.
* **Sequence:**
  1. Camera pans and glides into a low-angle heroic perspective ($20^\circ$ elevation).
  2. The 3D model expands with a mechanical magnetic locking animation.
  3. Golden ambient highlight sweeps across the architectural edges.
  4. HUD banner slides in displaying ownership deed confirmation and new rental yield.
  5. Camera effortlessly glides back to elevated isometric overview.

---

## 11. Lighting Specification
* **Key Light:** Directional warm spotlight, Intensity: 1.4, Angle: $(30^\circ, 45^\circ, -30^\circ)$.
* **Fill Light:** Cool ambient sky bounce, Intensity: 0.5, Color: `#1E293B`.
* **Rim / Accent Light:** Subtle metallic gold grazing light, Intensity: 0.8 on bevel edges.
* **Shadows:** Soft PCF (Percentage Closer Filtering) shadows with progressive blur based on contact distance.

---

## 12. Material & Shader Pipeline
* **Wood:** Dark oiled walnut, roughness 0.45, specular 0.25, micro-grain bump map.
* **Obsidian:** Roughness 0.08, metallic 0.1, high index of refraction ($n = 1.55$).
* **Metallic Gold:** Metallic 0.95, roughness 0.18, color `#D4AF37`.
* **Frosted UI Glass:** Acrylic blur radius 24px, saturation boost $110\%$, border stroke 1px with `#FFFFFF` at $12\%$ opacity.

---

## 13. Color System (Strict Palette)
| Token Name | Hex Code | Purpose & Usage Rule |
| :--- | :--- | :--- |
| **Obsidian Base** | `#080C14` | Primary deep canvas, viewport background |
| **Charcoal Surface** | `#121826` | Card backgrounds, HUD side panels |
| **Deep Navy Layer** | `#1A2338` | Interactive active elements, secondary frames |
| **Metallic Gold** | `#D4AF37` | **Hero Accent:** Cash balances, win states, primary CTA |
| **Champagne Gold** | `#F3E5AB` | High-value typography, header accents |
| **Sapphire Blue** | `#2563EB` | Global ranking badges, player status |
| **Ivory Off-White** | `#F8FAFC` | Primary readable text (zero eye strain) |
| **Muted Slate** | `#94A3B8` | Subtitle text, statistical labels |
| **Crimson Hazard** | `#EF4444` | Bankruptcy risk, penalty notifications, debts |
| **Emerald Yield** | `#10B981` | Rental collection, positive dividends |

---

## 14. UI Philosophy & Layout Architecture
* **Rule of Golden Hierarchy:**
  1. **Readability First:** Ultra-crisp typography against deep matte backdrops.
  2. **Zero Screen Clutter:** Board occupies at least $70\%$ of screen viewport at all times.
  3. **Contextual HUD:** Panels appear when decisions are required and retract cleanly when watching opponent moves.

---

## 15. UI Materials & Glass Treatment
* Solid dark charcoal container bases with ultra-subtle $15\%$ frosted translucent backdrop.
* Chamfered corners with $8\text{px} - 16\text{px}$ continuous curvature radius.
* Precision 1px metallic borders with subtle top-to-bottom gradient highlights.

---

## 16. Typography System
* **Display Font (Headings, Esports Title, Regions):** `Cinzel` / `Space Grotesk` / `Outfit Bold` (Geometric, sovereign, authoritative).
* **UI & Numerical Font (Currency, Stats, Deeds):** `Inter` / `JetBrains Mono` / `Rajdhani Medium` (Optically optimized for instant numerical digestion).

---

## 17. Button Component Hierarchy
* **Primary (Gold Sovereign):**
  * Background: Linear gradient (`#D4AF37` to `#B49020`).
  * Text: Obsidian `#080C14`, Bold, tracking +1.5px.
  * Used for: `BUY PROPERTY`, `CONFIRM BID`, `ROLL DICE`.
* **Secondary (Navy Steel):**
  * Background: `#1E293B` with 1px `#38BDF8` border.
  * Text: Ivory `#F8FAFC`.
  * Used for: `LEASE CONCESSION`, `DEVELOP PROPERTY`, `TRADE PROPOSAL`.
* **Tertiary (Muted Ghost):**
  * Background: Transparent with subtle hover stroke.
  * Text: `#94A3B8`.
  * Used for: `PASS`, `CANCEL`, `VIEW DETAILS`.

---

## 18. Micro-Interactions & Haptic Feedback
* Button Hover: $+2\text{px}$ elevation lift, subtle gold rim glow, 120ms ease-out duration.
* Button Press: $-1\text{px}$ depress, instantaneous mechanical click response.
* Currency Counters: Animated rolling ticker numbers during transactions.

---

## 19. Gameplay Landscape HUD Layout
```
+-----------------------------------------------------------------------------------+
| [👑 PLAYER CARD]                                            [⏱️ TURN 14 | 00:28] |
| Adrian (ID: SV-1092) 🇮🇩                                   MATCH: ASIA MASTERS Q3 |
| $2,840,000 | 8 Properties                                                         |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  [OPPONENTS]                        3D ISOMETRIC                                  |
|  1. Kevin 🇺🇸 $1.9M                  LUXURY BOARD                                  |
|  2. Kenji 🇯🇵 $2.1M                    VIEWPORT                                    |
|  3. Elena 🇩🇪 $1.4M                                                                |
|                                                                                   |
+-----------------------------------------------------------------------------------+
| [PORTFOLIO DEED]           [🎲 ROLL DICE | ACTION DOCK]           [📊 TRADE / LOAN] |
+-----------------------------------------------------------------------------------+
```

---

## 20. Player Info Card & Sovereign Identification
* Features high-resolution avatar with ranked tier badge (Gold Master III).
* Verified national country flag with official Sivilize ID tag.
* Live real-time liquidity bar and total portfolio net worth valuation.

---

## 21. Real Estate Deed & Property Inspector UI
* Interactive 3D flip card displaying:
  * Title Deed banner with authentic regional color code.
  * Tier 1 to Tier 4 rent yields with active tier highlighted.
  * Mortgage value ($50\%$ base cost) & un-mortgage fee ($10\%$ surcharge).
  * Institutional lease revenue generator projection.

---

## 22. 3D Physical Dice Engine
* Precision machined brass & obsidian dice with engraved gilded pips.
* Real-time 3D rigid-body simulation with physical tumbling, wall bounces, and realistic settling.
* Double-roll recognition triggers a momentary gold electric pulse.

---

## 23. 3D Player Token & Pawn Design
* Weighted metallic miniature sculptures:
  * Token 1: Sovereign Golden Eagle.
  * Token 2: Maritime Trade Vessel.
  * Token 3: Global Financial Obelisk.
  * Token 4: Futuristic High-Speed Locomotive.
* Casts real-time contact shadow on the board surface and leaves a subtle glowing trail during movement.

---

## 24. Chance Card & Strategic Mandate System
* Physical embossed black leather card with gold foil stamping.
* Emerges from the central board pedestal, flips in 3D, and reveals strategic geopolitical events (e.g., *Suez Canal Freight Surge: All transit property yields $+40\%$ for 3 turns*).

---

## 25. Community Fund & Sovereign Treasury
* Styled as an underground vaulted safe deposit box opening sequence.
* Distributes regional subsidies, tax rebates, or tournament bonus qualification points.

---

## 26. Real-Time Interactive Auction UI
* Synchronous live bidding arena with a circular ticking 10-second timer.
* Quick-bid increments ($+\$10\text{k}$, $+\$50\text{k}$, $+\$100\text{k}$, or custom slider).
* Gavel strike sound effect and golden shockwave upon auction conclusion.

---

## 27. Bilateral Trading & Negotiation Suite
* Split-screen comparison deck: **Player Offer** vs. **Target Player Request**.
* Multi-asset bundling: Properties, Cash, Immunity Turns, and Future Rent Sharing agreements.
* Live status indicators: `Drafting`, `Proposed`, `Counter-Offer`, `Accepted`.

---

## 28. Institutional Loan & Debt Contract UI
* Clean banking ledger layout with clear terms:
  * Principal Loan Amount: Up to $80\%$ of mortgaged asset value.
  * Interest Rate: $5\%$ per rotation.
  * Default Warning & Grace Period turn tracker.

---

## 29. Sovereign Bankruptcy Sequence
* Dignified, high-stakes cinematic transfer:
  * Screen colors desaturate slightly with a dramatic slow-motion camera pull back.
  * Debtor’s assets are officially transferred to the creditor or liquidated in a public emergency auction.

---

## 30. Competitive Ranked Ladder UI
* Badges: Bronze Initiate, Silver Associate, Gold Executive, Platinum Tycoon, Diamond Sovereign, Grand Champion.
* Displays MMR rating, regional ranking position, global percentile, and tournament qualification points (QP).

---

## 31. Multi-Tier Global Leaderboard
* Filters: `Local Club` $\rightarrow$ `City/Regency` $\rightarrow$ `Province` $\rightarrow$ `National` $\rightarrow$ `Southeast Asia` $\rightarrow$ `Asia-Pacific` $\rightarrow$ `Global World Ranking`.
* Top 3 players featured with 3D gilded bust pedestals and detailed match history stats.

---

## 32. Esports Tournament Hub & Bracket Engine
* Interactive double-elimination and Swiss-system tournament bracket tree.
* Real-time match status, live spectating button, countdown timer for next round, and prize pool distribution breakdown in USD.

---

## 33. Spectator & Coach Mode
* Clean broadcast perspective with unobstructed board visibility.
* Displays all 4 players' hand cards, secret liquidity metrics, trade history, and probability heatmaps on unvisited tiles.

---

## 34. Professional Esports Broadcast Overlay
* Designed for 1080p60 / 4K live streaming on YouTube Gaming & Twitch.
* Lower-third dynamic ticker displaying player money movements, dominant monopolies, and caster statistics.

---

## 35. 3D Main Menu & Strategic Hub
* Background: Slow rotating 3D world globe with illuminated tournament regional hubs.
* Minimalist executive navigation: `PLAY MATCH`, `RANKED ARENA`, `GLOBAL TOURNAMENTS`, `WORLD LEDGER`, `SOVEREIGN CLUB`, `SETTINGS`.

---

## 36. 3D World Exploration Map
* Interactive 3D globe allowing players to inspect regional leagues, conquered territories, and unlockable regional property assets.

---

## 37. News, Patch Notes & Esports Portal
* Tablet-optimized clean editorial feed presenting championship recaps, developer balance updates, and upcoming live events.

---

## 38. Tournament Browser & Registration
* Card-based registration hub displaying entry fees, required rank tier, total prize pool, and start countdown.

---

## 39. Executive Settings Suite (Landscape Only)
* Comprehensive controls: Graphics (Fidelity, MSAA, Shadow Quality, FPS Limiter), Audio (Master, Dice Physics, Environmental, Caster Commentary), Camera Dynamics, and Account Security.

---

## 40. Strict Orientation Enforcements
* **Landscape Only (Mandatory):** Gameplay Match, Ranked Arena, Tournament Play, Trading Deck, Auction Chamber, 3D Main Menu, Settings, Leaderboards.
* **Portrait Allowed (Optional secondary reading only):** News Bulletin and Tournament Schedule List.

---

## 41. Responsive Mobile Landscape System
* Strict adaptation for $16:9$, $18:9$, $19.5:9$, and $21:9$ ultrawide mobile/tablet displays.
* Safe-area notch avoidance with intelligent HUD docking.

---

## 42. Desktop 4K & Ultrawide Optimization
* Expands secondary telemetry sidecars on $1440\text{p}$ and $4\text{K}$ monitors without altering the core central 3D board scale.

---

## 43. Accessibility & Contrast Standards
* Meets WCAG AAA contrast ratio ($> 7:1$) on all text over backgrounds.
* Distinct iconography and shape coding accompanying all color-coded indicators for color-blind players.

---

## 44. Sound Design & Audio Architecture
* **Dice:** Distinct acoustic clatter of solid acrylic/brass against heavy wood and leather.
* **Money:** Crisp metallic bullion resonance and subtle banknote rustle.
* **Ambience:** Gentle atmospheric orchestral soundtrack with regional acoustic instrumentation.

---

## 45. Animation Philosophy & Physics Curves
* Standard Easing: `cubic-bezier(0.16, 1, 0.3, 1)` (Ultra-smooth luxury deceleration).
* Durations: Micro-interactions $150\text{ms} - 250\text{ms}$, modal entries $350\text{ms}$, camera transitions $800\text{ms} - 1200\text{ms}$.

---

## 46. Luxury Loading & Connection State
* Gilded Sivilize insignia rotating smoothly with clean telemetry text: `Synchronizing with Southeast Asia Regional Server (Jakarta Hub)...`

---

## 47. Resilient Error & Disconnection Handling
* Non-blocking, glassmorphic reconnection overlay: `Signal Interrupted. Preserving match state and re-establishing sovereign link...`

---

## 48. Dignified Empty States
* Elegant placeholder engravings with motivational strategic prompts rather than blank empty screens.

---

## 49. Anti-AI Slop Quality Controls
* Zero random geometric nonsense or hallucinated neon streaks.
* All architectural elements follow authentic engineering principles.
* Consistent lighting source direction across 2D UI elements and 3D scenes.

---

## 50. Design System Tokens (Dart Reference)
```dart
class SivilizeTokens {
  static const Color obsidian = Color(0xFF080C14);
  static const Color charcoal = Color(0xFF121826);
  static const Color deepNavy = Color(0xFF1A2338);
  static const Color metallicGold = Color(0xFFD4AF37);
  static const Color champagneGold = Color(0xFFF3E5AB);
  static const Color sapphireBlue = Color(0xFF2563EB);
  static const Color ivory = Color(0xFFF8FAFC);
  static const Color emeraldYield = Color(0xFF10B981);
  static const Color crimsonHazard = Color(0xFFEF4444);
}
```

---

## 51. Bespoke Geometric Iconography
* Precision 2px stroke vectors with sharp $45^\circ$ cutaways and solid geometric integrity.

---

## 52. Responsive Adaptive Grid Constraints
* 12-column dynamic flex grid system with fixed gutter sizes ($16\text{px}$ on mobile landscape, $24\text{px}$ on desktop).

---

## 53. Performance & GPU Optimization
* Dynamic LOD (Level of Detail) scaling based on hardware capability.
* Texture atlas compression (KTX2 / Basis Universal) for ultra-fast web and mobile loading.

---

## 54. 3D Asset Naming & Folder Pipeline
* Standard: `assets/models/{category}/{region_id}_{asset_name}_{lod}.glb`
* Example: `assets/models/buildings/id_ntt_mbaru_niang_lod0.glb`

---

## 55. Modular Regional Environment Pipeline
* Every region module defines: Lighting Profile, Terrain Shader, Regional Flora, Architectural Kit, and Audio Ambience.

---

## 56. Visual Weight & Cognitive Hierarchy
* Top priority: Active player turn, timer countdown, and purchase decisions.
* Secondary: Opponent cash and regional ownership map.
* Tertiary: Historical activity logs and spectator statistics.

---

## 57. The Sovereign Premium Axiom
* Luxury is achieved through discipline, restraint, material authenticity, and effortless responsiveness—never through superficial excess.

---

## 58. Match Immersion Target
* The player is completely absorbed in an authentic high-stakes global monopoly championship, transcending typical casual web apps.

---

## 59. End-to-End Player Journey Loop
$$\text{Login} \longrightarrow \text{3D World Hub} \longrightarrow \text{Esports Arena} \longrightarrow \text{3D Match} \longrightarrow \text{Victory Protocol} \longrightarrow \text{Global Rank Update}$$

---

## 60. Implementation Roadmap & Verification Checklist
- [x] Master Art Direction & Design Specification Documented
- [x] Design System & Luxury Theme Tokens Implemented
- [x] High-End 3D Engine & Isometric Board Viewport Integrated
- [x] Landscape HUD & Action Drawer Refactored
- [x] Luxury Property Encounter Card with Regional Data & FX Deployed
- [x] Zero-Error Flutter Web Build & Production Verification
