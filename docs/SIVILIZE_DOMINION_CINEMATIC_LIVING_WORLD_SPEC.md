# SIVILIZE DOMINION
## CINEMATIC ANIMATED BACKGROUND & 3D LIVING WORLD SPECIFICATION
**Version:** 1.0.0 (Living World Standard)  
**System Target:** Global Esports 3D Property Strategy Game  
**Author:** Sivilize Visual Architecture & Technical Art Team

---

## 1. Core Living World Philosophy
* **The Living World Axiom:** A player should never perceive a static image. Even when idling in menus or contemplating a high-stakes trade, the world behind the UI is continuously breathing, shifting, and alive.
* **Inspiration without Imitation:** Incorporating the living environmental principles of modern AAA open-world presentations (slow cloud drift, subtle foliage sway, atmospheric haze, volumetric light shafts, distant vehicular movement, gentle water currents) while strictly maintaining Sivilize Dominion's **Stylized Realism**, **Luxury Strategy**, and **Sovereign Esports Identity**.
* **Subtlety as Law:** All background animations must remain ambient, slow, and respectful of the primary focal point: the 3D property board and tactical decision UI.

---

## 2. Cinematic Camera Movement & Parallax Physics
* **Camera States:**
  1. *Subtle Breathing Loop:* Slow compound sinusoidal orbit ($\text{Amplitude: } 1.5^\circ \text{ pitch}, 2.0^\circ \text{ yaw}$, Cycle: 18 seconds) providing an unhurried, majestic perspective.
  2. *Parallax Response:* Mouse/Pointer or Gyroscopic positional input shifts the Midground by $4\text{px}$ and Background by $1.5\text{px}$, generating natural optical depth without motion sickness.
  3. *Encounter Glide:* Smooth $1.2\text{s}$ cubic-bezier camera glide transitioning from global board overview to regional territory diorama.

---

## 3. Three-Tier Depth Architecture
```
+-------------------------------------------------------------------------+
| [BACKGROUND] Distant Skybox, Volumetric Clouds, Mountain/Ocean Horizon   |
|                                                                         |
| [MIDGROUND]  Regional Architecture, Animated Foliage, Distant Traffic   |
|                                                                         |
| [FOREGROUND] 3D Luxury Walnut/Obsidian Board, Physical Dice, Tokens     |
|                                                                         |
| [UI LAYER]   Glassmorphic HUD, Decision Cards, Tactical Action Dock     |
+-------------------------------------------------------------------------+
```

---

## 4. Scalable Regional Living Biomes

### A. Nusa Tenggara Timur (NTT) — Tropical Savanna & Coastal Cliffs
* **Atmosphere:** Warm golden sunlight (4200K), gentle sea breeze, distant ocean tide reflections.
* **Living Elements:**
  * *Vegetation:* Dry savanna tallgrass waving at $0.4\text{ Hz}$ frequency.
  * *Coast:* Gentle breaking foam on limestone shores with specular light glints.
  * *Architecture:* Traditional Mbaru Niang conical woven structures with warm interior oil lamps.

### B. Tokyo (East Asia) — Shinjuku High-Tech Urban Metropolis
* **Atmosphere:** Deep twilight indigo with architectural edge illumination.
* **Living Elements:**
  * *Skyline:* Distant low-density vehicular light streams on elevated expressways ($15\text{s}$ transit intervals).
  * *Architecture:* Subtle reflections of passing clouds in glass skyscraper facades.
  * *Atmosphere:* Fine city night mist with soft light blooming.

### C. Zurich & Alps (Europe) — Alpine Financial Sovereign Valley
* **Atmosphere:** Crisp morning sunlight, pristine mountain reflections, crystalline air.
* **Living Elements:**
  * *Terrain:* Slow-moving alpine valley mist drifting across limestone riverbeds.
  * *Water:* Limmat river surface ripples reflecting historic stone clock towers.

### D. New York (Americas) — Wall Street Golden Hour
* **Atmosphere:** Dramatic golden hour sunset (3000K), long cast shadows, amber skyline.
* **Living Elements:**
  * *Architecture:* Sun rays piercing through granite high-rise canyons.
  * *Sky:* Slow convective cloud drift across the Hudson Bay horizon.

---

## 5. Time-of-Day Atmospheric Presets
| Preset | Sky Gradient | Key Light Temp | Ambient Shadow | Special Living Effect |
| :--- | :--- | :--- | :--- | :--- |
| **Morning Dawn** | `#0D1527` $\rightarrow$ `#38BDF8` $\rightarrow$ `#FDE68A` | 4800K Cool Sun | `#0F172A` Soft Blue | Rising mountain mist |
| **High Noon** | `#0B1120` $\rightarrow$ `#1E3A8A` $\rightarrow$ `#60A5FA` | 5500K Neutral | `#080C14` Crisp PCF | High-contrast glass speculars |
| **Golden Sunset** | `#1E1B4B` $\rightarrow$ `#7C2D12` $\rightarrow$ `#F59E0B` | 3200K Warm Gold | `#18181B` Deep Amber | Long cinematic bevel shadows |
| **Obsidian Night** | `#030712` $\rightarrow$ `#0B0F19` $\rightarrow$ `#1E293B` | 6500K Moonlight | `#000000` True Matte | Distant city skyline twinkle |

---

## 6. Living Particle Systems (Zero AI-Slop Guidelines)
* **Allowed Natural Particles:**
  * *Sunlight Dust Motes:* Micro-particles drifting slowly upwards in key light beams (Count: 25, Speed: 0.05).
  * *Savanna Grass Pollen & Leaves:* Subtle lateral wind drifts across tropical regions.
  * *Coastal Mist:* Low-lying ocean spray at coastal cliff bases.
  * *Fireflies:* Warm bioluminescent points in rural evening scenes (Max count: 12).
* **Strict Prohibitions:** No random magical sparkles, no glowing geometric floating cubes, no rainbow lasers, no fantasy energy orbs.

---

## 7. Soundscape & Dynamic Acoustic Ambience
* **Adaptive Audio Engine:**
  * Regional wind baseline (filtered white noise with resonant wind chimes).
  * Distant ocean breakers for coastal territories.
  * Subtle urban acoustic hum for metropolitan financial centers.
  * Acoustic volume ducks by $40\%$ during active auction bidding and loan negotiations to preserve cognitive focus.

---

## 8. Technical Architecture & Performance Budget
* **Target:** Solid 60 FPS on WebGL (Flutter Web) and 120 FPS on Native Desktop/Mobile.
* **Shader & Paint Complexity:**
  * Background layers compiled into hardware-accelerated Canvas render passes.
  * Dynamic particle pooling to avoid memory allocation overhead.
  * Automatic downscaling of particle count and shadow resolution on Low/Mobile presets.
