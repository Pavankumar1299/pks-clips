# Visual Keyword Playbook (for any AI)

**One idea:** an AI does not know what "cinematic" means to you, but it knows exactly what *depth of field*, *subsurface scattering* or *volumetric fog* mean. Name the technique, not the vibe.

This file has 5 parts:
1. How to prompt with keywords (the formula that works on every AI)
2. Pick keywords by goal ("I want X, so add Y")
3. The full dictionary (70 keywords, what each does, the phrase to paste, the three.js recipe)
4. Ready-made stacks (the combinations from your posts) and how to use them with Gemini, ChatGPT, Claude, Antigravity and other agents
5. How we use them in your projects (cat and mouse film, You Built It shorts)

---

## 1. The prompt formula (works on Gemini, ChatGPT, Claude, Antigravity, Cursor, Claude Code)

```
[1 SUBJECT + SCALE]   Build <scene> in three.js, <size/duration/format>, all made in code (no images, no downloaded models).
[2 KEYWORD STACK]     Use these techniques, grouped by layer:
                      Geometry: ...   Materials: ...   Light: ...   Atmosphere: ...   FX: ...   Camera: ...   Post: ...
[3 HARD RULES]        Single HTML file. 60 fps target or "offline render ok". Seeded randomness. Each effect behind a toggle.
[4 ACCEPTANCE TEST]   "When I switch <keyword> off I must see <specific difference>."
[5 PROCESS]           Add keywords ONE AT A TIME. After each one, screenshot, say what changed, then continue.
```

Why each part matters
- **Layers, not a pile.** Always build in this order: geometry -> materials -> light -> atmosphere -> motion/FX -> camera -> post. Skipping order is why scenes look "AI-flat".
- **Toggles.** Ask for a switch per keyword. You (and the AI) can then see which one actually helped.
- **Acceptance test.** One sentence per keyword says what must visibly change. This stops the AI from silently skipping a technique.
- **One at a time.** The posts you shared did exactly this ("same temple, one keyword at a time"). It also finds the keyword that kills your frame rate.
- **8 to 12 keywords per scene.** More than that and nothing is done well. Pick by goal (section 2).

### What changes between AIs
| Tool | Best way to use the keywords |
|---|---|
| **ChatGPT / Gemini / Claude chat** | Paste the whole formula and ask for ONE self-contained `index.html`. Ask it to list assumptions first. Iterate by sending "add <keyword>, keep everything else". |
| **Agent IDEs (Google Antigravity, Cursor, Claude Code, Codex)** | Give the formula as the task. Add: "Run it in a browser, take a screenshot for every keyword, put them in /shots, and tell me what you could not verify." Let the agent loop; review screenshots. |
| **Image/video AIs (Imagen, Veo, Sora, Midjourney-style)** | They cannot run code, but they understand the *look*. Translate keywords to visuals: DoF = "shallow depth of field, creamy bokeh"; SSS = "backlit ears glowing"; volumetric light = "god rays through dusty air"; GI = "soft bounced warm light". Use 4-6 only. |

---

## 2. Pick keywords by goal

| I want it to look... | Add these first |
|---|---|
| **Less like CG / less floating** | Ambient occlusion, Soft shadows (PCSS), Roughness variation, Weathering, Procedural noise |
| **Realistic materials** | PBR materials, Environment mapping, Normal maps, Clear coat, Cloth fuzz / sheen |
| **Alive and organic** | Wind simulation, Instanced foliage, Fractal branching, Shell texturing (fur), Subsurface scattering |
| **Huge and atmospheric** | Volumetric fog, God rays, Physical sky, Volumetric clouds, Depth of field (tilt-shift for tiny) |
| **Moody / night** | Practical lights, Emissive windows, Bloom, Volumetric fog, Colour grade |
| **Water scenes** | Water shader, Planar reflection, Flow map, Caustics, Ripple simulation, Mist and spray |
| **Fast action** | Per-object motion blur, Camera path, Heat haze, Particle systems, Vapor cone, Dynamic reflections |
| **Cinematic finish (last)** | Tone mapping, Colour grade, Bloom, Depth of field, Vignette + film grain |
| **Cheap but convincing (low GPU)** | Instancing, Bump mapping, FogExp2, Baked AO, Bloom, Vignette; avoid Refraction, POM, Volumetric clouds |

