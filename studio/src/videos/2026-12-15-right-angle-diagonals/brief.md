# Builder brief: 2026-12-15-right-angle-diagonals

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-028` (difficulty 5). Answer **75 (choice C)**.
Variant (regular octagon) answer **18**. `narration.json` (58 lines) and `verify.py` (runs, asserts, prints coordinates) are the
contract: don't change maths or meaning (reword only for TTS, list every reworded line).
**APP-FIRST: meta has `"mp4": "pending"`; do NOT render video.mp4** (user: no mp4 yet, only for the vnt repo).
Line numbers below are 1-based per scene (`at()` is 0-indexed). Coordinates: px on the 1920×1080 frame, y down. Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Four of the \(12\) vertices of a regular \(12\)-sided polygon are chosen as the corners
of a quadrilateral. For how many choices are the two diagonals of the quadrilateral perpendicular?"
Choices A–E in this order: `48`, `60`, `75`, `123`, `183` (KaTeX or plain, ≥ 48 px).

Hook pattern: **surprise** (assigned): a lopsided quadrilateral whose diagonals are exactly perpendicular, "just like a square".
Sign-off: "Happy solving, and see you next time!" (`SignOff text="Happy solving!"`).
Title: "Diagonals at 90° in a 12-Gon: How Many? | AMC 10 Geometry". **Thumb hook: "Not Just Squares!"** (no shared key word).
Why it won: "90°" + "12-Gon" are concrete and searchable and "How Many?" is the puzzle; the runner-up "Perpendicular Diagonals in a
12-Gon?" searches well but has no puzzle (perpendicular / dodecagon are in description line 1/3 for the query test).

## Figure (exact, nothing to mislead)
Regular 12-gon, center O = (520, 450), radius 330 px, V0 at the top, Vk at screen angle −90° + 30k (goes CLOCKWISE on screen).
V0 (520.0,120.0) V1 (685.0,164.2) V2 (805.8,285.0) V3 (850.0,450.0) V4 (805.8,615.0) V5 (685.0,735.8)
V6 (520.0,780.0) V7 (355.0,735.8) V8 (234.2,615.0) V9 (190.0,450.0) V10 (234.2,285.0) V11 (355.0,164.2)
Circle thin grey (the arcs matter here, so the circle is always visible); 12-gon thin grey 2 px; corners as dots (r 7).
Right panel x ≈ 960–1880 for rows/tables (the figure ends at x = 850).

**The hero quadrilateral** (hook, question, asked, Solution 1, Thumb): A = V0, B = V1, C = V5, D = V10 (in order going around).
Gaps (steps between consecutive corners): p = A→B = 1, q = B→C = 4, r = C→D = 5, s = D→A = 2 (sum 12; all different = lopsided,
no symmetry). Quad sides black 4 px; diagonal AC (V0–V5) purple `#7b61ff` 5 px, diagonal BD (V1–V10) green `#0cc281` 5 px.
They cross at **P = (542.1, 202.5)** at exactly 90° (verify.py). Right-angle mark: small square (16–18 px) at P in the angle APB
(the square sits above P, between rays PA and PB, opening toward arc AB).
Letters A B C D P only from `sol1-angle` line 1 on (A B C D outside the circle, ≥ 48 px). P label centred at about (470, 160): above line BD and
left of line AC, about 60 px from each (checked), so it touches neither; keep it clear of A (520, 120) and its label.

Gap colours (keep in all of Solution 1): arc p (V0→V1) orange `#f59e0b`, arc r (V5→V10) orange too (they are the "opposite pair"),
arcs q (V1→V5) and s (V10→V0) blue `#3b82f6`. Draw arcs as thick (8 px) strokes ON the circle, with a gap-size label outside
("1", "4", "5", "2", then "p", "q", "r", "s" as letters on line 2 of sol1-gaps).

## Global rules
- Never show **75** as a result (or highlight choice C) before `sol1-count` line 5 ("Three hundred divided by four is seventy-five").
  Choice chips in `question` / `try1` are fine (all 5 together, no highlight).
