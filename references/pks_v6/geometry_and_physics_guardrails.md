# Geometry, Water, Orientation, Cast Activity and Collision Guardrails

Purpose: permanent engineering and acting rules derived from real visual defects so no upcoming Three.js short ever ships with see-through meshes, inside-out shapes, flat/tube waves, misplaced tool actions, frozen background statues, awkward floating props, or clipping wildlife.

## 1. Zero See-Through or Inside-Out Meshes (Watertight Winding Rule)

**Failure prevented:** One side of a custom lofted hull, arch, or `LatheGeometry` turning transparent or hollow from certain camera angles because of inverted triangle winding and backface culling.

- **Mirrored Lofted Surfaces (`side = +1` vs `side = -1`):** When building left and right halves of a custom `BufferGeometry` (ship hulls, vehicle bodies, fuselages, tunnels), mirroring `x` reverses triangle handedness. You MUST flip the index winding order on the mirrored side (`[a, b, d], [b, c, d]` on one side; `[a, d, b], [b, d, c]` on the opposite side) so every face normal points strictly outward.
- **Automated Outward-Normal Check:** Run a winding verification helper on every hand-indexed `BufferGeometry`: compute each triangle's face normal `(v1 - v0) x (v2 - v0)` and verify it dots positively with the outward vector from the mesh's interior spine/center. If negative, swap the triangle's second and third indices immediately before calling `computeVertexNormals()`.
- **`LatheGeometry` Profile Rule:** Profile `Vector2(radius, y)` arrays MUST progress monotonically from bottom (`y_min`, starting at `radius = 0`) to top (`y_max`, ending at `radius = 0`). Reversing the Y progression flips every normal inward and makes the object appear hollow/see-through.
- **Watertight Caps:** Close every lofted solid completely (bow stem seam, stern transom bulkhead, keel bottom, deck cap). Never leave an open slice where the viewer can see inside an empty shell.
- **Material Side Discipline:** Keep solid 3D meshes `THREE.FrontSide` with verified outward normals. Reserve `THREE.DoubleSide` only for genuinely thin cards (leaves, cloth flags, thin water curtains), never as a lazy cover-up for broken normals.

## 2. Exact Action Alignment and Real-World Orientation

**Failure prevented:** Hero attachments mounted backward/sideways, or characters tightening bolts, sawing, welding, or painting on the wrong side or in empty air.

- **Explicit Local Axes:** Document every hero asset's local coordinate axes (`+Z = forward`, `+Y = up`, `+X = right`).
- **Exact Contact Point Lock:** When a character fixes a bolt, swings a shovel, paints a stripe, or tapes an object, derive the tool tip position directly from the EXACT 3D world coordinate of that target bolt/point (`targetBoltWorldPos`), oriented along the surface outward normal on the **camera-visible side**. Never eyeball offsets that place a wrench on the empty/wrong side of a prop.
- **Flush Attachments and Scaffold Clearance:** Mount attached structures flush along their real engineering axis with zero awkward gaps or clipping into work platforms. Build real multi-level industrial scaffolds/structures seated solidly on the floor.

## 3. Volumetric 3D Ocean Waves and Ballistic Water Droplets

**Failure prevented:** Smooth plastic `TubeGeometry`/`TorusGeometry` wave sausages OR paper-thin flat translucent sheets that lack real water thickness and mass.

- **STRICT BAN:** NEVER model ocean waves or splashes out of smooth `TubeGeometry`, `TorusGeometry`, or single paper-thin uniform quads.
- **Volumetric 3D Water Mass:** Build breaking waves with real 3D volumetric thickness:
  1. **Steep Multi-Octave Trochoidal/Gerstner Ocean Shader (`180x180`+)** with sharp peaked crests, depth-graded navy-to-emerald subsurface scattering (`SSS`), Fresnel sky reflections, fBM micro-ripples, and lacy crest foam.
  2. **3D Volumetric Wave Body:** Sculpt breaking waves as a closed/thickened 3D displaced crest volume (front curling face + thick liquid belly + foaming turbulent lip + internal depth shading) layered with soft volumetric spray/mist shells (`depthWrite: false`, Fresnel/noise faded) so the wave feels heavy and three-dimensional from every camera angle.
  3. **Real Ballistic Water Droplets (`InstancedMesh`):** Spawn 600–900 gravity-driven velocity-stretched droplets (`p(t) = p0 + v*t + 0.5*g*t^2`) + 300+ turbulent foam spray clouds erupting directly from the live impact line.

