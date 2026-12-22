# Builder brief: 2026-12-22-tilt-line-through-3-4

Question `amc_practice_amc10_geometry_template:c1-915` (AMC 10, level 4). Answer **7 + 4√3 (choice C)** ≈ 13.93,
at a = 3 + 2√3 ≈ 6.46, b = 4 + 2√3 ≈ 7.46. `verify.py` asserts everything below (incl. the variant, answer 18). 60 narration lines.
Hook pattern: which is bigger / guess first ("Can a different tilt beat fourteen?").
Title: "A Line Through (3, 4): Smallest a + b? | AMC 10 Geometry". Thumb hook: **"Think It's 14?"**.
Line refs = `scene[line index]` (0-based, as in narration.json). Choices: A 7 + 2√3, B 12, C 7 + 4√3, D 14, E 7 + 4√6.

## Global rules
- Never show 7 + 4√3 as the result, ≈ 13.93, "Choice C" highlighted, or the optimal line labelled with values before `sol1-answer[0]`.
  `sol1-square[4..6]` may show p + q ≥ 4√3 and p = q = 2√3 (that is the derivation), but not "a + b = 7 + 4√3" yet.
- 14 is the trap, shown on purpose from frame 0 (intro). Never mark it as "answer"; in the intro it is just a readout.
- No continuous sliding readout of a + b anywhere (it would pass through 13.93). Tilting = discrete steps between the listed lines.
- Colours: p (horizontal extra) = primary green `#0cc281`, q (vertical extra) = purple `#7b61ff`, the fixed 3 and 4 = text grey `#333`;
  traps red `#ef4343`, correct `#21c45d`. The point (3, 4) = a filled dark dot labelled "(3, 4)" everywhere.
- KaTeX ≥ 48 px, `\dfrac` for fractions; captions come from narration.json `captions`.

## Main figure (reused in intro, question, asked, sol1-*, traps)
Maths plane, y up, left panel. Origin at screen (140, 800), 50 px per unit; x-axis to x = 15 (screen 890), y-axis to y = 13 (screen 150).
Small ticks every unit, numbers only at 3, 4 (and whatever intercepts a line uses). Point P = (3, 4) → screen (290, 600).
Lines used (all pass through (3, 4); verify.py checks each):
- L45: (7, 0)–(0, 7), p = 4, q = 3, a + b = 14 (intro, sol1-tilt[1], traps[1]).
- Lgen: (5, 0)–(0, 10), p = 2, q = 6, a + b = 15 (question/asked/sol1-split/sol1-tri: the generic line; not a choice value).
- Lmid: (6, 0)–(0, 8), p = 3, q = 4, (3, 4) is its midpoint (traps[2]).
- Lsteep-flat for tilt: (9, 0)–(0, 6), p = 6, q = 2 (sol1-tilt[0]).
- Lbest: (3 + 2√3, 0)–(0, 4 + 2√3) ≈ (6.46, 0)–(0, 7.46) (only from sol1-answer[0]; traps[3] drawn between L45 and Lmid).
Lgen is deliberately lopsided so the two small triangles look clearly different in size but same shape (no accidental equal legs).
Extend each line slightly past both axes (dashed beyond the intercepts) so it reads as a line; label "a" under the x-intercept and "b" left of the y-intercept.

## Scenes
- **intro** (0–~8 s): figure from frame 0 with L45 drawn. [0] label a = 7, b = 7, readout chip "a + b = 14" (neutral grey/blue, not red, not green).
  [1] ghost lines fan through P (2–3 faint grey lines rotating in discrete steps, no readouts), big "?" and a "Guess: yes or no?" pill.
- **question**: full question card on the right (prompt text in KaTeX), figure with Lgen, a and b labels on the intercepts. Choice row A–E below
  the prompt (KaTeX, ≥ 48 px). Full question up by ~8 s. [2] = "Hi, I'm Vantee." (no visual change).
- **asked**: [0] P pulses; the line rotates about P in 3 discrete steps (L45 → Lgen → (9,0)–(0,6)) with only a, b letters, no numbers.
  [1] highlight goal chip "smallest a + b".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-split** (Lgen): [0] dashed drop lines from P to (3, 0) and to (0, 4). [1] x-axis brace: grey "3" from 0 to 3, green "p" from 3 to a;
  label a = 3 + p. [2] y-axis brace: grey "4" from 0 to 4, purple "q" from 4 to b; label b = 4 + q. [3] right panel row: a + b = 7 + p + q.
- **sol1-tri**: [0] shade lower triangle P,(3,0),(a,0) light green and upper triangle (0,b),(0,4),P light purple.
  [1] label lower legs: vertical "4", horizontal "p"; upper legs: horizontal "3", vertical "q". [2] mark the matching angles (same angle where the
  line meets each horizontal leg/edge: at A between line and x-axis, and at P between line and the horizontal segment from (0,4)) with one arc each, same colour.
  Optionally slide a copy of the upper triangle onto the lower one to show same shape. [3] row: q/3 = 4/p. [4] row: p × q = 12, boxed; "always!" chip.
