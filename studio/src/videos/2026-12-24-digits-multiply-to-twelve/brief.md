# 2026-12-24-digits-multiply-to-twelve (amc_practice_amc8_mock_test_template:c2-322)
**Answer:** 19, choice D (index 3). **Variant** (digit product 20): 11.

**Prompt (verbatim):** How many positive integers less than \(1000\) have digits whose product is \(12\)?
**Choices:** A 4, B 15, C 16, D 19, E 21

**Real parent:** 2026-11-18-digit-product-24 (TWIN: same puzzle with product 24). Reuse its three columns, biggest-digit ladder, digit-set groups,
three digit boxes with factor chips, trap cards. (Nearest by wording, 2026-12-21-five-digits-make-twenty, is not used.)
**Differences:** the prop is a raffle ticket, not a locker; every number, set and count below is new; no 2 × 12 row in sol1-two.

Colours: 2-digit tiles green #0cc281, 3-digit tiles violet #7b61ff, factor chips 2 green and 3 orange, traps red #ef4343.
No "!" as factorial, no "permutations". Line numbers start at 0.

## Not on screen before
- 19 (except the choices row), or choice D lit: sol1-orders:5. On sol1-orders:4 the sum ends "= ?".
- Before the pause: no digit sets, no number with product 12, no counts. The example is 123.
- Variant 11: variant-answer:4. No 5s before variant-answer:0. No counter that ticks through 4, 15, 16, 19, 21.

## Scenes
- intro:0 a raffle ticket with slots "? ? ?" and × signs between them, "= 12".
- question:0 full prompt card + choices row at once, name line; :1 mark "less than 1000" and "product is 12"; :2 choices pulse.
- asked:0 tile 123 → 1 × 2 × 3 = 6, grey "not 12"; :1 a 0 tile struck, "× 0 = 0".
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-two (columns "1 digit", "2 digits", "3 digits"):0 empty columns; :1 "none" in column 1; :2 rows 2 × 6 = 12, 3 × 4 = 12;
  :3 tiles 26, 62 and 34, 43, badge "4".
- sol1-three (ladder 9 … 2):0 ladder; :1 9, 8, 7 greyed, rung 6: 12 ÷ 6 = 2; :2 chips 1 2 6; :3 rung 5 greyed, rung 4: 12 ÷ 4 = 3, chips 1 3 4;
  :4 rung 3: 12 ÷ 3 = 4, chips 2 2 3; :5 rung 2: 2 × 2 × 2 = 8 < 12, stop line.
- sol1-orders:0 three groups 1 2 6, 1 3 4, 2 2 3; :1 slots 3 × 2 × 1 = 6 on the first two groups; :2 the 3 hops through three spots around the 2s;
  :3 tiles 223, 232, 322, "3"; :4 6 + 6 + 3 = 15, 15 + 4 = ?; :5 reveal 19, badge D (strong beat).
- sol2 (three boxes; chips 2, 2, 3):0 12 splits; :1 12 = 2 × 2 × 3; :2 an empty box shows a faint 1, the 3 hops over the three boxes;
  :3 3 × 2 × 2 = 12 in one box, red "too big"; :4 the 3 alone, the other two boxes show 4 & 1, 2 & 2, 1 & 4, "3"; :5 box 3 × 2 = 6, the last 2 in one of two boxes, "2";
  :6 3 × (3 + 2) = 15; :7 two boxes: 3 & 4 or 6 & 2, then swapped, 2 × 2 = 4, 15 + 4 = 19, tick; :8 tip card.
- traps:0 card B, 3-digit tiles only, 26 34 43 62 faded; :1 card A, the four 2-digit tiles only; :2 card C, group 2 2 3 missing, 4 + 6 + 6 = 16;
  :3 card E, row 1 × 12 = 12 as a third pair, 19 + 2 = 21; :4 the whole 1 × 12 row struck, "12 is not a digit".
- variant:0 ticket "? ? ?", "= 20". No choices. try2:0 pause card, 5 s.
- variant-answer:0 20 = 2 × 2 × 5, a 5 tile locks; :1 "1 digit: none", then 45, 54, "2"; :2 5 with "_ × _ = 4", chips 1 4 5, "6"; :3 chips 2 2 5, "3", 2 + 6 + 3 = ?; :4 reveal 11.
- recap:0 columns and ladder in small; :1 "all different: 6", "two match: 3"; :2 SignOff "Good luck!".

## Traps
- A 4: only the two-digit numbers. B 15 (bank note): only the three-digit numbers.
- C 16 (bank note): the set 2, 2, 3 is missing. E 21: also counts a pair 1 × 12, but 12 is not a digit.

**Thumb:** chip "AMC 8 Practice", hook "Whose Raffle Ticket?" (last word red). Figure: the ticket with "? × ? × ? = 12". No digit sets, no 19.
