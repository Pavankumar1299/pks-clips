# Mandatory Pre-Build Engineering & Realism Gate (ALL Upcoming Videos)

**Why this exists:** Real visual defects happen when scenes are coded by eyeball instead of thinking through engineering, materials, grip, and motion *before* writing Three.js code. Apply every single rule below on **every** upcoming video (before coding AND during stills QA).

---

## 1. Think First — Pre-Build Common-Sense Audit (Write in `BLUEPRINT.md`)
Before writing a single line of scene code, answer these 6 questions for **every shot** in the film:
1. **Is this the RIGHT tool/machine for this material?**
   - Cutting iron/steel/stone bridge → heavy gas-powered rotary cut-off saw, plasma torch, oxy-fuel cutter, or masonry saw (NEVER a kitchen/wood hand-saw!).
   - Digging rock/concrete → jackhammer/pickaxe (never a plastic beach shovel).
   - Tightening large bolts → heavy wrench/impact driver aligned squarely on the hex head.
2. **Which exact AXIS & PLANE does the action occur on?**
   - Example (sawing a bridge into left/right halves across a road running along X):
     - Cut seam runs along **Z** (`z = -W/2 .. +W/2`).
     - Therefore the **circular blade plane MUST lie in the YZ plane (parallel to the Z seam)** — NEVER in the XY plane chopping sideways perpendicular into an already-open gap!
   - Always check: if the gap is *already open*, show the blade riding **along the solid deck edge / fresh kerf line**, NOT floating in empty air or chopping notches perpendicular to the gap.
3. **Which way do guards, blades, sparks, and debris face?**
   - **Protective guard** always wraps over the **operator-facing upper quadrant** (never backwards shielding empty air away from the operator!).
   - **Spin direction & spark/chip tangent vector** must eject **AWAY from the operator's face/body/legs** straight along the blade contact tangent from the **exact tool-to-material contact point** (never sideways out of the motor or straight into the character's stomach/shins!).
   - **Ballistic sparks:** thin velocity-stretched metallic needles (`InstancedMesh`), NOT giant soft blurred radial bokeh blobs.
4. **How does a human actually hold and brace for this tool?**
   - Right hand on rear pistol-grip/trigger, left hand forward on top wrap-handlebar (or appropriate two-hand grip).
   - Crouched stance, bent knees, leaning forward, body positioned safely **beside/behind the cut line**, **never** standing inside the cutting path or floating over an open gap.
   - Zero-pixel hand contact — measure exact world positions instead of guessing offsets.
5. **How do mechanical parts physically move?**
   - **Wheels** require spokes, wooden felloe/rim, iron/rubber tire band, turned hub, axle shaft outside the vehicle body (zero clipping!), and leaf springs/chassis. Roll strictly around the axle axis with **`θ = -(distance / R_WHEEL)`** flush on `deckY` (zero slipping, zero spinning like a coin!).
   - **Gears, doors, hinges, levers, cranes, ropes** pivot around their real mechanical hinge/anchor point with watertight outward-facing normals (`ensureOutwardWinding`).
6. **Is every surface material physically distinct and furnished?**
   - **Strict Material Family Isolation:** NEVER reuse floor cobble textures on walls or roofs, NEVER reuse riveted bridge steel on window sills/bars, NEVER use repeating polka-dot moss decals on bricks.
   - Assign distinct multi-channel PBR maps (`map` sRGB + Sobel `normalMap` + `roughnessMap`) for plaza, road deck, girder steel, ashlar masonry, carved limestone trim, clay roof tiles, wrought iron, plaster walls, oak wood, painted vehicle lacquer, fabric canopy, and dark interior plaster.
   - **No hollow boxes with flat painted rectangles:** every building window/door/booth opening needs real thick cut-out walls, sills/lintels/quoins, overhanging roof eaves/rafters/chimney, **furnished 3D interior room** with warm practical light, and widely spaced bars so character faces sit **100% unobstructed between bars**.

---

## 2. "Everything Connected" & Action Progression (ZERO Floating Things!)
- **NO floating decorations ever:** Bunting flags, festival pennants, string lights, clotheslines, banners, power cables, and vines MUST sit directly on a continuous **catenary rope/wire (`TubeGeometry` along `CatmullRomCurve3`)** whose **both ends physically attach to real posts, building brackets, or iron eye-bolts**! Never float triangles, bulbs, or paper scraps in empty sky.
- **NO floating mounts:** Every sign needs wood/iron brackets bolted to a wall or post; every lantern needs an iron arm/chain attached to its beam or ceiling; every awning needs corner support posts or wall irons; every shelf rests flush against its wall with triangular corbels.
- **NO repeated/frozen action positions:** If a character cuts, walks, throws, hands over, or stacks, **position and state MUST progress visibly** from shot to shot (e.g., throw wind-up → release → ballistic parabola → exact surface impact → elastic rebound → resting on cobbles; never reuse the same static position on two beats).
- **Mandatory Pre-Build Matrix (write inside `BLUEPRINT.md` before coding):**
  1. **Every Detail Required** (exterior, interior, background, foreground, atmosphere).
  2. **How & Material Family** (multi-part geometry + unique PBR recipe, never reused).
  3. **Exact `(x, y, z)` Anchor & Mount** (what surface or bracket each object sits on or bolts to).
  4. **Full Cast Roster** (role, distinct palette, exact action per beat, exact prop held, exact hand grip/throw state machine).

## 3. World Grounding, Clearance & Safe-Frame Checklist
- **Grass/foliage placement:** strictly on terrain/meadows — NEVER inside cobblestone plazas, roads, or overhanging river edges!
- **Character grounding:** every foot rests solidly on a real surface (`deckY`, `plazaY`, `cellFloorY`) with a contact shadow beneath; ZERO floating over gaps.
- **Sign & text layering:** frames/pilasters sit **behind** or **around** banner/sign planes (never slicing through words like `"FESTIVAL PARADE"`). Keep text strictly `toneMapped: true` so bloom never washes it out.
- **HDR Bloom Lock:** `UnrealBloomPass` threshold `>= 1.28`, `strength ~0.20–0.28`, `radius ~0.24`, `toneMappingExposure ~0.96–1.02`. Only true glowing light bulbs/sparks/molten steel exceed `1.28`.
- **Airspace & obstacle clearance:** flying birds/props stay strictly outside `OBSTACLES[]` (`y >= maxY + 4 m`).

---

## 4. Mandatory Multi-Angle Visual Self-Check (BEFORE Any Full Render)
Before running a full video render, render high-resolution stills of:
1. **Every tool/action close-up** — verify tool matches material, **blade/cut plane axis is correct**, guard shields operator, sparks eject AWAY from operator, and hands touch real handles.
2. **Every vehicle/mechanism shot** — verify wheel spokes/hubs/axles, zero clipping, exact ground contact, crisp readable signage.
3. **Every building/interior shot** — verify unique materials per surface, real deep furnished room, unobstructed character face, and **all ropes/wires/brackets/signs visibly anchored at both ends**.
4. **Wide establishing shot** — verify zero meadow/terrain overhang, zero stray grass on cobbles, zero floating flags/objects, zero floating actors, and real action progression across beats.

If **ANY** physical, directional, material, or framing mistake is visible in the stills, **stop and fix it immediately** before rendering the video. Never hand off an uninspected or physically nonsensical shot.
