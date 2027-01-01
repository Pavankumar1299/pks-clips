# Spatial Blocking, Pivots, Contacts & Tool Realism Gate (Mandatory for ALL Upcoming Videos)

Derived directly from visual bugs caught in finished renders (*Saw chips floating past mast*, *Lighthouse beam orbiting away from tower*, *Captain sunk inside wheelhouse floor*, *Admiral yelling away from ship*, *hands colliding*). **Think and lock ALL 6 sheets inside `BLUEPRINT.md` BEFORE writing a single line of scene code.**

---

## 1. Top-Down Site Map (Where Everything Stands & Faces)
Before coding, draw a coordinate table in `BLUEPRINT.md`:
- Exact world `(X, Y, Z)` **origin & facing vector** (`+X`, `-Z`, etc.) for every building, vehicle/ship, dock/pier, road, landmark, and background fleet.
- **No accidental teleporting or reversed orientation:** If the hero ship is docked **north (`-Z`)** of the pier, every reverse shot keeps it north (`-Z`) with bow pointing the SAME heading across cuts.

---

## 2. Character Blocking, Eyelines & Who Talks to Whom (180° Rule)
- **Conversation / Yell Direction:** When Character A talks, laughs, or yells at Character B (or a ship/building/object), place the camera so **speaker and target align along a clear visible eyeline** (3/4 angle or over-the-shoulder). **NEVER** park a furious speaker facing dead-forward with the target behind their back yelling at the empty camera lens!
- **Personal Space Clearance:** Adjacent standing characters stand **`≥ 0.90–1.10 m` apart** center-to-center (full extended arms + props NEVER overlap/touch a neighbor's hand or torso unless a deliberate handshake/shove beat!).
- **Every Character Supports Every Action:** Track `Who -> Looks At -> Holds -> Moves To -> Floor Y` for every single shot.

---

## 3. Architectural Scale, Overhead Fixtures & Zero Floor/Wall Merging
- **Character Height Reference:** Standard `ik_bean` (`scaleD = 0.56`) stands **`~1.48 m` tall**.
- **NEVER sink a character below `floorY` or shrink them to fit a doorway/window!**
- **Overhead Fixtures (Chandeliers, Fans, Hanging Lamps, Signs):** Compute the real `new THREE.Box3().setFromObject(obj)` after scaling and **mathematically mount `max.y === CEIL_Y` and assert `min.y >= floorY + 2.45 m`** (clears heads, hats, and jumping geese!). Never guess `CEIL_Y - 1.15`.
- **Doorway & Wall Corridor Clamping:** Any group of characters/animals charging through a doorway MUST be clamped inside **`[doorMinX + objHalfWidth, doorMaxX - objHalfWidth]`** (zero poking heads through jambs or side walls!), verified with `contacts.js` `CLEAR` against wall boxes!
- **Local Foot-Pivot Rotation ONLY:** NEVER call `root.rotation.z = angle` on a character positioned in world coords (swings them sideways and underground into the floor!). Rotate around the **character's own feet `(wx, floorY, wz)`** (or pass `pose.roll` directly into `ik_bean.js`!).

## 3b. Action, Walk Cycles & Word-Synced Expression Lock (NO Cardboard Sliding!)
- **Snap-and-Hold Pacing (`RICK_CHARACTER_BIBLE.md`):** Use crisp **`3–6 f` snaps** on the narrated word followed by **`12–30+ f` rock-solid holds** (no mushy endless wobble!). Saw/shovel loops run `~24 f` per cycle (`~1.25 strokes/s`).
- **NEVER slide frozen legs** with `lerp()`! Any character moving across ground (`12–18 f` brisk pass, `6–9 f` step) MUST animate alternating **`footR/footL` stride arcs + counter-swinging `handR/handL` arms + hip bob + lean** — **NO fake sustained running-in-place!**
- **Exact Word Triggers:** Laugh falls, shocks, slams, and props MUST read the **exact timestamp from `timing.json` `T.words`**, NEVER a guessed offset like `c(4) + 1.1`!
- **Verify Expression Keys:** Use only supported `ik_bean.js` keys (`eyes`: `'moon'|'laugh'|'happy'|'effort'|'smug'|'shock'|'O'|'angry'|'ring'|'wink'|'strain'|'deadpan'|'blink'`; `mouth`: `'smile'|'laugh'|'open'|'o'|'yell'|'sad'|'line'|'grit'`; `faceColor`: `'#FDF8F5'` default / `'#A464D0'` purple / `'#E85850'` red). An unknown key silently falls back to a calm smirk!

## 3c. Anti-Moonwalk, Grounded Stride & Moving-Pair Clearance Law *(MANDATORY)*
Caught in `desert-vending-final.mp4` (`0:20–0:22`): characters stared front-facing (`+Z`) into the camera while walking **backward** (`-Z`) toward the soda machine, merging inner hands and sinking ankles into the sand!
- **Heading-vs-Velocity Check (`dot(facingXZ, velocityXZ) > 0`):** Every moving character MUST face/angle along their travel direction! Run `checkNoMoonwalk(name, p0, p1, turn, camPos)` before rendering.
  - Traveling **away from camera (`-Z`)** toward a background prop? **NEVER** leave a front face staring at the lens! Either: (1) set `turn = Math.PI` (or `backView: true`) so `ik_bean.js` shows the **back of head/hair/hat**, (2) **move the camera** to a side/3/4/reverse angle so actors move **across or toward** the lens, or (3) **cut directly** to arrival!
- **Ground-Plane Foot Clamp:** Always pass `floorY` (e.g., `floorY: 0` on flat ground or exact `terrainY(x, z)`) so **both feet stay `y >= floorY`** on every single stride frame — zero sinking ankles/shins!
- **Moving-Pair Separation (`≥ 0.90–1.10 m`):** Adjacent walking/running characters MUST maintain **`≥ 0.90 m`** center-to-center distance (`≥ 1.10 m` if holding props!) across the ENTIRE path `t` so inner arms/hands NEVER overlap or merge!
- **Seating / Vehicle Pitch Lock:** Bench/chair seat ≈ `0.30×` char height, thighs horizontal, feet flat on floor (or desk feet-up); moving coaster/boat/cart riders inherit **exact vehicle pitch & roll** with waist tucked behind car walls.

---

## 4. Pivot-at-Origin Rule for ALL Rotating / Moving Parts
- **Rotating Light Beams (Lighthouse, Searchlight, Car Headlight, Lamp):**
  - Build a `pivot = new THREE.Group()` placed at the **EXACT lantern/lamp center `(lampX, lampY, lampZ)`**.
  - Translate the cone geometry so its **apex tip sits at `(0, 0, 0)`** inside `pivot` (`geo.translate(0, -len/2, 0)` before rotating outward!).
  - Rotate **`pivot.rotation.y`** — **NEVER** rotate a mesh whose geometry center is offset `(18, 0, 0)` away from the lamp!
- **Hinges, Doors, Levers, Wheels, Propellers, Clocks:** Same rule — pivot group sits at the exact physical axle/hinge origin!

---

## 5. Realistic Multi-Part Tools & Exact Contact Particle Emitters
- **NO Flat Box-Stick Tools:** Every hero tool held in a close-up must be modeled with **real recognizable sub-parts**:
  - *Hand Saw:* contoured wooden D-grip handle (with finger hole cutout!) + 2 brass medallion screws + tapered steel blade + **individual triangular saw teeth** + spine.
  - *Hammer / Axe / Wrench / Shovel / Crowbar:* sculpted head/jaw, tapered ferrule collar, turned ergonomic wooden handle.
- **Exact Particle Spawn Coordinate (Kerf / Impact Lock):**
  - Wood chips, metal sparks, dust puffs, and splash droplets **MUST spawn directly from `(contactX, contactY, contactZ)`** where the blade/tool **actually touches** the surface — **NEVER** hardcoded 1–2 m away floating across an empty hatch or deck!
  - Debris velocity flies **outward along the real cut/strike tangent, AWAY from the operator**!

---

## 6. Realistic Detailed Procedural Nature (`living_world.js`)
- **Mountains:** High-res smooth-shaded (`128×28`, **no chunky low-poly `flatShading`**) multi-octave FBM ridged peaks with **slope-based shader/vertex shading** (dark blue-grey steep rock faces vs bright sunlit snow caps & ledges + atmospheric haze).
- **Clouds:** Soft feathered multi-layer cumulus puffs with warm sunlit crests, soft cool undersides, and translucent wispy alpha edges (zero hard faceted sphere blobs!).
- **Birds:** Articulated **2-segment gull-wing birds** (streamlined body, fanned tail, hinged inner arm wing + bent outer primary tip with dark wingtips!) flapping realistically along curved gliding loops.
- **Snow / Dust / Mist:** Wind-angled depth-sorted soft alpha particles with subtle tumble.
