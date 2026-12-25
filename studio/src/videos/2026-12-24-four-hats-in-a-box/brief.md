# 2026-12-24-four-hats-in-a-box (amc_practice_amc8_counting_template:c1-445)
**Answer:** 3/8, choice D (index 3). **Variant** (exactly one kid right): 1/3 (same number as choice C, a different question).
**Nearest:** 2026-12-15-ana-misses-her-hat (NEAR: hats, but an expected count). Reuse its hat drawing; no names here, no "Ana".

**Prompt (verbatim):** Four kids put their hats in a box. Each kid then takes one hat at random, and no two kids take the same hat. What is the probability that no kid gets their own hat?
**Choices:** A \(\frac{1}{4}\), B \(\frac{7}{24}\), C \(\frac{1}{3}\), D \(\frac{3}{8}\), E \(\frac{5}{8}\)

Badge "AMC 8-style · Level 4". Line numbers are 0-based within each scene.

Kids 1 to 4 in a row, each with a color; hat k has kid k's color and the number k. "Right" = same number, green ring; "wrong" = no ring.

## Scenes
- intro:0 box with four hats, four kids. question:0 name; 1 hats go in; 2 each kid reaches, hats still hidden; 3 card, choice row, "no kid gets their own hat" marked.
- asked:0 numbers on kids and hats; 1 goal pill "0 kids right". try1 pause card.
- sol1-all:0 empty slots; 1 "4, 3, 2, 1" under kids 1 to 4; 2 4 × 3 × 2 × 1 = 24.
- sol1-list: tree, kid 1 → hat 2. Hats in kid order: 1 row 2 1 4 3; 2 and 3 row 2 3 4 1; 4 and 5 row 2 4 1 3; 6 brace "3 ways".
- sol1-count:0 the branch copies to hat 3 and hat 4; 1 "3 × 3 = 9 of 24"; 2 9/24 divided by 3; 3 REVEAL 3/8, chime; 4 choice D green.
- sol2, a running total at the right:0 24; 1 kid 1 ringed, 3 × 2 × 1 = 6; 2 −24 → 0; 3 two kids ringed "taken out twice"; 4 +12 → 12; 5 three kids ringed, the fourth hat can only be right too, all four ringed; 6 that way tagged "−4 +6"; 7 1 − 4 + 6 = 3, should be 0, −3; 8 total 0 + 12 − 3 = 9, check mark.
- traps: A (0), C (1–2: 0 + 12 − 4 = 8, then the four groups of three all point to the one all-right way), E (3), B (4–5: three equal groups for kid 1's hats 2, 3, 4).
- variant:0 kids and hats, "exactly 1 right". try2 pause. variant-answer:0 one kid ringed, × 4; 1 the other three pass hats left or right: 2 pictures; 2 4 × 2 = 8 of 24; 3 REVEAL 1/3.
- recap:0 the three equal branches; 1 sign-off.

## Traps
- A 1/4: only kid 1 is right, 6/24 (bank note). B 7/24: no natural slip; 7 is not a multiple of 3. C 1/3: takes away 4, one per group of three, though all four are the same way; 8/24 (bank note: last inclusion-exclusion term left off). E 5/8: at least one right, 15/24 (bank note).

## Not on screen early
No complete no-match arrangement before sol1-list. No 9 before sol1-count:1, no 3/8 before :3 except in the choice row. Variant pictures only after try2.

## Thumb
Hook "All Mixed Up?"; box with four numbered hats, four kids, nobody wearing one. No fractions, no finished arrangement. Chip "AMC 8 Practice".
