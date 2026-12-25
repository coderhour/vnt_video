# Build brief: 2026-12-24-whole-degree-regular-polygons
AMC 8-style, `amc_practice_amc8_mixed_template:c1-655` (Level 4). Answer **22** (index 2, choice C). Variant answer **10**.
Nearest video: 2026-12-21-two-power-plus-n (NEAR: unrelated). 2026-11-29-zara-whole-angles is close in topic (divisors of 180); nothing reused.
Bank twin: `amc_practice_amc8_mock_test_template:c2-265` asks the same question; space the two videos apart.

Prompt (verbatim): "For how many whole numbers \(n \ge 3\) is each interior angle of a regular \(n\)-sided polygon a whole number of degrees?"
Choices: 20, 21, 22, 23, 24.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers below are 1-based within each scene. `caption_digits` is on; some lines have `captions` overrides.
- NEAR video: new scenes, no parent scene is reused. Shown == said: numbers appear on the line that says them, and each list grows item by item.
- All five choice chips stay neutral until the traps scene: no tick, no colour. Traps in error red, the right chip in success green.
- question: the full prompt card and the five chips are on screen from line 1 ("Hi, I'm Vantee."); later lines only highlight.
- try1 / try2: pause card with a 5 s countdown; prompt (and chips for try1) stay visible.
- Reveal lines get the one strong motion beat plus a chime at the end of the line.

## Figures
Regular polygons are drawn true (equal sides, equal angles). The answer is a count, so no drawing can be measured to get it. Interior angle arcs purple #7b61ff, turn (exterior) arcs green #0cc281.

## Scenes
- intro: a regular heptagon, one interior angle marked "?°" with a wobble, then blank outlines of a triangle, a square and a hexagon. No angle values.
- question: L2 polygon with "n sides, n ≥ 3"; L3 highlight "whole number of degrees"; L4 chips pulse.
- asked: L1 equal-side ticks and equal-angle arcs. L2 the square with 90°.
- sol1-turn: L1 a dot walks around a hexagon, a turn arc at each corner. L2 the arcs gather into a full circle, 360°, "n equal turns". L3 turn = 360/n. L4 one corner: turn + interior = 180°. L5 "whole turn ⇔ whole interior angle". L6 "n divides 360"; heptagon chip greyed, "7 ✗".
- sol1-list: pair table, tiles land as said: 1·360, 2·180 | 3·120, 4·90, 5·72, 6·60 | 8·45, 9·40, 10·36 | 12·30, 15·24, 18·20. L5: 7, 11, 13, 14, 16, 17, 19 greyed, "20 · 18 repeats". L6 "12 pairs, 24 divisors". L7 crosses out 1 and 2 ("at least 3 sides"); show "24 − 2 = ?". L8 reveal "22 polygons".
- sol2: L2 360 = 2·2·2·3·3·5. L3 slot "0, 1, 2, 3 twos: 4 choices". L4 "0, 1, 2 threes: 3 choices", "0, 1 fives: 2 choices". L5 4 × 3 × 2 = 24, 24 − 2 = 22.
- traps:
  - 24: every divisor, but there is no polygon with 1 or 2 sides. L1
  - 23: drops the 1, keeps the 2; two straight sides cannot close (draw two segments failing to close). L2
  - 21: also drops 360; but the 360-gon counts, turn 1°, interior 179°. L3–L4
  - 20: misses one pair, such as 15·24. L5
- variant: polygon with an interior arc tagged "multiple of 5".
- variant-answer: L1 180 − turn, both multiples of 5. L2 360 = 72 fives, dealt equally to the n corners. L3 divisors 1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72. L4 cross out 1 and 2, "12 − 2 = ?". L5 reveal "10 numbers of sides".
- recap: L1 the walking dot and 360° circle; L2 "n divides 360, drop 1 and 2"; L3 SignOff "Happy walking!".

## Not on screen early
- 360, turn arcs or "divisor" before sol1-turn. 22 outside its choice chip before sol1-list L8. 72 as "fives", or 10 as a count, before variant-answer.

## Thumb
Hook "Neat or Messy?". Figure: a square marked 90° beside a heptagon marked "?°". No 360, no divisor list, no count.
