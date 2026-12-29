# Build brief: 2026-12-24-polygon-corners-no-fractions
AMC 8-style, Level 4, `amc_practice_amc8_mock_test_template:c2-265`. Answer **22** (index 2, choice C). Variant answer **16**.
Parent: 2026-12-24-whole-degree-regular-polygons (TWIN: the same question from another bank, same choices). Every scene except intro, variant, variant-answer and the sign-off is word for word the same: reuse its scenes, or build this one the same way if it has no Composition yet. Space the two far apart when publishing.

Prompt (verbatim): "For how many whole numbers \(n\ge 3\) does a regular polygon with \(n\) sides have interior angles that are a whole number of degrees?"
Choices: A \(20\), B \(21\), C \(22\), D \(23\), E \(24\)

## Global rules
- Line numbers are 1-based in each scene. Shown == said; lists grow item by item. `caption_digits` is on, with `captions` overrides.
- Interior arcs violet #7b61ff, turn arcs green #0cc281, wrong red #ef4343.
- The five chips stay neutral until the reveal; card and chips on screen from question L1. Pause cards: 5 s countdown, question still visible.
- Reveal lines get the one strong motion beat and a chime at the end of the line.

## Figures
Regular polygons are drawn true. The answer is a count, so nothing can be measured to get it.

## Scenes
- intro (NEW): outlines of a regular pentagon, heptagon and 9-gon, each with one corner marked "?°"; a small fraction bar "°/?" flickers beside them. No angle values, no ticks.
- question: L2 polygon with "n sides, n ≥ 3"; L3 mark "whole number of degrees"; L4 chips pulse.
- asked: L1 equal-side ticks and equal-angle arcs. L2 the square with 90°.
- sol1-turn: L1 a dot walks around a hexagon, a turn arc at each corner. L2 the arcs gather into a circle, 360°, "n equal turns". L3 turn = 360/n. L4 one corner: turn + interior = 180°. L5 "whole turn ⇔ whole interior angle". L6 "n divides 360"; heptagon chip greyed, "7 ✗".
- sol1-list: pair table, tiles land as said: 1·360, 2·180 | 3·120, 4·90, 5·72, 6·60 | 8·45, 9·40, 10·36 | 12·30, 15·24, 18·20. L5: 7 and 19 greyed, "20 · 18 repeats". L6 "12 pairs, 24 divisors". L7 crosses out 1 and 2, "24 − 2 = ?". L8 REVEAL "22 polygons", badge C.
- sol2: L2 360 = 2·2·2·3·3·5. L3 slot "0, 1, 2, 3 twos: 4 choices". L4 "0, 1, 2 threes: 3 choices", "0, 1 fives: 2 choices". L5 4 × 3 × 2 = 24, 24 − 2 = 22. L6 pill "easy to miss a pair?".
- traps: L1 24, a "polygon" of 1 and of 2 sides ✗. L2 23, two segments that cannot close. L3 21, 360 struck out; L4 it comes back: turn 1°, interior 179°. L5 20, the 15·24 tile missing.
- variant (NEW): polygon with an interior arc tagged "even". try2: pause.
- variant-answer (NEW): L1 180 − turn, both tagged "even". L2 360 = 180 twos, dealt equally to the n corners. L3 n divides 180 = 2·2·3·3·5. L4 slots 3 × 3 × 2 = 18. L5 1 and 2 crossed out, "18 − 2 = ?". L6 REVEAL "16 numbers of sides".
- recap: L1 the walking dot and the 360° circle; L2 "n divides 360, drop 1 and 2"; L3 a blank stop sign with "?°", then SignOff "See you soon!".

## Traps
- A 20: misses one pair, like 15 and 24. B 21: also drops 360. D 23: drops 1, keeps 2 (bank note). E 24: every divisor (bank note).

## Not on screen early
- 360, turn arcs or "divisor" before sol1-turn. 22 outside its chip before sol1-list L8. 180 as "twos", 18 divisors or 16 before variant-answer.

## Thumb
Hook "Whole or Broken?" (the parent uses "Neat or Messy?"); chip "AMC 8 Practice"; a pentagon and a heptagon, corners marked "?°". No 360, no divisor list, no count.

## As built (Composition.tsx, no parent scenes reused: the twin had no Composition)
- intro: pentagon, heptagon, 9-gon with "?°" at the top corner and a flickering "?/? °" bar. sol1-turn: hexagon, amber dot walks, green turn arcs appear as it passes, ring of six turn segments with "360°", right panel stacks "n equal turns", "turn = 360° ÷ n", "turn + interior = 180°"; L5 "whole turn ⇔ whole interior angle", L6 "n divides 360" and "7 ✗".
- sol1-list: tiles in four rows (one row per spoken line), 1 and 2 struck out on L7 only inside the tiles (360 and 180 stay), "24 − 2 = ?", reveal chip "22 polygons", chip C green, badge C. The choice row stays neutral until "twenty-two".
- traps: header chip per line; the trapped choice chip is struck in the row at the bottom; 21 card strikes the "360 sides" chip, then it returns green with turn 1° and interior 179°; 20 card shows 12·30, 18·20 and a dashed 15·24.
- variant-answer: 180° even → interior = 180° − turn → both even; 360° = 180 twos; slots 3 × 3 × 2 = 18; 1 ✗ 2 ✗; reveal chip "16 numbers of sides" + badge 16. recap: walk + ring, two chips, a blank red stop sign with "?°" before the sign-off.
- Thumb: pentagon (whole) and heptagon (broken), "Whole or Broken?". Variant figures are a pentagon (108°, really even).
- sol1-list L7: 1 and 2 struck in red on white, with "fewer than 3 sides" beside the tiles.
