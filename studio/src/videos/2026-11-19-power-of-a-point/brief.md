# Builder brief: 2026-11-19-power-of-a-point

Core Formula video (math-formula skill), AMC 10, formula id `amc10-power-of-point`. App-first: `meta.json` has `"mp4": "pending"`.
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean and prints every coordinate below).
Don't change maths or meaning; list any reworded line. Line numbers are 0-indexed within each scene (L0 = first line).
**73 lines.** `caption_digits: true`. Hook pattern: **surprise** (a product that never changes). No challenge scenes:
`challenges.py` adds "Last video's challenge" / "Your challenge" before the summary later.

## Global rules
- Colours, fixed for the whole video, in figures AND equations:
  - chord / line 1 pieces **PA, PB** (and AC in Ex 3): primary green `#0cc281`;
  - chord / line 2 pieces **PC, PD** (and BD in Ex 3): secondary purple `#7b61ff`;
  - tangent **PT** (and PS): amber `#f5a524`;
  - **d** = PO and centre-to-chord drops (OM, ON): blue `#2f80ed` (dashed for drops);
  - radius **r**: pink `#e0559b`;
  - circle outline dark `#333333` 4 px; points = 10 px dark dots; traps red `#ef4343`, correct `#21c45d`.
  - Similar-triangle tints: the "target" triangle green @ 30 %, the moving triangle purple @ 30 %, each with its own 4 px outline.
- Math ≥ 48 px (`\dfrac`), the main formula ≥ 72 px. Point labels 48 px, placed ~40 px outward from the circle centre
  (or as given). Stage above y ≈ 860. Figures on the left (x 60–820), equation rows on the right panel (x 880–1880), one idea per row.
- On screen write lengths as `PA`, `PB`, `PT^2` (KaTeX `PA \cdot PB = PC \cdot PD = PT^2`). Voice says "P A times P B".
- Never show 11 before `ex1` L3, 17/2 before `ex2-solve` L6, 25 (as the radius) before `ex3-reveal` L1. Ex 2 and Ex 3 figures are
  drawn **off-scale** for the whole example, each with a small grey "not to scale" tag (28 px is fine for this tag only).
- No running readouts that sweep through values (the hook shows piece labels only at its two stops).
- Each `<Countdown seconds={5}>` matches `hold: 5`. Chime at the END of each answer line (ex1 L3, ex2-solve L6, ex3-reveal L1).
- Math y is up in every figure below: screen `X = cx + s·x`, `Y = cy − s·y` (given per figure; verify.py prints them).

## Figures (all from verify.py)

**Figure H (hook + tips)**: circle O (0,0), r = 5, P = (−2.4, −1.8) (|OP| = 3). Map cx 470, cy 470, s 66 → O (470, 470), radius 330 px, P (311.6, 588.8).
A chord through P at direction angle θ (degrees, maths) meets the circle at P + t·(cos θ, sin θ), t = −b ± √(b² + 16), b = P·u.
Stop 1: θ = 36.87° (the diameter through P and O): pieces 2 (towards the lower-left end) and 8. Stop 2: θ = 126.87° (perpendicular to OP): pieces 4 and 4.

**Figure I (inside; says, proof1)**: circle O (0,0), r = 4.2; PA = 2, PB = 6, PC = 3, PD = 4 (to scale). Map cx 480, cy 470, s 80 (radius 336 px).
O (480, 470), P (315.5, 375.0), A (155.6, 382.4), B (795.0, 353.0), C (389.0, 146.6), D (217.4, 679.6).
AB is almost horizontal; CD runs from the top (C) down-left (D). The chords cross at 69.5° (not a right angle).
Labels: A left of A (110, 382), B right of B (840, 350), C above C (395, 100), D below-left (180, 720), P above-left of P (285, 345).
Number labels (says L2 only): "2" on PA at (235, 350), "6" on PB at (555, 330), "3" on PC at (325, 255), "4" on PD at (240, 520).

**Figure O (outside; says-out, proof2)**: circle O (0,0), r = 3, P = (−4.5, 0). Map cx 560, cy 470, s 82 (radius 246 px).
O (560, 470), P (191, 470); line 1 at −6°: A (314.3, 483.0) near, B (797.6, 533.8) far; line 2 at +30°: C (326.8, 391.6) near, D (608.7, 228.9) far.
Tangent direction 41.81° from P: T (396.0, 286.6). Lengths (units, never shown as numbers): PA 1.51, PB 7.44, PC 1.91, PD 5.88, PT 3.35.

