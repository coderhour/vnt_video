# Builder brief: 2026-12-25-triangle-hidden-in-a-cubic

Question: `amc_practice_amc10_algebra_template:c2-018` (AMC 10, level 4)
Prompt: The side lengths of a triangle are the three roots of x³ − 12x² + 45x − 51 = 0. What is the area of the triangle?
Choices: A √3, B 3√2 (correct), C 3√3, D 6, E 18.
Core trick: Heron's product (s − a)(s − b)(s − c) is the cubic evaluated at s, so no root is ever found.

Hook pattern: real-world setup (as assigned: a triangular garden). 58 lines. Lines are L0, L1… per scene. `verify.py` checks every number here.
Closest existing videos: 2026-12-15-dont-solve-the-cubic and 2026-12-24-one-real-root-product (products over the roots of a cubic, no triangle).
Captions: `narration.json` has per-line overrides. If a line is reworded, change its key in `captions` too.

## Global rules
- Never show the sides as decimals before `check`, and there only as "between 2 and 3" etc. The voice never says a decimal.
- Don't show 3√2 or √18 before sol1-finish. The choice row may list 3√2 like every other choice, with no highlight.
- Don't show "perimeter 12" or "s = 6" before sol1-sum L4, nor "= 3" before sol1-plug L5.
- No curve of the cubic before `check`: its crossings give the sides away.
- Colours: p green, q violet, r amber, everywhere (figure, brackets, sums). s ink. Traps red.
- The side is the letter r and the cubic's roots are p, q, r. Never use r for a radius here, and don't call the cubic f(x) (the voice says "the cubic").
- Math ≥ 48 px, stage above y ≈ 860, one idea per row. Answer chimes at the END of the line that says the answer.

## Figures (maths coordinates, y up)
- Main triangle, true shape: (0, 0), (5.53, 0), (4.07, 1.53). Base = r (longest), left side = q, right side = p (shortest). It is obtuse at the top: don't draw a right-angle mark. About 150 px/unit full width (830 × 230), 100 px/unit beside rows. No grid, ticks or lengths. Side labels "?" until asked L1, then p, q, r.
- Variant triangle, true shape: (0, 0), (8.78, 0), (5.54, 1.37); label the sides "?" only.
- Curve for `check`: y = x³ − 12x² + 45x − 51, x from 1.8 to 6.1. Dots at (2, −1), (3, 3), (4, 1), (5, −1), (6, 3). Suggested 180 px per x unit, 80 px per y unit, y from −3 to 4. Ticks 2, 3, 4, 5, 6 on the x-axis. Crossings at 2.121, 4.347, 5.532: place the three coloured dots there, without printing the decimals.

