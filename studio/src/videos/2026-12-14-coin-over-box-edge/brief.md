# Build brief: 2026-12-14-coin-over-box-edge

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-715` (difficulty 5). Answer **1170°**
(choice B, index 1). Variant (coin radius 2, 6π cm along the top, over the edge, 2π cm down the side) answer **810°**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for the π / ° / × lines. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (topic only): `2026-11-18-coin-rolls-around`** (a coin rolls around a row of coins; "sweep and double" + "follow
the center" with circular arcs) and, in this batch, `2026-12-14-coin-band-triangle` (area of the band a coin paints around a
3-4-5 triangle, paint-roller track). Keep visuals different: no coin-around-coin circles, no sweep wedges, no painted band.
Our signature visuals are the **arrow on the coin + a spin meter**, the **door-on-a-hinge pivot** at the box edge, and in
solution 2 a **thin string along the center's path that is pulled straight into a measuring bar** and cut into 2π pieces.

Bank prompt (verbatim on the question card): "A coin with a radius of 1 cm rolls without slipping \(3\pi\) cm along the flat
top of a box until it reaches the edge. Then it rolls over the edge and \(3\pi\) cm down the side, always touching the box.
Through how many degrees does the coin turn in all?"
Choices (in this order, lettered A–E): 1080, 1170, 1260, 1440, 2160 (show as `1080°` etc. is fine).

Hook pattern: **real-world setup** ("Keir's coin rolls across a box and down the side. What's its total spin?", 14 words).
No size claim, no choice ruled out, no method named.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s**: put both up on question L1 ("Hi, I'm Vantee."); the
  voice reads the prompt over them, the choices are not read aloud ("Here are the choices." on L4 just pulses the row).
- Never show 1170, a ✓ on choice B, "13π/2", "3¼", the quarter circle of the center, or a "90°" mark before the
  scenes that say them: "90°" first appears in sol1-edge L4; "1170" and the ✓ on sol1-side L4.
- Pre-pause scenes (intro, question, asked, try1): **no arrow on the coin, no spin meter, no 90° mark, no center dot or
  center path, no 2π.** Only the box, the labels "3π cm" (top and side), the coin at its start, grey motion chevrons
  hugging the box surface (along the top, bending round the corner, down the side) and a faint ghost coin (outline only,
  no marking) at the end of the side. The coin must never be shown mid-way with a marking before the pause (its angle
  would leak the answer).
- Variant: never show 810, 540 + 90 + 180, "4π" or "½ turn" before variant-answer. variant / try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Math ≥ 48 px, KaTeX rows ≥ 56 px. Fractions as `\dfrac` (never `\tfrac`) or plain `13π/2`. No chained false equations:
  one equation per row (`540 + 90 + 540 = 1170` is one true equation; never `540+90=630+540=…`).
- Answer reveals (sol1-side L4, variant-answer L5): chime at the END of the line. Traps in error red `#ef4343`, correct
  values success green `#21c45d`.
- Direction: the coin rolls RIGHT along the top and DOWN the right side; every motion is **clockwise** (say/draw a
  clockwise arrow icon where the narration says "clockwise"). Coin rotation is applied clockwise in screen space
  (positive CSS `rotate()`).

## Shared figure: the box (main question)
Off-scale on purpose (true top : radius = 3π : 1 ≈ 9.4; drawn 440 : 80 = 5.5, see verify.py), so the arrow reads. The
answer is in degrees, so no drawn length acts as a ruler for it; but keep top and side drawn EQUAL (both are 3π).
- Box: filled rect x 460→1000, y 340→860 (light grey `#eef0f3`, 4 px outline `#333`). The top face is y = 340, the right
  side is x = 1000. Corner (the "edge") at **(1000, 340)**.
- Start tick on the top at x = 560; the top stretch 560→1000 (440 px) is labelled "3π cm" (bracket above, y ≈ 150, above the
  coin). Side stretch y 340→780 (440 px) labelled "3π cm" with a bracket at x ≈ 1190, on the coin's far side.
- Coin: radius **80 px**, warm gold fill `#f4c542`, outline `#b8901a`.
  - Start: center (560, 260) (touching the top at x = 560).
  - End of the top roll: center (1000, 260) (contact exactly at the corner).
  - After the pivot: center (1080, 340) (touching the side at y = 340).
  - End of the side roll: center (1080, 780).
- Arrow on the coin (from sol1-flat L1 on): a thick violet `#7b61ff` arrow from the center to the rim, pointing UP at the start.
- **Rotation is driven by the math, not by the drawn distance**: top phase 0° → 540°, pivot 540° → 630°, side 630° → 1170°
  (clockwise). So the arrow points: up (start), down (end of top), left (after pivot), right (end of side).
