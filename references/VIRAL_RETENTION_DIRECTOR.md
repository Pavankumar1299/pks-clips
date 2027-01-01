# Viral Retention Director Gate (Mandatory for ALL Upcoming Videos)

Distilled directly from the measured reference videos (`camera_and_cuts.md`, `acting_and_poses.md`, `STYLE_BLUEPRINT.md`). **Never ship a slow, empty, bare-sky video that viewers swipe past.** Every new video MUST satisfy all 5 pillars below before rendering the final MP4.

---

## 1. Living World Minimum Bar (NO Empty Skies or Smooth Green Spheres!)
Use `engine/kit/winklore/living_world.js` on **every exterior scene** (and visible through windows on interiors):
- **Clouds:** `buildPaintedClouds()` — multi-puff sunlit cumulus clouds (warm tops, cool indigo/lavender bellies) gently drifting in `update(t)`. Never a flat gradient sky.
- **Mountains / Horizon:** `buildRidgedMountains()` — multi-layer FBM-displaced jagged mountain ridges with atmospheric haze/snowcaps fading by distance. **NEVER smooth `SphereGeometry` hills!**
- **Ambient Life:** `buildFlockingBirds()` — articulated flapping wings gliding across the sky in curved paths.
- **Background Depth Props:** `buildWindmillTower()`, `buildWaterTower()`, distant rooftops, utility poles with sagging `makeCatenaryRope` wires, crates, ladders, carts, streetlamps, or crowd extras so **every angle of the horizon looks inhabited**.
- **Atmosphere in Every Shot:** `buildAmbientParticles()` — sunlit dust motes, sparkling frost crystals, drifting pollen, or embers moving gently across the light.

---

## 2. Physical VFX Fidelity (NO Hard `BoxGeometry` Sticks for Liquids/Smoke!)
- **Water / Sprinklers / Rain / Splashes:** ALWAYS use `buildWaterSpray()` (feathered radial teardrop droplets widening with distance + soft expanding translucent mist plume cones). **NEVER** render water droplets as rigid white `BoxGeometry` matchsticks!
- **Sparks / Debris / Impacts:** Directional tangent velocity **away from operator**, hot-core-to-ember fade, visible mark/crack left behind for the rest of the scene.
- **Smoke / Steam / Dust:** Layered expanding soft alpha puffs (big events only, never spammed on every footstep).

---

## 3. Fast Viral Camera & Cut Grammar (`camera_and_cuts.md` — Zero Swipes!)
- **Lens:** Wide rectilinear `fov = 87.7°` base (`74°` tight close-up, **`100–113°` fisheye** for 1–3 comedy/force shots!). Stay close and low (`0.6–0.75 × char height`).
- **Hook (0–3 s):**
  - `f0` opens on **lead hero facing camera + story object + active verb, ALREADY MOVING**. Never an empty establishing shot.
  - **FIRST CUT / SCALE JUMP at `0.6–1.3 s` (`f18–f40`)** — jump immediately to an object macro, extreme close-up, or dramatic wide reveal! **2–4 distinct views in the first 3 seconds.**
- **Pacing:** **45–70 visual scale/shot changes per minute** (median beat `0.4–2.5 s`, with `0.4–0.6 s` montage bursts during counting/escalation!). Never stay on one framing/angle for 4–6 s.
- **3 Scales per Beat:** Alternate **Macro/Insert (25%) ↔ Close-Up/Reaction (10–15%) ↔ Medium/Full/Wide (45–50%)** so no two consecutive cuts share the same scale.
- **Zero Dead Camera:** **`still ≤ 8%`!** Every shot is moving (continuous 8–10%/s approach drift, `25–45/min` fast eased pushes, `1–5/vid` whip-pans inside the set, `1–6/vid` **zoom-hits `+14–26%` in 2–5 f** locked to physical contacts!).
- **Foreground Framing:** Place an edge-clipped object `0.3–1.0 m` from the lens (5–20% of frame — fence rail, branch, mug rim, window bar, crate corner) in **≥ 7 of 10 shots** for cinematic 3-layer depth.
- **Loop Ending:** Last frame matches `f0`'s subject, framing, and motion speed for seamless Shorts/Reels replay!

---

## 4. Expressive, Funny, Angry & Forced Acting (`acting_and_poses.md`)
- **Face flips in 1 frame on the spoken word** (`±1 f`), NO slow morphing! Lead changes expression every **12–25 f** (≥ 13 distinct faces: smug rest, `O O` shock eyes 1–3×, cheeky wink to camera, contempt, squinting glare, belly laugh, panic sweat, etc.). Add a 2-frame closed-eye pass before big flips.
- **3-Step Escalating Anger:** (1) contempt (`~40 f`) → (2) wide ring eyes (`~18 f`) → (3) **red anger mark** (`3 f` before brows, lasts `35 f`) + sharp V brows + **`+8%` head pop in `3–4 f`**!
- **Funny / Forced Physical Timing:**
  - Tool strike / force: **wind-up `3–6 f` → hold at top `7–10 f` → slam down in `2 f` → physical hit/effect `±1 f` → recoil & hold `≥ 12 f`**!
  - Object moves **before** the body reacts on sudden hits.
  - **No filler breathing or floaty wobbling** — crisp pose hits held with intent (`2–6 f` in, `7–14 f` hold, `5–12 f` back).
- **Group Chain Reactions (Comedy Gold!):** Neighbors react **staggered `+2–3 f` apart**, sweat drop pops at `+8 f`, and **one clueless neighbor doesn't react at all** (the visual gag!).
- **Laugh:** 3-pose staggered laugh cycle (`~6 f` each, out of phase across group); escalation = one character literally **falls over** (card rotates `17–30°/f`)!
- **One Big Exaggeration per Video:** Centered low-angle push, stillness `6–15 f` → ignition `1–2 f` → hold `20–54 f` (no blink) → anticlimax snap back in `1 f`! Ground cracks / sky reacts / hat pops up for `10–18 f` and rolls!

---

## 5. Pre-Render Viral Retention Check (MANDATORY before final MP4)
Verify every single item before committing to a full encode:
- [ ] **First cut / scale jump** happens before `f40` (`≤ 1.3 s`) with **≥ 3 distinct views in first 3 s**?
- [ ] **Shot / visual beat rate:** `≥ 45 changes/min` (median `0.4–2.5 s`, no dead `4+ s` holds)?
- [ ] **`still% ≤ 8%`** (every shot drifts, pushes, sweeps, whip-pans, or zoom-hits)?
- [ ] **Living world present:** painted clouds + FBM-ridged mountains + flapping birds + ambient particles + horizon props?
- [ ] **No BoxGeometry liquid/smoke sticks:** water uses `buildWaterSpray()` fanning droplets + mist plume?
- [ ] **Acting comedy & force:** at least 1 crisp chain reaction / stagger, 1 wind-up→slam force action, 1 clueless gag / anger escalation / stagger laugh, and 1-frame face swaps synced to Whisper words?
- [ ] **Both earlier gates pass:** `ENGINEERING_REALISM_GATE.md` (tool axis, connected ropes, 0-px prop grip, isolated materials, furnished interiors) + `KEYWORD_ELEMENT_MAP.md` (veined leaves, 5-petal blossoms, instanced pebbles/grass)?
