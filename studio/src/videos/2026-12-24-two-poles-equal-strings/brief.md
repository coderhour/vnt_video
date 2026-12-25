# Build brief: 2026-12-24-two-poles-equal-strings

`amc_practice_amc8_geometry_template:c1-439` (Level 4). Answer **13** = choice C (correct_index 2). Variant answer **10**.
NEAR of `2026-10-30-ladder-over-box`. `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene.

Prompt (verbatim): "Two poles \(17\) feet apart are \(12\) feet and \(5\) feet tall, as shown. A string goes from the top of each pole to the same point \(P\) on the ground between them, and the two strings have the same length. How long is each string in feet?"
Choices, in order: (A) 5 (B) 12 (C) 13 (D) 17 (E) 26

## Global rules
- Badge "AMC 8-style". Question card and the five choice chips on screen from question L1. Numbers ≥ 48 px. Captions carry the maths as digits.
- Numbers appear when spoken, not before. Traps in red #ef4343, the answer in green #21c45d. Strong beat + chime only on the two reveal lines.

- Before the reveal (sol1-solve L6) never show 13, "x = 5" before sol1-solve L4, or the split 5 + 12 before sol2 / x = 5. Before variant-answer no 10, no 6 | 8 split.

## Figure
- Pre-pause, OFF-scale (px, ground y = 0, y up; verify.py checks the rulers): tall pole x = 0, height 420; short pole x = 900, height 300;
  P at x = 402 (both strings 581 long, so they do look equal). Labels 12, 5, brace 17 under the ground, P. Strings amber with one equal-length tick each.
- From sol1 on: true scale, 48 px per foot: poles 576 and 240 tall, 816 apart, P 240 from the tall pole.
- Variant pre-pause, OFF-scale: poles 300 and 240 tall, 800 apart, point at 380. True scale (55 px/ft) in variant-answer.
- Tall-pole triangle green #0cc281, short-pole triangle violet #7b61ff.

## Scenes (all new drawings)
- intro: poles, then both strings drop from the tops and meet at P; "?" on each string. No numbers.
- question: L2 labels 12, 5, 17; L3 P pulses; L4 the tick marks and "?" on both strings; L5 chips pulse in order.
- asked: L1 shade the two right triangles (right angles at the pole feet). L2 both poles and the gap glow, "?" at P.
- try1: pause card, 5 s countdown, question visible.
- sol1: L1 brace x (tall pole to P). L2 brace 17 − x. L3 row "x² + 12²" beside the green triangle. L4 row "(17 − x)² + 5²" beside the violet one.
  L5 join: x² + 12² = (17 − x)² + 5².
- sol1-solve: L1 (17 − x)² → 289 − 34x + x². L2 both x² fade out. L3 12² = 144 on the left: 144 = 289 + 25 − 34x. L4 144 = 314 − 34x → 34x = 170 → x = 5, label 5 on the ground.
  L5 5² + 12² = 169. L6 reveal: 13 on both strings, chip C turns green. L7 13 × 13 = 169.
- sol2: L1 "12 + 5 = 17" over the gap brace. L2 P drops in, braces 5 | 12. L3 legs labelled on both triangles. L4 a copy of the green triangle turns
  (rotate 90°) and slides onto the violet one, exact fit. L5 P slides a little each way: one string glows longer, the other shorter (no numbers). L6 P snaps back, 5² + 12² = 169, 13. L7 text only.
- traps: four red cards, each lights its piece: A the ground piece 5; B the tall pole next to its longer string; D the gap brace; E "13 + 13 = 26".
- variant / try2: new figure with 8, 6, 14, "?" on the strings; pause card.
- variant-answer: L1 8 + 6 = 14. L2 braces 6 | 8. L3 legs 6 and 8, "36 + 64 = 100". L4 reveal 10.
- recap: L1 x² + 12² = (17 − x)² + 5². L2 the two twin triangles side by side. L3 SignOff "See you at the next one!".

## Traps
A 5 = P's distance from the tall pole; B 12 = tall pole; D 17 = gap; E 26 = both strings added (our story, no bank note).

## Thumb
Hook "Where's P?". Off-scale figure, labels 12, 5, 17, "?" on the strings; no 13, no 5 | 12 split.
