# Rick Character Bible — Cast, Snap-Action & Zero-Moonwalk Law

Empirical measurements from ALL 5 videos inside `references/ref_videos/` (30 fps; 10 fps action-burst strips where 1 tile = `0.1 s` = `3 f`):
- `How_one_cart.mp4` (`66.8 s`, `720×1280` — rocket cart siege)
- `pink_prision.mp4` (`65.2 s`, `1080×1920` — Baker-Miller pink jail cell)
- `The-Job-Nobody-SnapYT.App.mp4` (`60.6 s`, `1080×1920` — Japan career room)
- `Why Perfect Railroads Don't Work.mp4` (`65.2 s`, `1080×1920` — canyon railroad gaps)
- `why_do_trains.mp4` (`59.1 s`, `1080×1920` — `SEGMENT ZERO` coal race / coaster benchmark)

> **Priority:** If any older doc disagrees with this bible on cast size, action speed, walking/running, seating, expressions, or moonwalking, **this file wins**.

---

## 1. Cast Size, Hierarchy & Body Variety (7–9+ Distinct Types per Film)
Every short stages a **real cast**, never 2–3 recycled characters:
- **Minimum cast diversity:** **7–9+ distinct silhouettes** across Hero, Antagonist/Authority, Featured Side Characters, and Extras.
- **Readability = Silhouette + Headpiece + 1–2 Colors:**
  - *Hero:* unmistakable hat/hair + shirt/vest (striped engineer cap + teal vest; maroon tunic + white headband; white shirt + striped tie; light-blue shirt + lanyard; straw boater + striped vest).
  - *Antagonist / Authority:* stronger silhouette or prop (bowler hat + mustard coat + cane; top hat + purple suit; steel helmet + tall **red plume** + lamellar armor; dark suit + red tie; peaked navy guard cap + gold badge).
  - *Side / Featured Extras:* each gets its own outfit, hat/hair, AND palette (curly afro rioter, bald knitting inmate, teal corner slacker, `KEN` older coworker, ticket hawker, olive kettle-helmet soldier).
- **Body Width / Height IS Character Identity:** Vary `style.width` and `scaleD` deliberately! (e.g., `pink_prision.mp4` contrasts a huge round **300-lb bald tattooed giant** against a **skinny recruit** and medium scientist.)
- **Clone Rule:** Uniformed clones are allowed **ONLY** for genuine uniformed roles (distant armored armies, prison guards). Even foreground uniformed pairs MUST differ in **brows, mouth, eye squint, and pose**. Civilian crowds, office coworkers, and passengers NEVER share outfit + hair + color!
- **Cross-video uniqueness:** Always check `references/cast_history.json` before assigning any new cast and update it after delivery.

---

## 2. Measured Snap-and-Hold Action Timing (30 fps)
Characters feel **fast, sharp, and funny** NOT by wiggling continuously, but via **crisp `3–6 f` snaps into rock-solid `12–30+ f` holds** anchored `±1–3 f` to stressed narration keywords (`~160 WPM` ≈ `2.7 words/s`, visual change every `1.2–2.0 s`):

