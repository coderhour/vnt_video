# Builder brief: 2026-12-15-swap-arcs-radius

Question `amc_practice_amc10_mock_test_template:c2-122` (AMC 10, level 5). Answer **√65/2 (choice C, correct_index 2)**.
ABCD inscribed in a circle, AB = 1, BC = 4, CD = 8, DA = 7. Radius?
Contract: `narration.json` (58 lines) + `verify.py` (runs in ~4 s, asserts, prints figure coordinates). Don't change maths or meaning
(reword only for TTS, list every reworded line). App-first: `"mp4": "pending"` — do NOT render video.mp4 (user: no mp4 yet, vnt export only).
Hook pattern: **which is bigger / guess first** (as assigned): "exactly four, or bigger?". Sign-off: `SignOff text="Keep exploring!"`.
Thumb hook (chosen with the title): **"Think It's 4?"**.

Key facts (all asserted in verify.py):
- Brute-force scan over R: the four chords close into a loop for exactly one R = √65/2 ≈ 4.031 (also for all 24 side orders).
- After swapping arcs of BC and CD: order 1, 8, 4, 7; 1² + 8² = 65 = 4² + 7²; arcs (1)+(8) = 180°, (4)+(7) = 180°.
- Arcs in degrees: AB 14.25, BC 59.49, CD 165.75, DA 120.51. Angle B = 143.13° (cos B = −4/5), angle D = 36.87°.
- Sol 2: AC² = 17 − 8c = 113 + 112c → −96 = 120c → c = −4/5; AC² = 17 + 32/5 = 117/5; sin B = 3/5; (2R)² = 117/5 × 25/9 = 65.
- Centre is exactly ½ above CD (R² = 4² + (½)²). Variant 7, 15, 24, 20 → radius 25/2.

## Figure (screen px, y down; centre O (620, 450), 90 px per unit, R = 362.8 px)
- A (764.0, 117.0), B (841.5, 162.7), C (980.0, 495.0), D (260.0, 495.0). CD horizontal, 45 px (= ½ unit) BELOW O.
- C′ (after the swap) (476.0, 783.0); A and C′ are diametrically opposite (A at 66.61°, C′ at 246.61°).
- Swap animation: C slides CLOCKWISE along the lower arc from 352.87° (−7.13°) to 246.61° (−113.39°), staying on the circle
  every frame (each frame is still a valid inscribed quadrilateral). Side labels hide during the slide and reappear only at the end
  (BC′ = 8, C′D = 4), so no in-between length is shown.
- Side labels (≥ 48 px): 1 on AB (tiny side, put the label outside the circle near (830, 110)), 4 on BC, 8 under CD, 7 on DA.
- The original diagonals AC and BD happen to be perpendicular (true, because 1²+8² = 4²+7²). Never draw BD; never put a right-angle
  mark on AC. Angle B is obtuse (143°): don't draw anything that makes it look square.
- Right panel x ≥ 1100 for equations; keep every row ending before x ≈ 1880 and the stage above y ≈ 860.

