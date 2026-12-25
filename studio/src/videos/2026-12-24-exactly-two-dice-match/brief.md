# Build brief: 2026-12-24-exactly-two-dice-match

Question `amc_practice_amc8_counting_template:c1-940` (difficulty 4). Answer **5/12**, choice C (index 2). Variant answer **5/54**.
Parent: NEAR; no parent scenes needed (nearest: 2026-12-21-dice-four-divisors).

Prompt (verbatim): Three fair six-sided dice are rolled. What is the probability that exactly two of the three numbers are the same?
Choices: A \(\frac{5}{36}\), B \(\frac{5}{18}\), C \(\frac{5}{12}\), D \(\frac{4}{9}\), E \(\frac{5}{9}\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based per scene (`at()` is 0-indexed). 1920x1080, stage above y = 860.
- Badge "AMC 8-style · Level 4". Numbers >= 48 px, `\dfrac` always, one equation per row, rows end before x = 1880.
- Question card + choice row (A-E) up from question L1 and still visible in try1. Pause cards: `<Countdown seconds={5}>`.
- Success #21c45d for the answer, #ef4343 for traps, primary #0cc281, secondary #7b61ff. Chime at the END of each reveal line.
- No lengths or areas are asked, so there is no off-scale figure: dice are plain pip faces. try2 shows only the variant question.
## Not on screen before
- 3 × 6 × 5, 90, 5/12: not before sol1-build L4 / sol1-answer L2 (tick on C). 120 and 126 not before sol2 L4-L5.
- 120/1296 and 5/54: not before variant-answer L5, L6.
## Main visual
Three dice coloured red, blue, green (always that order left to right), each ~170 px, with a slot row under them for the factors.
## Scenes
- intro: three white dice; two in matching hats, one apart. Faces "?".
- question: card + choices; L3 highlight "exactly two".
- asked: L1 dice 4, 4, 1 with a tick. L2 dice 4, 4, 4 with a cross "three the same".
- sol1-all: L1 dice get painted red, blue, green. L2 "6 × 6 × 6 = 216".
- sol1-build: three slots. L1 "which die is different" 3 (the ring hops red → blue → green). L2 "pair number" 6. L3 "different number" 5 (one of the six faces struck). L4 "3 × 6 × 5 = 90". L5 one roll traced back to its one set of choices.
- sol1-answer: L1 `90/216`, ÷ 18. L2 reveal 5/12, choice C.
- sol2: L1 three boxes: all same / exactly two / all different. L2 box 1 = 6 (1,1,1 … 6,6,6). L3 slots 6, 5, 4. L4 "6 × 5 × 4 = 120". L5 "6 + 120 = 126". L6 "216 − 126 = 90". L7 tip card.
- traps: A L1 `6 × 5 = 30`, `30/216`, L2 the missing "× 3" slot. B L3 `60/216`, L4 three painted rows 1,4,4 / 4,1,4 / 4,4,1. D L5 `96/216`, L6 "90 + 6", 4,4,4 crossed. E L7 `120/216` "all different".
- variant: four dice (add a purple one), "exactly three the same?".
- variant-answer: slots 4 (L1), 6 and 5 (L2). L3 "4 × 6 × 5 = 120". L4 "6 × 6 × 6 × 6 = 1296". L5 `120/1296`, ÷ 24. L6 5/54.
- recap: L1 "one choice at a time, then multiply". L2 the three labels: which die · repeated number · different number. L3 `<SignOff text="Hunt for twins!">`.
## Thumb
Hook "Spot the Twins" (Twins in red). Three dice showing 5, 2, 5, no colours and no slots. No fraction.
