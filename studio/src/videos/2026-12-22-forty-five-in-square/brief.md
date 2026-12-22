# Builder brief: 2026-12-22-forty-five-in-square

Question `amc_practice_amc10_geometry_template:c1-010` (AMC 10, level 4): square ABCD, side 12; E on BC with BE = 4;
F on CD with angle EAF = 45°. Area of triangle AEF? Choices A 48, B 56, C 60, D 64, E 72. Answer **60 (C)**.
`verify.py` asserts every number below (bisection + 1/1000 scan of F along CD, grid quarter-turn, rotation congruence,
Pythagoras, trap formula area = 72 − 2·DF, trap angles, variant 170, screen coordinates, caption lengths).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **trap-first** (64 = copying BE = 4 onto DF). Sign-off: "Now go try the variant again without me!"
(`<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`; shorten the card text to "Try the variant without me!" if it doesn't fit).
Title: "45° Angle in a Square: Where Is F? | AMC 10 Geometry" (52 chars). Thumb hook: **"Think It's 64?"** (64 in red).
Runner-up: "Think It's 64? The 45° Trap | AMC 10 Geometry" — lost because the thumb would then have to repeat the trap; this way the title carries the search words (45°, square) and the thumb the trap.
59 narration lines; `caption_digits: true` + `captions` map (segment names AB, `=`, °, ², 1/2 ×) are in narration.json.
Duplicate check: no existing video or sibling brief has a 45° angle inside a square (nearest: `2026-11-15-sat-rotated-squares`, unrelated).

## Figure (screen px, y DOWN; maths coords x right, y up, 1 unit = 52 px, origin A)
- A (320, 780), B (944, 780), C (944, 156), D (320, 156). Side 624 px = 12.
- E (944, 572) on BC (BE = 4 → 208 px). F (632, 156) on CD (DF = 6, the midpoint — to scale, but NO "6" label before `sol1-angle` line 4).
- AE and AF in primary green `#0cc281`, EF dark `#333`; 45° arc at A between AE and AF (radius ~90) with "45°" label inside the angle.
- Labels ≥ 48 px, outside the square: A bottom-left, B bottom-right, C top-right, D top-left, E right of E, F above F.
  "12" under AB, "4" right of BE (between B and E).
- Triangle AEF is NOT right-angled (its angles are 45°, ≈72° at E, ≈63° at F): never draw a right-angle mark at E or F.
- Solution 1 grid: dot grid at every unit inside the square (13×13 dots, faint grey). P = (3,1) → (476, 728); Q = (2,4) → (424, 572).
  AQ extended passes through grid dots (2,4), (4,8), (6,12) = (424,572), (528,364), (632,156) = F.
- Solution 2: G = (−4,12) → (112, 156): line CD extended LEFT past D (dashed), DG = 4 (208 px). Spun triangle ADG (ghost of ABE).
- Right panel for equations/cards: x 1020–1880. Stage above y ≈ 860 (square bottom is 780; labels "12" under AB at y≈830 max).

## Global rules
- Never show 60 as THE answer (green badge / choice C highlight) before `sol1-area` line 4 (chime at END of that line).
- No "6" on DF/FC before `sol1-angle` line 4; no slider or readout moving F along CD before the answer (it would pass the choices).
- G and the spun triangle not before `sol2-spin` line 0/1. "EF = 10" not before `sol2-pyth` line 5.
- In `traps`, F STEPS between spots (no tween) for x = 4, 12, 0, 8; each spot shows its area chip.
- Variant answer 170 not before `variant-answer` line 4; DF = 12 not before line 2.
- Spoken = shown: every number on a line is on screen during that line. KaTeX `\dfrac`, ≥ 48 px; rows end before x ≈ 1880.
- The 64 in intro is a red trap chip, never green.

## Scenes
**intro** (chapter "The question", ≤ 8 s, figure from frame 0): full square, E, F, AE, AF, EF, 45° arc. Line 0: big red chip "64?"
with a red ✗ stamping on at "It's wrong". Line 1: a ghost copy of the "4" (BE) slides from BE up to the top side, placing a red
dashed ghost F' at (528,156) (DF' = 4) with dashed ghost line AF'; the angle arc to F' flashes red with "≠ 45°"; then the ghost fades.

**question**: question card (KaTeX) up by ~8 s, figure on the left. Line 0: square outline glows, "12" label. Line 1: E pops, BE highlighted with "4".
Line 2: F pops, angle EAF arc + "45°". Line 3: triangle AEF shades light green with "?" inside. Line 4 = name line.
Lines 5–6: choice pills A 48, B 56, C 60, D 64, E 72, each popping on its spoken name.

**asked**: line 0: E gets a pin icon ("fixed"); F gets a "?" tag; the 45° arc pulses. Line 1: goal chip "Find F → area".

**try1**: pause card, `<Countdown seconds={5}>`, figure + question + choices visible.

**sol1-grid** (chapter "Solution 1: A Quarter Turn on a Grid"): line 0: dot grid fades in over the square. Line 1: AE drawn as a
staircase of 4 identical arrows "3 right, 1 up" (×4 counter), chip "(12, 4) = 4 × (3, 1)". Line 2: one arrow A→P alone, P labelled.
Line 3: a small right triangle under the arrow (legs 3 and 1, coloured) rotates a quarter turn left about P into legs "1 left, 3 up"
(show the 3 and 1 swapping). Line 4: arrow P→Q drawn, Q labelled, chip "Q = 2 right, 4 up".

