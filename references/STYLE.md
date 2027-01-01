# pks-clips Look Book — Rick-Style 3D World + `ik_bean.js`

> **Single source of visual truth** (replacing the legacy flat-2D halftone comic-print look book). Visual references: [`docs/heroes.jpg`](../docs/heroes.jpg), [`docs/detail.jpg`](../docs/detail.jpg), [`docs/worlds.jpg`](../docs/worlds.jpg), [`docs/rich.jpg`](../docs/rich.jpg), [`docs/rail-frames.jpg`](../docs/rail-frames.jpg), and `references/frames/`.

## Characters (`engine/kit/winklore/ik_bean.js` — LOCKED DEFAULT)
- **Head shape (NOT a perfect circle or smooth oval!):** wide, hand-drawn **organic slightly imperfect bean/pillow contour** (`headShape: 'bean'` = `1.14 × 0.86 × 0.72`, `'square'` = `1.20 × 0.85 × 0.72`, `'big'` = `1.24 × 0.94 × 0.78`) with subtle **seeded low-order pencil wobble** (`style.headSeed`, flattened chin, slight cheek asymmetry) and matching ink outline shell `#321D26`.
- **Eyes & expressions:** clean solid dark ovals/slits with strong acting brows, minimal mouths, no nose/ears. Instant `1 f` expression swaps on stressed words; `2–3 f` `'blink'` pass before big shifts; 4-step anger (`deadpan/sad` → `angry` → `mouth: 'grit'` → `#A464D0` purple / `#E85850` red + `headScale: 1.08` + ear steam!).
- **Wardrobe & hair:** 9 cylinder-wrapped outfits (`hoodie`, `suit`, `apron`, `vest`, `tunic`, `scarf_sweater`, `overalls`, `coat`, `stripes`) + 8 3D lathed hats/hair (`tophat`, `chef`, `cap`, `bun`, `pompadour`, `bowler`, `straw`, `beanie`) trimmed `<= 0.43π` above eyes so **both eyes & brows stay 100% unobstructed**.
- **Cast size:** `7–9+` distinct silhouettes per film with varied body widths (`0.84` skinny → `1.32` giant). Uniformed clones ONLY for armies/guards (distinct faces on foreground pairs).
- **Acting & walks:** `3–6 f` crisp snaps into `12–30+ f` holds; `walkPose3D('front'|'side'|'back', t, turn)`; `gulpPose()` (`hRy = 2.34` at mouth); `photoPose()` (`hRy = 2.48` at eye height); `checkNoMoonwalk()`; `assertClearOfBoxes()` (`>= 0.65 m` outside cars/walls/gates).

## 3D World & Materials
- **Real GLTF assets first** from `models/files/` (see `MODEL_SOURCING_POLICY.md`): animated vehicles (`sedan`, `suv`, `sports_car`, `pickup_truck`, `delivery_van`, `airplane`, `steam_locomotive`, `diesel_locomotive`, `bullet_train`, `vw_golf_gti_1992`), Poly Haven rocks/trees/ferns/barrels/carts. **NEVER** stacked-box cars or flat cylinder cans.
- **Nature & atmosphere (`living_world.js` + `botanicals.js`):** smooth `128×28` FBM-ridged mountains w/ slope-based rock & snow strata, soft feathered cumulus clouds, articulated 2-segment flapping birds, L-system trees w/ veined alpha-cut leaves & 5-petal blossoms, wind particles, soft contact shadows.
- **Lighting:** physical Three.js sunlight + sky hemisphere fill + soft shadows (`light_fit.js`), atmospheric fog, Neutral tone mapping; NO halftone dots on the world!

## Camera & Word-to-Visual Sync (`WORD_TO_VISUAL_AND_WALK_LAW.md`)
- **SHOW EXACTLY WHAT THE VOICE SAYS (`±2 f`)** — never cut to an unrelated reaction face over an object/event line.
- **Speed targets (`camera.py`):** hook push `+20–28%` in `0.6–1.2 s` (first cut `f18–f40`), `2–5 f` zoom-hits on action verbs, macro close-ups on tiny props (coin, paper, latch, bill slot, cash box), `18–35°` sweeps on reveals, curved sunset/finale orbit. Targets: **`still <= 15%`, `drive >= 30%`, `sweep >= 12%`, `breaks >= 15/min`, `calm <= 8%`, `45–58 s` total**.
- **Subtitles:** crisp bold white centered lower-third word captions with dark plum outline (`#321D26`), never over faces.

## Sound
- Original synthesized score per film (`audio/instruments.py`, `music.py`, distinct key/tempo/genre from last film) + frame-locked SFX (`audio/sfx_lib.py`).
- Final mix via `audio/mix.py`: voice `-15 LUFS`, music `-26 LUFS`, SFX `-28 LUFS`.
