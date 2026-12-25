# Build brief: 2026-12-24-fits-into-up-to-twelve

AMC 8-style, question `amc_practice_amc8_mock_test_template:c2-891` (level 4). Answer **23/66** (choice B, index 1). Variant (1 to 15): **2/7** (30/105).
Prompt (verbatim): "Two different whole numbers are picked at random from 1 to 12. What is the probability that the larger number is a multiple of the smaller one?"
Choices: A 1/3, B 23/66, C 4/11, D 5/12, E 1/2.
Borrow from `2026-12-14-pairs-product-six`: number strip, pair chips, sol1-total rows (new numbers), trap cards. Lines are 1-based inside a scene.

## Figure
- Strip of twelve equal tiles 1–12, ~108 px wide, 14 px gap, centred. No colouring by multiples before the pause.
- Good pairs = green lines or cells. The list in sol1-list is a table: smaller number on the left, its multiples as tiles, the count on the right.

## Not on screen early
- 66 as the pair total: first on sol1-total L2 (the chip 23/66 is fine). 23 as a count: first on sol1-answer L2. L1 shows `11 + 5 + 3 + 2 + 1 + 1 =` over 66 with no result.
- Variant and try2: question only. 105 on variant-answer L1; `30/105` on L5; `2/7` on L6.

## Scenes
- **intro**: twelve cards face down, two lift with "?" on them and a "fits?" chip.
- **question** (5): prompt card and chips A–E by L2; L4–L5 pulse the chips as read.
- **asked** (3): L1 pair {3, 12} `12 = 4 × 3` ✓, pair {5, 12} ✗. L2 the same tile twice, ✗. L3 {3, 4} = {4, 3}.
- **try1**: pause card, countdown 5.
- **sol1-total** (2): L1 slots 12 and 11. L2 `12 × 11 = 132`, "counted twice", `132 ÷ 2 = 66 pairs`; a "66 pairs" pill parks at top right.
- **sol1-list** (6): the table fills row by row. L2 1: 2–12, 11. L3 2: 4, 6, 8, 10, 12, count 5. L4 3: 6, 9, 12, count 3; 4: 8, 12, count 2. L5 5: 10; 6: 12, count 1 each.
  L6 `2 × 7 = 14 > 12`, rows 7–12 greyed "stop".
- **sol1-answer** (2): L1 the counts fly into the sum. L2 `23/66`, ✓ chip B.
- **sol2** (7): grid sorted by the LARGER number. L2 2, 3, 5, 7, 11 with partner 1: 5. L3 4: 1, 2 and 9: 1, 3, together 4. L4 6: 1, 2, 3; 8: 1, 2, 4; 10: 1, 2, 5, together 9.
  L5 12: 1, 2, 3, 4, 6. L6 `5 + 4 + 9 + 5 = 23`. L7 "when to use it" pill.
- **traps** (6): L1–L2 A 1/3 = 22/66, the pair {6, 12} dashed "missed". L3–L4 C 4/11 = 24/66, tile 1 looped onto itself ✗, "11, not 12".
  L5 D 5/12: `27½ pairs` ✗. L6 E 1/2: `33 pairs`, "10 more than 23".
- **variant** (2), **try2**: strip 1–15, question card.
- **variant-answer** (6): L1 `15 × 14 ÷ 2 = 105`. L2 1: 14; 2: 4, 6, 8, 10, 12, 14, count 6. L3 3: 6, 9, 12, 15, count 4; 4: 8, 12, count 2; 5: 10, 15, count 2. L4 6: 12; 7: 14; `2 × 8 = 16` stop.
  L5 `14 + 6 + 4 + 2 + 2 + 1 + 1 = 30`, `30/105`, "÷ 15". L6 `2/7`, chime.
- **recap** (3): L1 mini table. L2 "stop when double is too big". L3 `<SignOff text="See you next time!" />`.

## Thumb
Hook **"A Lucky Pair?"**. Figure: two big cards 4 and 12 joined by a "?" bridge, the other cards fanned behind. No fractions, no 66, no count.
