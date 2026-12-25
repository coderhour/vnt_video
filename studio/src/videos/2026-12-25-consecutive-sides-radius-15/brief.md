# Builder brief: 2026-12-25-consecutive-sides-radius-15

Question id: `amc_practice_amc10_geometry_template:c1-296` (AMC 10, level 4)
Prompt: The side lengths of a triangle are three consecutive integers, and its inscribed circle has radius \(15\). What is its perimeter?
Choices: A 135, B 147, C 150, D 153, **E 156 (correct)**.
Core trick: area = inradius × half-perimeter, so the height to the middle side is 3r = 45, and Pythagoras fixes the sides.
Solution 1: sides 2m−1, 2m, 2m+1; height 45 splits the middle side into m−2 and m+2; 45² + (m−2)² = (2m−1)² gives m = 26, sides 51, 52, 53.
Solution 2: Heron with leftovers m−1, m, m+1: (45m)² = 3m(m−1)m(m+1).
Variant: consecutive EVEN sides, radius 8 → m = 14, sides 26, 28, 30, perimeter **84**.

Hook pattern: **guess first** (as assigned): height or three radii? Paid off in `sol1-height` lines 6–7 (a tie). Sign-off: `<SignOff text="You have got this!" />`.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py. `verify.py` proves every number here.
`captions` overrides are keyed by the exact line: if a line is reworded, move its key too (`verify.py` checks this).

## Figures (maths plane, y up, equal axes, to scale)
MAIN (all scenes until m is known): A (0,0), B (14,0), C (5,12). Circle center I (6,4), radius 4. Foot of the height H (5,0). Touch points: base (6,0), left side (2.308, 5.538), right side (9.2, 6.4).
- AC is the short side, AB the middle side, BC the long side. These are 13-14-15 proportions: truly consecutive and truly height = 3 radii. **Never label it 13, 14, 15, 12 or 4**; letters and 15 (radius) / 45 (height) only. Small "not to size" note while 15 or 45 is on it.
- H and the base touch point are only 1 unit apart. Never show the radius to the base and the height together, except in the intro (radius drawn to the left side there).

REAL (from the answer on): A (0,0), B (52,0), C (24,45), I (25,15), radius 15, H (24,0). Touch points (25,0), (11.765, 22.059), (37.736, 22.925). H cuts the base into 24 and 28.

VARIANT: A (0,0), B (28,0), C (10,24), I (12,8), radius 8. Same shape as MAIN; label only "2m − 2", "2m", "2m + 2" and radius 8 until the last `variant-sol` line.

Fixed colors: circle and radii green #0cc281, height purple #7b61ff, piece p / m−2 orange, piece q / m+2 blue. Red only for traps. Labels ≥ 48 px, side labels outside the triangle.

## Never show X before line Y
- 45 as the height: not before `sol1-height` line 6 ("45m" as the area from line 4). The tie, or three radii stacked against the height: not before line 6.
- The letter m: not before `sol1-names` line 1.
- Gap 4, m − 2, m + 2: not before `sol1-split` line 6.
- 676 and 26: not before `sol1-solve` line 4. 51, 52, 53, 156, choice E highlighted, REAL figure: not before `sol1-solve` line 5.
- Heron's leftovers: each on its own phrase in `sol2-leftovers`.
- Variant: 14, the sides 26, 28, 30 and 84 only on their own lines in `variant-sol`.

