# Model Sourcing & Anti-Primitive Geometry Policy (Mandatory for ALL Upcoming Videos)

**ZERO stacked-box cars, vending machines, cans, furniture, or hero props!** Real assets come from our local cache or free CC0/no-login providers first; procedural fallback must be genuinely detailed multi-part geometry.

## 3-Tier Lookup Order (Every Model Needed in a Video)
1. **Tier 1 — Local Cache FIRST (`models/files/`):**
   Always check `models/files/` (extracted folders, `.glb`, and `.zip` archives) BEFORE building or downloading anything!
   - **Animated 1:1 m Vehicles (from `vehicle_models.zip` — front `+Z`, Y-up, 34k–60k tris, built-in clips `bonnet_open`, `boot_open`, `doors_open`, `steering_turn`, `drive`, `ramp_open`, `canopy_open`, `train_doors`, `engine_run`):**
     - Road: `sedan`, `suv`, `sports_car`, `pickup_truck`, `delivery_van`
     - Rail: `steam_locomotive`, `diesel_locomotive`, `bullet_train`
     - Air: `airplane`, `fighter_jet`, `helicopter_transport`, `helicopter_utility`
   - **Additional Local Cars & Uploaded Assets:**
     - `vw_golf_gti_1992` *(classic red GTI hatchback — scale `{ length: 4.1 }`, raw file is `0.04 m`!)*
     - `corvette_stingray.zip`, `shelby_cobra__www.vecarz.com.zip`, `free_1975_porsche_911_930_turbo.zip`, `CarConcept.glb`
     - `siberian_tiger_-_rigged_animated_fur_amur.zip`, `ship_pinnace` *(+ `portable_generator` inside `ship_pinnace.zip`)*, `dutch_ship_medium`, `tool_cart`, `Barrel_01`
     - `handsaw_wood_4k.blend.zip`, `wooden_axe_02_4k.blend.zip`, `boulder_01_4k.blend.zip`, `grass_medium_01_4k.blend.zip`, `fern_02_4k.blend.zip`, `moss_01_4k.blend.zip` *(4K Blender masters)*
     - Nature/rocks/props (Poly Haven CC0): `coast_rocks_01..03`, `coastal_cliff_01`, `sand_rocks_small_01`, `tree_small_02`, `island_tree_01..03`, `grass_medium_01`, `fern_02`, `shrub_01..04`, `wicker_basket_01`, `metal_trash_can`, `hand_truck`, `dining_chair_02`, `dining_table`, `cardboard_box_01`, `wine_bottles_01`
   - **Procedural Vehicle Generator:** `antigravity_kit.zip` (`vehicle-3d-models` Python glTF generator) — use if you need a new vehicle type with interiors & hinged parts!

2. **Tier 2 — Online Free CC0 / No-Login Providers:**
   - **Poly Haven (`https://polyhaven.com/models`, CC0) FIRST** — note Poly Haven excels at nature/rocks/plants/succulents (`cheiridopsis_succulent`), barrels/crates, tools, furniture, bottles, and ships; it does **not** carry commercial vending machines, standard soda cans, or open passenger cars (only *Covered Car*).
   - **If Poly Haven lacks it → other free no-login CC0/CC-BY glTF/GLB providers:** e.g. **Poly Pizza (`poly.pizza`)**, **Kenney (`kenney.nl`)**, **Quaternius (`quaternius.com`)**, or `models/catalog.json` Sketchfab entries (when a free Sketchfab token is configured — e.g., `vending_machine`, `cacti_tall`). Always verify license (`CC0` preferred; credit `CC-BY` in `<film>.credits.txt`).
   - **Keep `models/files/` lean:** Permanently save ONLY common reusable assets (nature, vehicles, universal props); put one-off story-specific models inside `<video_project>/models/` or delete after delivery.

3. **Tier 3 — Detailed Multi-Part Procedural Fallback (NO Geometric Box Shapes!):**
   Only when Tiers 1 & 2 have no suitable free model — build **real multi-part procedural Three.js geometry**:
   - *Vending machine:* beveled sheet-metal cabinet, recessed interior bay with shelf rails + coil spirals, reflective glass pane, chrome door frame/hinge, backlit marquee header with canvas graphic, coin slot, bill acceptor, numeric keypad, lit button grid, recessed pickup flap, kickplate vents, rear compressor/cord.
   - *Soda cans:* `LatheGeometry` contoured aluminum cylinder with chamfered shoulder, rolled top/bottom rims, pull-tab top, **high-res painted wraparound CanvasTexture brand label** (zero plain solid cylinders!).
   - *Vehicles:* NEVER two stacked boxes + 4 cylinder wheels + dot headlights! Always use Tier 1 GLTF vehicles (`sedan`, `suv`, `pickup_truck`, `sports_car`, `delivery_van`, `vw_golf_gti_1992`, etc.) or `antigravity_kit.zip`!

## Before Using Any Model
- Run `node engine/render.mjs --look <id> sheet.jpg` to check scale (watch cm-scaled files like `vw_golf_gti_1992`!), orientation, materials, and animation clips (`bonnet_open` etc. — keep parked closed cars at `t = 0`!).
