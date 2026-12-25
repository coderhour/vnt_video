# Builder brief: 2026-12-24-sum-list-multiples-of-three
Question `amc_practice_amc8_arithmetic_template:c1-921`. Badge "AMC 8-style · Level 4". Parent (NEAR, layout ideas only): `2026-11-29-list-adds-its-place`.
**Answer: 15 (choice C, index 2). Variant answer: 8.** `verify.py` recomputes every number below. Lines are counted from 0 (L0).

Prompt (verbatim): A list starts \(1, 3\), and each number after that is the sum of the two before it: \(1, 3, 4, 7, 11, 18, \ldots\) How many of the first \(60\) numbers are multiples of \(3\)?
Choices: A \(12\), B \(14\), C \(15\), D \(16\), E \(20\) (correct_index 2)

List: 1, 3, 4, 7, 11, 18, 29, 47, 76, 123, … Remainders by 3: 1, 0, 1, 1, 2, 0, 2, 2, then again 1, 0, … Multiples of 3 at places 2, 6, 10, …, 58.
Draw number tiles with a small place number above each. Remainder colors: 0 green #0cc281, 1 grey, 2 violet.

## Scenes
- **intro**: tiles 1, 3, 4, 7, 11, 18, … sliding off to the right, neutral color (no multiple highlighted).
- **question**: card + tiles. L1 tiles 1, 3; L2 `1 + 3 = 4`, then 7, 11, 18; L3 goal "first 60, multiples of 3"; L4 choice row.
- **asked**: L0 "groups of 3, nothing left over" (don't write "remainder" yet); L1 the 60th number: 3,461,452,808,002, "13 digits".
- **try1**: `<Countdown seconds={5}>`, card visible, tiles neutral.
- **sol1-rem**: remainder tiles under the number tiles. L0 chip "multiple of 3 → remainder 0"; L1 1, 0, 1, 1; L2 rule chip "add the last two; if 3 or more, take away 3"; L3 places 5 to 8: 2, 0, 2, 2;
  L4 places 9 and 10: 1, 0; L5 arrow from places 9 and 10 back to places 1 and 2, "same pair → same again".
- **sol1-count**: L0 block of 8 framed, two zeros green; L1 7 frames, `7 × 8 = 56`, 4 places left; L2 `7 × 2 = 14`; L3 places 57 to 60: 1, 0, 1, 1, `14 + 1`; L4 badge **15 (C)**.
- **sol2**: L0 zeros at places 2, 6, 10 with jumps of 4; L1–L2 tiles r, 0, r, r, 2r, 3r appear one by one, 3r green; L3 r and 2r crossed "not a multiple of 3";
  L4 frames of 4 places, zero in the 2nd spot (block 1: 1, 0, 1, 1; block 2: 2, 0, 2, 2); L5 `60 ÷ 4 = 15`; L6 "when to pick" chip.
- **traps**: one red card per choice (see below).
- **variant**: card with 1, 3, 4, 7, 11, 18, … "first 45, multiples of 4"; no remainders. **try2**: countdown.
- **variant-answer**: L0 remainders by 4: 1, 3, 0, 3, 3, 2, then 1, 3; L1 block of 6, zero in the 3rd spot; L2 `7 × 6 = 42`, places 43 to 45: 1, 3, 0; L3 `7 + 1`; L4 badge **8**.
- **recap**: L0 "remainders → repeating block"; L1 "full blocks + leftover places"; L2 SignOff "Keep hunting for patterns!".

## Traps
- B 14: 7 full blocks only; misses the multiple at place 58 (L0–L1). D 16: 8 full blocks need 64 places (L2).
- E 20: 60 ÷ 3, true for counting 1, 2, 3, …, not for this list (L3–L4).
- A 12: multiples five places apart, 60 ÷ 5; 3, 4, 7, 11, 18 is five numbers but four steps (L5–L6).

## Not on screen early
No remainder, green tile or block before sol1; 15 only at sol1-count L4; no remainder by 4 or 8 before variant-answer.

## Thumb
Chip "AMC 8 Practice". Hook: **"Spot the Threes"** Figure: neutral tiles 1, 3, 4, 7, 11, 18, … with a magnifying glass over a "?" tile. No remainders, no answer.
