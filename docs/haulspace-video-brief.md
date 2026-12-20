# Haulspace: video brief for the case study

Every screen video the Haulspace lab page needs, shot in the style of the Zenxo **Zenbot** clip, ready to build in `haulspace-film` (Remotion) from the real app.

---

## 1. The Zenbot style, measured

Source: `public/case/zenxo/video/zenbot.mp4`, shown in the hover carousel (`src/components/case/ZenxoFeatures.tsx`) on `/work/zenxo-strategy-builder` and `/lab/zenxo`.

### File

| | |
|---|---|
| Size | **1600 × 900** (16:9) |
| Frame rate | 30 fps |
| Length | **~14 s** (the carousel holds the panel 11.8 s, then moves on) |
| Audio | none |
| How the page crops it | `ZENBOT_CROP = { x: 100, y: 90, w: 1400, h: 700 }`. The page shows only the middle **1400 × 700** (2:1). Anything outside it is cut: 100 px each side, 90 px at the top, 110 px at the bottom |

The burned-in caption sits at about y 850, so **on the site it is cropped away**. The carousel puts its own title and one line on a frosted band instead. Captions are only seen if the file is watched on its own. Keep them, but nothing important can live outside the 1400 × 700 window.

### Look

- **Ground:** warm off-white, `#F7F7F5`, flat.
- **Window:** the app sits in a light macOS-style window about 1550 px wide, inset ~25 px. It has a 24 px corner radius, a light title bar with three traffic lights (`#e9735c`, `#e5b046`, `#5ca66b`), a hairline edge and a very soft drop shadow. No browser address bar.
- **The app itself:** light theme, real data, real UI. Nothing mocked on top.
- **Caption:** one sentence under the window, about 40 px, grey `#6b6b66`, centred, sentence case. Each line describes the **outcome** in plain words, not the click ("Two blocks, wired onto the legs they belong to"). Captions cross-fade between beats.

### Camera (the part that makes it feel alive)

It is never a still screen recording. The camera moves on every beat, easing in and out (~0.6–0.8 s per move), holding briefly between moves:

| Time | Camera | Caption |
|---|---|---|
| 0–1 s | Punched in (~2×) on where the action starts (the chat box) | none, then fades in |
| 1–3 s | Holds close while the input happens (the sentence types in, send is pressed) | "Ask for the change in plain English" |
| 3–7 s | Eases **out** to the whole window, so you see the system react everywhere at once (the canvas glows while it works) | "Zenbot takes the canvas the moment you hit send" |
| 7–10 s | Pushes **in** (~1.8×) on the result detail (the two new blocks on the legs) | "Two blocks, wired onto the legs they belong to" |
| 10–14 s | Pulls back out to the whole window and holds; caption fades out | "The strategy updated itself — no form filled in, no mode switched" |

So the rhythm is **close on the cause → wide on the reaction → close on the result → wide and rest**. Four beats, one caption each, ~3–4 s per beat. It ends wide and quiet, so the carousel's loop doesn't jump.

### In the carousel

`ZenxoFeatures` gives each panel:

- `ground`: a soft, blurred background the video floats on (Zenxo uses `ground-blue.jpg` and `ground-orange.jpg`);
- the video with a **glass rim** (a 6 px white edge at 45% opacity plus a soft shadow);
- `title` and one `body` line on a frosted band at the foot;
- `hold`: how long the panel stays open (match it to the clip's length minus ~2 s);
- `ratio`: the media's shape (2:1 after the crop).

On phones the panels become a swipe row, and each video plays while it is on screen.

**Your references 3–5 (Voxa, Cansaas, Klea)** are the same idea: the UI floats on a soft photographic or grain ground, with a title and one line under it. For Haulspace, two grounds would echo Zenxo's blue and orange pair: a **cool blue-grey dawn highway** (blurred) and a **warm amber yard at dusk** (blurred). Alternate them panel to panel.

---

## 2. Building it in `haulspace-film`

Everything already exists for this. `src/scenes/demo.tsx` drives the four core flows on the real app through `LiveShot`. For the case-study clips:

- New compositions at **1600 × 900, 30 fps**, one per clip (`Clip-01-Approve` …), no voiceover or music.
- `LiveShot` with `bg="#F7F7F5"`, the app inside a window frame (traffic lights, 24 px radius) rather than full bleed.
- `views` keyframes for the four-beat camera above. Use `at(b, key, …)` to aim at the real elements.
- `cursor` only where a press is the point (Approve, Move to Dock 5, Send to charge). Glide straight to the button and press. **No wandering**: the markdown asks for that.
- Keep `dof` low (0–3). These are small on the page, and blur reads as soft focus at that size.
- Captions as a simple cross-fading text layer under the window (`Kinetic` is too loud here: no word-by-word, no orange sweep).
- Export H.264 MP4, CRF ~20, `+faststart`, no audio track, under ~3 MB each. Save to the portfolio at `public/case/haulspace/video/<name>.mp4`, with a first-frame poster `.jpg` beside each.

---

## 3. The clips

Routes, roles and actions are the ones `demo.tsx` already uses. Captions are suggestions in the Zenbot voice; change any.

### A. Core flows: the carousel (Solution section, 4 panels)

The markdown's 2×2 grid of 5–8 s loops becomes a Zenxo-style hover carousel: four panels, number and title on the frosted band, the caption line as the body.

#### 01 · Approve a load (~8 s)
- **App:** `/console/home`, role `ORCH`, the Orchestrator's approval box. Act: `approveOrder('ORD-2041')`.
- **Beats:**
  1. Close on the ORD-2041 row: Truck 52 suggested, with charge, hours left and maintenance beside it. *"Truck 52, with the reasons beside it"*
  2. Cursor straight to **Approve**, press.
  3. Wide: the row slides away and the rows below glide up. *"Approved in one tap"*
  4. Rest wide.
- **Band:** title "01 · Approve a load", body "The Orchestrator sees Truck 52 suggested for ORD-2041 with its reasons, and approves it in one tap."

#### 02 · Handle a breakdown (~8 s)
- **App:** `/console/trucks/47`, role `OPS`, variant `quiet`. Act: `markOutOfService('47', 'Steering fault. Stopped itself on the I-45 N shoulder near Centerville.')`. Then push to `/console/orders/replan` for the Orchestrator's one plan.
- **Beats:**
  1. Wide: Truck 47 goes from moving to stopped. *"Truck 47 stops on the highway"*
  2. Close on the proposal: likely fault pre-selected, mechanic with an ETA, tow as fallback. *"The likely fault, already picked"*
  3. Press **Send mechanic**.
  4. Push to the re-plan screen, close on the three orders grouped into one plan. *"One plan for all three orders"*
- **Band:** "02 · Handle a breakdown" / "Truck 47 stops. The Remote Operator confirms the likely fault and sends a mechanic, and the Orchestrator gets one plan for all three orders."

#### 03 · Fix a dock clash (~6 s)
- **App:** `/console/home`, role `TM`. Act: `moveDock(<Truck 66's load into DAL>, 'Dock 5')`.
- **Beats:**
  1. Wide on the yard map: Truck 66 due on Dock 1 while Truck 14 is unloading, the clash flagged. *"Two trucks, one dock"*
  2. Close on the flag; press **Move to Dock 5**.
  3. Wide: 66 lands on Dock 5, the flag clears. *"Moved in one tap"*
- **Band:** "03 · Fix a dock clash" / "Two trucks want Dock 1. The Terminal Manager moves one to Dock 5 in one tap."

#### 04 · Send a truck to charge (~8 s)
- **App:** `/console/terminal/arrivals/ARR-68/charging`, role `TM`. Act: `confirmCharger(<Truck 68's load>, 'C2')`. Then, as the Remote Operator, `answerQuestion('68', 'Q-charge-<id>', 'Send to charge')`.
- **Beats:**
  1. Close: the Terminal Manager confirms Charger C2 is clear. *"The bay is confirmed clear"*
  2. Cut to the Remote Operator's request, close on the truck's own check: "Bay clear · No people detected". *"The truck checks it too"*
  3. Press **Send to charge**.
  4. Wide: Truck 68 moving to C2. *"Only then does it move"*
- **Band:** "04 · Send a truck to charge" / "The Terminal Manager confirms Charger C2 is free, the truck reports the bay clear, and the Remote Operator sends it."

### B. The decision clips (Loads and Yard sections, single framed videos)

These are the longer "why" versions of three core flows. Each sits alone in its blue frame on the lab page, same style, cropped to 2:1.

| Clip | Length | What's different from the core flow |
|---|---|---|
| **Loads · Approve with the math shown** | ~10 s | Same as 01, then **Undo** in the toast brings the row back (`undoApproveOrder('ORD-2041')`). The point is that Undo makes the speed safe, so end on the row back in place. Caption for the last beat: *"Undo brings it back"* |
| **Yard · Speak up only on a clash** | ~8 s | Start wider than 03: show the yard full of docks that are *not* asking for anything (they count as accepted), then the one clash appears. Caption: *"Nothing asks until two trucks want the same dock"* |
| **Yard · Two people and the truck agree** | ~10 s | 04 with an extra beat between the two people, holding on the sensor check long enough to read. Caption on the hold: *"Bay clear · No people detected"* |

### C. Solution: the three home screens (stills or 4 s idle loops)

`/console/home` once per role (`ORCH`, `OPS`, `TM`) at the same minute, same seed. Wide, no camera move, or a very slow 4 s drift if you want them alive. They sit side by side in the blue frame "Truck reports → Haulspace proposes → a person approves".

### D. Design × Code

- **Three screens, same moment:** three stills of `/console/home` for each role, variant `truck-47-out`, at the same `minutes`. The point is that one event shows up correctly in all three.
- **The full breakdown, 30–45 s:** one recording, Zenbot style, that follows Truck 47 across roles. Remote Operator (stop, fault, mechanic) → Orchestrator (re-plan) → Terminal Manager ("Dock 5 freed"). Each role change is a push between windows, with the role named in the caption. Link to the prototype under it.

### E. Hero loop (~10–12 s)

The same breakdown, compressed to three beats, one per role, ending where it started so it loops: **Remote Operator → Fleet Orchestrator → Terminal Manager**. It runs 16:9 at the hero size (933 px wide on the lab page), so keep text large: punch in harder (2–2.5×) than the other clips.

---

## 4. Not screen videos

The three Overview tiles (Hauling loads · Charging · Arriving at the yard) and the research collage are illustration or footage, not app captures. They're out of scope for this brief.
