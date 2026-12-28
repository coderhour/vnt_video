# Build brief: 2026-12-28-tie-or-triple-right-triangles

Question id: `amc_practice_amc10_number_theory_template:c2-018` (AMC 10, level 4). Badge "AMC 10-style · Level 4". The bank has no figure.
Prompt (verbatim): "How many right triangles with whole-number side lengths have an area (in square units) equal to \(3\) times the perimeter (in units)? Triangles that are congruent count once."
Choices: A 3 · B 5 · **C 6 (correct, index 2)** · D 7 · E 12. Variant (area = perimeter): **2**, (5, 12, 13) and (6, 8, 10).
Core trick: area = 3 × perimeter fixes the inside circle's radius at 6, which gives (a − 12)(b − 12) = 72; count factor pairs of 72.

Parent (TWIN): `2026-12-25-area-triple-the-rim`: same maths, same figure, both solutions the same; copy its scenes and change only what is listed here.
(`2026-12-28-right-triangles-three-rims` is another copy of the same parent; its trap card "7" is the same story as our D.)
**What differs from the parent**
- Question card: new prompt wording; "congruent", never "noncongruent" (question L1 is new). Choices 3, 5, 6, 7, 12, and the answer letter is **C**, not D.
- Traps: A and E as in the parent. "Missed one pair" is now letter **B** (5). D (7) is new: a pair of negative numbers. No "famous triangles" card, no choice 4.
- Variant: area = perimeter (parent: two times), so r = 2, product 8, answer 2; 6-8-10 from the intro comes back as one of the two. New title and thumb hook.

`narration.json` and `verify.py` are the contract; `verify.py` asserts every number below.
58 lines, numbered L0, L1… inside each scene. `captions` in narration.json holds the digit captions, keyed by exact line text: if a line is reworded, update its key.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the lines tts.py prints.
Both pauses are `<Countdown seconds={5}>` with the question card visible; chime at the END of each reveal line.

## Global conventions
- **Main figure**, maths coordinates y up, to scale: right angle (0,0), top corner (0,16), right corner (30,0). 26 px per unit, origin px (110, 740):
  px = (110 + 26x, 740 − 26y). Triangle px (110,740), (110,324), (890,740). Leg a = left (short), b = bottom (long), c = slanted.
  Labels are only the letters a, b, c: NEVER print 16, 30 or 34 on it (that is one of the six answers). Right-angle mark ~22 px at (0,0).
- Circle center I = (6,6) → px (266,584), r = 6 units = 156 px. Touch points: (6,0), (0,6), T = (150/17, 192/17) ≈ (8.82, 11.29) → px (339,446).
  Compute T in code. The circle must touch all three sides; draw it on the exact center.
- Equation panel x 960–1860. Stage above y 860. KaTeX digits ≥ 48 px, `\dfrac`, one idea per row.
- Colors: circle, r and the 6-pieces purple #7b61ff; the (a − 6) piece green #0cc281; the (b − 6) piece amber #f5a524; text #333; traps red #ef4343; final answer success #21c45d.

