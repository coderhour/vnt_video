# 2026-12-24-divisors-30-to-4 (amc_practice_amc8_number_theory_template:c1-195)
**Answer:** 9, choice D (index 3). **Variant** (42^3, exactly 8 divisors): 7.
**Prompt (verbatim):** How many positive divisors of \(30^4\) have exactly \(20\) positive divisors?
**Choices:** A 3, B 6, C 8, D 9, E 12. No bank figure.
**Parent:** 2026-11-18-divisors-720-six (TWIN; 720, six divisors, answer 4). Reuse its prime tiles (2 blue, 3 amber, 5 pink), the
"peek at twelve" recipe scene (4 lines word for word) and its slot headers. Lines below are scene:line, from 0.
The 9 divisors: slots (2s, 3s, 5s) 5,4,1 → 432; 5,1,4 → 2000; 4,5,1 → 648; 1,5,4 → 10125; 4,1,5 → 5000; 1,4,5 → 16875;
5,2,2 → 240; 2,5,2 → 810; 2,2,5 → 3750.

## Not on screen early
- No list of nine, no 9 besides choice D before sol1-count:5 (:4 shows 6 + 3 without a result). Order rows appear only with their lines.
- 240 is allowed from the intro, but never tagged as a divisor of 30^4 before sol1-count:3.
- Variant: 7 as a result only from variant-answer:5 (the prime 7 tile in 42 = 2 × 3 × 7 is fine; give 7 its own tile colour, not 5's pink).

## Scenes
- intro:0 "240" with a chip "20 divisors", then "? ? ?" cards.
- question:0 name line; :1 "AMC 8-style" pill; :2 full prompt; :3 choices.
- asked:0 30 × 30 × 30 × 30; :1 goal chip. try1:0 pause.
- sol1-recipe:0-4 parent's scene: 1 2 3 4 6 12; 12 = 2 × 2 × 3; 3 options, 2 options; 3 × 2 = 6; recipe card.
- sol1-slots:0 30 = 2 × 3 × 5, four of each tile; tag 2^4 × 3^4 × 5^4; :1 three slots under the tiles, "copies + 1"; :2 each slot: 1 to 5.
- sol1-shapes:0 slot × slot × slot = 20; :1 cards 20 and 10 × 2 struck whole ("slots stop at 5"); :2 cards 5 × 4 × 1 and 5 × 2 × 2 glow.
- sol1-count:0 the 5 lands in one of 3 slots, the 4 in one of the 2 left; :1 3 × 2 = 6, the six orders listed under card 5, 4, 1;
  :2 the three orders of 5, 2, 2; :3 slots 5, 2, 2 = 2^4 × 3 × 5 = 240; :4 6 + 3; :5 reveal 9, D.
- sol2 (new, a 3 by 3 grid; replaces the parent's nine-row table):0 20 = 5 × 4; :1 slot values 1 2 3 4 5, only 5 is a multiple of 5;
  other two slots multiply to 4; :2 three columns: 2s, 3s or 5s get the slot of 5; :3 three rows: 1 and 4, 2 and 2, 4 and 1;
  :4 grid full, 3 × 3 = 9 ✓; :5 "forced slot first".
- traps:0 A; :1 B; :2 C, 20 = ? × ?; :3 four rows 20 | 10 × 2, 2 × 10 | 5 × 4, 4 × 5 |
  5 × 2 × 2 in its 3 orders, counts 1 + 2 + 2 + 3 = 8; :4 strike the rows 20 and 10 × 2, row 5 × 4 becomes 5, 4, 1 with 6 orders;
  :5 E, 6 + 6 = 12; :6 the two 2s swap, same divisor; :7 habit card.
- variant:0 42^3, exactly 8 divisors. try2:0 pause.
- variant-answer:0 42 = 2 × 3 × 7, three of each, slots 1 to 4; :1 8 struck, 4 × 2 (× 1) and 2 × 2 × 2 glow; :2 3 × 2 = 6 orders;
  :3 2 × 3 × 7 = 42, one way; :4 6 + 1; :5 reveal 7.
- recap:0 three slots; :1 fit, then count orders; :2 sign-off "Happy counting!".

## Traps
- A 3: only the orders of 5, 2, 2. - B 6: only the orders of 5, 4, 1. - C 8: all ordered products making 20 (1 + 2 + 2 + 3), ignoring the slot limit and the slot of 1.
- E 12: six orders for 5, 2, 2 too, though swapping equal 2s changes nothing.

## Thumb
Chip "AMC 8 Practice", hook "Count the Lookalikes" (last word red), figure: 30^4 and four each of the tiles 2, 3, 5, with a "20 divisors?" tag. No slots, no 9.
