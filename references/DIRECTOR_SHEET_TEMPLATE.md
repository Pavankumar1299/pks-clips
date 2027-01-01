# DIRECTOR.md — Mandatory Shot-by-Shot Direction & Sign-Off Sheet
> **NO scene code may be written until `<project>/DIRECTION.md` is filled out.**
> **NO full MP4 render may begin until the Director checks `[x]` on EVERY shot row after visually inspecting close-up stills.**

This exists specifically to stop recurring mistakes: backwards/belly-held props, already-open lids, missing water/chip VFX, characters facing wrong way, walking in place, cloned crowd outfits, and hats teleporting already in mid-air.

---

## 1. Unique Cast Registry (7–9+ Distinct Silhouettes — Check `references/cast_history.json` FIRST!)
**Rule:** Build **7–9+ distinct character silhouettes** per video. NEVER reuse an outfit + hat + color palette from a previous video. **NEVER** clone civilians — vary outfit, hat/hair, palette, AND **`style.width` / body build** (giant `1.35`, normal `1.0`, skinny `0.82`)! Uniformed clones allowed ONLY for armies/guards (foreground pairs still get distinct faces/brows!).

| Cast Name | Role | Build (`width` / `scaleD`) | Outfit (`ik_bean` kind) | Hat / Hair | Colors (Primary / Accent) | Facial Flair (glasses/mustache/etc.) | Matches past film? |
|---|---|---|---|---|---|---|---|
| `[Lead]` | Hero | `1.0 / 0.56` | *(new kind)* | *(new hat/hair)* | `#hex / #hex` | *(none / glasses / mustache)* | `[ ] NO` |
| `[Rival]` | Antagonist | `1.2 / 0.58` | *(different kind)* | *(different hat/hair)* | `#hex / #hex` | *(...)* | `[ ] NO` |
| `[Side / Extra 1..N]` | Non-Hero | *(vary width!)* | *(all distinct!)* | *(all distinct!)* | *(all distinct!)* | *(...)* | `[ ] NO` |

---

## 2. Prop Grip Origin & Physical Contact Table
**Rule:** Every prop's **local mesh origin `(0, 0, 0)` MUST sit directly on its grip handle** — NEVER at the cylinder belly, blade middle, or behind the hip!

| Prop Name | Local `(0,0,0)` Grip Point | Which Hand (`L`/`R`/`Both`) | Action Orientation (Toward What?) | Active Contact Effect (VFX) | Macro Close-Up Cut? | Close-Up Still Verified? |
|---|---|---|---|---|---|---|
| e.g. Crowbar | Handle butt / mid-grip | `R` (raised to target!) | Curved claw wedged **under closed lid edge** | Splinters/dust right at seam! | `[ ]` (if tiny!) | `[ ]` |
| e.g. Watering Can | Top/rear **curved handle** | `R` | Tilted down so **spout aims at plant pot** | Soft falling water droplets onto soil! | `[ ]` | `[ ]` |
| e.g. Camera / Phone | Rear body grip | `Both` or `R` | **Raised to eye height**, lens pointing straight **at subject!** | Subtle lens flash / screen glow! | `[ ]` | `[ ]` |
| e.g. Coin / Paper / Key | Finger pinch edge | `R` (or `L`) | Aligned **exact seam/gap** | Spark/bend/click on contact | `[x] MANDATORY` | `[ ]` |

---

## 3. Shot-by-Shot Director's Sheet (BEFORE → PEAK → AFTER Continuity!)
**Rule:** Never teleport straight to the AFTER state!
- A box/crate opens: **BEFORE** (closed, tool wedged at seam) → **PEAK** (lever pry, lid snaps upward) → **AFTER** (lid open, subject peeks out).
- A hat blasts off: **BEFORE** (hat **ON head**, `t < trigger`) → **PEAK** (lifts off crown right on word trigger w/ puff/wind lines) → **AFTER** (spins high above bald head!).
- People walking down a road/queue: **Start `(x0, z0)` → End `(x1, z1)` MUST MOVE forward** synchronized with stride phase (**ZERO walking in place!**), with heads/phones/cameras aimed at the **story subject**!

| Shot # | Word Cue (`T.words`) | Start–End (s) | Cam Pos / Look / FOV | Actor `(x, y, z)` Start → End | Travel vs Facing (`dot > 0`, NO Moonwalk!) | Prop & Contact State (`BEFORE → PEAK → AFTER`) | Timing (Snap/Hold) & Face Key | VFX Emitter `(x,y,z)` | Still Checked |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `"..."` | `0.0–...` | `...` | `...` | `...` | `...` | `3–6f snap → hold / ...` | `...` | `[ ]` |

---

## 4. Director Pre-Render Rejection Gate (ALL Must Be `[x]`!)
- [ ] **Unique cast (7–9+ silhouettes):** Zero recycled outfits/hats/palettes from `cast_history.json`; varied `width`/builds; zero cloned civilian extras; foreground guards have distinct faces.
- [ ] **ZERO Moonwalking (`dot(facingXZ, velocityXZ) > 0`):** Every moving character faces their travel vector (or auto `backView` when walking away into `-Z`, OR camera rotated sideways!). **NO backward walking staring into the lens!**
- [ ] **Grounded feet & moving-pair clearance:** `floorY` clamped so ankles/shins NEVER sink below sand/road/floor; moving pairs stay **`≥ 0.90–1.10 m`** apart across the entire path so inner hands NEVER merge/collide!
- [ ] **Snap-and-hold timing (`RICK_CHARACTER_BIBLE.md`):** `3–6 f` snappy hits into `12–30+ f` crisp holds; NO endless bouncy wiggle; NO running-in-place cycles (use `12–18 f` brisk pass or hard cut!).
- [ ] **Exact handle grips & macro cuts:** Every held tool/jug/camera/phone checked in a **tight close-up crop** (`0 px` gap, grabbing the **handle**, pointing **toward its target**); tiny props (coin, paper, key, paint pour, latch, phone screen) get a **macro hand close-up cut**.
- [ ] **Seating & vehicle pitch contacts:** Bench/chair ≈ `0.30×` height, thighs flat, feet on floor; beam sitters dangle legs; moving coaster/boat/cart riders inherit **exact vehicle pitch & roll** with waist tucked behind car rim.
- [ ] **4-step anger & active non-heroes:** Word-synced `1 f` expression swaps (`blink` pass before big flips, purple/red anger + `headScale: 1.08` + ear steam, calm-vs-panicked contrast comedy); background extras hold contextual loops, unified head-turns, or staggered reactions.
- [ ] **Active effects & no teleporting reveals:** Watering cans sprinkle real droplets; saws emit chips **right at blade-wood kerf**; closed lids pried open on screen; hats sit **on head** before blasting upward on exact word; falls pivot around **feet**.
- [ ] **Architecture & clearances:** Overhead fixtures mounted via `Box3` (`min.y >= floorY + 2.45 m`), doorway crowds clamped strictly inside jambs, doorways `≥ 1.15–1.25×` char height, zero characters sunk below `floorY`.
- [ ] **Update `cast_history.json`** after the video ships so the next video avoids repeating this cast!