- Spin meter: a pill at top right of the stage (x ≈ 1240–1880, y ≈ 120) reading "spin:", updated only on the lines
  that say a value (see scenes). Right half x ≈ 1240–1880 is also where equation rows go.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the box, coin at start, the grey chevrons and the ghost coin at the bottom of the side. A small "Keir's coin" tag
by the coin. On "What's its total spin?" a soft "?" pill with a clockwise-arrow icon appears next to the coin. No numbers
(the "3π cm" labels come in on question L2).

### question, 4 lines
- L1 ("Hi, I'm Vantee."): figure slides left/scales to ~0.8; the full prompt card (right, x ≈ 1180–1880) AND the choice row
  A–E (1080, 1170, 1260, 1440, 2160) along the bottom of the stage appear now (by ~8 s).
- L2: highlight "radius of 1 cm" and "3π cm along the flat top"; the top "3π cm" label + bracket and a small "r = 1" on the
  coin fade in. Numbers: 1, 3π.
- L3: highlight "without slipping", "over the edge", "3π cm down the side"; the side label fades in; the chevrons pulse in
  order: top, corner, side. Numbers: 3π.
- L4: highlight the question sentence; the choice row pulses once. No new numbers.

### asked, 2 lines
"What we know" panel (right).
- L1: rows "no slipping" and "always touching, even at the corner" (the corner gets a small grey ring, NOT an angle mark).
- L2: row "Goal: total turn, in degrees". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + figure + choice row still visible, calm.

### sol1-flat (chapter "Solution 1: roll, tip, roll"), 5 lines
- L1: the violet arrow draws onto the coin (pointing up); the spin meter appears as "spin:" with an empty slot (filled on L5).
  No numbers.
- L2: zoom inset (right): a short stretch of the coin's rim and of the box top, with matching 1 cm ticks on both, the rim
  ticks pressing onto the box ticks one by one as the coin rolls a little. Numbers: 1 (as "1 cm" tick label).
- L3: the rim "unrolls" into a straight segment laid on the box top (a green line) labelled `2π × 1 = 2π cm`. Numbers: 2π, 1.
- L4: rows `3π ÷ 2π = 3/2` → `3/2 = 1½ turns` (two rows). The coin rolls along the top from (560,260) to (1000,260), the
  arrow spinning clockwise 540°, a small turn counter by the coin ticking "½, 1, 1½". Numbers: 3π, 2π, 3/2, 1½.
- L5: row `1½ × 360 = 540°`; spin meter → "540°". Numbers: 1½, 360, 540.

### sol1-edge, 5 lines
- L1: the coin sits at the corner; a red "box ends" tag beyond the corner, the forward chevron fades out. No numbers.
- L2: the contact point on the rim gets a red dot, and the corner a dark hinge dot; they stay locked together.
- L3: the coin pivots about (1000, 340) like a door on a hinge: center sweeps a quarter circle from (1000, 260) to
  (1080, 340), arrow rotates 540° → 630° (from down to left). A faint door-hinge icon by the corner. Do NOT draw the
  center's quarter-circle path (that's solution 2). No numbers.
- L4: right-angle mark at the corner of the box (square marker, inside the box) and a "90°" swing arc around the coin;
  row `90°`. Numbers: 90.
- L5: replay the pivot in a small loop inset: arrow before (pointing down) and after (pointing left), ghosted, with a "90°"
  arc between them; a "no rolling" chip beside the corner. Numbers: 90.

### sol1-side, 4 lines
- L1: the coin rolls down the side from (1080, 340) to (1080, 780), arrow spinning 630° → 1170° (left → right); row
  `3π → 540°` and a "+540°" chip. Numbers: 3π, 540.
- L2: three small clockwise-arrow icons labelled "roll", "tip", "roll" in a row above the equations. No numbers.
- L3: row `540 + 90 + 540` (no "=" yet). Numbers: 540, 90, 540.
- L4: row becomes `540 + 90 + 540 = 1170°` (green), spin meter → "1170°", ✓ on choice B (green). Chime at line end.
  Numbers: 1170.

### sol2 (chapter "Solution 2: follow the center"), 8 lines
- L1: reset the figure to the start (no arrow); a bright green center dot appears on the coin.
- L2: a flat road inset: the coin rolls one turn, its center dot sliding a segment labelled `2π cm` = `1 turn`.
  Numbers: 2π.
- L3: the coin replays its trip; the center dot leaves a thin green **string** (3 px) along the top (label `3π`) and down
  the side (label `3π`). Over the corner the string is drawn only on L4. Numbers: 3π (twice).
