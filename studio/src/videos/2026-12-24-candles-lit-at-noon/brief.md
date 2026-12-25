# Build brief: 2026-12-24-candles-lit-at-noon

`amc_practice_amc8_mock_test_template:c1-017` (Level 4). Answer **3:00 p.m.** = choice D (correct_index 3). Variant answer **10:00 p.m.**
NEAR (no real parent). Sibling in the bank: `arithmetic_template:c2-038` (4 h and 3 h candles, in minutes). `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Two candles are the same height. The first burns down completely in 4 hours and the second in 6 hours, each at a steady rate. Both are lit at noon. At what time is the second candle exactly twice as tall as the first?"
Choices, in order: (A) 1:00 p.m. (B) 2:00 p.m. (C) 2:24 p.m. (D) 3:00 p.m. (E) 4:00 p.m.

## Global rules
- Badge "AMC 8-style · Level 4". Question card + the five choice chips on screen from the question scene. Numbers ≥ 48 px.
- Numbers appear when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- All drawings are new (no parent scene to copy). Line numbers are 1-based within a scene.
- Never before sol1-hours L3: the pair 3 and 6. Never before L4: 3:00 on the clock or in the table (L3's row is labelled "?"). Before the pause: no parts, no burned-down candles. Variant: nothing burned before variant-answer.
- First candle green #0cc281 (4 h), second violet #7b61ff (6 h). Clock: minute hand green, hour hand violet; label the candles in words so the colours don't clash.

## Figure
- Pre-pause: two equal full candles, chips "4 hours" and "6 hours", no height ruler, no part marks; intro shows them just lit (still equal).
- From sol1-parts: each candle has 12 part marks, 40 px per part (480 px tall), true scale. Left after h hours: first 12, 9, 6, 3, 0; second 12, 10, 8, 6, 4.
- Variant: 10 parts, 48 px per part. Fast 10, 8, 6, 4, 2, 0; slow 10, 9, 8, 7, 6, 5.

## Scenes
- intro: match lights both candles, "twice as tall?".
- question: L2 equal-height dashed line. L3 chips 4 hours, 6 hours. L4 clock at 12:00, "second = 2 × first". L5 choices 1:00, 2:00, 2:24, 3:00, 4:00 p.m.
- asked: L1 equal bites drop off one candle (no numbers). L2 bracket "what's left".
- try1 / try2: pause card, 5 s countdown, question visible.
- sol1-parts: L1 12 marks. L2 12 ÷ 4, 12 ÷ 6. L3 first: 3 parts each hour. L4 second: 2 parts each hour.
- sol1-hours: table time | first | second and the candles burning. L1 1:00: 9, 10. L2 2:00: 6, 8. L3 next hour: 3, 6; two copies of the first candle stack up to the second.
  L4 reveal 3:00 p.m., chip D green. L5 both candles stretch to a taller size, marks stretch too, clock stays.
- sol2: L1 t hours. L2 12 − 3t, 12 − 2t. L3 12 − 2t = 2 × (12 − 3t). L4 = 24 − 6t. L5 4t = 12, t = 3. L6 3:00 p.m. L7 text.
- traps: red cards B (6 | 8), E (0 | 4), C (3 + 2 = 5 parts an hour, 12 parts → 2 h 24 min; two lines), A (9 | 10).
- variant: new candles 5 hours, 10 hours, clock at 6:00 p.m., "slow = 3 × fast".
- variant-answer: L1 10 parts, −2, −1. L2 4 | 7. L3 2 | 6, 6 = 3 × 2, 6:00 + 4 hours. L4 reveal 10:00 p.m.
- recap: L1 the table. L2 12 − 2t = 2 × (12 − 3t). L3 SignOff "Keep your spark!".

## Traps
A 1:00: 9 and 10 parts. B 2:00: first half gone, 6 and 8. C 2:24: both rates added (bank note: combining the rates). E 4:00: first burns out, 0 and 4.

## Thumb
Hook "Watch them burn". Two equal lit candles, "4 h" and "6 h", clock at noon. Never one candle twice the other.
