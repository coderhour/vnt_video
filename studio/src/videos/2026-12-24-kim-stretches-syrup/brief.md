# Build brief: 2026-12-24-kim-stretches-syrup
AMC 8-style, Level 4, `amc_practice_amc8_arithmetic_template:c1-400`. Answer **10** (index 2, choice C). Variant answer **18**.
Nearest video: 2026-10-30-juice-mix (NEAR: also a mix, but it asks how much water was added; nothing kept). Its jug art can be reused.

Prompt (verbatim): "Kim has 5 liters of syrup that is 40% sugar. She can add any amounts of water and of a syrup that is 10% sugar. What is the greatest number of liters of 25% sugar syrup she can make?"
Choices: A \(5\), B \(8\), C \(10\), D \(15\), E \(20\)

## Global rules
- Line numbers are 1-based in each scene. Shown == said. `caption_digits` is on.
- Colours: strong syrup dark amber #b45309, light syrup pale amber #fcd34d, water blue #60a5fa, points above green #0cc281, points below violet #7b61ff, wrong red #ef4343.
- Choice chips neutral until the reveal; card and chips on screen from question L1. Pause cards: 5 s countdown, question still visible.
- Reveal lines get the one strong motion beat and a chime at the end of the line.

## Figures
- BARREL (before the pause, OFF-scale): the strong syrup fills 18% of a big barrel's height, so the barrel reads as no choice (asserted in verify.py); empty part "?", tag "not to scale". All jugs are equally full, with no liter marks.
- SCALE (from sol1-score): a horizontal line at 25. Each liter is a bar standing on it (above) or hanging from it (below): strong +15, light −15, water −25. Bar heights true to scale.

## Scenes (as built)
- intro: Kim's jug pours into BARREL from frame 0; "?" at "far", "5 liters" at "five".
- question / asked / try1: card, chips and one figure row: strong jug + water jug + light jug → BARREL (25% sugar, not to scale), two label lines each, revealed as spoken in `question`. asked L1 adds a 10 by 10 grid with 40 dots and "no sugar" under water; L2 "only 5 L".
- sol1-score: L1 jugs with "score ?" cards. L2 40, 10, 0. L3 SCALE, one strong bar above, light and water bars below (no numbers yet). L4 +15, five strong bars, "5 × 15 = 75 points". Side labels "points above 25" / "points below 25" (a point = one percent above or below the target).
- sol1-spend: price rows (water 25, light 15) beside the SCALE; water greyed at "cheaper"; five light bars, "75 ÷ 15 = 5"; "5 + 5 = ?" → 10, badge "10 L", "Choice C". L7 one strong and one light bar leave, then come back.
- sol2: batch bar: 10% + hatched 15% up to the 25% mark. One strong liter as a column (10% + 30% extra), then five. "30% of 5 L = 1½ L", "1½ L = 15% of 10 L". Water jug crossed out, "limit: 10 L", "nothing bigger can work".
- traps: chip row on top; the wrong chip turns red and the picture switches with it. B three water bars, "5 + 3 = 8", "light syrup goes further: 5 L" (text only: a light bar beside the three water bars would overspend the 75 points). A green frame around the whole batch. E Kim's five 1 L cells, then "5 L sugar?" as one of four 5 L blocks, then only two of the five cells are sugar. D ten light bars stacked two deep, the second row turns red at "75".
  A → E switches 14 frames into L4 and E → D 26 frames into L6, so each last result stays 2 s.
- variant / try2: same figure row in orange, no choices.
- variant-answer: SCALE at 30, six bars +20; twelve light bars stacked two under each strong bar (+20 = 2 × −10); "6 + 12 = ?" → 18, badge "18 L".
- recap: barrel filled by the strong jug, then the light jug; balanced SCALE; SignOff "Happy mixing!".

## Traps
- A 5: only the liters added (or only what she starts with). B 8: water only. D 15: no natural slip; ten light liters cost 150 points and she has 75. E 20: takes the five liters as pure sugar.

## Not on screen early
- Scores 0, 15, 75, any balance picture or "cheaper" before sol1-score. The light jug must not look preferred before the pause. 10 as liters before sol1-spend L6 (10% is fine). 12 and 18 before variant-answer L3 and L5.

## Thumb
Hook "How Much Can She Make?"; chip "AMC 8 Practice"; BARREL with "?" and the strong jug "5 L". No balance, no crossed-out water, no total.