### Keyword cost warning (CPU-only render or phones)
Heavy: Refraction/water refraction, Parallax occlusion, Volumetric clouds, Ray marching, Path tracing, Dynamic reflections, Per-object motion blur, Strand-based hair, Global illumination.
Cheap swaps: Refraction -> tinted transparent plane; POM -> normal map; GI -> hemisphere + bounce fill lights; motion blur -> offline sub-frame averaging; volumetric light -> additive cone meshes.

---

## 3. The dictionary

Every keyword from your posts and lists, grouped by purpose. Each row says what it does, when to use it, the exact phrase to put in a prompt, and the three.js way to build it. Cost = how heavy it is to render (low / medium / heavy).

**Count:** 70 keywords in 10 groups. Machine-readable copies: `keywords.json`, `keywords.csv`.


## A. Geometry & world-building

| Keyword | What it does | Best for | Prompt phrase | three.js recipe | Cost |
|---|---|---|---|---|---|
| **Procedural modeling** | Builds shapes from rules/loops instead of imported files, so every part can be tuned | buildings, props, machines, anything repeated with variation | "Build the object procedurally from code with parameters (height, count, seed), no imported models" | Group + loops of Box/Cylinder/Lathe/Extrude geometry; seeded random; functions that return Groups | low |
| **Procedural architecture** | Columns, arches, windows, stairs generated from dimensions | temples, stations, streets, cities | "Generate the architecture procedurally: column spacing, arch radius, window grid as parameters" | LatheGeometry for columns, ExtrudeGeometry for arches, loops for facades | low |
| **Displacement mapping** | Moves real vertices using a height map so surfaces have true depth and silhouette | cliffs, ground, rock, cracked walls | "Use displacement (not just bump) so the silhouette changes; subdivide the mesh enough" | MeshStandardMaterial.displacementMap + displacementScale on a high-segment PlaneGeometry | medium |
| **Noise displacement** | Pushes vertices by layered noise to make natural lumpy terrain or rock | hills, asteroids, clouds, rock | "Displace vertices with fractal (fbm) noise, 4-6 octaves, seeded" | Vertex shader or CPU loop over geometry.attributes.position with a noise function | low |
| **Ridged multifractal** | Noise with sharp crests, gives mountain ridges instead of soft blobs | mountains, canyons, veins | "Use ridged multifractal noise for the mountain heightfield" | 1 - abs(noise) squared, summed over octaves, weighted by previous octave | low |
| **Hydraulic erosion** | Simulates water carving valleys, so terrain stops looking like plastic cones | realistic mountains, riverbeds | "Run a hydraulic erosion simulation on the heightmap (thousands of droplets) before meshing" | CPU droplet simulation on a Float32Array heightmap, then build geometry once | medium |
| **Signed distance fields (SDF)** | Defines shapes by distance functions so blobs blend smoothly; great for organic forms | creatures, rocks, characters, smooth cliffs | "Model it with signed distance fields and smooth-min unions, then mesh it (marching cubes) or ray march it" | MarchingCubes addon, or sample an SDF into a grid and extract a mesh; or a fragment-shader raymarcher | medium |
| **Fractal branching / L-system** | Branches split recursively into smaller branches, so trees look grown, not stuck together | trees, lightning, coral, roots, rivers | "Generate trees with recursive fractal branching: split angle, length ratio 0.7, depth 6, seeded" | Recursive function placing tapered cylinders, leaves as alpha cards at the tips | medium |
| **Diffusion-limited aggregation (DLA)** | Particles stick as they random-walk, growing branching crystal and coral shapes | ice, frost, lightning, coral, cracks | "Grow it with diffusion-limited aggregation, then render the points as instanced spheres" | JS random-walk on a grid, then InstancedMesh of the stuck cells | medium |
| **Instancing / instance scattering** | Draws thousands of copies in one draw call, each with its own position/rotation/scale | grass, trees, moss, stones, crowds, bricks | "Use instancing: scatter N thousand copies with random scale/rotation, one draw call" | THREE.InstancedMesh + setMatrixAt loop; InstancedBufferAttribute for per-instance colour | low |
| **Instanced foliage / grass** | Dense plants made from cheap blades or cards with wind | meadows, forests, hedges | "Instanced grass: 200-400k blades, wind sway in the vertex shader, colour gradient root to tip" | InstancedBufferGeometry blade (3-5 tris) + vertex shader sway weighted by height | medium |
| **World dressing** | Small props (lamps, flags, signs, people) that make a scene feel lived in and give scale | any scene that looks empty | "Dress the world: lamps, flags, laundry lines, bikes, tiny people for scale" | Reusable prop builders placed with seeded randomness near paths and walls | low |
| **Photoscanned assets** | Real-world scanned meshes with PBR textures; most realistic but not code-made | cars, rocks, hero props | "Use scanned PBR assets (user-supplied GLB) for the hero object only" | GLTFLoader + DRACO; check licence; needs files, cannot be generated in code | medium |
| **Interior mapping** | Fakes a full room behind each window with a shader, so a building looks furnished | skyscrapers, city nights | "Use interior mapping so every window shows a different lit room" | Fragment shader ray-boxing a room per window cell, random furniture colours/lights | medium |

