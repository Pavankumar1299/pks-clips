---
name: pks-clips-v6
description: Produce vertical 9:16 3D-world + 2D-card narrated Shorts (1080x1920, 30 fps, Three.js interactive studio + WebM export + audio/voice/subtitle pipeline). Enforces real multi-part 3D architecture, isolated PBR material families, selective visual keywords and HDR bloom, 0-px hand-bound props, stepped human acting, and zero-defect geometry/physics gates.
---

# PKS Clips Studio — Master Production Skill (v6)

This skill is the single source of truth for building viral 9:16 vertical Shorts combining **real, lived-in 3D worlds** with **expressive 2D hand-drawn card characters**. If any older reference file disagrees with a number or rule here, **v6 wins**.

---

## 1. Two Story Tracks (Lock at Stop 1)

Choose one explicit track before writing the script:

| Parameter | Track A: Science / Engineering Fable | Track B: Absurd Payday Comedy (Zero Rivals) |
|---|---|---|
| **Core Pattern** | "Done wrong, wins by physics" (real verified mechanism + rival mocker + cutaway proof) | "Stupidest idea -> everyone laughs -> huge payday & jaw-drop shock" (no rival required) |
| **Duration** | 55 to 65 s | 35 to 47 s |
| **Word Count** | 205 to 235 words (ceiling 245) | 115 to 165 words |
| **Speech Rate** | 3.4 to 3.75 wps (natural connected sentences; constant TTS speed 1.05x to 1.18x, max 1.25x) | 3.5 to 3.65 wps (natural connected sentences; constant TTS speed 1.05x to 1.18x, max 1.25x) |
| **Hook (S1)** | `He + past-tense verb + object + absurd detail`, at most 15 words, visible on frame 0 | Same rule: physical verb + sculpted hero prop moving on frame 0 |
| **Structure Beats** | Hook -> `"You see,"` (< 15%) -> Turn (< 35 w) -> Mockery (< 40%) -> Insist -> False Alarm -> Viewer Question -> Cutaway Mechanism -> Big Exaggeration Climax -> Loop | Hook -> `"You see,"` (< 15%) -> Turn + Group Mockery -> Insist -> False Alarm -> Escalation -> Viewer Question -> Payoff / Mechanism Cutaway -> Big Exaggeration Climax -> Loop |
| **Loop Ending** | Last sentence starts at 91% to 97%, repeats a hook noun, zero moral, dead cut 0.10 to 0.45 s after last word matching frame 0 | Same rule: stunned bystander repeats the hero's frame-0 action at exact frame-0 framing & camera velocity |

### Universal Script Invariants
- Write 3 hook variants in the Blueprint and lock the strongest visual curiosity gap.
- Narrative present from sentence 2 onward (at least 70% of verbs).
- At least 1 in 4 sentences has 8 words or fewer; 4 to 9 connector starts (`But`, `Yet`, `Then`, `So`, `And`, `Still`).
- Zero proper names, zero historical dates, zero spoken calls to action, zero morals.
- Include at least 9 written emotion changes paired with visible world reactions, 1 deadpan non-reactor joke, and 1 Big Exaggeration climax.

---

## 2. Retention Engine, Camera & Framing Rules

1. **Second-0 Rule:** Frame 0 already has camera drift, the lead character facing camera mid-action on a sculpted 3D hero prop, a clear facial expression, a caption, and a frame-0 SFX hit. Never open on an empty set, title card, or fade-in.
2. **Vertical Field of View (Hard Clamp):**
   - Base vertical FOV: `$87.7^\circ$`.
   - Allowed range: `$74^\circ \le \text{fov} \le 113^\circ$` (tight `$74^\circ$`, dramatic wide/macro `$96^\circ$` to `$104^\circ$`, fisheye up to `$113^\circ$`).
   - Never drop below `$70^\circ$` unless explicitly approved as a telephoto override; bring the camera physically closer instead of zooming narrow.
3. **Cut Cadence vs. Scene Transitions:**
   - **Scene/location transitions:** 10 to 18 per minute (hard cuts or 6-frame cross-fades for time/light jumps; separate sets by 200+ m world offsets).
   - **In-place scale/angle jumps:** 40 to 65 per minute (medium -> macro -> wide/overhead/reverse/POV).
   - **First cut / scale jump:** between 0.6 s and 2.4 s (median ~1.0 s).
   - **Max shot hold:** never hold a single camera angle for more than 4.0 s; camera still at most 8% of runtime.