## Scenes
**intro** the garden from frame 0: main triangle filled soft green with a few small plants, a "?" on each side. L0: at "equation", a card with x³ − 12x² + 45x − 51 = 0 slides over it. L1: "Area = ?" in the middle.
**question** full prompt card up from the scene's first frame, triangle beside it. L0: "three roots" underlined. L1: equation glows term by term. L2: goal underlined. L3: choices A–E appear one by one. L4: calm.
**asked** L0: "root → makes the equation true"; three arrows from the equation to the three sides. L1: "?" labels turn into p, q, r. L2: a "find p, q, r" row is struck; "Area = ?" pulses.
**try1** Countdown 5; question, figure and choices visible.
**sol1-heron** triangle left, rows right. L0: the three sides glow. L1: title "Heron's formula"; "s = half the perimeter = (p + q + r) / 2", the outline traces around. L2: Area = √( s (s − p)(s − q)(s − r) ), each factor on its word. L3: two boxes: "s = ?" and "(s − p)(s − q)(s − r) = ?". Keep these two boxes as a small checklist through sol1-plug.
**sol1-sum** L0: x³ − 12x² + 45x − 51 = (x − p)(x − q)(x − r). L1: only the x² term stays bright. L2: x from brackets 1 and 2 and −r from bracket 3 light up → "−r x²". L3: the same with −q, then −p → −(p + q + r)x². L4: put −12x² right below it, match: p + q + r = 12, then s = 12 ÷ 2 = 6; first checklist box fills.
**sol1-plug** L0: (6 − p)(6 − q)(6 − r). L1: the cubic in factored form above it, aligned bracket by bracket; "x = 6?". L2 (aha, the one strong motion beat): each x flips to 6 and the row lands exactly on the row below. L3: 6³ − 12 · 6² + 45 · 6 − 51, then 216. L4: 12 · 36 = 432, 45 · 6 = 270. L5: 216 − 432 + 270 − 51 = 3.
**sol1-finish** L0: second box fills with 3; Area = √(6 · 3) = √18. L1: √18 = √(9 · 2) = √9 · √2, √9 = 3. L2: 3√2, badge "B · 3√2", chime, confetti.
**sol2** row (6 − p)(6 − q)(6 − r) at the top; each line picks from the three brackets (picked terms light up) and adds one row. L0: the row. L1: 6 · 6 · 6 = 216. L2: −36p − 36q − 36r = −36(p + q + r). L3: +6(pq + pr + qr). L4: −pqr. L5: a second panel, same layout: x³ − (p + q + r)x² + (pq + pr + qr)x − pqr over x³ − 12x² + 45x − 51. L6: matched pairs glow: p + q + r = 12, pq + pr + qr = 45, pqr = 51. L7: 216 − 36 · 12 + 6 · 45 − 51 = 216 − 432 + 270 − 51 = 3, Area = √(6 · 3) = 3√2 ✓, chime. L8: two chips: "(number − p)(number − q)(number − r) → plug in" and "other mixes, e.g. p² + q² + r² → use the sums".
**check** L0: table x: 2, 3, 4, 5, 6 with cubic −1, 3, 1, −1, 3 filling in. L1: sign pairs 2|3, 4|5, 5|6 marked as named (− to +, + to −, − to +); 3|4 stays plain (+ to +). L2: the curve draws through the dots; coloured crossing dots p, q, r. L3: "shorter two: more than 2 + 4 = 6", "longest: less than 6"; the three sides swing shut into the main triangle.
**traps** one card at a time, letter and value in red. L0: E: "6 · 3 = 18, then √ is missing". L1: D: "√(12 · 3) = √36 = 6", 12 struck, "half: 6". L2: A: "√3, the 6 in front is missing". L3: C: "(3√3)² = 9 · 3 = 27" against "Area² = 6 · 3 = 18", ≠.
**variant** L0: variant triangle with "?" sides. L1: x³ − 18x² + 101x − 176 = 0. L2: "Area = ?".
**try2** Countdown 5; equation and "Area = ?" visible.
**variant-answer** L0: p + q + r = 18, s = 9. L1: 9³ = 729. L2: 18 · 81 = 1458, 9 · 101 = 909. L3: 729 − 1458 + 909 − 176 = 4. L4: Area = √(9 · 4) = √36 = 6, badge "6", chime. Small note under it: "sides between 3 and 4, 5 and 6, 8 and 9 ✓" (signs flip there: −8/4, 4/−2, −8/4). This 6 is right here; don't link it to trap D.
**recap** L0: x³ − 12x² + 45x − 51 = (x − p)(x − q)(x − r). L1: x becomes s, the row becomes (s − p)(s − q)(s − r) inside Heron's root. L2: `<SignOff text="See you at the next one!" />`.

## Thumb
Hook "Skip the sides?" ("Skip" in red), chip "AMC 10 Practice". Figure: the main triangle, big, filled green, with a large "?" on each side, and the equation x³ − 12x² + 45x − 51 = 0 on one card under it (≥ 56 px, or drop it if it isn't readable at phone size). No s, no 3, no answer, no choices.

Title + thumb pairs considered:
1. "Triangle Hidden in a Cubic: Its Area? | AMC 10 Algebra" + "Skip the sides?" (chosen: names both odd partners, triangle and cubic, and the thumb adds the twist; the runner-up reads as a list of facts)
2. "3 Roots, 3 Sides, 1 Area | AMC 10 Algebra" + "Don't solve it?"
3. "The Garden With No Side Lengths | AMC 10 Algebra" + "Area = ???"
4. "This Cubic Is Secretly a Triangle | AMC 10 Algebra" + "Find the area?"
5. "Area Without the Sides? | AMC 10 Heron's Formula" + "Solve this cubic?"
Query test: "AMC 10 triangle area roots of a cubic", "Heron's formula Vieta problem": key words are in the title and first description lines.

meta.json: replace the "CHAPTERS" line with the lines tts.py prints. App-first: `"mp4": "pending"`, no mp4 render.