## B. Surface & materials

| Keyword | What it does | Best for | Prompt phrase | three.js recipe | Cost |
|---|---|---|---|---|---|
| **PBR materials** | Roughness/metalness/base colour that react to light the way real materials do | everything; the base of realism | "Use PBR materials: set roughness and metalness per material, add an environment map" | MeshStandardMaterial / MeshPhysicalMaterial + scene.environment (PMREM) | low |
| **Procedural textures** | Wood, bark, moss, marble made from noise/functions, no image files | code-only scenes, infinite variety | "Generate textures procedurally (noise, voronoi, stripes), no image files" | CanvasTexture or fragment-shader noise (fbm, voronoi); repeat + seed | low |
| **Procedural noise** | Random variation so repeated pieces are not identical | bricks, tiles, floors, dust | "Add procedural noise so every tile has its own shade and wear" | Per-instance colour jitter or noise-multiplied map | low |
| **Roughness variation / roughness map** | Different parts of a surface shine differently, the biggest realism cue after shadows | floors, metal, skin, cars | "Vary roughness with a noise map: glossy puddles, dull dust, worn edges" | material.roughnessMap (canvas noise) or roughness set in onBeforeCompile | low |
| **Bump mapping** | Fakes small surface relief by tricking the lighting, cheap detail | stone, bark, fabric, skin pores | "Add bump mapping for fine stone/bark detail" | material.bumpMap + bumpScale | low |
| **Normal maps** | Stores surface direction per pixel for sharper fake detail than bump | cracks, scales, tread, cloth weave | "Add normal maps for cracks and surface detail (generate from a height canvas)" | material.normalMap; build from heightmap via Sobel filter on a canvas | low |
| **Parallax occlusion mapping (POM)** | Normal map that appears to have real depth when viewed at an angle | cobblestones, bricks, tread | "Use parallax occlusion mapping on the cobblestone road" | Custom shader: ray-march the height map in tangent space (not built in) | heavy |
| **Weathering** | Edge wear, grime, rust and stains that show age | machines, ruins, cars, walls | "Weather it: edge wear, dirt in crevices, rust streaks, dust on top" | Noise + curvature/height masks into colour and roughness; AO in crevices | low |
| **Clear coat / clearcoat flake shader** | Glossy lacquer layer over a coloured base with metallic sparkle | cars, helmets, toys | "Car paint: clearcoat layer plus metallic flake sparkle" | MeshPhysicalMaterial clearcoat, clearcoatRoughness; flake noise in normal/sparkle via onBeforeCompile | medium |
| **Environment mapping** | Surrounding light and reflections come from a sky/room image | reflections on any shiny thing | "Light with an environment map so metals and glass reflect the sky" | PMREMGenerator + RoomEnvironment or Sky render target -> scene.environment | low |
| **Refraction** | Light bends through transparent material, distorting what is behind it | glass, water, gems, ice | "Refraction with ior 1.33 (water) / 1.5 (glass), thickness, a touch of dispersion" | MeshPhysicalMaterial transmission, ior, thickness, dispersion | heavy |
| **Subsurface scattering (SSS)** | Light enters and glows through thin things: ears, leaves, wax, skin, flags | ears, leaves, skin, wax, cloth | "Subsurface scattering / translucency: backlit leaves and ears glow when the sun is behind them" | MeshPhysicalMaterial transmission+thickness, or a back-light wrap term in onBeforeCompile | medium |
| **Cloth fuzz / sheen** | Soft rim glow on fabric and fuzzy edges | velvet, plush, felt, peach fuzz | "Cloth fuzz shading: sheen at grazing angles" | MeshPhysicalMaterial sheen, sheenRoughness, sheenColor | low |
| **Cable knit / woven pattern** | Raised braided pattern on fabric | sweaters, rope, baskets | "Procedural cable-knit normal map" | Height canvas of braided sinus curves -> normal/bump map | low |
| **Holographic foil / iridescence** | Colour that shifts with view angle, like foil or oil on water | foil, bubbles, sci-fi UI, beetles | "Holographic foil: iridescence that changes hue with viewing angle" | MeshPhysicalMaterial iridescence, iridescenceIOR, thickness range | low |
| **Snow accumulation shader** | White layer settling on upward-facing surfaces, with sparkle | winter scenes, rooftops, rocks | "Snow accumulation shader: blend by world normal.y plus noise, sparkle on top" | onBeforeCompile mixing white by smoothstep(normal.y), noise breakup | medium |
| **Alpha masking / alpha-cut** | Leaves, ferns, vines cut from flat cards with transparency | foliage, fences, chains | "Alpha-cut foliage cards (alphaTest) instead of solid planes" | material.alphaTest + map with alpha; double-sided | low |

