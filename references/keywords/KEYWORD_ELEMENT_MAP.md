# Keyword-to-Element Selection Matrix (Mandatory for ALL Upcoming Videos)

**Rule:** Never substitute chunky polyhedrons (`DodecahedronGeometry`, `IcosahedronGeometry`, cones, spheres, flat colored planes) for organic, architectural, water, or ice elements. Always pick the matching **8–12 named keywords** from [VISUAL_KEYWORDS_PLAYBOOK.md](VISUAL_KEYWORDS_PLAYBOOK.md) (and [keywords.json](keywords.json)) by *what appears in the scene*, ordered by layer:
`Geometry → Materials → Light → Atmosphere → FX → Camera → Post`.

| Scene Element | NEVER Build This | ALWAYS Use These Keywords & Three.js Recipe |
|---|---|---|
| **Trees, Branches & Roots** | Cylinders topped with green spheres/cones/icosahedrons | **Fractal branching / L-system** (recursive tapered branches, split angle ~32–45°, ratio 0.68–0.74, depth 4–6, seeded) + **Wind simulation** (height-weighted sway) |
| **Leaves, Ferns & Grass** | Flat un-textured green triangles/ovals | **Alpha masking / alpha-cut** (`alphaTest: 0.45`, high-res veined leaf canvas with central midrib, lateral veins, serrated edge, gradient shading!) + **Leaf translucency / Subsurface scattering** (warm backlit rim) + **Instanced foliage / grass** (tapered multi-segment curved blades) |
| **Flowers, Blossoms & Crops** | `DodecahedronGeometry` / `SphereGeometry` pink/yellow rock balls | **Procedural modeling** (**5–6 cupped curved petal geometries arranged radially around a stamen/pistil center**, slight petal tilt & color jitter!) + **Instancing** + **Subsurface scattering** |
| **Soil, Ground, Hills & Cliffs** | Flat plane with striped gradient or smooth cones | **Noise displacement** (4–6 octave fBM) + **Ridged multifractal** (mountains) + **Procedural textures** (clods, pebbles, furrows) + **Instancing** (scattered 3D soil clods & stones!) + **Ambient occlusion** |
| **Ice, Frost & Snow** | Opaque giant `OctahedronGeometry` crystals | **Diffusion-limited aggregation (DLA)** / glistening thin-faceted translucent ice clusters + **Snow accumulation shader** (blend by world `normal.y` + noise sparkle) + **Fresnel sheen** (`MeshPhysicalMaterial`) |
| **Buildings, Walls & Props** | Bare untextured boxes or copy-pasted cobble/steel | **Procedural architecture** (plinth, quoins, sill, lintel, cornice, rafters, deep furnished room) + **PBR materials** + **Normal maps** (Sobel) + **Roughness variation** + **Weathering** (`painted_mats.js` world-metre box projection!) |
| **Water, Rivers & Puddles** | Flat blue plane or smooth `TubeGeometry` waves | **Water shader** (analytic Gerstner/sine normals + foam) + **Planar reflection** (`Reflector`) + **Flow map** (two-phase directional scroll) + **Mist and spray** |
| **Ropes, Wires & Banners** | Floating disconnected cones/triangles in empty sky | **Procedural catenary** (`ropes_cloth.js` `TubeGeometry` anchored at BOTH ends w/ helix twist stripes & `sin(πu)` sway!) + **Cloth fuzz / wind** |
| **Atmosphere & Light** | Pitch-black night (`luma < 0.25`) or flat unlit grey | **Physical sky** (gradient + painted cumulus clouds + stars) + **Volumetric fog** (`FogExp2` matched to horizon) + **Soft shadows (`light_fit.js`)** + **Practical lights** + **Emissive materials** + **Bloom** (selective `threshold ≥ 1.15–1.28`) |
| **Clouds, Mountains & Horizon** | Empty bare sky or smooth `SphereGeometry` green hills | **Painted volumetric cumulus clouds** (`living_world.js` `buildPaintedClouds` — warm lit caps, cool indigo bellies, slow drift) + **Ridged multifractal mountain layers** (`buildRidgedMountains` — FBM-displaced near/mid/far hazy snow-capped ridges) + **Storytelling horizon silhouettes** (`buildWindmillTower`, `buildWaterTower`) |
| **Birds & Ambient Life** | Dead frozen sky/air with zero moving life | **Flocking articulated birds** (`living_world.js` `buildFlockingBirds` — flapping hinged wings banking across sky) + **Ambient drifting particles** (`buildAmbientParticles` — sunlit dust motes / frost sparkles / pollen) |
| **Water Spray, Sprinklers & Mist** | Hard white `BoxGeometry` matchsticks | **Expanding droplet & mist plume system** (`living_world.js` `buildWaterSpray` — feathered radial teardrop sprites widening by distance + soft translucent swirling mist cones) |
| **Finish & Motion** | Static camera, blown-out white text | **Tone mapping** (`Neutral` / `ACESFilmic`) + **Colour grade** + **Camera path / spline** (`camera_and_cuts.md`: `fov 87.7°`, first cut ≤ 1.3 s, `45–70` changes/min, `still ≤ 8%`, zoom-hits) |

## Reusable Procedural Kits Installed in `engine/kit/winklore/`
- `living_world.js` — **Painted drifting clouds (`buildPaintedClouds`)**, **FBM-ridged multi-layer mountains (`buildRidgedMountains`)**, **animated flapping birds (`buildFlockingBirds`)**, **spreading teardrop + mist water spray (`buildWaterSpray`)**, **ambient drifting particles (`buildAmbientParticles`)**, **spinning windmill & water tower (`buildWindmillTower`, `buildWaterTower`)**!
- `botanicals.js` — **Veined alpha-cut leaf canvas (`makeVeinedLeafTex`)**, **organic wavy bark (`makeBarkTex`)**, **5-petal cupped flower blossom (`buildBlossom`)**, **recursive L-system orchard tree w/ rounded elbows (`buildLSystemAppleTree`)**, **instanced soil clods & pebbles (`scatterSoilClods`)**, **3-blade fanned grass tufts (`scatterGrassTufts`)**!
- `ik_bean.js` — 3D swept bean torso (cylinder-wrapped outfits), 2-bone IK limbs, 3D lathed painted hats, dual-foot contact shadow blobs, `attachProp()` 0-px prop holding!
- `painted_mats.js` — Clean `paintedWood()` & `paintedStone()` with world-metre tri-planar box projection (zero stretching)!
- `world_ink.js` — Smoothed-normal inverted-hull outlines (zero split box corners)!
- `light_fit.js` — Texel-snapped crisp directional shadow fitter!
- `ropes_cloth.js` — Shader-twisted catenary ropes (pinned ends) & wind-animated stitched cloth!
- `contacts.js` — Mathematical pre-render `TOUCH` / `PLANTED` / `CLEAR` gate!

## Mandatory Pre-Build Keyword Check
In every new film's `BLUEPRINT.md`, include a **`Keyword Stack`** listing the exact **8–12 named keywords** selected from this matrix and **one acceptance test sentence per keyword** (what visibly breaks if toggled off). Verify on stills before any full render!