| Action | Measured Frame Timing (@ 30 fps) | Execution Rule |
|---|---|---|
| **Pose Snap (hit / react)** | **`3–6 f` (`0.1–0.2 s`)** | No mushy slow ease-in or constant bouncy wobble; snap straight to pose on the spoken word! |
| **Post-Action Hold** | **`12–30+ f` (`0.4–1.0+ s`)** | Hold dead still (max ±1–2 px breath / blink) so the viewer reads the joke, prop, and face. |
| **Slap / Shove** | Anticipation hold → **`3–6 f` hit** → **`3 f` knockback** | Victim whips sideways ~45° in 1 beat (`3 f`); slapper flips red + vein + dust/spark burst on contact! |
| **Vault / Dive onto Prop** | Rise **`~9 f` (`0.3 s`)** → rotate flat **`~6 f` (`0.2 s`)** → prone hold **`≥ 12 f`** | Clean upward arc over rim, 90° pivot onto belly directly touching surface (`0 px` gap). |
| **Stand-to-Sit** | Shock hold **`~9 f`** → lean + closed-eye blink **`~6 f`** → rise **`~6 f`** → **drop seated in `3 f` (`0.1 s`)** | Thighs flat on seat, shins vertical, feet flat on floor, hands snap to lap/knees. |
| **Feet Up on Desk** | Slide onto seat + legs swing up **`6–9 f` (`0.2–0.3 s`)** | Both shoes land **flat ON the tabletop**; lean back & lock scrolling phone/cup. |
| **Arm-Wrestle Slam** | Locked strain **`~27 f` (`0.9 s`)** → **slam sideways `3–6 f` (`0.1–0.2 s`)** | Elbows stay glued to table top; loser's hat tilts/lifts on slam! |
| **Sawing Rail** | Push **`~12 f`** + pull **`~12 f`** (**`~24 f` cycle ≈ `1.25 strokes/s`**) | Lean 25–35° forward; **happy/tight closed arcs (`^ ^`)** on hard pull; saw stays perpendicular to cut! |
| **Shoveling Coal** | Raise **`~6 f`** → dip **`~9–12 f`** → dig **`~9 f`** (**`~24–27 f` cycle**) | Both hands locked on shaft; `-1¢` / icon pops on lift; pile visibly depletes across cuts! |
| **Knitting / Subtle Loop** | Tiny ±few-degree wrist wobble only | Punchline is a **1-frame snap face/prop break** (e.g., snapped needles + manic grin). |
| **Floor-Crack Power-Up** | Stillness **`9–12 f`** → fists curl **`3 f`** → cracks radiate **`+3–9 f`** | Body barely moves — **the world cracks and explodes outward** around planted feet! |

---

## 3. Locomotion & ZERO-MOONWALK LAW *(MANDATORY — Kills Backward Walking!)*
Caught directly in `desert-vending-final.mp4` (`0:20–0:22`): characters stared front-facing (`+Z`) into the lens while moving deeper (`-Z`) toward the vending machine behind them, merging inner hands and dipping ankles into sand!

**NEVER violate ANY of these 5 rules:**
1. **ZERO Moonwalking (`dot(facingXZ, velocityXZ) > 0`):** Whenever a character moves from `P0` to `P1`, their facing heading / body orientation MUST agree with their travel vector!
   - Walking **toward** camera (`+Z`): front face visible (`turn ≈ 0`).
   - Walking **laterally / diagonally** across frame (`±X`): angle torso/heading (`turn ≈ ±0.6..1.3 rad`) + stride toward destination!
   - Walking **away from camera** toward a background prop (`-Z`): **EITHER** (a) turn **`turn = Math.PI`** so `ik_bean.js` hides the face plane and shows the **back of head/hair/hat**, **OR** (b) **relocate the camera** to a side/3/4/reverse angle so actors walk **across or toward** the lens, **OR** (c) **cut straight** to them arriving at the prop! **NEVER** drag a front-facing card backward toward a background prop!
2. **No Fake Running-in-Place:** In all 5 reference videos, **almost zero sustained full-body run cycles appear**. Sell urgency via: (a) brisk **`12–18 f` (`0.4–0.6 s`)** directional walk-in (`6–9 f` step), (b) hard cut straight to arrival pose, or (c) fast camera push + lean + shock face!
3. **Ground-Plane Foot Clamping:** On ground walks, clamp **both feet `footY >= floorY(x, z)`** every frame (never let stride arcs or leg bends sink ankles/shins below sand, road, or deck!).
4. **Moving-Pair Separation (`≥ 0.90–1.10 m`):** Two characters walking/running together MUST keep **horizontal center distance `≥ 0.90 m`** (or `≥ 1.10 m` if holding props!) across the **entire path `t`** — zero overlapping inner arms/hands!
5. **Rare Open-Floor Walks:** Keep walks short (2–4 per film, ≤ 36 f max, often partially framed behind desks/railings/doors), then stop cleanly to act!

---

## 4. Hands, Prop Grips & Macro Close-Up Trick
- **Two hands on working axis:** Paint roller, shovel, saw, broom → two spaced hands gripping the shaft/handle directly along the tool's real axis (saw perpendicular across rail, zero sideways cutting!).
- **Two hands on outer edges:** Newspaper, cardboard box, smartphone, tray → hands grip left and right edges cleanly at chest/waist height.
- **One straight arm for dangling/vertical props:** Cane bottom **touches ground**; key tag **hangs vertically by gravity**; stopwatch/phone raised near shoulder/eye height.
- **Macro Close-Up Trick (MANDATORY for tiny props!):** Whenever a shot involves a tiny contact detail (coin or sheet of paper in a rail gap, pouring paint into a bucket, twisting a fuse string, reading a phone inbox, prying a crate latch), **CUT straight to a macro close-up of the black stick hand/thumb pinching the prop right at the exact contact seam (`0 px` gap)!** Never force viewers to squint in a wide shot!
- **Busy idle hands:** Non-acting hands go to **hips, knees/lap, desk edge, backrest, or crossed chest** — never limp noodles hanging straight down.