## C. Light & shadow

| Keyword | What it does | Best for | Prompt phrase | three.js recipe | Cost |
|---|---|---|---|---|---|
| **Physical sky** | Real sun/sky colours by time of day | outdoor scenes, sunrise/sunset | "Use a physical sky with sun elevation and turbidity set for sunrise" | Sky addon (examples/jsm/objects/Sky.js) + DirectionalLight from sun vector | low |
| **Global illumination (GI)** | Light bounces so colours bleed and shadows are never pure black | interiors, realism | "Global illumination: coloured bounce light, soft ambient, no pitch-black shadows" | three.js has none real-time by default: fake with HemisphereLight + light probes + bounce fill lights, or use three-gpu-pathtracer offline | heavy |
| **Ambient occlusion (AO)** | Darkens corners and contact points so objects sit in the world | everything; fixes floating look | "Ambient occlusion: dark where surfaces meet" | SSAOPass / GTAOPass in EffectComposer, or baked aoMap | medium |
| **Soft shadows (PCSS)** | Shadows that blur with distance from the caster, not razor-sharp | outdoors, hero objects | "Soft shadows (PCSS) so the penumbra widens with distance" | PCFSoftShadowMap or VSM, larger shadow radius; PCSS via the three.js pcss example shader chunk | medium |
| **Cascaded shadow maps (CSM)** | Sharp shadows near the camera and coarser far away, over huge areas | open worlds, driving, flying | "Cascaded shadow maps so near shadows are crisp over a large level" | CSM addon (examples/jsm/csm/CSM.js) | medium |
| **Softbox / area key light** | Large soft light source like a photo studio softbox | product shots, interiors, characters | "Key light from a large softbox (area light), cool rim light from behind" | RectAreaLight + RectAreaLightUniformsLib (no shadows; pair with a shadow light) | medium |
| **Practical lights** | Visible lamps/windows that actually light the scene | night scenes, interiors, streets | "Practical lights: the lamps and windows in the scene are the light sources" | PointLight/SpotLight placed at emissive meshes; limit count for speed | medium |
| **Emissive materials / window light** | Surfaces that emit light colour (windows, screens, lamps) | night villages, neon, UI, lamps | "Emissive windows light up after dark; add bloom" | material.emissive + emissiveIntensity; time-based window toggling via instance colour | low |
| **MegaLights (UE)** | Unreal Engine 5.5+ feature: thousands of shadow-casting lights cheaply | big night cities in Unreal | "(Unreal only) Enable MegaLights; in three.js fake with emissive + few real lights + bloom" | No equivalent in WebGL: use a few key lights + emissive maps + bloom | heavy |