## 4. Zero Statue Background Cast (Living World Rule)

**Failure prevented:** Only the main character moving while every secondary/background character stands completely frozen like a mannequin.

- **Mandatory Independent Activities:** EVERY visible secondary or background character MUST have their own continuous, distinct real-world activity (e.g., barista pouring coffee, janitor mopping, street sweeper sweeping leaves, jogger stretching/running, vendor flipping food, neighbor mowing lawn, bystander filming on a smartphone, walker holding a coffee cup or briefcase, inspector checking a stopwatch).
- **Staggered Group Reactions:** When the story hits a comedy beat, mockery beat, or climax twist, background characters interrupt their individual activities in a staggered `+2–4 f` chain reaction (turning heads, dropping props, pointing, laughing, or jaw-dropping in shock), with one optional deadpan character staying unfazed as a visual gag.

## 5. Human-Natural 3D Object Holding

**Failure prevented:** Characters holding flat cutouts, toy primitives, or objects floating awkwardly beside their hip instead of gripped naturally like a human.

- **Real Multi-Part 3D Held Objects:** Every held item (wrench, mug, broom, shovel, megaphone, smartphone, clipboard, cash stack, suitcase, mop, hose, ticket roll) MUST be a recognizable multi-part 3D prop (3–6+ sub-parts with PBR materials).
- **Anatomical Human Grip:** Attach the object cleanly at its real handle/grip point (mug handle, broom shaft, shovel grip + shaft with two hands, smartphone held up in front of chest/eye level, clipboard cradled in one arm while the other writes). Project the 3D grip points directly onto the 2D character card's hands (`0-px` gap) with natural bent elbows and shoulders—never stiff straight arms or floating tools.

## 6. 3D Obstacle Avoidance and Zero Clipping (`OBSTACLES[]`)

- Register axis-aligned bounding boxes (expanded by `>= 3.0 m`) for every ship, building, crane, bridge tower, tree trunk, and booth.
- Route all flying wildlife (seagulls, pigeons, birds), vehicles, and moving background elements strictly outside or above those bounds (`y >= box.maxY + 4.0` when crossing) so nothing EVER passes through solid geometry.

## 7. Frame-Safe Signs and Immersive Cutaways

- Keep every in-world sign cleanly inside the 9:16 horizontal safe zone (10% to 90% width) so text is never cropped by screen edges.
- Build full immersive cutaways (underwater caustics, Snell's window ceiling, god-rays, bubbles; or physicalized 3D props/blueprints) with zero floating sky seams.

## 8. Mandatory Pre-Output Geometry, Water and Acting Self-Audit

Before presenting any 3D studio or Remotion scene, verify all 9 checks:

1. **Outward Winding Check:** Every custom `BufferGeometry` and `LatheGeometry` verified watertight with outward normals (zero see-through walls).
2. **Exact Action & Contact Lock:** Every tool tip/action contacts the exact real 3D target on the camera-visible side.
3. **Volumetric Waves & Ballistic Droplets:** Zero smooth tube waves or paper-thin splashes; full 3D volumetric wave thickness + ballistic gravity droplets + mist.
4. **Zero Statue Background Cast:** Every secondary character performs their own continuous activity and reacts dynamically on story beats.
5. **Human-Natural 3D Holding:** Every held item is a detailed multi-part 3D object gripped naturally at its real handle with `0-px` hand projection.
6. **Zero Wildlife/Prop Clipping:** All birds and moving background elements avoid `OBSTACLES[]` with `>= 3 m` clearance.
7. **Narrated Props Complete:** Every noun/action spoken in the script exists as a multi-part 3D asset acting on its exact word.
8. **Reactive Surface Physics:** Characters on moving/shaking surfaces flex knees, counter-sway, and react dynamically.
9. **Frame-Safe Signs & Clean HUD:** All signs fit inside the 9:16 safe zone and HUD badges always show valid text.