## Global rules
- Never show √65/2, ≈ 4.03, a green "C" or any radius value before **sol1-only L3**. The intro/question show no number on r ("r = ?").
- Don't show the centre O in intro/question (its offset above CD is a visual hint). Show O first at **asked L1** (radius definition).
- Don't show 65 before **sol1-squares L0**; don't show "√65" before **sol1-glue L0**.
- Variant: never show 625, 25 or 25/2 before **variant-answer**; nothing during try2.
- Trap cards red (#ef4343), correct green (#21c45d). Soft chime at the END of sol1-only L3 and variant-answer L3. Ticks on countdowns.

## Scenes (L = line index within the scene, 0-based)
**intro** (chapter "The question"): figure from frame 0: circle, quadrilateral ABCD, labels 1/4/8/7. L0: side CD (8) pulses/thickens
in primary green. L1: a big "r = ?" tag beside the circle (no centre dot, no drawn radius yet) plus two big
chips "exactly 4?" / "bigger?" (the guess).

**question**: question card (prompt text + the same figure, smaller, left). L1: each side label highlights as read (AB=1, BC=4, CD=8,
DA=7). L3–L4: choice row A √17/2, B 4, C √65/2, D √17, E √65 (`\dfrac`, ≥ 48 px), each lighting as read. L5 name line.
Full question on screen by ~8 s.

**asked**: L0: the four side labels glow in order round the circle (arrow running A→B→C→D). L1: centre O appears with a dashed
radius OA labelled "r = ?" (goal pill "find r").

**try1**: PauseCard, `<Countdown seconds={5}>`, question + figure visible.

**sol1-swap** (chapter "Solution 1: swap two arcs"): L0: highlight chord BC and its arc in the same colour (chord ↔ arc).
L1: colour the four arcs as four "train cars" (four colours, thick arc strokes, labels 1/4/8/7 on arcs). L2: two cars (arc BC,
arc CD) lift slightly. L3: the swap animation (C → C′ as above), arc colours trade places. L4: labels now read 1, 8, 4, 7 going
A → B → C′ → D; caption-side badge "same circle".

**sol1-squares**: right panel rows. L0: `1^2 + 8^2 = 1 + 64 = 65` (AB and BC′ glow). L1: `4^2 + 7^2 = 16 + 49 = 65` (C′D, DA glow),
both 65s circled.

**sol1-glue**: right panel (centre (1450, 400), 58 px/unit): hypotenuse P (1216.2, 400) – Q (1683.8, 400).
L0: triangle P–X–Q, X (1223.4, 342.4), PX = 1, XQ = 8, right-angle mark at X, hypotenuse label √65.
L1: triangle Q–Y–P, Y (1568.7, 601.4), QY = 4, YP = 7, right-angle mark at Y, label √65.
L2: they glue (share PQ); walk round the outline 1, 8, 4, 7. L3: draw the circle centred on PQ's midpoint, r = 233.8 px; PQ
highlighted as the diameter; right-angle marks stay. L4: "diameter √65".
**sol1-only**: L0: the glued shape (with its circle) moves/scales onto the main figure, landing P→A, X→B, Q→C′, Y→D (AC′ = diameter
through O). L1: a slightly bigger ghost circle with the four arcs falling short (gap, red). L2: a slightly smaller ghost circle with arcs
overlapping past the start (red). Keep ghosts faint, one at a time. L3: reveal `r = \dfrac{\sqrt{65}}{2}` big, "Choice C" green,
chime at line end. L4: `\sqrt{65} ≈ 8.06`, `r ≈ 4.03`, "just over 4" next to the intro's guess chips (tick "bigger").

**sol2-setup** (chapter "Solution 2: cosines and sines"): back to the ORIGINAL figure ABCD (1,4,8,7). L1: draw diagonal AC.
L2: angle arcs at B and D, `∠B + ∠D = 180°`. L3: `\cos B = c`, `\cos D = -c`.
**sol2-cosines**: L0: `AC^2 = 1^2 + 4^2 - 2\cdot1\cdot4\cdot c = 17 - 8c` (triangle ABC tinted). L1:
`AC^2 = 8^2 + 7^2 - 2\cdot8\cdot7\cdot(-c) = 113 + 112c` (triangle ADC tinted). L2: rows `17 - 8c = 113 + 112c`,
`-96 = 120c`, `c = -\dfrac45`. L3: `AC^2 = 17 + \dfrac{32}{5} = \dfrac{117}{5}`.
**sol2-sines**: L0: `\sin^2 B = 1 - \dfrac{16}{25} = \dfrac{9}{25}`, `\sin B = \dfrac35` + a small 3-4-5 triangle icon.
L1: `\dfrac{AC}{\sin B} = 2r`. L2: `(2r)^2 = \dfrac{117}{5}\times\dfrac{25}{9} = 65`. L3: `2r = \sqrt{65}`, `r = \dfrac{\sqrt{65}}{2}` green.
L4: two-row "pick this when" note (Sol 1: squares pair up · Sol 2: always works).

**traps** (chapter "Common traps"), trap cards, one at a time:
- L0–L2 card A `\dfrac{\sqrt{17}}{2} ≈ 2.06`: figure shows AC dashed as a fake diameter; "needs ∠B = 90°"; L1: angle B marked
  obtuse, `\cos B = -\dfrac45` (from Sol 2), red ✗; L2: a circle of radius ≈ 2.06 drawn next to a segment of 8 that clearly can't fit.
- L3 card D `\sqrt{17} ≈ 4.12`: "same slip + no halving".
- L4–L5 card B `4 = 8 ÷ 2`: L4 CD with a fake circle on it as diameter; `2r = \sqrt{65}`. L5: `\sqrt{64} = 8 < \sqrt{65}`, centre O shown
  just above CD (½ unit gap bracket, no need to label ½).
- L6 card E `\sqrt{65}` = diameter, `÷ 2` → `\dfrac{\sqrt{65}}{2}` green.

**variant** (chapter "Your turn: a variant"): new figure, same layout scaled (sides AB = 7, BC = 15, CD = 24, DA = 20 in order;
R = 12.5 units → use 29 px/unit (R ≈ 362 px), centre (620, 450)). Compute coords like verify.py §7 (CD horizontal at the bottom). L1 guess chips
"exactly 12?" / "bigger?". **try2**: PauseCard 5 s.
**variant-answer**: L0 swap animation (C slides so 7 sits next to 24) + `7^2 + 24^2 = 49 + 576 = 625`. L1: `15^2 + 20^2 = 225 + 400 = 625`.
L2: `\sqrt{625} = 25` = diameter (draw it). L3: `r = \dfrac{25}{2}` green, "just over 12", chime at line end.

**recap** (chapter "Recap"): L0: the train-car arcs swapping (small loop). L1: two right triangles on a diameter, "÷ 2". L2:
`<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's **4**?" at 96 px with "4" in red (#ef4343). Big figure right: circle + quadrilateral with labels
1, 4, 8, 7 (≥ 72 px), side 8 thick, a dashed radius "r = ?". No centre-offset hint, no answer, no choices, no captions.
Title "Swap Two Arcs to Find the Radius | AMC 10 Geometry" shares no word with the thumb hook.