## D. Atmosphere & volumetrics

| Keyword | What it does | Best for | Prompt phrase | three.js recipe | Cost |
|---|---|---|---|---|---|
| **Volumetric fog / light** | Fog that has thickness and catches light, creating distance and mood | mist, mornings, interiors with dust | "Volumetric fog: layered height fog, lit by the sun, denser in valleys" | FogExp2 (cheap), ray-marched fog pass, or stacked noise planes; animate density | medium |
| **God rays / crepuscular rays** | Visible beams of light through gaps, windows, trees | windows, forests, temples, mornings | "God rays: light beams through the window with floating dust" | Radial blur pass, additive cone meshes with noise shader, or ray-marched shadow-map shafts | medium |
| **Volumetric clouds** | Fluffy clouds with lit edges and shadowed bases | skies, flights, mountains | "Volumetric clouds: ray-marched 3D noise with light scattering" | Fragment-shader raymarch through Data3DTexture noise; or layered sprites if cheap | heavy |
| **Volumetric smoke / steam** | Soft billowing smoke or steam with depth | trains, kitchens, fires, engines | "Volumetric steam rising from the vents, lit from behind" | Many soft noise-textured sprites, additive/alpha, slow rise + expansion; or 3D noise raymarch | medium |
| **Heat haze distortion** | Air above hot things wobbles the background | engines, deserts, fire, exhaust | "Heat haze: screen-space wobble above the exhaust" | Post pass distorting UV with scrolling noise, masked by a heat-source mask | medium |
| **Vapor cone (Prandtl-Glauert)** | White cone of condensation around a jet near Mach 1 | fighter jets, rockets | "Vapor cone: translucent noisy shell snapping around the aircraft near Mach 1" | Fresnel-faded cone mesh + noise shader, triggered by speed | medium |

## E. Water & fluids

| Keyword | What it does | Best for | Prompt phrase | three.js recipe | Cost |
|---|---|---|---|---|---|
| **Water shader** | Animated surface with waves, reflection, refraction, foam | oceans, lakes, pools | "Water shader: animated normals, fresnel reflection, depth colour, foam at edges" | Water addon (examples/jsm/objects/Water.js) or custom shader with scrolling normal maps | medium |
| **Planar reflection** | True mirror reflection of the scene on a flat surface | still lakes, polished floors, ice | "Planar reflection so the lake mirrors the cliffs" | Reflector (examples/jsm/objects/Reflector.js) | medium |
| **Flow map** | Texture of directions so ripples and foam follow a current | rivers, waterfalls, lava | "Flow map: ripples and foam follow the current direction" | Two-phase scrolling normal map offset by flow texture (three.js webgl_water_flowmap) | medium |
| **Ripple simulation** | Rings spreading from disturbances and interfering | puddles, pools, raindrops | "Ripple simulation: heightfield wave equation reacting to footsteps/drops" | Ping-pong DataTexture or GPUComputationRenderer heightfield; normals from height | medium |
| **Caustics** | Bright wobbling light patterns on the bottom of pools | pools, seabeds, glass shadows | "Caustics: animated light net on the pool floor" | Animated voronoi/noise texture as additive projection (light map) or spotlight.map | medium |
| **Water refraction** | Bends the view of things underwater | pools, streams, glass of water | "Water refraction: objects below the surface shift and tint with depth" | Transmission material or render-target distortion + depth-based absorption | heavy |

