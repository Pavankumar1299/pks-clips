# Literal Word-to-Visual Sync, 3-Direction Walk & Solid-Obstacle Law

> **PRIORITY:** Mandatory for **ALL** upcoming videos. Created directly from real bugs in `desert-vending-v2-final.mp4` (`0:44–0:55`):
> 1. Characters walked **through** real parked cars (`z = 4.65–4.85` inside `laneZ = 5.35` front fender!).
> 2. Characters crossed legs into **X-shaped "polio" bends** because `fRx/fLx` used hardcoded world `-X/+X` instead of `right = (-cos(turn), 0, sin(turn))`.
> 3. `bun` hair caps pulled **down over eyes** (`thetaLength = 0.58π` at `y = 0.12`).
> 4. **Audio-to-Visual mismatches:** voice said *"neon lights blink on"*, *"snapping photos"*, *"gulping"*, *"filled his entire truck with cash"* — while the frame showed static smiles, hip-height phones, or angry Sheriff Hank instead!

---

## 1. THE GOLDEN RICK LAW: "SHOW EXACTLY WHAT THE VOICE SAYS!"
Every single concrete **noun** and **action verb** in the narration **MUST be visibly happening on screen within `±2 frames` of that exact spoken word**.

Before writing ANY scene code, fill out the **Word-to-Visual Proof Table** inside `DIRECTION.md`:
| Spoken Word / Phrase | Time (`T.words`) | What MUST Be Visible On Screen (Exact Action!) | BANNED Substitute |
|---|---|---|---|
| *"lights blink on"* | `t` | Dark panel → 2 f flicker OFF/ON → bright glowing tube/panel! | Already-on static light |
| *"snaps a photo"* | `t` | Phone/camera **raised to eye height (`hRy = 2.48` in `ik_bean` units!)**, lens aimed **AT target** + 2 f white flash! | Phone hanging at hip/belly |
| *"gulping"* | `t` | **Can/cup lifted TO mouth (`hRy = 2.34` in `ik_bean` units!)**, tilted upside-down, head tipped back, closed-eye bliss + throat bob! | Standing straight smiling holding can at waist |
| *"filled box / truck with cash"* | `t` | **Camera cuts straight TO the box/truck overflowing w/ cash bundles** (rising pile!) | Cutting to an angry bystander's face |
| *"opens lid / pulls switch"* | `t` | **BEFORE** (closed) → **PEAK** (hand flips/pries) → **AFTER** (open)! | Already-open lid/panel |
| *"leaving sheriff speechless"* | `t` | **NOW** cut to the stunned/purple sheriff reaction! | Showing reaction early over unrelated words |

> **Hard Rule:** NEVER show a character's reaction face over a sentence that describes an *object* or *physical event* — **show the object/event FIRST**, then cut to the reaction on the reaction phrase!

---

## 2. Clean 3-Direction Walking Kinematics (ZERO "Polio" Crossed Knees!)
NEVER hardcode `fRx = -0.18, fLx = +0.18` in world space! When `turn = Math.PI`, `right` flips to **`+X`**, crossing both legs into a broken `X` pretzel!

Always use **`walkPose3D(mode, t, turn, opts)`** from `engine/kit/winklore/ik_bean.js` (computes feet, hands, and knees in the character's **own `(right, front)` basis**):

| Direction | `mode` | `turn` | Foot Placement (Local `right` & `front`) | Knee Bend & Arm Swing |
|---|---|---|---|---|
| **Toward Camera (Straight)** | `'front'` | `Math.PI` (cam behind `-Z`) or `0` (cam ahead `+Z`) | Wide clean hip-lanes **`±0.21 * right`**, alternate knee lift **`+0.11 m` Y** + mild **`±0.20 * front`** stride, **ZERO X-crossing!** | Double-freq `hipY` bob (`+0.045`), arms swing cleanly outside torso (`±0.42 * right`). |
| **Left / Right (Side)** | `'side'` | `±Math.PI / 2` | Crisp scissors stride **`±0.34 * front`** with hip separation **`±0.14 * right`**, swing foot lifts **`+0.09 m` Y**! | Clean forward-bent knee along travel `front`, counter-swing arms **`±0.30 * front`**. |
| **Away From Camera (Back)** | `'back'` | `Math.PI` (away into `-Z`) | Same hip-lane separation **`±0.21 * right`**, **`isBackView` auto-hides face plane** (shows back of head/hair/hat — ZERO moonwalking!) | Clean stride into `-Z`, alternating lift + counter-swing arms. |

---

## 3. Hard Solid-Obstacle Collision Rule (ZERO Car/Wall Penetration!)
Every walking or standing character MUST clear every solid vehicle, wall, counter, and machine by **`>= 0.65 m` outside its real `Box3` XZ bounds**!
- Example (highway cars): if `laneZ = 5.35` and `sedan/suv` half-width is `1.20 m`, the **bumper edge is at `z = 4.15`** → characters MUST stay at **`z <= 3.50`**, NEVER `z = 4.65–4.85`!
- Run **`assertClearOfBoxes(name, [x, z], 0.35, obstacleBoxes)`** for **start, mid, AND end positions** of every moving character! Any `ok: false` blocks rendering until fixed.

---

## 4. Hair & Hat Eye-Clearance Rule (ZERO Blind / Eyeless Faces!)
All hair caps (`bun`, `pompadour`, `cap`) MUST stay **`thetaLength <= 0.43π`**, lifted to **`y >= 0.18–0.20`**, tilted slightly backward (`rotation.x = -0.18`), so **both eyes, glasses, and eyebrows stay 100% unobstructed** even from high camera angles!

---

## 5. Camera Movement Speed Synced to Narration (ALL Upcoming Videos!)
Don't just show the right word — **move the camera at the exact energy of the spoken word!**

| Narration Beat / Word Type | Required Camera Move & Speed (@ 30 fps) | Goal |
|---|---|---|
| **Hook (`0.0–1.3 s`)** | Fast dolly-in (**`+20–28%` closer** over `0.6–1.2 s`) → **first cut at `f18–f40`** | Stop scrolling instantly |
| **Impact / Verb Word** (*slam, blink, snap, gulp, crack, pop*) | **Zoom-hit punch** (`+14–22%` push or `-8..-12°` FOV snap in **`2–5 f`**) landing `0–2 f` on the word, then crisp `10–18 f` hold! | Visceral physical punch |
| **Object / Detail Noun** (*coin, key, box of cash, neon sign, latch*) | **Hard cut straight to macro close-up** filling 40–70% of frame! | Literal word-to-visual clarity |
| **Scale / Reveal / Crowd** (*hundreds, entire truck, whole city*) | **Continuous sweeping track or arc (`18–35°` orbit or rapid lateral dolly)** over `1.4–2.4 s` | Kill dead static holds |
| **Reaction Word** (*stunned, purple, laughing, speechless*) | **Cut ONLY when that word speaks** → low-angle push (`fov 78–82°`)! | Clean comedic timing |
| **Ending Finale** | Continuous **curved pullback / orbit** (NEVER a static frozen end shot) | Seamless loop feel |

**Hard `camera.py` Target Benchmarks (Every Upcoming Video):**
- `still` **`<= 15%`** (down from 50–63%!)
- `drive` (push/pull) **`>= 30%`**
- `sweep` (orbit/track) **`>= 12%`**
- `breaks` **`>= 15 / min`**
- `calm seconds` **`<= 8%`**
- Total runtime **`45–58 s`** (cleanly under 60 s Shorts cap!)