- Never show 48, 60, 123 or 183 as computed results before `traps`; in the traps scene each value appears on the line that says it.
- Never show 18 before `variant-sol` line 4.
- Never draw all 66 chords at once; at most the hero quad + the active lines. No letters on the figure before `sol1-angle`.
- Every chord drawn as "perpendicular" must really be (all examples below are asserted in verify.py).
- Every number the voice says is on screen at that moment, and no extra numbers (the skill's spoken = shown rule).

## Scenes

### intro (chapter "The question"), 2 lines
Frame 0: the 12-gon (faint) with the hero quad and its two diagonals already drawn. Line 1: the right-angle mark at P pops in
(the one strong beat), small label "90°" beside it. No square here. Line 2: the quad pulses; a "?" or "how many?" pill.

### question, 5 lines
Question card on the right (bank text, wrapping), the figure stays left (faint quad). Line 4: the 5 choice chips A–E fade in
one by one with the voice. Line 5 ("Hi, I'm Vantee."): nothing new.

### asked, 2 lines
Line 1: highlight the 4 corners, draw the quad in order (sides), then the two diagonals crossing inside. Line 2: right-angle mark at P
pulses; small inset: a square (V0, V3, V6, V9) with its diagonals and right-angle mark, then the hero quad: "Squares ✓  lopsided ✓".
Goal pill: "count the quadrilaterals with diagonals at 90°".

### try1 (pause, hold 5): `<Countdown seconds={5}>`, the question + the 5 choices visible.

### sol1-gaps (chapter "Solution 1: the gap rule"), 3 lines
Line 1: 12 tick-steps light up around the circle one by one; label "12 steps, 30° each" (the voice says no 360).
Line 2: the hero corners split the circle into 4 coloured arcs labelled p, q, r, s (colours above); row "p + q + r + s = 12".
Line 3: the arc labels become numbers 1, 4, 5, 2; row "1 + 4 + 5 + 2 = 12".

### sol1-angle, 8 lines (hold 1)
Line 1: letters A (V0), B (V1), C (V5), D (V10), P appear. Line 2: shade triangle PBC (P (542,203), B (685,164), C (685,736)) light
yellow; mark the outside angle APB at P (between PA and PB) and the two inside angles at B (angle PBC, between BP and BC) and at C
(angle PCB, between CP and CB); row "∠APB = ∠B + ∠C".
Line 3: row "angle on the circle = ½ arc", "30° step → 15°".
Line 4: angle at C labelled "15°"; arc p (V0→V1) glows (the angle at C "stands on" arc AB, which does not contain C).
Line 5: angle at B labelled "75°"; arc r (V5→V10, 5 steps) glows.
Line 6: row "15° + 75° = 90°" (green), right-angle mark at P flashes.
Line 7: general row "crossing angle = 15° × (p + r)".
Line 8: rows "90° ⇒ p + r = 6" and "q + s = 12 − 6 = 6".

### sol1-count, 6 lines (hold 1.5)
Right panel. Line 1: list the (p, r) pairs one by one: (1,5) (2,4) (3,3) (4,2) (5,1). Line 2: "× 5 for (q, s)", "5 × 5 = 25 patterns".
Line 3: "12 × 25 = 300" (on the figure: the hero pattern starting from a different corner, step dot to dot, never a smooth spin).
Line 4: the hero quad read from each of its 4 corners: patterns (1,4,5,2), (4,5,2,1), (5,2,1,4), (2,1,4,5), each highlighted from
A, B, C, D in turn: "counted 4 times". Line 5: "300 ÷ 4 = 75". Line 6: answer reveal: choice C chip goes green, chime at the
end of the line, the one strong motion beat.

### sol2-one (chapter "Solution 2: one diagonal at a time"), 6 lines
Fresh figure (no hero quad). Line 1: diagonal V0–V4 in purple. Line 2: label "jump 4"; corners V1, V2, V3 (short side) glow orange.
Line 3: the center line through O parallel to V0–V4 (dashed grey, long; direction = V0→V4) appears; each short-side corner gets a
dotted mirror path across it. Line 4: mirror points land exactly on V9, V8, V7 (glow). Line 5: chords V1–V9, V2–V8, V3–V7 drawn
green, each with a right-angle mark where it crosses V0–V4. Line 6: "3 corners → 3 partners".
(verify.py asserts these three are the only crossing perpendicular partners of V0–V4.)

### sol2-table, 6 lines (hold 1)
Table on the right, filled row by row: `jump | diagonals | partners` → 2 | 12 | 1, 3 | 12 | 2, 4 | 12 | 3, 5 | 12 | 4, 6 | 6 | 5.
Line 1: partners column 1–4 (a tiny figure per jump is optional; if drawn, jump 2 = V0–V2 with partner V1–V7). Line 2: row 6 | 5 (a diameter V0–V6; partners V1–V11, V2–V10, V3–V9, V4–V8, V5–V7). Line 3: the "diagonals" column 12, 12, 12, 12, 6.
Line 4: "12 × (1 + 2 + 3 + 4) + 6 × 5 = 12 × 10 + 30 = 120 + 30 = 150" (break across two rows if wide).
Line 5: "each quadrilateral: 2 diagonals" → "150 ÷ 2 = 75". Line 6: small pill "one picture vs. a formula".

### traps (chapter "Common traps"), 8 lines (hold 1)
Left: 12-gon figure. Right: the trap ladder (choice chips in red as each is named).
Line 1: title "Wrong pairs of perpendicular lines".
Line 2: corner pair: diameter V0–V6 (grey dashed) and corner V2; chords V2–V0 and V2–V6 in red with the right-angle mark at V2.
Line 3: card "6 diameters × 10 corners = 60" + chip "B 60".
Line 4: the red corner pair gets a red ✗ ("not two diagonals").
Line 5: apart pair: chords V0–V2 and V3–V5 in red (they never meet; a dotted extension of each meeting at a right angle outside the
circle is optional) + chip "A 48".
Line 6: card "75 crossing + 48 apart = 123" + chip "D 123".
Line 7: card "75 + 60 + 48 = 183" + chip "E 183".
Line 8: the hero quad's crossing pair glows green, "75" green.
All trap sums (asserted): 6 × 10 = 60; 75 + 48 = 123; 75 + 60 + 48 = 183. 48 is a count (verify.py), not derived on screen.

### variant (chapter "Your turn: a variant"), 2 lines
Regular octagon, center (520, 450), radius 330, W0 at top, clockwise:
W0 (520.0,120.0) W1 (753.3,216.7) W2 (850.0,450.0) W3 (753.3,683.3) W4 (520.0,780.0) W5 (286.7,683.3) W6 (190.0,450.0) W7 (286.7,216.7).
Card: "Regular octagon: how many quadrilaterals from its corners have perpendicular diagonals?" No example quad yet.

### try2 (pause, hold 5): `<Countdown seconds={5}>`, the variant card visible.

### variant-sol, 5 lines (hold 1.5)
Line 1: "90° ⇒ half the circle", "4 of 8 steps" (the voice says no 45 or 360) (arcs p and r orange covering 4 of 8 steps on an example quad
W0, W1, W3, W6: gaps 1, 2, 3, 2, p + r = 4, diagonals W0–W3 and W1–W6 cross at 90°, mark it).
Line 2: (p, r): (1,3) (2,2) (3,1), "same for (q, s)". Line 3: "3 × 3 = 9", "9 × 8 = 72". Line 4: "72 ÷ 4 = 18" (green, chime at end).
Line 5: "8 × (1 + 2) + 4 × 3 = 8 × 3 + 12 = 24 + 12 = 36", "36 ÷ 2 = 18".

### recap (chapter "Recap"), 3 lines (hold 2)
Line 1: hero figure with arcs p and r glowing; row "crossing angle = ½ (arc AB + arc CD)". Line 2: "⊥ ⇔ opposite gaps = half the circle".
Line 3: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook at 96 px: **"Not Just Squares!"** ("Not" in red `#ef4343`). Figure big on the right: the 12-gon with the
hero lopsided quad (V0, V1, V5, V10), purple + green diagonals, a bold right-angle mark at P; optionally a small faded square
(with its diagonals) with a ✓. No 75, no choices, no captions.