## F. Vegetation & fur

| Keyword | What it does | Best for | Prompt phrase | three.js recipe | Cost |
|---|---|---|---|---|---|
| **Shell texturing (fur)** | Stacks of semi-transparent layers make fuzzy fur on any mesh | animals, moss, carpet, peach fuzz | "Fur via shell texturing: 8-32 shells, noise alpha, shorter at tips, gravity and wind" | Duplicate meshes scaled outward with alphaMap/alphaTest per shell (used in the cat film) | medium |
| **Strand-based hair** | Individual hairs rendered as curves with anisotropic highlights | long hair, manes, tails, whiskers | "Strand-based hair: ribbon strips with Kajiya-Kay highlight, tapered tips" | Instanced thin ribbon geometry + custom shading; or hair cards with alpha | heavy |
| **Wind simulation** | Grass, trees and cloth move with gusts | foliage, flags, hair | "Wind: sway weighted by height, with gusts travelling across the field" | Vertex shader: sin(time + worldPos) * heightWeight * gustNoise | low |
| **Leaf translucency** | Leaves glow green-yellow when light shines through | forests, plants | "Leaf translucency: back-lit leaves glow" | Back-light term (dot(view, light)) tint in leaf shader | low |

## G. Particles & FX

| Keyword | What it does | Best for | Prompt phrase | three.js recipe | Cost |
|---|---|---|---|---|---|
| **Particle systems** | Many small moving elements: dust, sparks, spray, rain, fireflies | dust motes, spray, fire, snow | "Particle system: emitter, lifetime, velocity, size over life, soft fade" | Points/InstancedMesh updated on CPU or GPU (GPUComputationRenderer) | medium |
| **Mist and spray** | Soft particles at the base of falls and waves | waterfalls, surf | "Mist and spray particles under the falls" | Soft sprites with noise alpha, additive blending, upward velocity | medium |
| **Bloom** | Bright areas bleed light into surroundings | lamps, engines, sun, magic | "Bloom on emissive lights only (threshold 0.9)" | UnrealBloomPass in EffectComposer; selective bloom via layers | medium |

## H. Camera & lens

| Keyword | What it does | Best for | Prompt phrase | three.js recipe | Cost |
|---|---|---|---|---|---|
| **Depth of field (DoF)** | Focus plane with blurred foreground/background; makes small things look tiny and draws the eye | macro, miniatures, close-ups | "Shallow depth of field, focus on the mouse's face, rack focus to the cat" | BokehPass/BokehShader in EffectComposer; or accumulate jittered camera frames offline | medium |
| **Per-object motion blur** | Moving objects smear along their motion; makes fast action feel real | chases, cars, flights | "Motion blur from object velocity (or 180-degree shutter)" | Offline: render sub-frames and average (best). Realtime: velocity buffer pass | heavy |
| **Camera path / spline** | Camera follows a smooth designed curve with easing | fly-throughs, reveals, chases | "Camera path along a spline with ease-in/out, look-at target on a second spline" | CatmullRomCurve3 for position and for target; getPointAt(easedT) | low |
| **Quaternion rotation** | Smooth 3D rotation without gimbal lock, for rolls and banking | aircraft, camera rolls, tumbling objects | "Rotate with quaternions (slerp) so the roll through the gap is smooth" | THREE.Quaternion.slerp / setFromAxisAngle; camera.quaternion | low |

## I. Post & finishing

