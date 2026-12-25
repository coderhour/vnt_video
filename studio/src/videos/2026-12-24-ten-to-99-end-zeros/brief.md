# Build brief: 2026-12-24-ten-to-99-end-zeros

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-630` (level 4). Answer **21 (choice C, index 2)**. Variant (101 to 130) answer **8**.
Parent: none (NEAR `2026-12-14-thousand-divisors-zeros`). Sibling on the same topic: `2026-12-24-nora-skips-fours` (1 to 30 without multiples of 4); don't reuse its look.

Bank prompt (verbatim on the card): "How many zeros are at the end of the product of all the two-digit numbers, \(10 \times 11 \times 12 \times \cdots \times 99\)?"
Choices in order A–E: 18, 20, 21, 22, 24.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change maths. Line numbers are 1-based per scene. Stage above y ≈ 860 (1920×1080).
- Card + choice row A–E up by question L4, stay through try1. Shown == said. Numbers ≥ 48 px, KaTeX ≥ 56 px, one equation per row.
- Reveals: green #21c45d + chime. Traps red #ef4343. Factor 5 = purple #7b61ff token, factor 2 = green #0cc281 token. No figure, so no scale concern.

## Not before
- Factors 2 and 5, "count the fives": not before sol1-pairs L2 / L5. Highlighting 25, 50, 75: not before sol1-fives L3.
- 21, a running count of fives above 18, a tick on C: not before sol1-fives L7. 22 as a result: only in sol2 L3.
- Variant: 125 highlighted not before variant-answer L3; 8 not before L5.

## Shared visual: the number wall
A 9 × 10 wall, rows 10–19 … 90–99 (cell text may be < 48 px as texture; any spoken number pops out large beside the wall). The columns ending in 0 and 5 are the multiples of five.

## Scenes
- intro: the wall builds, then collapses into one long number whose tail is blurred "…?".
- question, asked: 10 × 11 × 12 × ⋯ × 99 in one row; asked L2: a made-up tail "…7 0 0 ?" is NOT allowed (it suggests a count): show a grey block, then "0 0 ⋯ 0" under an open brace marked "how many?".
- sol1-pairs: L2 0 ↔ 10 = 2 × 5. L3 12 × 15 = 180, with 12 = 2 × 2 × 3 and 15 = 3 × 5, a green 2 and purple 5 join. L4 the two token piles, "which runs out first?". L5 45 even cells light up, "at least 45 twos".
- sol1-fives: L1 wall columns 0 and 5 light up. L2 5 × 2 … 5 × 19, "18 numbers". L3 25 = 5 × 5, second purple token. L4 50 = 2 × 25, 75 = 3 × 25. L5 5 × 5 × 5 = 125, outside the wall ✗.
  L6 18 + 3 with the twos pile sliding in to pair. L7 "21 zeros", C ticks.
- sol2: number line 1 … 99 with 1–9 in another shade. L2 95 = 5 × 19 → 19. L3 + 3 → 22. L4 1–9 slides off, only 5 carries a token. L5 22 − 1 = 21. L6 "When?" card.
- traps. A: 18 cells, extra tokens greyed. B: 75 with one token missing, 21 − 1 = 20. D: a lone 5 stuck in front of the wall, 21 + 1 = 22. E (L4–L5): 5 and 100 added, 100 = 4 × 25; "3 digits" ✗.
- variant, try2: card "How many zeros are at the end of 101 × 102 × ⋯ × 130?" No choices.
- variant-answer: L1 30 numbers, 15 even. L2 105, 110, 115, 120, 125, 130 → 6. L3 125 = 5 × 5 × 5, two extra tokens. L4 6 + 2. L5 "8 zeros".
- recap L1: 2 + 5 tokens → one 0. L2: 25 and 125 with their tokens. L3: `<SignOff text="Catch you later!" />`.

## Thumb
Hook "Where Does It End?" Figure: 10 × 11 × ⋯ × 99 = a long number fading into "0 0 0 …?". No count, no 25 / 50 / 75 highlight, no fives.
