# Build brief: 2026-12-24-four-three-hour-candles

`amc_practice_amc8_arithmetic_template:c2-038` (Level 4). Answer **144** minutes = choice C (correct_index 2). Variant (5 h and 4 h) answer **200** minutes.
TWIN of `2026-12-24-candles-lit-at-noon` (not the word-overlap parent `2026-12-22-workers-start-one-by-one`, which is unrelated). `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Two candles are the same length. One burns out in \(4\) hours and the other burns out in \(3\) hours, each at a steady rate. They are lit at the same time. After how many minutes is the first candle exactly twice as long as the second?"
Choices, in order: (A) 90 (B) 120 (C) 144 (D) 150 (E) 180

## Global rules
- Line numbers are 1-based within a scene. Badge "AMC 8-style · Level 4". Question card and five choice chips on screen from the question scene, all through both pauses.
- Numbers >= 48 px, each appears when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- A running total that equals a wrong choice never lights that chip. try1 / try2: pause card, 5 s countdown, question visible.

- HERE THE FIRST CANDLE (4 h) IS THE LONGER ONE LATER; in the sibling it was the second. First green #0cc281, second violet #7b61ff. A stopwatch in minutes replaces the sibling's clock.

## Figure
- Before the pause: two equal full candles, chips "4 hours" and "3 hours", no part marks, nothing burned.
- From sol1-parts: 12 part marks, 40 px per part, true scale. Left after 0, 1, 2, 3 hours: first 12, 9, 6, 3; second 12, 8, 4, 0. At 144 min: 4.8 and 2.4 parts (draw it, don't label it).
- Variant: 20 parts, 24 px per part. After 3 hours 8 and 5; at 200 min 6 2/3 and 3 1/3 (unlabelled).

## Scenes
- intro: both lit, still equal. question: L2 equal-length line, one match lights both. L3 chips 4 hours, 3 hours. L4 "first = 2 × second", stopwatch "? min". L5 chips 90, 120, 144, 150, 180.
- asked: L1 equal bites off one candle, no numbers. L2 bracket "what's left".
- sol1-parts: L1 12 marks. L2 12 ÷ 4, 12 ÷ 3. L3 first 3 an hour. L4 second 4 an hour.
- sol1-hours: table hours | first | second. L1 9, 8. L2 6, 4 and 2 × 4 = 8. L3 3, 0.
- sol1-zoom: two bars, "first" 6 and "2 × second" 8. L1 difference 2. L2 −3 and −8 an hour, 5 closer. L3 2/5 hour. L4 1/5 h = 12 min, 2/5 h = 24 min. L5 "120 + 24 = ?". L6 reveal 144, two copies of the second candle match the first.
- sol2: L1 t hours. L2 12 − 3t, 12 − 4t. L3 12 − 3t = 2(12 − 4t). L4 = 24 − 8t. L5 5t = 12, t = 12/5. L6 12 × 12 = 144. L7 text only.
- traps: L1 120 (6 | 4). L2 180 (3 | 0). L3 150 (bar from 2 h to 3 h: middle crossed, 2/5 mark ticked). L4 90 (7 1/2 | 6, 2 × 6 = 12).
- variant: new candles 5 hours, 4 hours, "slow = 2 × fast". variant-answer: L1 20 parts, −4, −5. L2 "4 h: 0" for the fast one, then 3 h: 8 | 5. L3 2 × 5 = 10, 2 apart. L4 −10 and −4, 6 closer. L5 2/6 = 1/3 hour, 20 min, "180 + 20 = ?". L6 reveal 200.
- recap: L1 table. L2 the equation, "hours × 60". L3 SignOff "Stay bright!".

## Not on screen early
Parts or burned candles before sol1-parts; one candle drawn twice the other before sol1-zoom L6; 144 before that line (except its chip); variant burning before variant-answer, 200 before its L6.

## Traps (the bank has no notes; no slips invented)
90 = second half gone, 7 1/2 and 6. 120 = 6 and 4. 150 = halfway guess. 180 = second burned out.

## Thumb
Hook "Twice as long?" (not "Wait for Double": "double" is in the title). Two equal lit candles, chips "4 h" and "3 h". Never one candle twice the other, no minutes.

## As built (differs from the plan above)
- Full question card (words and numbers) and all five chips are up from the question scene's start; a chip hops when its number is read.
- asked: the biting candle is grey and unnamed, three equal unlabelled bites (`BITE`, checked in verify.py).
- sol1-zoom: "8 - 6 = 2", "8 - 3 = 5 parts closer"; the two bars burn to the same level on "two fifths". variant-answer keeps its table, sums on the right.
- Review: sol1-hours watch is labelled "1 turn = 1 hour"; sol1-zoom has 8 and 6 above the bars; sol2 shows "first = 2 × second" from its start.