| Keyword | What it does | Best for | Prompt phrase | three.js recipe | Cost |
|---|---|---|---|---|---|
| **Tone mapping** | Compresses bright values naturally so highlights do not clip harshly | everything, last step before grade | "Filmic tone mapping (ACES/AgX) with exposure tuned" | renderer.toneMapping = ACESFilmicToneMapping; toneMappingExposure | low |
| **Colour grade** | Overall colour mood: teal/orange, warm golden hour, cold night | final look | "Colour grade: warm highlights, teal shadows, slight contrast and saturation" | ShaderPass with colour matrix/LUT, or ffmpeg eq/curves/colorbalance at encode | low |
| **Vignette + film grain** | Dark edges and fine noise that hide CG cleanliness | cinematic feel | "Subtle vignette and film grain" | Post shader, or ffmpeg vignette + noise filters at encode | low |
| **Cinematic finish** | Bundle: DoF + bloom + grade + vignette + grain + motion blur + letterbox | final polish | "Cinematic finish: shallow DoF, bloom on lights, filmic grade, vignette, grain" | EffectComposer chain + encode-time filters | medium |

## J. Rendering methods

| Keyword | What it does | Best for | Prompt phrase | three.js recipe | Cost |
|---|---|---|---|---|---|
| **Ray marching** | Renders SDF scenes in a fragment shader: clouds, blobs, fractals, fog | clouds, abstract worlds, volumes | "Ray march the scene in a fragment shader with SDF primitives" | Fullscreen quad shader: march ray steps, estimate normals by gradient | heavy |
| **Path tracing** | Accurate light bounces, caustics, soft shadows, slow but photoreal | stills, hero shots | "Render with a path tracer for physically accurate lighting (offline)" | three-gpu-pathtracer (needs GPU); in CPU-only sandboxes use rasterised fakes | heavy |
| **Dynamic reflections** | Reflections that update as things move | cars, glass, mirrors | "Dynamic reflections: update a cube camera every frame on the car" | CubeCamera + WebGLCubeRenderTarget; envMap on material; update per frame or every N frames | heavy |

---

## 4. Ready-made stacks (from your posts)

Each stack is "same scene, one keyword at a time". Paste the stack into the formula in section 1.

| Scene | Stack (in build order) |
|---|---|
| **Miniature train station** | Procedural noise -> Softbox key light -> Bump mapping -> Instance scattering (moss) -> Roughness variation -> Water refraction -> Practical lights -> Volumetric steam -> Depth of field -> Bloom + colour grade |
| **Race / desert canyon** | Procedural noise -> Normal maps -> Roughness -> Ambient occlusion -> Soft shadows -> Subsurface scattering (flag) -> Planar reflection (ice) -> Volumetric fog -> Bloom (engines) -> Tone mapping |
| **Valley at golden hour** | Displacement -> Procedural textures -> Alpha-cut foliage -> Instancing -> Soft shadows -> Subsurface scattering (flowers) -> Planar reflection (lake) -> Animated normals (water) -> Volumetric fog -> Emissive + bloom (windows) |
| **Temple / garden at sunrise** | Signed distance fields -> Procedural architecture -> Instanced foliage -> World dressing -> Flow maps + mist -> Global illumination -> Volumetric clouds -> God rays -> Cinematic finish |
| **Jet over mountains** | Hydraulic erosion -> Crepuscular rays -> Vapor cone -> Interior mapping (city windows) -> Quaternion rotation (roll through a gap) |
| **Car showcase** | Clearcoat flake shader -> Dynamic reflections -> Environment mapping -> Cascaded shadow maps -> Heat haze -> Volumetric smoke -> God rays -> Per-object motion blur (plus scanned assets if you supply them) |
| **Street at night** | Brick texture (procedural) -> Roughness map -> Procedural modeling -> Emissive light -> Particles -> Reflections -> Translucency -> Depth of field |
| **Village after dark** | Instanced grass -> Shell texturing (moss/fur) -> Subsurface scattering (leaves) -> Snow accumulation -> Emissive windows -> Bloom -> Environment mapping |
| **Cliffside waterfall** | Displacement -> Fractal trees -> Alpha masking -> Procedural textures -> Soft shadows -> Ambient occlusion -> Planar reflection -> Flow map -> Particle mist -> Volumetric lighting -> Bloom (lanterns) |