- L4: the string draws the quarter circle around the corner (radius 80 px drawn, center (1000,340)); small "1" radius line;
  row `2π ÷ 4 = π/2`. Numbers: 1, 2π, 4, π/2.
- L5: the string lifts off and is pulled straight into a horizontal measuring bar under the equations (three coloured
  parts: 3π | π/2 | 3π); row `3π + π/2 + 3π = 13π/2`. Numbers: 3π, π/2, 13π/2.
- L6: the bar is cut into 2π pieces: three whole pieces (marked "1", "2", "3") and a quarter piece ("¼"); row
  `13π/2 ÷ 2π = 13/4 = 3¼ turns` as TWO rows (`13π/2 ÷ 2π = 13/4` and `13/4 = 3¼`). Numbers: 2π, 13/4, 3¼.
- L7: row `3¼ × 360 = 1170` (green). Numbers: 3¼, 360, 1170.
- L8: tag "corners, curves: one rule" beside the string. No numbers.

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice (letter chip + value), stacked on the right; a mini box-and-coin icon on each.
- L1: card A `1080`: the edge pivot greyed out in the mini icon; row `540 + 540 = 1080`. Numbers: 1080, 540.
- L2: card C `1260`: the "90°" mark drawn twice (red ×2). Numbers: 1260, 90.
- L3: row `540 + 90 + 90 + 540 = 1260`. Numbers: 540, 90, 1260.
- L4: card D `1440`: the corner arrow loops a full circle (red). Numbers: 1440.
- L5: row `540 + 360 + 540 = 1440`. Numbers: 540, 360, 1440.
- L6: card E `2160`: rim label `π × r` in red vs the true `2π × r` in green. Numbers: 2160 (π is a symbol, fine).
- L7: rows `6π ÷ π = 6 turns` and `6 × 360 = 2160`. Numbers: π, 6π, 6, 360, 2160.

### variant (chapter "Your turn: a bigger coin"), 2 lines
New figure (same style): box top 480 px, side 160 px (6π : 2π = 3 : 1, fine: lengths are not a ruler for degrees), coin radius
120 px (off-scale: true top/radius = 3π ≈ 9.4, drawn 4). Corner at (1000, 400): top 520→1000, side 400→560. Coin start center
(520, 280). Labels "6π cm" (top), "2π cm" (side), "r = 2". No arrow, no meter. Card: "A coin of radius 2 cm rolls 6π cm along
the top of a box, then over the edge and 2π cm down the side. Through how many degrees does it turn?"
- L1 numbers: 2, 6π. L2 numbers: 2π.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Bigger coin: the answer"), 5 lines
- L1: rim unrolls: `2π × 2 = 4π cm`. Numbers: 2π, 2, 4π.
- L2: coin rolls along the top (arrow 0° → 540°): rows `6π ÷ 4π = 1½ turns`, `1½ × 360 = 540°`. Numbers: 6π, 4π, 1½, 540.
- L3: the coin first pivots over the corner (arrow 540 → 630, quick, no label yet), then rolls down (630 → 810); rows `2π ÷ 4π = ½ turn`, `½ × 360 = 180°`. Numbers: 2π, 4π, ½, 180.
- L4: "+90°" chip at the corner; row `540 + 90 + 180` (no "="). Numbers: 90 (540, 180 already said).
- L5: `540 + 90 + 180 = 810°` in green; chime at end. Numbers: 810.

### recap (chapter "Recap"), 2 lines
- L1: the main figure with three labelled stages "roll 540°", "tip 90°", "roll 540°" and the sum `= 1170°`.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Find a coin and a shoebox, and watch the edge turn for yourself. Take it easy!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook **"Total Spin?"** (96 px); the figure big: box corner, the gold coin balanced ON the edge mid-tip,
violet arrow on the coin, grey chevrons along the top and down the side, "3π" labels allowed. No answer, no 90° mark, no
choice row, no spin meter value.

## Title + thumb pairs (picked #1)
1. "Coin Over the Edge: How Many Degrees? | AMC 8 Geometry" (54) + "Total Spin?"  ← picked
2. "A Coin Rolls Off a Box: Total Turn? | AMC 8 Geometry" (52) + "Count Every Spin"
3. "Roll 3π, Tip, Roll 3π: Total Turn? | AMC 8 Geometry" (51) + "Keir's Coin"
4. "Keir's Coin Rolls Over a Box Edge | AMC 8 Geometry" (50) + "How Many Degrees?"
5. "Rolling Coin Meets a Box Edge: Degrees? | AMC 8 Geometry" (56) + "Watch It Tip"
#1 beat #2: it has the search words "coin", "edge", "degrees" a parent would type ("rolling coin degrees AMC 8", "coin rolls
over edge problem"); #3 is hard to read at feed size, #5's thumb hints at the method.
