# Builder brief: 2026-12-24-two-roots-make-six
Question `amc_practice_amc10_algebra_template:c2-064` (AMC 10, level 4). For how many integers k does √(x−1) + √(k−x) = 6 have exactly two real solutions x?
Choices A 16, B 17, C 18, D 19, E 36. **Answer 18 (C)**: k = 20, …, 37. Variant: √(x−2) + √(k−x) = 5 → **13** (k = 15, …, 27).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below. 60 narration lines; line refs are `scene[line]`, 0-based.
Hook pattern: **real-world setup** (as assigned). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

## Global rules
- Colours everywhere: u = green `#0cc281`, v = purple `#7b61ff`, k / k − 1 = orange (e.g. `#f59e0b`), d = blue. Red `#ef4343` only for traps.
- Two figures, each ONE reusable component driven by a number:
  - **Garden(d, total = 6)**: horizontal wall, 90 px per metre (540 px), brick strip along the bottom edge y = 730, from X0 = 140 to 680. Left bed = square of side u = 3 + d standing on the wall from X0, right bed = square of side v = 3 − d right after it. Both true to scale (side 6 = 540 px tall, top at y = 190). Divider = the point where the beds meet, X0 + 90u. Label "6 m" under the wall. Side labels u and v (or numbers) under each bed.
  - **LineCircle(R2)**: origin (170, 790) px, 90 px per unit, axes u (right) and v (up) from 0 to 7, quadrant u, v ≥ 0 only. Segment from (0, 6) to (6, 0). Quarter circle about (0, 0) with radius √R2 (R2 = k − 1). Dots at the crossings u = 3 ± √((R2 − 18)/2), only for 18 ≤ R2 ≤ 36.
- Never show 19, 37, "20 … 37", or a count before their lines in sol1-count. Never highlight choice C before `sol1-count[6]`. The area 18 at `sol1-slide[0]` is a different 18: label it "area = 18", keep it far from the choice row.
- No live k or area readout while anything slides or grows: animate the shape, then show the value when it stops. (A readout would pass through choice values.)
- Link the garden to u and v only from `sol1-name[4]`. Before that, the intro garden has no u, v, area or k labels.
- x and d can be non-integers; k is always an integer. Never draw only whole-number d stops as if those were the only gardens.
- Equation: `\sqrt{x-1}+\sqrt{k-x}=6`, ≥ 64 px on cards. All digits ≥ 48 px.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: Garden at d = 1 (sides 4 and 2), only "6 m" on the wall. [0] beds stay still, wall glints. [1] the equation fades in on the right with a "?" between it and the garden.

**question** (hold 0.5). [0] full question card on screen from the scene's first frame (sentence + equation). [1] mark sweep under the equation. [2] choice row A 16, B 17, C 18, D 19, E 36, neutral. [3] name line, no change.

**asked**. [0] chip "k: integer (we pick it)" pointing at the k. [1] chip "x: any real number", with both x's in the equation pulsing. [2] goal pill "Count each k with exactly 2 answers for x"; three small boxes "0 answers ✗", "1 answer ✗", "2 answers ✓".

**try1** pause: question card + choices, `<Countdown seconds={5}>`.

**sol1-name** (chapter "Solution 1: Slide the garden beds"). Rows on the right half, one per line.
[0] a brace under each root: `u = \sqrt{x-1}`, `v = \sqrt{k-x}`. [1] `u + v = 6`, `u \ge 0,\ v \ge 0`. [2] `u^2 = x - 1`, `v^2 = k - x`.
[3] add them: `u^2 + v^2 = (x-1) + (k-x)`, strike BOTH x's, → `= k - 1`.
[4] Garden slides in on the left (d = 1 shape), side labels u and v, wall "6 m". [5] fill beds: `u^2` in the left, `v^2` in the right; row `\text{total area} = u^2 + v^2 = k - 1`.
[6] row `x = u^2 + 1` (from u² = x − 1); small tag "1 garden ↔ 1 x". Keep `area = k − 1` pinned top right for the next two scenes.

**sol1-slide** (hold 0.5). Garden left, rows right.
[0] beds slide to 3 and 3; `9 + 9` in the beds, chip "area = 18". [1] divider slides right to d = 1.2 (a non-whole stop); ghost dashed line at the middle, blue double arrow "d"; labels `3 + d`, `3 - d` (letters only, no numbers).
[2] two rows: `(3+d)^2 = 9 + 6d + d^2`, `(3-d)^2 = 9 - 6d + d^2`; strike `+6d` and `-6d`. [3] `\text{area} = 18 + 2d^2`. [4] `k - 1 = 18 + 2d^2`, then `k = 19 + 2d^2` boxed; it stays for sol1-count.

