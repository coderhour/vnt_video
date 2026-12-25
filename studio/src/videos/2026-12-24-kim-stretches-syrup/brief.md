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
- BARREL (before the pause, OFF-scale): the strong syrup fills 18% of a big barrel's height, so the barrel reads as no choice (asserted in verify.py); empty part "?", tag "not to scale". The water jug and light syrup jug have no liter marks.
- SCALE (from sol1-score): a horizontal line at 25. Each liter is a bar standing on it (above) or hanging from it (below): strong +15, light −15, water −25. Bar heights true to scale.

## Scenes
- intro: BARREL from frame 0, strong syrup poured in, "5 liters", "?" above it.
- question: card in. L2 strong jug "5 L, 40% sugar"; L3 water tap and light jug "10% sugar", both tagged "any amount"; L4 BARREL tagged "25% sugar, how many liters?"; L5 chips pulse.
- asked: L1 a 10 by 10 grid with 40 dots coloured; a clear drop "no sugar". L2 strong jug "only 5 L", the other two with "as much as she likes".
- sol1-score: L1 jugs get score tags. L2 40, 10, 0. L3 SCALE line "average 25". L4 five strong bars, each +15, "5 × 15 = 75 points".
- sol1-spend: L1 a water bar −25, price tag 25. L2 a light bar −15, price tag 15. L3 water greyed out, light glows. L4 five light bars land one by one, "75 ÷ 15 = 5". L5 "5 + 5 = ?". L6 REVEAL "10 liters", badge C. L7 one strong bar fades and the points shrink, then it comes back.
- sol2: L1 a batch bar tinted 10%. L2 mark up to 25%, gap "15% of the batch". L3 one strong liter: 40 − 10 = 30, "30% extra". L4 "30% of 5 = 1½ liters". L5 "15% of 10 = 1½". L6 water crossed out, "limit: 10". L7 pill "nothing bigger can work".
- traps: L1 (B) three water bars of −25 use all 75. L2 "5 + 3 = 8"; a light bar beside a water bar, "15 < 25". L3 (A) only the added jug, "5 added, not the batch". L4 (E) "5 = ¼ of 20" red; L5 "40% of 5 = 2". L6 (D) ten light bars, "10 × 15 = 150". L7 "only 75" ✗.
- variant: jugs "6 L, 50% juice", "water", "20% juice", target "30% juice". Orange tints, amounts off-scale as in BARREL. try2: pause.
- variant-answer: L1 SCALE at 30, six bars +20, 120 points. L2 water −30, light −10, water greyed. L3 "120 ÷ 10 = 12". L4 "6 + 12 = ?". L5 REVEAL "18 liters".
- recap: L1 strong jug emptied, light jug joins; L2 balanced SCALE; L3 SignOff "Happy mixing!".

## Traps
- A 5: only the liters added (or only what she starts with). B 8: water only. D 15: no natural slip; ten light liters cost 150 points and she has 75. E 20: takes the five liters as pure sugar.

## Not on screen early
- Scores 0, 15, 75, any balance picture or "cheaper" before sol1-score. The light jug must not look preferred before the pause. 10 as liters before sol1-spend L6 (10% is fine). 12 and 18 before variant-answer L3 and L5.

## Thumb
Hook "How Much Can She Make?"; chip "AMC 8 Practice"; BARREL with "?" and the strong jug "5 L". No balance, no crossed-out water, no total.