- **sol1-tilt**: [0] step the line Lgen (p=2,q=6) → L45 (p=4,q=3) → (9,0)–(0,6) (p=6,q=2), each with a small table row "p, q, p × q = 12".
  [1] land on L45: highlight p = 4, q = 3, a + b = 14 (grey readout). [2] question chip "p × q = 12 → smallest p + q?".
- **sol1-square** (right panel, figure may shrink left): build with p = 6, q = 2 units at 30 px/unit.
  [0] one p×q rectangle (p side green, q side purple), then copies slide in one at a time (×4 counter). [1] rotate into pinwheel: big square side p + q
  (= 8 units, 240 px), label "p + q" on its side. [2] centre hole outlined red dashed, side "p − q". [3] row: (p + q)² = 4 × 12 + hole.
  [4] rows: (p + q)² ≥ 48, p + q ≥ √48. [5] √48 = 4√3. [6] animate p, q along p × q = 12 to p = q = 2√3 (no numeric readout during the
  animation): hole shrinks to nothing; label p = q = 2√3. Big square side then 4√3.
- **sol1-answer**: [0] draw Lbest on the main figure, labels a = 3 + 2√3, b = 4 + 2√3, big result a + b = 7 + 4√3 (green). [1] side note
  "≈ 13.93 < 14" with L45 faint for comparison. [2] choice C highlighted green; chime at END of the line.
- **sol2** (equation rows, right panel; small figure with Lgen left): [0] x/a + y/b = 1. [1] substitute (a, 0) → 1 + 0 = 1, (0, b) → 0 + 1 = 1
  (two small check rows). [2] 3/a + 4/b = 1 (boxed, call it "= 1"). [3] a + b = (a + b) · 1 = (a + b)(3/a + 4/b).
  [4] = 3 + 4 + 3b/a + 4a/b (colour 3b/a purple, 4a/b green). [5] (3b/a) × (4a/b) = 12, with \cancel on a and b (strike every cancelled letter).
  [6] small pinwheel icon reused. [7] 3b/a + 4a/b ≥ 4√3 ⇒ a + b ≥ 7 + 4√3. [8] tip card "Fractions adding to 1? Multiply by it!".
- **traps** (one red trap card per pair of lines, main figure left):
  [0–1] D card: L45 drawn red, "7 + 7 = 14". [2] Lmid drawn red, "6 + 8 = 14", midpoint tick marks on both halves. [3] Lbest drawn green between
  them (slopes: L45 slope −1, Lbest ≈ −1.15, Lmid −4/3), label "≈ 13.93". [4–5] A card: "p + q ≥ √12 ✗" vs "p + q ≥ 2√12 = 4√3 ✓",
  "7 + 2√3 ≈ 10.46 — too small, no line reaches it". [6] B card: "12 = p × q (a product, not a sum)". [7–8] "a + b = 12 ⇒ p + q = 5",
  "but p + q ≥ 4√3 ≈ 6.93 > 6" ✗. [9] E card: "7 + 4√6 ≈ 16.80 > 14" ✗.
- **variant**: new figure, origin (140, 800), 40 px per unit, y to 16 (screen 160), point (2, 8) → screen (220, 480). Show a generic line through
  (2, 8): (4, 0)–(0, 16) (p = 2, q = 8). Question text right. [1] "smallest a + b?".
- **try2**: pause card `<Countdown seconds={5}>`, variant still visible.
- **variant-answer**: [0] braces 2 + p, 8 + q. [1] triangles (legs 8 & p, 2 & q), row q/2 = 8/p ⇒ p × q = 16. [2] p = q = 4.
  [3] draw best line (6, 0)–(0, 12); "a + b = 10 + 8 = 18" green; chime at end of line. [4] check row 2/6 + 8/12 = 1/3 + 2/3 = 1 ✓.
- **recap**: two summary rows: "Split at the point → extra pieces with a fixed product" and "Fixed product → smallest sum when equal".
  [2] `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's **14**?" at 96 px with "14" in red. Figure big: axes, the point (3, 4) as a bold dot with label,
L45 drawn bold red with "a" and "b" on its intercepts, 2 faint grey lines fanning through the point, a "?" near the origin. No answer, no 7 + 4√3,
no choice row. (Title words "Line / Smallest / a + b" not repeated in the hook.)

## Title pairs considered
1. "A Line Through (3, 4): Smallest a + b? | AMC 10 Geometry" + "Think It's 14?" ← chosen: concrete point + search words, thumb names the trap.
2. "Can Any Line Beat 14? | AMC 10 Geometry Optimization" + "Below 14?" (shares 14 with the thumb; runner-up).
3. "Tilt the Line, Shrink a + b | AMC 10 Coordinate Geometry" + "Beat 14?"
4. "Is 14 the Smallest? A Line Through (3,4) | AMC 10 Algebra" + "Tilt It?"
5. "One Point, Endless Lines: Min a + b | AMC 10 Geometry" + "Think It's 14?"