**sol1-count** (hold 1). Garden left; right side a 3-row table (d, k, number of solutions).
[0] d = 0, beds equal: row `d = 0 → k = 19 → 1 solution`. [1] divider slides right by d, then left by the same d (mirror image; show both as small thumbnails "right" and "left" side by side); tag "same area → 2 solutions".
[2] row `d = 1 → k = 21 → 2 solutions`; checks `x = 17:\ \sqrt{16}+\sqrt{4} = 4 + 2`, `x = 5:\ \sqrt{4}+\sqrt{16} = 2 + 4`.
[3] divider slides to the right end (left bed 6 × 6, right bed shrunk to side 0); "d ≤ 3". Its mirror as a small thumbnail. [4] `\sqrt 0 = 0` ✓; `k = 19 + 2\cdot 9 = 37`; row `d = 3 → k = 37 → 2 solutions`.
[5] divider sweeps once smoothly from the middle to the end, no readout; caption tag `0 < d \le 3`. [6] number line 18–38: open circle at 19, solid dots 20 to 37; `37 - 19 = 18`; Answer badge "C · 18", chime at END of the line.

**sol2-picture** (chapter "Solution 2: A line and a circle"). LineCircle, no circle at first.
[0] axes with labels u and v. [1] the full line u + v = 6 draws, then the parts outside the quadrant fade, leaving the segment with ends (0, 6) and (6, 0). [2] quarter circle appears at R2 = 9 (radius 3) with a radius line and `u^2 + v^2 = k - 1`. [3] circle grows a little (stay below R2 = 17), tag "meeting point = solution"; no dots yet.

**sol2-grow** (hold 1). One status pill on the right: number of solutions.
[0] R2 = 9, "0 solutions" (gap visible). [1] grows to R2 = 18, dot at (3, 3), `3^2 + 3^2 = 18`, "1 solution". [2] R2 = 26, two dots at (5, 1) and (1, 5) (dots only, no coordinates), "2 solutions". [3] R2 = 36, dots exactly on (6, 0) and (0, 6), `6^2 + 0^2 = 36`, still "2 solutions".
[4] R2 = 42, clearly outside both ends, no dots, "0 solutions". [5] strip `k - 1 = 19, 20, \dots, 36`; `36 - 18 = 18` values; C chip green, chime at the end. [6] pill "Know u + v and u² + v²? Picture a line and a circle."

**traps** (chapter "Common traps"). One card per choice, red border, letter + value, small figure where noted.
- [0–1] **D 19**: `19, 20, \dots, 37` with 19 circled red; [1] LineCircle at R2 = 18 (touch) and `k = 19:\ x = 10`, `\sqrt 9 + \sqrt 9 = 6` "1 solution ✗".
- [2–3] **B 17**: `20, \dots, 36` with 37 crossed out in red; [3] `x = 1:\ \sqrt 0 + \sqrt{36} = 6` ✓, `x = 37:\ \sqrt{36} + \sqrt 0 = 6` ✓.
- [4] **A 16**: `21, \dots, 36`, with 20 and 37 crossed out in red, then both turn green "belong!".
- [5–6] **E 36**: `2, 3, \dots, 37`; [6] the part 2–18 greys out "area k − 1 < 18 → 0 solutions" beside the equal-bed garden "smallest area 18".
- [7] two tags: "area 18" (garden) and "18 values of k" (dots 20 … 37), with a ≠-style divider "area, not count".

**variant** (chapter "Your turn: a variant"). [0] card `\sqrt{x-2}+\sqrt{k-x}=5`, with the 2 and the 5 pulsing (changed numbers). [1] "How many integers k give exactly two real solutions?" No answer shown.
**try2** pause: variant card + `<Countdown seconds={5}>`.

**variant-sol** (hold 1). Garden with a 5 m wall (450 px).
[0] `u + v = 5`, `u^2 + v^2 = (x-2)+(k-x) = k - 2`. [1] equal beds `2\tfrac12` and `2\tfrac12`: `2\cdot\left(2\tfrac12\right)^2 = 2\cdot 6\tfrac14 = 12\tfrac12` (large fractions). [2] slides to 5 and 0: `5^2 + 0^2 = 25`. [3] `12\tfrac12 < k - 2 \le 25`.
[4] number line with an open circle at 12½, between 12 and 13; tag "not an integer, nothing to throw out". [5] `k - 2 = 13, 14, \dots, 25`, small `k = 15, \dots, 27`, `25 - 12 = 13`, green badge "13", chime at the end.

**recap** (chapter "Recap", hold 1.5). [0] card `\sqrt{\ \ } + \sqrt{\ \ } = \text{fixed}` → `u + v` and `u^2 + v^2`, mini garden and mini LineCircle side by side. [1] "middle: 1 solution", "ends: still 2" on the mini figures. [2] SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"37: In or Out?"** ("37" in red). Figure: the equation `\sqrt{x-1}+\sqrt{k-x}=6` big in u/v colours, and below it LineCircle at R2 = 36, the circle just reaching both ends of the segment, with a red "?" at each end. No answer, no choice row, no 18.
Title: "Two Square Roots Make 6: How Many k? | AMC 10 Algebra".
Pairs considered: (1) the chosen one; (2) "√(x−1) + √(k−x) = 6: Count the k's | AMC 10 Algebra" + "Exactly Two?" (runner-up); (3) "A Garden Inside a Square Root Equation | AMC 10" + "Slide It!"; (4) "Exactly Two Solutions: Which k Work? | AMC 10 Algebra" + "Not 19!"; (5) "Is k = 19 One Too Many? | AMC 10 Algebra" + "Touch or Cross?".
(1) beat (2) because it reads aloud on a phone, and the thumb adds the real edge trap (choice B drops 37).
