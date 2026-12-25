# Build brief: 2026-12-24-two-day-shooting

Question `amc_practice_amc8_arithmetic_template:c1-187` (difficulty 4), badge "AMC 8-style · Level 4". NEAR: no parent scene is reused.
`narration.json` and `verify.py` are the contract. Line numbers (L1…) are 1-based within a scene.
**Answer 8 (Choice C, index 2). Variant answer 10.**
Prompt (verbatim): "On Monday, Ana made 4 of her 5 shots and Bo took 10 shots. On Tuesday, Ana made 3 of her 10 shots and Bo took 5 shots. On each day, Bo made a smaller fraction of his shots than Ana did. What is the greatest number of shots Bo could have made in all?"
Choices A–E: 6, 7, 8, 9, 10.

## Visual system
Rows of ball dots, one dot per shot taken: made = green `#0cc281`, missed = grey outline. Ana's rows teal label, Bo's violet `#7b61ff`.
No bank figure, no lengths to scale.

## Must not be on screen early
- Before sol1-monday: no filled dot in Bo's rows (all "?"), no tie marker, no totals for Ana (7) or Bo.
- 8 as Bo's TOTAL and the ✓ on C: only from sol1-answer L2. (8 as Monday's tie appears in sol1-monday L3.)
- "Ana 7", "15 each": from sol1-answer L3 / L4. Variant 9, 8, 2, 10: only at their variant-answer lines.

## Scenes
- intro: Ana and Bo cards, two day tabs (Mon, Tue) with "Ana: better rate" on both, a big "?" for who makes more.
- question: full prompt + choice row from L1. 2×2 table (Mon/Tue × Ana/Bo): Ana 4/5 (L2) and 3/10 (L3); Bo ?/10 (L2), ?/5 (L3). L4: a "<" between Bo's and Ana's cell on each day. L6 choices pulse.
- asked: L1 a dot going in = "made"; L2 the "< Ana" tag on each day.
- sol1-monday: L2–L3 Ana's 5 dots (4 green) copied twice = 10 dots, 8 green, row 4/5 = 8/10 "tie". L4 eighth dot turns grey: 7.
- sol1-tuesday: L1–L2 Ana's 10 dots cut in half: 3 → 1.5 "tie". L3 Bo's 5 dots, 1 green, half dot crossed out.
- sol1-answer: L1 7 + 1 = ?; L2 = 8, C lights green. L3 Ana 4 + 3 = 7. L4 side by side 7/15 and 8/15. L5 highlight Bo's 10 Monday dots and Ana's 10 Tuesday dots.
- sol2: tenths ruler 0–10 per day. Mon: Ana's mark at 8/10, Bo steps of 1/10, stops at 7/10. Tue: Ana 3/10, Bo steps of 2/10: 2/10 ok, 4/10 red.
- traps: red cards A, B, D, E: A "total below 7?" (6); B Monday only (7); D tie 8 + 1 = 9; E tie 8 + rounded-up 2 = 10.
- variant: same table: Ana 3/5, 1/4; Bo ?/15, ?/10. No choices.
- variant-answer: L1 tie 9 → 8; L2 tie 2.5 (draw as 2½) → 2; L3 8 + 2 = ?; L4 10.
- recap: L1 "smaller fraction → limit → largest whole number below"; L2 "tie ≠ smaller"; L3 SignOff "See you on the court!"

## Thumb
Hook "How many for Bo?" with the 2×2 table (4/5, ?/10, 3/10, ?/5). No total, no green Bo dots.