**sol1-angle**: line 0: triangle APQ shaded purple `#7b61ff33`; equal-leg ticks on AP and PQ; right-angle box at P.
Line 1: the two base angles marked "45°" each; angle PAQ glows. Line 2: line AQ extends up to the top side and lands exactly on F
(F flashes; it coincides with the AF already drawn). Line 3: staircase "1 right, 2 up" ×6 along AF through (424,572), (528,364), (632,156);
chip "12 ÷ 2 = 6". Line 4: brackets DF = 6 and FC = 6 on the top side.

**sol1-area**: line 0: square "12 × 12 = 144"; the three corner triangles outlined. Line 1: ABE shades red-ish and slides out → "24".
Line 2: ADF → "36". Line 3: ECF (legs EC = 8, CF = 6) → "24". Line 4: row "144 − 24 − 36 − 24 = 60", AEF shades green,
answer badge "60", choice C highlights; chime at END of the line.

**sol2-spin** (chapter "Solution 2: Spin a Triangle"): fresh figure (no grid), x = DF unknown again (F drawn, no "6").
Line 0: triangle ABE shaded amber, rotates 90° counter-clockwise about A (animate the turn). Line 1: it lands as ADG: B on D,
E on G (112,156); dashed extension of CD to G, "4" on DG. Line 2: angle BAD split into three arcs: BAE (amber), EAF "45°" (green),
FAD (blue); chip "90° − 45° = 45° shared". Line 3: arc DAG appears amber (= BAE), arcs DAG + DAF combine into "45°" for GAF.
Line 4: triangles AEF and AGF outlined in two colours; matching ticks AE = AG, AF shared (bold), the two 45° arcs.
Line 5: "≅" twin badge; DF labelled "x", GF bracket "4 + x", EF also labelled "4 + x".

**sol2-pyth**: zoom/highlight triangle ECF (right angle at C). Line 0: ECF shaded. Line 1: EC = 8, CF = 12 − x, EF = 4 + x labels.
Line 2: row `8^2 + (12-x)^2 = (4+x)^2`. Line 3: row `64 + 144 - 24x + x^2 = 16 + 8x + x^2` with both x² struck (`\cancel`, both).
Line 4: row `208 - 24x = 16 + 8x`. Line 5: rows `32x = 192`, `x = 6`, `EF = 10` (label EF on the figure).

**sol2-area**: line 0: triangle AGF shaded; base GF = 10 on the top line, height AD = 12 (dashed, right-angle mark at D).
Line 1: row "1/2 × 10 × 12 = 60" + green check "same answer". Line 2: tip card "45° in a square's corner → spin a triangle".

**traps** (chapter "Common traps"): figure with F movable (DF = x), right panel. Line 0: row
`144 - 24 - 6x - 4(12-x) = 72 - 2x` (the three corner areas ABE = 24, ADF = 6x, ECF = 1/2·8·(12−x) = 4(12−x)), then a small table
x → area: 0 → 72, 4 → 64, 6 → 60 ✓, 8 → 56, 12 → 48 (fill rows as each choice is discussed; the 60 row is green from the start).
Lines 1–2 (choice D): F steps to x = 4 (528,156), red; angle readout "≈ 53°" with red ✗ vs "45°". Line 3 (choice A): F steps to C;
diagonal AC drawn, 45° arc between AB and AC (green), angle EAC (≈ 27°) marked red. Line 4 (choice E): F steps to D: triangle AED
= half the square shaded, wide angle arc red. Line 5 (choice B): F steps to x = 8 (736,156), "DF = 8 = EC" (show EC = 8 bracket), red ✗.

**variant** (chapter "Your turn: a variant"): new square side 20, BE = 5, angle EAF = 45°, scaled 31.2 px/unit with A at (320,780):
B (944,780), C (944,156), D (320,156), E (944, 624), F (694.4, 156) (DF = 12, to scale, no label). Question card on the right.
**try2**: pause card, `<Countdown seconds={5}>`.
**variant-answer**: line 0: staircase "(20, 5) = 5 × (4, 1)". Line 1: quarter turn: (4,1) → (−1,4), Q' = (3,5). Line 2: "20 ÷ 5 × 3 = 12",
DF = 12. Line 3: rows "EF = 5 + 12 = 17", "EC = 15, CF = 8", "15² + 8² = 225 + 64 = 289 = 17²" ✓. Line 4: "1/2 × 17 × 20 = 170",
green badge "170"; chime at END.

**recap** (chapter "Recap"): line 0: mini figure: 45° in the corner, triangle spins (quarter-turn arrow). Line 1: EF = BE + DF
bracket + right-angle triangle ECF with "Pythagoras". Line 2: `SignOff`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook 96 px: "Think It's **64**?" with 64 in red `#ef4343`. Figure big on the right half: the square with
A, B, C, D, E, F, AE/AF green, EF dark, 45° arc at A labelled "45°", "4" on BE, "12" on AB, a red "?" on triangle AEF. No 60,
no "6", no captions, no choice row.
