# Builder brief: 2026-12-22-triangle-on-three-lines

Question `amc_practice_amc10_geometry_template:c5-074` (AMC 10, level 4). Answer **C = 19√3/3** (correct_index 2), checked by `verify.py`
(brute force over the top corner, both 60° turns, one area only). 59 lines. App-first: `"mp4": "pending"`, no render.
Hook pattern: **trap-first** (the "height = 5" trap = choice D). Sign-off `<SignOff text="Now go try the variant again without me!" />`.

## Figure (math units, y UP; use one coordinate helper, e.g. 85–95 px per unit)
- Lines (full-width, black 3px): top y = 3, middle y = 0, bottom y = −2. Gap labels "3" (top–middle) and "2" (middle–bottom)
  with small vertical ticks at the far left, like the bank figure.
- Triangle: A = (0, 0) on the middle line, B = (7/√3, 3) ≈ (4.041, 3) on top, C = (8/√3, −2) ≈ (4.619, −2) on the bottom.
  This is the bank figure mirrored (bank puts the middle corner on the right); keep it this way so all formulas use positive a, b, c.
  Side BC is nearly vertical (tilted ~6.6°): draw it at true coordinates, never straighten it (that is exactly trap B).
- Useful points: midpoint of AB M = (a/2, 3/2) ≈ (2.021, 1.5); midpoint of AC = (2.309, −1) (foot of B's altitude).
  Turned step ×√3/2 = (2.598, −3.5): M + that = C exactly.
- Corner labels A, B, C ≥ 48 px, placed outside the triangle (A left of its corner, B above-right, C below-right).

## Global rules
- Never show 19√3/3, 76/3, 49/3 or 7/√3 before sol1-solve / sol1-answer reach them (no live readouts).
- "5" as the height is only ever shown red / with "?" / crossed out. Never draw a "height = 5" as a true fact.
- In sol2, a stays a letter until sol2-solve line 3 ("a = 7/√3"); B's x-label is "a" until then.
- Choices row (A 19√3/4, B 25√3/4, C 19√3/3, D 25√3/3, E 19√3/2, `\dfrac`, ≥ 48 px) appears on question line 4
  ("What is the area…") and stays through asked; it returns for traps.

## Scenes
- **intro** (figure on screen from frame 0, no question text yet). L0: a red dashed vertical brace from the top line to the bottom line,
  right of the triangle, labelled "5" then "height = 5?" in red. L1: red stamp "Trap!" / the brace gets a red ✗; fade to the question.
- **question**: question card (text of the prompt) + figure on the right. Highlight "2" and "3" gap labels on L1, the three corners pulse one per
  line on L2 (A middle, B top, C bottom). L3: choices row slides in.
- **asked**: L0 "Hi, I'm Vantee." (no extra wordmark). L1: equal-side tick marks on all three sides + "60°" arcs at the three corners.
  L2–L3: a separate small equilateral triangle (side s, flat base) with its altitude dashed, splitting into a 30-60-90 half:
  legs s/2 and h, hypotenuse s, "h = (√3/2)s". L4: row "Area = ½ · s · h = (√3/4)s²". Goal chip: "find s²".
- **try1**: pause card, `<Countdown seconds={5}>`, question + figure still visible.
- **sol1-setup** (chapter "Solution 1: Pythagoras three times"): axes appear; A labelled (0, 0) on L0; L1 line labels "y = 3", "y = −2";
  L2 B labelled "(b, 3)", C "(c, −2)".
- **sol1-sides**: L0–L1: right triangle under AB (legs b across, 3 up) shaded green, then under AC (legs c, 2) shaded purple,
  rows "AB² = b² + 9", "AC² = c² + 4". L2: from B, a horizontal leg "c − b" and vertical leg "5" (B to C). L3: row "BC² = (c − b)² + 25".
- **sol1-equations** (right panel rows, one per line):
  L0 "b² + 9 = c² + 4 → c² = b² + 5";
  L1 "b² + 9 = (c − b)² + 25" then "b² + 9 = c² − 2bc + b² + 25" with both b² struck (`\cancel` on BOTH);
  L2 "2bc = c² + 16"; L3 "2bc = b² + 21" (c² replaced, the swapped term travels in).
- **sol1-solve**: L0 rows "4b²c² = (b² + 21)²" and "4b²(b² + 5) = b⁴ + 42b² + 441"; L1 "3b⁴ − 22b² − 441 = 0";
  L2 "u = b²: 3u² − 22u − 441 = 0" then "(3u − 49)(u + 9) = 0"; L3 "u + 9 = 0" struck red ("a square can't be −9"), "b² = 49/3" green.
- **sol1-answer**: L0 "s² = 49/3 + 9 = 49/3 + 27/3 = 76/3". L1 "Area = √3/4 · 76/3 = 19√3/3" (show "76 ÷ 4 = 19" as a small side note),
  then Answer badge on choice C, chime at the END of the line.
- **sol2-idea** (chapter "Solution 2: Midpoint and height"): clean figure. L1: mark midpoint M of AB (dot), dashed altitude from C to M with a
  right-angle box at M. L2: animate a walker from M along the perpendicular to C.
- **sol2-step**: L0: arrow A→B labelled "a across, 3 up" (B labelled "(a, 3)"). L1: half arrow to M, label "(a/2, 3/2)".
  L2: the step arrow rotates 90° clockwise about its tail to "3 across, a down" (ghost the original; same length marks). L3: the turned
  arrow placed at M and shrunk to √3/2 of its length, its tip lands on C; label "× √3/2".
- **sol2-solve**: L0 row "C's height: 3/2 − (√3/2)a"; L1 "= −2" with the bottom line glowing; L2 "(√3/2)a = 7/2 → a = 7/√3";
  L3 "s² = a² + 9 = 49/3 + 9 = 76/3" with a green "same!" tick; L4 "Area = 19√3/3" ✓; L5 card "Two corners known? → midpoint + height".
- **traps** (chapter "Common traps"), one trap card per choice, red for the wrong choice, the working shown:
  - D (L1–L2): figure with the red dashed "5" brace; card "h = 5 → s = 10/√3 → s² = 100/3 → √3/4 · 100/3 = 25√3/3".
    L2: the TRUE altitude from B to the midpoint of AC (2.309, −1) drawn green with right-angle box, card "h² = 3/4 · 76/3 = 19, h = √19 < 5".
  - B (L3–L4): ghost red dashed triangle with a vertical side P = (6, 3), Q = (6, −2) and third corner R = (6 − 5√3/2, 0.5) ≈ (1.67, 0.5);
    card "s = 5 → √3/4 · 25 = 25√3/4". L4: R glows, a red gap of 0.5 between R and the middle line; labels "2½" and "2½" from R to each outer line.
  - A (L5–L6): card "s² = 19 → √3/4 · 19 = 19√3/4". L6: on the real figure, a brace "5" on the vertical drop from B to C next to side BC;
    "s ≥ 5 → s² ≥ 25 > 19" ✗.
  - E (L7): card "s² = 38 → √3/4 · 38 = 19√3/2"; "38 > 76/3 ≈ 25.3" ✗ (25.3 shown on screen only; the voice says "a bit over twenty-five").
- **variant** (chapter "Your turn: a variant"): new figure, lines y = 2, 0, −1, gap labels "2" and "1"; no triangle drawn yet. Question text on screen. **try2**: pause card, `<Countdown seconds={5}>`.
- **var-solve**: draw the variant triangle A = (0, 0), B = (4/√3, 2) ≈ (2.309, 2), C = (5/√3, −1) ≈ (2.887, −1).
  L0 row "1 − (√3/2)a = −1"; L1 "a = 4/√3, s² = 16/3 + 4 = 28/3"; L2 "√3/4 · 28/3 = 7√3/3" green badge, chime at line end.
- **recap** (chapter "Recap"): L0 key-idea card with a small equilateral triangle: midpoint dot, dashed height, right-angle box.
  L1 red crossed "gap = height". L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"Is It 5 Tall?"** with "5" in red (the trap; shares no word with the title).
- Figure big: the three lines, the triangle (true coordinates), gap labels "3" and "2", and a red dashed vertical brace "5?" beside it.
  No answer, no choices, no captions.
- Title/thumb pairs considered:
  1. "Gaps 3 and 2: Equilateral Triangle Area | AMC 10 Geometry" + "Is It 5 Tall?"  ← chosen
  2. "Think the Height Is 5? Nope! | AMC 10 Geometry" + "One Corner Per Line"
  3. "Equilateral Triangle on 3 Parallel Lines | AMC 10 Geometry" + "Height 5? Nope"
  4. "One Corner on Each Line: Find the Area | AMC 10 Geometry" + "Gaps 3 and 2"
  5. "Lines 3 and 2 Apart: How Big Is the Triangle? | AMC 10 Geometry" + "Not 5 Tall!"
  Pair 1 beat pair 2: it uses the problem's numbers and the search words "equilateral triangle area" while the thumb carries the trap.