---

## 5. Seating, Beam, Doorway & Vehicle Templates
- **Chair / Bench:** Seat height ≈ **`0.30×` character height**; **thighs flat horizontal**, shins vertical, feet planted flat on floor.
- **Swivel Lean-Back:** Chair tilts back **~25–30°**, back flush against backrest, feet crossed **flat ON top of desk**.
- **Narrow Beam / Ledge:** Workers sit side-by-side with legs **dangling straight down** and hands braced on knees/beam.
- **Doorways:** Character stands **`0.80–0.85×` door height** with visible headroom, framed cleanly inside jambs before walking out.
- **Train Booth / Car Interior:** Centered symmetrically against seat backrest, knees bent, feet planted on vehicle floor; unobstructed face view through clear glass/side.
- **Coaster / Boat / Open Vehicle:** **Character card inherits exact pitch & roll angle** of the moving vehicle! Shoulders/hips tuck *inside* the car wall (`waist-behind-wall` occlusion for coal tenders/carts!), heads cleanly above rim.

---

## 6. Facial Expressions & Contrast Comedy
- **1-frame expression swaps** strictly on stressed words (zero morphing/blending!).
- **Passing blink (`eyes: 'blink'`, `2–3 f`)** before major emotion shifts.
- **4-Step Anger Escalation (`rail_angry`):**
  1. White face + flat frown (`~21 f`), holding prop still.
  2. Sharp `> <` brows (`~3 f`).
  3. **Gritted teeth rectangle mouth (`mouth: 'grit'`, `~6 f`)**.
  4. **Face color swaps to purple (`#A464D0`) or red (`#E85850`)** + **`headScale: 1.08`** + symmetrical white **ear steam puffs**!
- **Effort closed arcs (`eyes: 'effort'` / `'happy'`):** `^ ^` closed arcs during hard pulls, leaning back relaxed, or lifting weight.
- **Contrast Comedy:** Pair one exploding panicked/furious character with one **calm smug/blank-grin** character in the same frame!

---

## 7. Non-Hero & Background Characters (Active, Never Mannequins!)
Every non-hero on screen MUST perform one of 3 readable jobs:
1. **Contextual loop/posture** — seated at office monitors, sharpening blade on wheel, visible inside train windows, holding spear/shield upright.
2. **Unified attention turn** — whole room turns heads simultaneously toward the hero/boss on a key beat (`job`, `21.6–22.8 s`).
3. **Staggered comic reactions (`+2–3 f` waves)** — foreground guards squinting skeptically vs smirking vs shocked; hawker waving while period townspeople file toward train.

---

## 8. Built-In Engine Helpers (`engine/kit/winklore/ik_bean.js`)
- `style.width` (body silhouette variety: `0.82` skinny, `1.0` normal, `1.38` giant!)
- `pose.headScale` (`1.08` anger pop!)
- `pose.faceColor` (`'#FDF8F5'` default, `'#A464D0'` purple anger, `'#E85850'` red rage!)
- `pose.face.eyes`: `'moon' | 'laugh' | 'happy' | 'effort' | 'smug' | 'shock' | 'O' | 'angry' | 'ring' | 'wink' | 'strain' | 'deadpan' | 'blink'`
- `pose.face.mouth`: `'smile' | 'laugh' | 'open' | 'o' | 'yell' | 'sad' | 'line' | 'grit'`
- **Auto Back-View Anti-Moonwalk:** When `pose.backView === true` OR `front.dot(toCamXZ) < -0.35` (and `!pose.keepFace`), face plane auto-hides so walking into `-Z` shows the back of head/hair/hat!
- `pose.floorY` — clamps both feet `y >= floorY` during ground walks.
- Exported helpers: `snapHold(t, t0, snapSec, from, to)`, `checkNoMoonwalk(name, p0, p1, turn, camPos)`, `attachVehiclePitch(obj, pitch, roll)`.