**Figure T (tangent proof)**: circle O (0,0), r = 3, P = (−5, 0). Map cx 560, cy 470, s 78 (radius 234 px).
O (560, 470), P (170, 470), A (326, 470) near, B (794, 470) far, T (419.6, 282.8). OT ⊥ PT (right-angle mark at T).
(It's a 3-4-5 picture; show letters only, never 3, 4, 5.) Second tangent for the tips: S (419.6, 657.2).

**Figure E1 (Example 1, to scale, no pause)**: circle O (0,0), r = 6; AP 4, PB 6, CP 3, PD 8. Map cx 440, cy 470, s 56 (radius 336 px).
O (440, 470), P (384.0, 284.3), A (160.0, 284.3), B (720.0, 284.3), C (460.3, 134.6), D (180.4, 683.3). Chords cross at 63°.

**Figure E2 (Example 2, OFF-SCALE, whole example)**: secant on the line y = 0; P (0,0), A (4,0), B (10.93,0), M (7.46,0),
O (7.46, 2), circle r = 4 about O, T (4.58, 4.77). Map cx 110, cy 640, s 52:
P (110, 640), A (318, 640), M (498.1, 640), B (678.3, 640), O (498.1, 536), T (348.1, 392); circle radius 208 px.
(Drawn PT/PA = 1.65, true 2; AM/OM 1.73, true 1.875: proportions don't give 17/2 away; the geometry is still exact: T is a real tangent point.)

**Figure E3 (Example 3, OFF-SCALE, whole example)**: circle O (0,0), r = 5, E (−2, 2.5); AC horizontal through E, BD vertical through E.
Map cx 440, cy 470, s 66 (radius 330 px): O (440, 470), E (308, 305), A (154.2, 305), C (725.8, 305), B (308, 167.6), D (308, 772.4),
M (440, 305) = midpoint of AC, N (308, 470) = midpoint of BD. Order along AC: A, E, M, C; along BD: B, E, N, D (same as the true figure).
Label positions: A (110, 300), C (770, 300), B (308, 120), D (308, 820), E (270, 275), O (465, 500), M (455, 270), N (270, 490).

## intro (chapter "The formula"), 1 line; Figure H on screen from frame 0
- L0 (14 words): frame 0 = circle + P (labelled) + a chord at θ = 0° (no number labels). 0–0.3 of the line: the chord spins about P to θ = 36.87° (stop 1),
  then labels "2" and "8" pop on the two pieces (green) and a right-panel chip `2 \times 8 = 16` on "Two times eight" (~0.36).
  0.5–0.65: the chord spins to θ = 126.87° (stop 2; labels hidden while moving), then "4" and "4" pop and a second chip `4 \times 4 = 16`
  on "Four times four" (~0.65). The chord changes, the 16 stays: pulse both 16s on "sixteen again". Something moves within 0.5 s of frame 0.

## name (same chapter)
- L0 "Hi, I'm Vantee." (shared clip): keep Figure H.
- L1: title card "Power of a Point" (72 px) on the right; P on the figure glows.

## says, chapter "What it says"; Figure I
- L0: Figure I draws: circle, chord AB (green), chord CD (purple), P where they cross; labels A, B, C, D, P.
- L1: the four pieces thicken in turn (PA, PB green; PC, PD purple) and the formula builds term by term, 72 px:
  `PA \cdot PB` (on "P A times P B") `= PC \cdot PD`.
- L2: number labels 2, 6, 3, 4 on the pieces; rows `2 \times 6 = 12`, `3 \times 4 = 12` (green, purple). Numbers: 2, 6, 12, 3, 4, 12.

## says-out; Figure O (crossfade from Figure I)
- L0: Figure O draws: circle, P outside, segments P→B (through A) and P→D (through C). Every length starts at P: a green bracket from P to A
  (just below line 1) and a longer green bracket from P to B under it; purple brackets P→C and P→D above line 2.
- L1: small tags "near" at A and C, "far" at B and D; formula row `PA \cdot PB = PC \cdot PD` again.
- L2: line 2 rotates about P from 30° to 41.81° (~45 frames); C and D slide along the circle towards each other and merge at T;
  the line turns amber; label T. (verify.py checks the product stays PT² for every intermediate angle; no readout.)
- L3: row `PC \cdot PD \;\to\; PT \cdot PT = PT^2`, then the full formula card `PA \cdot PB = PC \cdot PD = PT^2` (72 px), kept to the end of the scene.

## proof1, chapter "Why it's true"; Figure I (letters only: fade the 2, 6, 3, 4 labels out at L0)
- L0: draw segments AC and DB. △PAC tinted green, △PDB tinted purple (own outlines).
- L1: matching double arcs at P on angle APC and angle DPB (vertical angles), both dark.
- L2: highlight arc CB thick amber: the arc from B (20.4° on the circle) counter-clockwise to C (105.7°), the top-right arc that
  contains neither A nor D. Single arcs (same style) at A (between AC and AB) and at D (between DC and DB). Optional faint rays from A and D
  to the arc's ends so "look at arc CB" is visible.
- L3: **the proof animation** (start at ~0.4 of the line, 30 frames per step, one step at a time). A copy of △PDB (purple tint + outline)
  lifts off (original stays faint):
  1. **Shrink** ×½ about P: D → D1 (266.4, 527.3), B → B1 (555.2, 364.0).
  2. **Spin** 180° about P: D1 → D2 (364.5, 222.7), B1 → B2 (75.7, 386.0). (B2 at x ≈ 76 is intended: keep it on screen, don't clip.)
  3. **Flip** across the line through P at 127.39° (the bisector of angle APC; draw it faint dashed during the flip): D2 → A (155.6, 382.4),
     B2 → C (389.0, 146.6). Animate as a mirror flip (scale perpendicular to the axis 1 → −1), not a slide.
  It lands exactly on △PAC: green flash + check. verify.py checks every step's end points.
- L4: row `\dfrac{PA}{PD} = \dfrac{PC}{PB}`; while it builds, PA and PD pulse together, then PC and PB (matching sides).
- L5: cross-multiply arrows on that row, then `PA \cdot PB = PC \cdot PD` (hold 1).

## proof2; Figure O (no tangent; line 2 back at 30°)
- L0: draw segments AD and CB. △PAD green tint, △PCB purple tint (they overlap; keep fills light, outlines bold). One arc at P (shared angle).
- L1: highlight arc AC thick amber: the short arc near P from C (161.4°) to A (183.0°). Single arcs at D (between DC and DA) and at B (between BA and BC).
- L2: a copy of △PCB **flips** across the ray from P at 12° (bisector of the angle at P; faint dashed): C → C2 (347.0, 486.4), B → B2 (719.2, 165.0),
  30 frames; then **shrinks** ×0.791 about P: C2 → A (314.3, 483.0), B2 → D (608.7, 228.9), 30 frames. Green flash.
  Rows: `\dfrac{PA}{PC} = \dfrac{PD}{PB}` → `PA \cdot PB = PC \cdot PD`.

## proof3; Figure T
- L0: circle, P, the line from P through O (O dot) meeting the circle at A (near) and B (far).
- L1: blue bracket "d" from P to O under the line; pink "r" on OB; then labels: PA = `d - r` (green, over P–A), PB = `d + r` (green bracket P–B).
- L2: row `(d - r)(d + r) = d^2 - r^2`.
- L3: draw radius OT (pink) and tangent PT (amber); right-angle mark at T.
- L4: row `PT^2 + r^2 = d^2`, then `PT^2 = d^2 - r^2`; the two `d^2 - r^2` (L2 row and this one) glow together, and the formula `PA \cdot PB = PC \cdot PD` from proof2 flashes beside them ("every line from P").
- L5: tie-back: three mini icons (inside / outside / tangent) under the formula card `PA \cdot PB = PC \cdot PD = PT^2`. Hold 2.

## ex1, chapter "Example 1: two chords"; Figure E1, question card on the right (NO choices)
- L0: card: "Chords AB and CD meet at P. AP = 4, PB = 6, CP = 3. What is CD?" visible from L0. Figure labels 4 (PA), 6 (PB), 3 (CP), "?" on PD.
- L1: a purple bracket along the whole of CD with "CD = ?"; chip "two chords → power of a point".
- L2: rows `4 \times 6 = 24`, `3 \times PD = 24`, `PD = 8`; PD label becomes 8.
- L3: row `CD = 3 + 8 = 11`, answer badge **11** (chime at end).
- L4: red chip "8 = PD, not CD ✗". Numbers: L0 4, 6, 3; L2 4, 6, 24, 3, 24, 8; L3 3, 8, 11; L4 8.

## ex2, chapter "Example 2: a tangent"; Figure E2 (off-scale), card on the right
- L0: card line 1 + figure: circle, O, tangent PT (amber) with T.
- L1: card line 2; the secant P→A→B (green) and the dashed blue drop from O to the line with a right-angle mark and "4". (No letter M yet.)
- L2: card line 3; labels "10" on PT, "5" on PA, a pink "r = ?" near O.
- L3: choices row (letters fixed): A `\tfrac{15}{2}`, B `\tfrac{17}{2}`, C `\tfrac{23}{2}`, D `\tfrac{25}{2}`, E 17 (use `\dfrac`, ≥ 48 px), all visible by the end of L3.

## try2 (pause, hold 5): `<Countdown seconds={5}>`, card + figure + choices visible.

## ex2-solve
- L0: row `PT^2 = PA \cdot PB`.
- L1: rows `10^2 = 100 = 5 \cdot PB`, `PB = \dfrac{100}{5} = 20`, `AB = 20 - 5 = 15`; green bracket P→B "20", "15" on AB.
- L2: draw radii OA, OB (pink); letter M at the foot of the drop; equal tick marks on AM and MB.
- L3: labels `AM = \dfrac{15}{2}`, `OM = 4`; shade triangle OAM lightly.
- L4: row `r^2 = \left(\dfrac{15}{2}\right)^2 + 4^2`.
- L5: row `= \dfrac{225}{4} + \dfrac{64}{4} = \dfrac{289}{4}`.
- L6: row `r = \dfrac{17}{2}`, choice B turns green, answer badge (chime at end). Hold 1 at scene end.
- L7: choice A red with tag "= AM"; choice C red with tag `\tfrac{15}{2} + 4`.
- L8: choice D red with tag "used 10 for OM"; choice E red with tag "= 2r, the diameter".

## ex3, chapter "Example 3: crossing diagonals"; Figure E3 (off-scale), card on the right
- L0: card line 1; circle + quadrilateral ABCD outline (thin dark) with labels.
- L1: card line 2; diagonals AC (green) and BD (purple), E, right-angle mark at E.
- L2: card line 3; labels "8" on AE, "22" on CE, a purple bracket along BD "48", pink "R = ?".
- L3: choices row: A 25, B 26, C 27, D 30, E 35, visible by the end of L3.

## try3 (pause, hold 5): `<Countdown seconds={5}>`.

## ex3-solve
- L0: row `BE \cdot DE = 8 \times 22`.
- L1: rows `= 176`, `BE + DE = 48`.
- L2: a small factor-pair strip `1·176, 2·88, 4·44, 8·22, 11·16` with 4·44 ticked (4 + 44 = 48), then row `4 \times 44 = 176,\; 4 + 44 = 48`; labels "4" on BE and "44" on DE.
- L3: small chip "either way round"; keep BE = 4 (top).
- L4: O dot appears. (Visual cue for "like in example two": a tiny ghost of the Ex 2 drop.)
- L5: dashed blue drop O→M onto AC, right-angle mark at M, tick marks AM = MC; labels "30" on AC (bracket), "15" on AM, "7" on EM.
- L6: dashed blue drop O→N onto BD, right-angle mark at N, tick marks BN = ND; labels "24" on BN, "20" on EN.
- L7: rectangle OMEN fills light amber; right-angle marks at M, N and E pulse in that order (the words "at M, at N, and at E").
- L8: the "20" on EN slides across to OM (opposite sides), label OM = 20.

## ex3-reveal
- L0: triangle OMA shaded; radius OA pink; row `15^2 + 20^2 = 625`.
- L1: row `R = 25`, choice A green, answer badge. **Strong motion beat** (shotcraft reveal card), chime at end. Hold 1.

## ex3-wrong
- L0: choice D red "AC = 30"; choice E red `15 + 20`.
- L1: choice C red `7 + 20`; choice B red `CE + BE = 22 + 4`.

## traps, chapter "Common traps" (trap cards, red border + ✗ on the wrong row, green ✓ on the right one)
- L0–L1: mini outside figure (reuse Figure O look): labels PA "4", AB "5", then PB "9". Green row `4 \times 9 = 36` ✓; red row `4 \times 5` ✗.
- L2: green `PT^2 = 36 \Rightarrow PT = 6` ✓, red `PT = 36` ✗.
- L3: red `4 + 6 = 10,\; 3 + 8 = 11` ✗ (sums differ), green `4 \times 6 = 3 \times 8` ✓.

## tips, chapter "Pro tips"
- L0: Figure T with both tangents PT and PS (amber), equal tick marks; row `PS^2 = PA \cdot PB = PT^2 \Rightarrow PS = PT`.
- L1: rows "outside: `d^2 - r^2`", "inside: `r^2 - d^2`".
- L2: Figure H returns: pink "r = 5" on a radius, blue "d = 3" on OP; row `5^2 - 3^2 = 25 - 9 = 16`, linked to the hook's 16.

## summary, chapter "Summary" (the screenshot frame: clean, readable alone)
- L0–L1: formula card `PA \cdot PB = PC \cdot PD = PT^2` (72 px) with the three mini icons, and "every length starts at P".
- L2: three one-line reminders (no answers): "1. Split a chord", "2. Radius from a tangent", "3. Radius from crossing diagonals".
- L3: `<SignOff start={at(scene, 3, 0.1)} text="Happy circle hunting!" />`. Hold 1.5.

## Thumbnail (`Thumb` on `ThumbFrame`)
Chip "AMC 10 Formula", hook "Why Always 16?" (96 px), Figure H big with the chord at stop 1 (2 and 8) and a ghost at stop 2 (4 and 4).
No answers from the examples.

## TTS watch-outs
Single letters "d" and "r", and "O M E N" (may be heard as "omen"): if `--check` flags them, reword (e.g. "the rectangle O, M, E, N") and list the change.