4. **Camera Floor & Occlusion Safety:**
   - Clamp camera height to `$y \ge 1.35\text{ m}$` on macro/pit inserts and `$y \ge 2.40\text{ m}$` on wide/street shots. Never dip underground or clip through geometry.
   - Keep shiny or foreground objects at least 2.0 m from the lens so they frame cleanly without blotching faces.
   - Cull or reposition any wall/prop sitting between camera and subject.
5. **Broadcast-Clean 9:16 Stage:**
   - Zero HUD pills, debug trackers, or status badges inside the recorded 9:16 canvas (`displayCanvas`). Keep all shot telemetry, beat buttons, `FINAL | CLAY | WIRE` switches, and keyword toggles in the external sidebar UI only.

---

## 3. Real 3D World, Material Isolation & Detail Density (v6 Core)

### A. Zero Raw Primitives & Watertight Geometry
- Every hero prop and narrated noun must be a multi-part 3D assembly (3 to 8+ sub-parts: bevels, handles, brackets, gauges, fasteners, hoses, trim). Never represent a tool, machine, or vehicle with a bare box or cylinder.
- Run `ensureOutwardWinding(geometry, spineFn)` on every custom `BufferGeometry` and `LatheGeometry`, and enforce strictly monotonic lathe profiles from bottom pole to top pole so normals never invert.
- **Solid Thick Openable Containers:** Any chest, cutaway box, booth, or door that opens must have real slab wall thickness (`$\ge 0.06\text{ m}$`), solid end caps, opaque interior liners, and interior contents—opening a lid or door must NEVER reveal empty sky or see-through backs.
- **Organic Terrain & Volumetric Fluids:**
  - Never use smooth `TorusGeometry`/`TubeGeometry` rings for ocean waves or flat circular discs for turf/dirt chunks.
  - Use subdivided vertex-displaced terrain (noise/ridged fBM), stratified soil shafts (`1024x1024` procedural canvas), organic sculpted mounds + faceted `InstancedMesh` clods, and multi-train Gerstner water + feathered fBM breaking-wave alpha sheets + gravity-driven ballistic droplets + soft-alpha mist puffs.

### B. Strict Material Family Isolation (No Copy-Paste Textures)
- Never reuse the same procedural stripe/wood texture across unrelated objects (e.g., crate, briefcase, suitcase, and architectural booth must never share a texture).
- Assign each prop/structure its own physically distinct material family:
  - **Cabinet / Hero Crate:** Smooth cathedral-grain satin walnut (`roughness 0.42`, subtle normal scale `0.28`) + dark corner rails + brass corner brackets & rivets.
  - **Briefcases / Bags:** Matte pebble-grain leather (`roughness 0.46`) with dashed border stitching, metal clasps, handle rings, and luggage tag.
  - **Luggage:** Ribbed metallic/polycarbonate shell (`roughness 0.28`, `metalness 0.22`) with corner bumpers, spinner wheels, TSA lock, and travel stickers.
  - **Architectural Booths / Counters:** Painted recessed wainscoting panels (e.g., heritage emerald/navy) + stone kickplate + marble countertop + matte warm-plaster interior walls.
  - **Stone / Marble Floors:** Veined tile grid (`roughness 0.34`, subtle normal scale `0.45`); if layered over a planar `Reflector`, keep stone opacity around `0.85` so reflections look like polished stone, never a liquid mirror.