### Never show X before line Y
- r = 6 or any "6" on the figure: sol1-radius L4. The circle itself: sol1-radius L0 (not in intro, question, asked or try1).
- 72 as the product: sol1-equation L4 (the row's own "+ 72" on L2 is fine). Pairs: only as spoken. Any triangle of the list: sol1-list L4.
- The count 6 and the choice C highlight: sol1-list L8. No running counter "n/6" and no empty slots that give away six rows.
- Leftover piece = half the rectangle: sol2-equation L0. Variant: r = 2, 8, pairs, (5, 12, 13) and the count 2 each only on their variant-ans line; (6, 8, 10) may show on the variant card.

## Scenes
**intro** (chapter "The question", ≤ 8 s; figure on screen from frame 0): right triangle 6-8-10, 50 px per unit, legs 6 (left) and 8 (bottom), labels 6, 8, 10.
L0: fill the inside lightly on "area", trace the rim on "perimeter"; two cards "Area ?" and "Perimeter ?". L1: ½ × 6 × 8 = 24 and 6 + 8 + 10 = 24, then "=" between the cards on "tie". (Short lines, so the question card is up by frame 240.)

**question** (card fully up by ~8–10 s): full bank prompt on a card. L0: highlight "whole-number side lengths" on "whole-number sides", then "3 times the perimeter".
L1: highlight the last sentence ("Triangles that are congruent count once"); a small unlabeled triangle flips and turns onto its copy, "counts once". L2: choices row, each lights as read. L3: name line, no change.

**asked**: question card with choices on the left during L0–L1. L0: 6-8-10 small: "area 24 = 1 × 24"; under it the goal "area = 3 × perimeter". L1: tag "square units" on area, "units" on perimeter, "compare the numbers".
L2: main figure with a, b, c lighting as named.

**try1**: `<Countdown seconds={5}>`, question card and choices visible, main figure without the circle.

**sol1-radius** (chapter "Solution 1: the inside circle"):
L0: circle grows to touch the three sides; label r on one radius. L1: segments from I to the three corners; three tinted triangles.
L2: dashed radii to the three touch points with right-angle marks (each radius meets its side at 90°); pulse each base with its r: a, then b, then c.
L3: rows `½·a·r + ½·b·r + ½·c·r` → `area = ½ · r · (a + b + c)`; tag (a + b + c) "perimeter". L4: under it `area = 3 · (a + b + c)`; match ½r with 3; `r = 6`; r on the figure becomes 6.

**sol1-pieces**: corner segments gone, radii to the legs and to T stay. L0: square (0,0)–(6,6) fills purple, right-angle marks, side labels 6.
L1: brace labels: left leg = 6 + (a − 6), bottom leg = 6 + (b − 6). L2: at the top corner, piece (0,6)→(0,16) and piece (0,16)→T both glow green, with a dashed mirror
line from the corner to I; then the same at the right corner in amber. L3: the slanted side shows green (a − 6) + amber (b − 6); row `c = (a − 6) + (b − 6) = a + b − 12`.

**sol1-equation** (panel; figure dims but stays):
L0: `a² + b² = (a + b − 12)²`. L1: `a² + b² = a² + b² + 144 + 2ab − 24a − 24b`; strike a² and b² on BOTH sides → `0 = 2ab − 24a − 24b + 144`.
L2: `ab − 12a − 12b + 72 = 0` (tag "÷ 2"). L3: below it, terms aligned: `(a − 12)(b − 12) = ab − 12a − 12b + 144`; the matching three terms glow together, 72 and 144 differ.
L4: `= 0 + 72`, then boxed `(a − 12)(b − 12) = 72`. Keep the box for the next scene.

**sol1-list**: L0: on the figure, the circle's width 12 as a dashed line across it, against the shorter leg: "a > 12, b > 12", so "a − 12 > 0, b − 12 > 0".
L1–L2: pairs appear as spoken in the first column: 1 × 72, 2 × 36, 3 × 24, 4 × 18, 6 × 12, 8 × 9. L3: "5 ✗  7 ✗", then grey "9 × 8 = same pair".
L4: header "+ 12 each"; row 1 → legs 13, 84. L5: `13 + 84 − 12 = 85`; `13 + 84 + 85 = 182`. L6: `½ × 13 × 84 = 546 = 3 × 182` ✓.
L7: fill the other rows one by one: (14, 48, 50), (15, 36, 39), (16, 30, 34), (18, 24, 30), (20, 21, 29); header `c = a + b − 12`.
L8: the rows glow in turn, then the "C  6" chip in green, chime at the END of the line. The one strong motion beat is here.

**sol2-picture** (chapter "Solution 2: the rectangle picture"): main figure, same coordinates. L0: circle, square and r = 6. L1: a second copy turns 180° about the middle of the
slanted side (15, 8) and completes the rectangle (0,0)–(30,16). L2: cut lines y = 6 (full width) and x = 6 (full height). Leftover piece (6,6)–(30,16): height x, width y;
side notes `x = a − 6`, `y = b − 6`. L3: fade the second copy to an outline. Amber pair: P1 (6,0),(30,0),(6,6) and P2 (6,6),(30,0),T.
Green pair: Q1 (0,6),(0,16),(6,6) and Q2 (6,6),(0,16),T. Fade the circle so the edges read.
L4: P2 flips like a card across the perpendicular bisector of (6,6)–(30,0) and lands on (30,0),(6,6),(30,6): T goes to (30,6).
Q2 flips across the perpendicular bisector of (6,6)–(0,16) and lands on (0,16),(6,6),(6,16): T goes to (6,16). Now the square + both strips are full, with no gap or overlap.

**sol2-equation**: L0: the colored L-shape "half" and the leftover piece "half" pulse; panel `xy = our triangle`. L1: area labels in the pieces: 36 in the square, `6x` in the
left strip, `6y` in the bottom strip; `xy = 6x + 6y + 36`. L2: `xy − 6x − 6y = 36`; `(x − 6)(y − 6) = xy − 6x − 6y + 36 = 36 + 36 = 72`; then `x − 6 = a − 12`, `y − 6 = b − 12`, so
`(a − 12)(b − 12) = 72` ✓. L3: two small cards: "Pythagoras: quick algebra" / "Rectangle: no squaring".

**traps** (chapter "Common traps"), one red-bordered card per wrong choice:
- L0: A 3: `1 × 72, 2 × 36, 3 × 24` then a red "stop?"; `4 × 18, 6 × 12, 8 × 9` fade in after it.
- L1: B 5: the six pairs with 8 × 9 dashed red, `6 − 1 = 5`.
- L2: D 7: the six real pairs small, plus a dashed red `(−8) × (−9) = 72`; `6 + 1 = 7`.
- L3: same card: `12 − 8 = 4`, `12 − 9 = 3`, `c = 4 + 3 − 12 = −5` ✗. Small note: "other minus pairs: a leg of 0 or less". Do not draw a 3-4-5 triangle here.
- L4: E 12: `1 × 72` and `72 × 1` give legs 13, 84 and 84, 13: one triangle flipping onto its copy; `6 × 2 = 12`.

**variant** (chapter "Your turn: a variant"): card "area = perimeter. How many right triangles with whole-number sides? (Congruent triangles count once.)", with a small line "(6, 8, 10) is one: 24 = 24"; main figure, no circle.
**try2**: `<Countdown seconds={5}>`, the variant card stays.
**variant-ans**: L0: `½r = 1`, `r = 2`, `c = a + b − 4`. L1: `ab − 4a − 4b + 8 = 0`, then `(a − 4)(b − 4) = 16 − 8 = 8`. L2: 1 × 8, 2 × 4, as spoken.
L3: header "+ 4 each"; rows (5, 12, 13), then (6, 8, 10); the intro's 6-8-10 triangle pops in small beside its row on "old friend". L4: `½ × 5 × 12 = 30`, `5 + 12 + 13 = 30`, "=" ✓.
L5: "2" in green, chime at the end. The main figure is a schematic here (its real r is 6): write r = 2 in the panel only, not on the drawn circle.

**recap** (chapter "Recap"): L0: main figure with the circle, card "area = ½ × r × perimeter". L1: `( … ) × ( … ) = number → list every pair`.
L2: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Count Every One!"** at 96 px on two lines ("Count" / "Every One!"), "Every One!" in red #ef4343. It shares no word with the title.
Figure: the 30 by 16 right triangle, big, green fill, very thick purple rim, right-angle mark. No circle, numbers, choices or caption.

Title + thumb-hook pairs considered:
1. **"Right Triangles: Area = 3 Perimeters? | AMC 10 Number Theory" + "Count Every One!"** (chosen)
2. "Which Triangles Triple Their Rim? | AMC 10 Number Theory" + "Count Every One!"
3. "3, 6 or 12 Right Triangles? | AMC 10 Number Theory" + "Is Your List Full?"
4. "Area vs. Perimeter: Tie or Triple? | AMC 10 Number Theory" + "How Many Exist?"
5. "One Circle, a Whole List | AMC 10 Number Theory" + "Area or Rim?"
#1 beats #2: it holds the words people search for (right triangles, area, perimeter), and still states the puzzle.