### Copy-paste templates

**A. Chat AI (Gemini / ChatGPT / Claude)**
```
Build a 12-second three.js scene of <SUBJECT>, in ONE index.html, everything generated in code (no images, no downloaded models).
Layers and keywords (build in this order, each behind a toggle key 1-9):
 Geometry: <...>
 Materials: <...>
 Light: <...>
 Atmosphere: <...>
 FX: <...>
 Camera: <...>
 Post: <...>
Acceptance tests: for each keyword write one sentence "if I switch this off I will see ...".
Before coding, list your assumptions. After coding, list which keywords you simplified and why.
```

**B. Agent IDE (Antigravity / Cursor / Claude Code)**
```
Task: <SUBJECT> in three.js (Vite or single HTML).
Keyword stack: <...>
Process: implement ONE keyword at a time. After each: run in the browser, save a screenshot to /shots/NN-<keyword>.png, write one line on what changed and the frame time.
Stop and ask if a keyword needs an asset you do not have.
Final: a contact sheet of all screenshots + a README listing what each toggle does.
```

**C. Image / video AI**
```
<SUBJECT>, <time of day>. Shallow depth of field, creamy background blur. Soft warm key light with cool rim light. Volumetric god rays through dusty air. Backlit translucent <leaves/ears/flags> glowing. Subtle film grain and bloom on practical lights. Cinematic colour grade, <teal/orange>. 35mm, low angle.
```

---

## 5. How we use this in your projects

### Cat and mouse film (already built, v1)
| Keyword | Status in v1 | Next upgrade |
|---|---|---|
| PBR materials, Environment mapping | used (room, car) | add HDRI-like warm environment for fur/car reflections |
| Clear coat (car paint) | used | add flake sparkle |
| Shell texturing (fur) | used on cat and mouse | more shells + finer noise, strand whiskers |
| Soft shadows, Ambient occlusion | partly (soft shadow map only) | add AO pass or baked contact blobs everywhere |
| Practical lights, Emissive, Bloom | lamp + window | bloom on lamp, headlights, mouse-hole light |
| Subsurface scattering | not yet | ears and mouse ears glow when backlit by the window |
| God rays + dust particles | not yet | window beams with floating dust, key for mood |
| Depth of field | not yet | rack focus cat eye -> mouse; macro smile shot |
| Per-object motion blur | not yet | sub-frame averaging on chase shots |
| Planar reflection / roughness variation | not yet | glossy floor reflecting the car |
| Colour grade, vignette, grain | done at encode | stronger grade, letterbox option |
| Camera path | cuts only | add 2-3 long dolly moves |

### You Built It shorts
Add a "keyword stack" line to every blueprint (8-12 keywords with a purpose each). Good defaults: Procedural modeling, Instancing (city), PBR, Ambient occlusion, Soft shadows, Weathering (machine wear), Volumetric dust, Particle systems (dust and sparks), Heat haze (hydraulics), Depth of field (scale), Bloom (lights), Tone mapping + grade, Camera path.

---

## 6. Pitfalls
- **Keyword soup.** 15 keywords in one go makes the AI skip half. Use stacks of 8 to 12 and ask for toggles.
- **No acceptance test.** Without "what I must see", an AI can claim a keyword is done when it is not.
- **Engine-only words.** MegaLights, Nanite and Lumen are Unreal Engine features; for three.js use the "cheap swap" or ask the AI to approximate and say so.
- **Assets.** "Photoscanned assets" need files you provide; code-only prompts cannot make them.
- **Order.** Post effects (bloom, DoF, grade) go last; adding them first hides problems in geometry and light.
- **Verify.** Always ask for screenshots per keyword and compare on/off.