### C. Architectural & Interior Detail Density
- Never build a counter, shop, house, or booth as an empty hollow box with bars.
- Every primary structure must include:
  1. **Foundation & Trim:** Stone kickplate/plinth, corner moldings, overhanging cornice/roof eaves, gutters/chimneys (exteriors) or baseboards & mullioned daylight windows (interiors).
  2. **Glass & Openings:** Clear low-opacity glass (`opacity ~0.20`, `depthWrite: false`) with cross-mullions or brass speak-through grilles so characters behind glass stay 100% crisp.
  3. **Furnished Interiors:** Countertop props (coin tray, desk bell, blotter, register, banker's lamp), back-wall shelving/pigeonhole racks with colorful items, framed maps/posters, and a warm interior practical light.
  4. **Lived-In World Dressing:** Stanchions with velvet ropes, potted plants, trash bins, newspaper racks, benches, signs, mailboxes, or streetlights framing edges cleanly.

---

## 4. Selective Visual Keywords & Disciplined Lighting/Bloom (v6 Core)

Use the 70-keyword library in `reference/visual_keywords/VISUAL_KEYWORDS_PLAYBOOK.md` **selectively**—never dump every effect everywhere.

1. **Layered 8 to 12 Keyword Stack per Blueprint:**
   - Order strictly: `Geometry -> Materials -> Light -> Atmosphere -> Motion/FX -> Camera -> Post`.
   - Every selected keyword must be physically motivated by the location (e.g., volumetric god rays only where visible windows, skylights, or floodlights exist; planar reflections only on calm water or polished marble; fractal trees only outdoors).
   - Provide live A/B toggles (`1` to `9`, `0`) plus `All ON` / `Clay Baseline` buttons and a 1-sentence acceptance test per keyword.
2. **Selective HDR Bloom Lock (Zero Sign/Clock/Face Washout):**
   - Set `UnrealBloomPass` threshold to **`1.28`** (minimum `1.08`), `strength 0.20` to `0.28`, `radius 0.24`, and `toneMappingExposure 0.96` to `1.02`.
   - Keep **signs, clocks, hero buttons, walls, and `L* 96 to 99` white character faces** strictly `toneMapped: true` with `emissiveIntensity` between `0.0` and `0.42` so text, clock hands, and faces stay razor-sharp.
   - Reserve `toneMapped: false` HDR values (`> 1.5`) exclusively for actual light emitters: lamp bulbs, welding arcs, sparks, beacons, and gold glints.
3. **Clean Card-Short Finish:**
   - No film grain, no motion blur, and no depth of field on wide/medium shots (keep everything crisp; subtle background softening is allowed only on extreme macro inserts).
   - Day exterior/interior contrast: warm key vs. cool sky fill, colored contact shadows (never grey), night scenes in crisp slate-blue (`#132238` to `#1b2b44`) with at least 2 visible light sources (warm practical + cool moon/sky).

---

## 5. Character Craft, 0-px Hand-Bound Props & Stepped Acting (v6 Core)

### A. 2D Card Character Proportions (`character_sheet.md`)
- Flat 2D canvas cards inside the 3D world (never volumetric 3D puppets), always billboarded to camera with both eyes visible.
- White bean head (`#FEF9F6`) with light-following lilac shadow (`#EDE2EE`), plum ink (`#321D26`, never `#000`), dark ball hands (`#2E1415`), 2 to 4 saturated outfit shapes (`S 0.58 to 0.94`), zero noses or ears.
- **Exact Floor Grounding (`$y = 0.000\text{ m}$`):** Always compute card vertical offset from the exact drawn sole line (`card.position.y = (footY / canvasH - 0.5) * cardH`) so shoes/feet touch the floor and floor reflections directly with zero hover gap.

### B. Zero Floating Props & Reverse Tool-From-Hand Binding
- **Fixed Normal-Length Arms (`1.1 D` to `1.5 D`):** Never stretch 2D stick arms into long "noodles" to chase a distant 3D prop.
- **0-px Hand-Socket Binding:** Every character stores exact drawn hand pixels (`lastHandL`, `lastHandR`) and converts them to 3D world space via `canvasToWorld(px, py, +0.08)` on the **camera-visible front side**, with a subtle thumb highlight in front:
  - *Single-hand props* (flashlight, stamp, coffee cup, bill, briefcase, duster, key): locked directly to `lastHandL` or `lastHandR`.
  - *Two-handed floor poles* (mop, shovel, broom, rake): solve the 3D pole axis directly through **both** `lastHandL` and `lastHandR` (or intersect the floor plane at `$y = 0.035\text{ m}$` keeping a mop head 100% flat on the floor).
  - *Rolling floor luggage / carts* (suitcase, hand-truck): keep wheels locked on `$y = 0.000\text{ m}$` and dynamically extend/align the telescopic grip bar directly onto the live hand socket.
- **Explicit Release / Throw State Machines:** When a character drops, throws, or sets down a prop (shovel, stamp, briefcase, mower, hose, mail), transition cleanly to a grounded resting state (`y = halfHeight`) or ballistic throw trajectory—never keep holding a discarded tool or leave it floating in midair.

### C. Stepped Human Acting (`acting_and_poses.md`) — Zero Statues, Zero Floaty Sine Loops
- **Ordinary Poses:** Move in over `2 to 6 f` -> hold `7 to 14 f` -> return over `5 to 12 f`. Zero idle breathing, zero bounce or rubbery overshoot.
- **Tool Hits (Stamping, Digging, Hammering, Palm-Tapping):** Discrete multi-phase cycles—wind-up `3 to 6 f` -> top hold `7 to 10 f` -> strike down in `2 f` -> contact flash/mark/debris within `+/- 1 f` -> stillness `>= 12 f`.
- **Living Background Cast:** Every visible extra runs an independent, purposeful job with a real 3D prop (mopping, stamping, sipping, rolling luggage, patrolling, mowing, watering, sorting).
- **Expression & Blink Discipline:**
  - `1`-frame expression swaps anchored to spoken words (no mushy blending).
  - `1` loose blink every `12 to 15 s` (`360 to 450 f`, `2 to 4 f` duration), plus an optional `2 f` closed-eye passing blink before major emotional flips.
  - Mouth animates only on quoted character dialogue (~12 shapes/s); listeners keep mouths closed.
- **Chain Reactions:** Staggered `+2 to 3 f` neighbor reactions using a **3-pose phased laugh** (`~6 f` per pose), sweat drop at `+8 f`, and **1 deadpan non-reactor** as the comic foil.
- **Reactive Moving Surfaces & Spatial Clearance:**
  - On moving decks, bridges, or ships, parent feet to live surface height/slope with bent knees, counter-sway, flailing arms, and detachable flying hats.
  - Enforce `>= 0.9 m` clearance between standing extras, `>= 1.4 m` `PROP_COLLIDERS[]` around large ground props, and `>= 3.0 m` `OBSTACLES[]` airspace clearance for birds/drones.

---

## 6. Audio, Subtitles & Delivery Standards

- **Voice (`audio/voice_prep.py`):** Energetic mid-high male narrator (`F0 190 to 205 Hz`), normalized to `-18 LUFS` pre-mix, pauses trimmed (never > 0.7 s), word timestamps exported to `words_<lang>.json` to drive every beat and caption.
- **Sound Mix (`audio/sound.py` + `audio/sfxlib.py`):** Final mix `-14 LUFS`, true peak `<= -1 dBTP`, frame-0 SFX hit, at least 1.1 movement SFX/s (no gap > 4 s), music `18 to 22 LU` under voice (ducked `-8 dB` on speech), zero vocal-sounding canned laughs/gasps.
- **Subtitles:** Compact white `Montserrat ExtraBold`, `56 to 62 px @ 1080p`, `6 to 8 px` `#11131a` stroke, centered at `68%` frame height (keep all character eyes/mouths strictly above `66%`), 1 to 2 short words per card (`<= 18 chars`), hard cut on every card.

---

## 7. Mandatory 10-Point Pre-Build Gate & Post-Build Verification

Never write Three.js scene code until all 10 items are locked in `BLUEPRINT.md`:
1. **Track & Script Lock** (Track A or B, exact G-list pass, 3 hook variants).
2. **Hook Blueprint (`0.0 to 3.0 s`)** (frame-0 moving verb + sculpted hero prop + first scale jump `0.6 to 2.4 s`).
3. **Narrated Props Manifest** (every spoken noun mapped to a multi-part 3D asset).
4. **Material Family Table** (every hero prop, bag, wall, counter, and floor assigned a unique PBR recipe—zero shared stripes).
5. **Architectural & Dressing Checklist** (interior furnishings, clear glass, moldings, and edge props listed per set).
6. **Watertight & Thick Geometry Plan** (`ensureOutwardWinding()`, thick cutaway walls, solid interiors, real fluids/terrain).
7. **0-px Hand-Socket & State Machine Map** (every held prop mapped to `lastHandL`/`lastHandR`, plus drop/throw/rest states).
8. **Living Background Cast & Stepped Acting Plan** (continuous activities, staggered laugh/shock offsets, 1 deadpan foil, `12 to 15 s` blinks).
9. **Spatial Colliders, Airspace & Camera Sheet** (`PROP_COLLIDERS[]`, `OBSTACLES[]`, floor clamps, FOV `74` to `113` deg).
10. **Selective 8 to 12 Visual Keyword Stack** (layered toggles `1` to `9`, `0`, bloom threshold `1.28`, acceptance tests).

### Post-Build Code & Visual Audit (Before Declaring Done)
- Wrap studio init in `try/catch` displaying any runtime error cleanly in an inline diagnostic box.
- Verify zero undeclared variables, zero chained `.translateX()`/`.rotateX()` on non-Group expressions that break transforms, valid `<!DOCTYPE html>` + line breaks, and bottom-to-top outward lathe profiles.
- Inspect in `FINAL`, `CLAY`, and `WIRE` modes, toggle keywords on/off, check every prop grip and floor contact, and report any remaining visual limitation honestly.