# Upgrading a Three.js Skill from "Geometric Shapes" to a Real 3D World

Most AI-generated Three.js scenes look like toys because the model defaults to untextured `BoxGeometry`, `SphereGeometry`, `ConeGeometry`, and `CylinderGeometry` sitting on a flat `PlaneGeometry` with one flat color and default lighting.

This guide gives you:
1. A **Ready-to-Paste Skill Upgrade Prompt** you can drop directly into your other Gemini chat or Skill instructions.
2. The **8 Exact Techniques** used in the Three-Ship Citadel Armada scene to make pure-code Three.js look like a living 3D world.
3. A **Replace-This-With-That Cheat Sheet** banning raw primitives.
4. A **Pre-Output Self-Audit Checklist** so your skill catches cheap geometry before showing you the result.

---

## Part 1 — Copy-Paste Prompt for Your Other Gemini Chat / Skill

Copy everything inside the box below and paste it into your other chat (or save it into your Skill's system instructions):

> **SKILL RULE UPDATE — Real 3D World Standards (Zero Raw Primitives)**
>
> Stop building Three.js scenes out of bare geometric primitives (`BoxGeometry`, `SphereGeometry`, `ConeGeometry`, `CylinderGeometry`, flat `PlaneGeometry`) with flat hex colors. From now on, every 3D world you generate MUST follow these rules:
>
> 1. **Curved & Parametric Geometry (Never Raw Blocks):**
>    - Build hero silhouettes (hulls, cliffs, mountains, vehicles, arches, sails, canopies, hills, rivers) using **lofted custom `BufferGeometry`** driven by analytic curve equations (with explicit `position`, `uv`, `index`, and `computeVertexNormals()`), **`THREE.ExtrudeGeometry`** traced from curved `THREE.Shape` contours, **`THREE.LatheGeometry`** for turned stone/wood/brass silhouettes, **`THREE.TubeGeometry`** along `THREE.CatmullRomCurve3` for ropes, pipes, roots, and branches, and **vertex-displaced subdivided planes** for terrain, cloth, flags, and water.
>    - If you must use a box or cylinder as a hidden structural core, **never leave it bare**: always bevel edges, add plinth bases, overhanging eaves, recessed frames, trims, buttresses, collars, rails, rivets, brackets, or multi-part kitbashing (minimum 3–6 sub-parts per asset).
>
> 2. **Multi-Channel Procedural PBR Textures (Never Flat Colors):**
>    - Never assign `new THREE.MeshStandardMaterial({ color: ... })` directly to major surfaces.
>    - Generate high-resolution offscreen `<canvas>` texture sets (`512x512` or `1024x1024`) for **every** primary surface (wood, stone, plaster, brick, roof tiles, fabric, bark, metal, asphalt, grass).
>    - Pair every diffuse/albedo `map` (`THREE.SRGBColorSpace`) with at least a matched **`bumpMap` or `normalMap`** (seams dark/recessed, grain textured), **`roughnessMap`** (wet surfaces shiny, dry stone matte), and—for buildings/lanterns/windows—a matched **`emissiveMap`** so only window panes glow instead of whole walls.
>    - Layer weathering directly onto textures: vertical water stains, edge darkening, moss/grime gradients toward the ground/waterline, grain variation, and plank/brick joints.
>
> 3. **Custom GLSL Shaders for Sky, Water & Atmosphere:**
>    - **Sky:** Never use a flat `scene.background` color alone. Build a large `BackSide` sky dome (`depthWrite: false`) with a custom GLSL shader featuring a zenith-to-horizon scattering gradient, multi-octave drifting fBM clouds (`uTime`), backlit sun/moon/cloud breaks, and dynamic mood/weather pulses.
>    - **Water / Natural Surfaces:** Use a densely subdivided plane with a custom GLSL vertex shader summing multi-directional Gerstner/sine waves and computing analytic normals from partial derivatives (`-dydx, 1, -dydz`). In the fragment shader, add micro-ripple normal perturbation, Fresnel sky reflection, specular sun glints, wave-crest foam, contact/wake foam around objects, and distance fog blended smoothly into the sky horizon.
>    - **One Shared Math Function:** Mirror the exact same wave/terrain height equation `sampleSurface(x, z, t)` in JavaScript so boats, characters, trees, rocks, buildings, and cameras query real surface height and slope—nothing floats, sinks, or clips.
>
> 4. **Strict Grounding & Spatial Clamping:**
>    - Define analytic footprint boundaries (e.g., `halfBeamAt(u)` for ships, terrain heightfields for landscapes, road splines for towns).
>    - Clamp every spawned prop, building, and tree strictly inside those bounds, anchor its base slightly *into* the surface (never floating above a slope), and enforce exclusion radii around hero landmarks and pathways so meshes never intersect clumsily.
>
> 5. **Living Micro-Motion & Secondary Details:**
>    - Add believable continuous motion: vertex-animated cloth/sails/foliage swaying in wind, catenary ropes/cables sagging via $\sin(\pi t) \cdot \text{sag}$ and updated live with `localToWorld()` if anchored to moving structures, particles for rain/snow/dust/spray/smoke, spinning/swinging mechanical parts, and subtle warm light flicker.
>
> 6. **Cinematic Lighting, Reflections & Color Pipeline:**
>    - Set `renderer.toneMapping = THREE.ACESFilmicToneMapping`, `renderer.outputColorSpace = THREE.SRGBColorSpace`, and `PCFSoftShadowMap` with tightly fitted shadow-camera bounds and `shadow.bias` (to prevent shadow acne and floating shadows).
>    - Generate a procedural `PMREMGenerator` environment map so metals, water, glass, and wet wood catch real scene reflections.
>    - Build a balanced lighting rig: `HemisphereLight` (sky-to-ground fill) + shadow-casting key `DirectionalLight` + contrasting cool/warm rim `DirectionalLight` + localized warm `PointLight` pools around lanterns/windows/campfires.
>    - Match `THREE.FogExp2` color to the sky dome's horizon band and the shader's distance fog so the world fades naturally into infinity instead of ending at a sharp plane edge.
>
> 7. **Post-Processing & Pass Discipline:**
>    - Route rendering through `EffectComposer` -> `RenderPass` -> subtle `UnrealBloomPass` (high threshold `~0.8` so only true lights, lanterns, sun glints, and lightning bloom) -> `OutputPass`.
>    - Mentally (or via a layer toggle) check your scene in **Wireframe** (`1 SHAPES`) and **Matte Clay** (`2 CLAY`) first. If the scene does not read as an interesting, detailed silhouette in flat grey clay without textures, **upgrade the geometry before adding colors**.
>
> 8. **True Scale, Density & Silhouette Framing:**
>    - Frame worlds with foreground, midground, and background depth layers (e.g., foreground rowboats/foliage/rocks, midground hero architecture, distant atmospheric silhouettes).
>    - Use `THREE.InstancedMesh` with varied scale, yaw, height, and color palettes to achieve dense, organic crowds/forests/towns at smooth 60 fps.
>    - Add camera anti-clipping so splines never dip beneath terrain height or water waves.

---

## Part 2 — Why the Ship Scene Looked Real (Technical Breakdown)

These are the exact architectural patterns from the citadel armada code that eliminate the "primitive blocks" look:

### 1. Lofted & Tapered Custom Geometry Instead of Primitives
Rather than placing a rectangular box for a ship hull, the hull is generated mathematically from cross-sections along the length axis:
- **Analytic width curve:** `halfBeamAt(u, beam)` tapers gracefully into a pointed bow for $u \ge 0$ and holds a wider curved stern for $u < 0$:
  $$w(u) = \begin{cases} \frac{b}{2}\left(1 - u^{2.15}\right)^{0.55} & u \ge 0 \\ \frac{b}{2}\left(0.78 + 0.22\cos(0.66\pi u)\right) & u < 0 \end{cases}$$
- **Sheer & flare:** Deck edges curve upward toward bow and stern ($y_{\text{top}} = \text{freeboard} + 1.9 u^2$), while hull sides bow outward smoothly from keel to rail using $\sin\left(t_v \cdot 0.58\pi\right)$.
- **Matched deck slab:** Uses `THREE.Shape` traced from the exact same `halfBeamAt(u)` function, then `THREE.ExtrudeGeometry`, so the deck fits snugly inside the curved hull with zero overhanging corners.
- **Curved sails:** Subdivided planes are reshaped per-vertex with a junk-fan taper and convex wind belly, then pushed each frame along $Z$ using travelling sine waves.

### 2. Multi-Channel Procedural Textures (Surface Realism)
Even a simple mesh stops looking like plastic the moment its texture has layered structure and depth:
- **Weathered Hull (`makeWoodHullTextures`):** Vertical moisture gradient (dark algae green at waterline to weathered oak up top), 20 plank rows, plank seams, vertical joint cuts, wood grain streaks, hanging moss drips, plus a matched `bumpMap` darkening seams so light catches individual plank edges.
- **Timber-Framed Plaster & Lit Windows (`makeStoneWindowTextures`):** Speckled plaster noise, dark timber framing grid, divided window mullions, and a **separate `emissiveMap`** so warm amber light pours only out of lit glass panes while stone stays shaded.
- **Ribbed Canvas Sails (`makeJunkSailTextures`):** Vermilion-to-brick cloth gradient, vertical stitched panel seams, crease shadows below each bamboo batten, and a matched `bumpMap`.
- **Staggered Roof Shingles (`makeRoofTexture`):** Alternating tile courses with per-tile luminance jitter and dark course under-shadows.

*Bonus upgrade for your other chat:* Ask it to generate a **`roughnessMap`** canvas (darker = glossier wet stone/metal, brighter = matte dry plaster/cloth) and convert height canvas data to a **`normalMap`** using a 3x3 Sobel filter for even sharper directional relief.

### 3. Synchronized GLSL Ocean + JS Physics
A flat blue plane destroys realism instantly. In the armada scene:
- The GLSL vertex shader displaces a dense `150x150` plane using a sum of directional waves:
  $$y(x, z, t) = \sum_{i} A_i \sin\left(k_i (d_{ix} x + d_{iz} z) - \omega_i t\right)$$
- It computes exact surface normals analytically from the partial derivatives:
  $$\vec{N} = \text{normalize}\left(-\frac{\partial y}{\partial x},\; 1,\; -\frac{\partial y}{\partial z}\right)$$
- **The crucial trick:** The JavaScript function `sampleOcean(x, z, t)` uses the *exact same constants* to drive ship heave, pitch, roll, rowboat bobbing, and camera floor anti-clipping—so every hull physically rides the crests it visually sits inside.
- **Wake & foam masking:** The fragment shader computes elliptical contact foam around each hull, bow churn foam, V-shaped trailing wakes, and noisy wave crests—making the water react to the ships instead of ignoring them.

### 4. Multi-Part Landmarks & Live Connectors
Nothing reads as a raw primitive when broken into layered silhouettes:
- **Cathedral:** Boxed nave + cylindrical drum + hemispherical patina dome + golden spire + twin corner bell towers with pitched cones.
- **Masts & rigging:** Stone deck collar + tapered spar + angled sail + 7 protruding bamboo battens + waving cloth pennant + shrouds (`THREE.Line`) anchored to hull rail pins.
- **Inter-ship bridges:** Not static straight planks, but 4 dynamic catenary curves:
  $$y_{\text{sag}}(u) = \sin(\pi u) \cdot 1.55$$
  recomputed every frame from the pitching ships' `localToWorld()` anchor points, carrying angled planks, dual handrails, hanging lanterns, and animated walkers.

### 5. Atmosphere, Lighting & Depth Layering
- **Fog unification:** The `scene.fog` color, sky shader horizon band, and ocean fragment fog blend share the exact same color and density curve so the horizon dissolves seamlessly.
- **Directional contrast:** A cool sky/storm key light from one side (`castShadow = true`) contrasts against a cool backlight rim on the opposite side and warm `#ff9f3f` lantern `PointLight` pools inside the architecture.
- **Foreground framing:** Bobbing foreground rowboats, slanted rain streaks, and arcing bow-spray particles create parallax and depth separation between the camera and the ships.

### 6. Honest Note on Pure Code vs. External Assets
Even in our armada scene, dense background city houses and tree canopies used `InstancedMesh` primitives at a distance for instant loading and 60 fps performance. Depending on what your other Skill supports, push realism even further along two tiers:
- **Tier A — Single-File Pure Code (Zero External Downloads):** Upgrade background houses from plain boxes/cones to `ExtrudeGeometry` gable profiles with overhanging eaves, recessed doors, chimneys, stone plinths, and layered curved balconies; replace dodecahedron trees with `CatmullRomCurve3` / `TubeGeometry` trunks + clusters of alpha-cutout hand-painted leaf cards (`alphaTest: 0.4`, `DoubleSide`, custom vertex wind sway).
- **Tier B — Asset-Loaded Worlds (If Your Skill Allows Files/URLs):** Load `.glb`/`.gltf` models with `GLTFLoader` (and Draco compression), apply real PBR texture sets (`albedo`, `normal`, `orm` metallic/roughness/AO), and use real `.hdr` equirectangular sky maps with `RGBELoader` + `PMREMGenerator` for film-grade realism.

---

## Part 3 — "Don't Build This -> Build This Instead" Reference

| World Element | Raw Geometric Primitive (Avoid) | Real 3D Procedural Approach (Use This) |
| :--- | :--- | :--- |
| **Terrain / Ground** | Flat `PlaneGeometry(100, 100)` with solid green color | Subdivided plane displaced by multi-octave fBM / simplex noise + vertex slope coloring (rock on steep slopes, grass on flats, sand near water) + splatted detail texture |
| **Water / Ocean** | Semi-transparent blue plane | Custom GLSL Gerstner/sine wave shader + analytic normals + Fresnel reflections + specular glints + contact/wake foam + matched JS `sampleOcean()` |
| **Sky** | Solid `scene.background = new Color(...)` | Inverted sky dome shader with atmospheric gradient, drifting fBM cloud layers, sun/moon scattering disc, and dynamic weather pulses |
| **Boats / Vehicles** | Boxes stacked together | Analytic lofted hull `BufferGeometry` + `ExtrudeGeometry` fitted deck + curved fenders/bowsprit + portholes + grime drips + hanging ropes |
| **Buildings / Houses** | Plain `BoxGeometry` + `ConeGeometry` | Stepped foundation plinth + extruded gable walls + overhanging eaves/roof trim + recessed window frames + emissive window panes + chimneys/balconies |
| **Trees / Foliage** | Green `ConeGeometry` or `SphereGeometry` on a brown cylinder | Tapered curved `TubeGeometry` trunk & branching boughs + instanced alpha-cutout leaf cluster cards with wind shader sway and color variation |
| **Roads / Paths / Rivers** | Flat rectangles stuck on top of ground | `THREE.CatmullRomCurve3` ribbon geometry projected onto terrain height + raised curbs + textured asphalt/cobblestone with bump & wear tracks |
| **Ropes / Cables / Pipes** | Straight tilted cylinders | Catenary `BufferGeometry` / `TubeGeometry` sagging naturally with $\sin(\pi u)$ and anchored dynamically via `localToWorld()` |
| **Rocks / Cliffs** | Default `DodecahedronGeometry` | Highly subdivided icosahedron/plane displaced by ridged 3D noise, flattened base embedded into ground, layered tri-planar or moss-top shading |
| **Lighting** | One white `DirectionalLight` + bright `AmbientLight` | `ACESFilmicToneMapping` + `PMREM` env map + `HemisphereLight` bounce + fitted shadow-casting key light + contrasting rim light + warm practical `PointLight` pools |

---

## Part 4 — Pre-Output Self-Audit Checklist for Your Skill

Paste this short verification checklist at the end of your Skill so it checks its own work before delivering code:

1. **Clay Pass Test:** If all textures were temporarily replaced with flat matte grey (`#cfd3d8`), do the hero silhouettes still look sculpted, layered, and detailed—not like stacked boxes and balls?
2. **Zero Flat Materials:** Does every large surface (ground, wood, stone, roof, cloth, metal, bark) have a procedural multi-channel texture (`map` + `bumpMap`/`normalMap` + roughness variation)?
3. **Horizon Seam Check:** Does `scene.fog` match the sky dome horizon color AND any custom water/terrain shader fog formula?
4. **No Floating / Clipping Objects:** Is every prop, building, character, and tree seated on a shared deterministic `getGroundHeight(x, z)` or `sampleOcean(x, z, t)` function with zero overhanging edges?
5. **Motion & Atmosphere:** Are there at least 3 subtle continuous animations (e.g., waves/clouds/wind cloth/particles/lights/mechanical motion) and atmospheric depth layers (foreground, midground, background)?
6. **Clean Color & Shadows:** Are `SRGBColorSpace`, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `shadow.bias`, and high-threshold `UnrealBloomPass` configured cleanly without blowing out whites or washing out darks?