## Scenes
- intro: MAIN from frame 0 with the circle. Line 1 the circle pulses. Line 2 the dashed height CH draws in, then ONE radius (to the left touch point); pills "height ?" and "3 radii ?". Don't lay the radii beside the height.
- question: full question text card left, complete from the start; MAIN right, no height. Line 1 the three sides glow one by one; line 2 radius labelled 15, then the outline traces with "perimeter = ?"; lines 3–4 choices A–E as read; line 5 calm.
- asked: line 1 "7, 8, 9" with "+1" hops; line 2 the three touch points blink, then "side + side + side = ?".
- try1: question, choices and MAIN stay, `<Countdown seconds={5}>`.
- sol1-names: line 1 "2m" on AB with midpoint tick and "m" on each half (remove the halves after the line); line 2 "2m − 1" on AC, "2m + 1" on BC; line 3 "(2m − 1) + 2m + (2m + 1) = 6m", −1 and +1 cancel, "Perimeter = 6m".
- sol1-height: line 1 IA, IB, IC split MAIN into three tints; line 2 each piece in turn: its side as base and its radius, "15"; line 3 right-angle marks at the three touch points; line 4 "½·(2m − 1)·15 + ½·2m·15 + ½·(2m + 1)·15", then "Area = ½ · 6m · 15 = 45m"; line 5 pieces and radii fade, base AB thick, height CH with right-angle mark at H, "Area = ½ · 2m · h = m · h"; line 6 "m · h = 45m", then "h = 45", then "45 = 3 × 15" with three radius bars stacked next to the height (strong beat); line 7 the intro pills return with "=" between them.
- sol1-split (circle hidden, equations right): line 1 "p" on AH, "q" on HB; line 2 triangle AHC shaded, "p² + h² = (2m − 1)²"; line 3 triangle HBC shaded, "q² + h² = (2m + 1)²"; line 4 rows line up with the second above the first, h² struck, "q² − p² = (4m² + 4m + 1) − (4m² − 4m + 1) = 8m"; line 5 "q² − p² = (q − p)(q + p)", AB glows "q + p = 2m"; line 6 "(q − p) · 2m = 8m", "q − p = 4", then a midpoint tick on AB with H sitting 2 to its left: "p = m − 2", "q = m + 2".
- sol1-solve (triangle AHC alone at left: 45, m − 2, 2m − 1): line 1 "45² + (m − 2)² = (2m − 1)²"; line 2 "2025 + m² − 4m + 4 = 4m² − 4m + 1", strike −4m on BOTH sides; line 3 "2025 + 4 − 1 = 4m² − m²", "2028 = 3m²"; line 4 "m² = 676 = 26 × 26", "m = 26"; line 5 MAIN morphs into REAL with 51, 52, 53, "51 + 52 + 53 = 156", answer E, chime at line end.
- sol2-leftovers: MAIN small left without the height, sides in m. Line 1 title "Heron's formula"; line 2 "half the perimeter = 6m ÷ 2 = 3m"; line 3 "3m − (2m + 1) = m − 1", "3m − 2m = m"; line 4 "3m − (2m − 1) = m + 1", the three leftovers light up in a row.
- sol2-solve: line 1 "Area² = 3m · (m − 1) · m · (m + 1)"; line 2 "(45m)² = 2025m²", then "2025m² = 3m · (m − 1) · m · (m + 1)"; line 3 group "3m · m = 3m²", strike it with 2025m² → "675 = (m − 1)(m + 1)"; line 4 "675 = m² − 1", "m² = 676"; line 5 two pills: "Heron: neat leftovers" and "Height: see it in a picture".
- traps (red cards, one per line): A "3 × 45 = 135" with 45 on the height; D "3 × 51 = 153" beside REAL with 51 on the short side; C "10 × 15 = 150"; B "3 × (45 + 4) = 147"; line 5 all four cards with "r < 15" under each (true values 12.98, 14.13, 14.42, 14.71: don't show them, they aren't spoken).
- variant / try2: VARIANT figure and the question text ("three consecutive even integers, inscribed circle radius 8"). Countdown 5 in try2.
- variant-sol: line 1 the three side labels; line 2 "Area = 8 · 3m = 24m"; line 3 "m − 2, m, m + 2"; line 4 "(24m)² = 3m · (m − 2) · m · (m + 2)", "576m² = 3m² · (m² − 4)", "192 = m² − 4"; line 5 "m² = 196", "m = 14"; line 6 sides 26, 28, 30, "26 + 28 + 30 = 84", chime at line end.
- recap: line 1 "Area = ½ · perimeter · r" on REAL split into three tints; line 2 "½ · 6m · 15 = ½ · 2m · h" and "(45m)² = Heron" as two pills; line 3 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook "Think it's 135?" ("135?" in red). Figure: MAIN, big, circle filled lightly with "15" on a radius to the left side. No height, no side numbers, no choices.

Title / thumb pairs considered:
1. "3 Sides in a Row, 1 Circle: Perimeter? | AMC 10 Geometry" / "Think it's 135?" (chosen)
2. "Height or 3 Radii: Which Is Longer? | AMC 10 Geometry" / "Guess first!"
3. "Consecutive Sides, One Circle Inside | AMC 10 Geometry" / "Just a 15?"
4. "One Radius Gives All Three Sides | AMC 10 Geometry" / "How long around?"
5. "Radius 15: Find the Whole Triangle | AMC 10 Geometry" / "Only one clue?"
Pair 1 beats pair 2: it states the real puzzle and names a real wrong choice, while pair 2 hints at the key step.
