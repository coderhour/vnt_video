# 2026-12-24-digits-multiply-to-36 (amc_practice_amc8_number_theory_template:c1-696)
**Answer:** 72, choice C (index 2). **Variant** (digits multiply to 100): 18.

**Prompt (verbatim):** How many four-digit numbers have digits that multiply to \(36\)?
**Choices:** A 60, B 66, C 72, D 78, E 84

**Parent:** 2026-11-29-even-digit-sum-nine (TWIN): reuse its four-tile digit strip, prompt card, case table and trap cards.
The maths layout is nearer to 2026-11-18-digit-product-24 (digit sets by biggest digit, pieces shared among boxes): borrow those scenes.
**Differences:** product, not sum; the badge reads "product = 36", no "even" tag on the last tile; the table rows are digit sets.

Colours: matching pairs violet #7b61ff, twos #0cc281, threes #7b61ff in sol2, traps red #ef4343. No "!" or binomial signs. Line numbers start at 0.

## Not on screen before
- 72 (except the choices row), or choice C lit: sol1-total:2. On sol1-total:0 the sum ends "= ?".
- Before the pause: no digit sets, no 2 × 2 × 3 × 3, no order counts. Variant 18: variant-answer:4; no 5s before variant-answer:0.
- No counter that ticks through 60, 66, 72, 78 or 84.

## Scenes
- intro:0 a house-number plate with four "?" tiles; × signs drop between them, "= 36".
- question:0 full prompt card + choices row at once, name line; :1 mark "four-digit" and "multiply to 36"; :2 choices pulse.
- asked:0 strip 1 2 3 6, 1 × 2 × 3 × 6 = 36, tick; :1 a 0 tile struck, "× 0 = 0".
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-list (table: biggest digit | the other three | set):0 strip with "order later"; :1 biggest column 9, 8, 7, 6, 5, 4, 3, 2; :2 row 9: 36 ÷ 9 = 4, sets
  1 1 4 9 and 1 2 2 9; :3 rows 8, 7 greyed, row 6: 36 ÷ 6 = 6; :4 sets 1 1 6 6 and 1 2 3 6; :5 row 5 greyed, row 4: 36 ÷ 4 = 9, set 1 3 3 4;
  :6 row 3: 36 ÷ 3 = 12, set 2 2 3 3; :7 row 2: 2 × 2 × 2 × 2 = 16 < 36, stop line, "6 sets".
- sol1-orders (the six sets as rows, orders column empty):0 four slots 4 × 3 × 2 × 1; :1 = 24, row 1 2 3 6 gets 24; :2 two violet twins swap,
  "24 ÷ 2 = 12"; :3 rows 1 1 4 9, 1 2 2 9, 1 3 3 4 get 12; :4 "12 ÷ 2 = 6", rows 1 1 6 6 and 2 2 3 3 get 6.
- sol1-total:0 24 + 3 × 12 + 2 × 6 = ?; :1 nothing new; :2 reveal 72, badge C (strong beat).
- sol2 (four boxes, pieces 2, 2, 3, 3):0 36 splits; :1 36 = 2 × 2 × 3 × 3, pieces above four boxes; :2 empty box shows a faint 1; both 2s hop through the
  four boxes, "4"; :3 2s in two boxes, "4 × 3 ÷ 2 = 6"; :4 "twos: 4 + 6 = 10", "threes: 10", 10 × 10 = 100; :5 "digit ≤ 9", red chips 12, 18, 36;
  :6 box 2, 2, 3 = 12, the last 3 hops over the other three boxes, 4 × 3 = 12; :7 box 3, 3, 2 = 18, "12"; all four in one box = 36, "4";
  :8 12 + 12 + 4 = 28, 100 − 28 = 72, tick; :9 tip card.
- traps:0 card A, set table with row 1 1 4 9 missing, 72 − 12 = 60; :1 card B, row 2 2 3 3 missing, 72 − 6 = 66; :2 card D, row 2 2 3 3 there twice,
  72 + 6 = 78; :3 chips 2 2 3 3 and 3 3 2 2 merge, "same set"; :4 card E, row 1 1 4 9 twice, 72 + 12 = 84; :5 rows 1 1 6 6 and 2 2 3 3 with a wrong 12
  each, struck, "6".
- variant:0 strip "? ? ? ?", badge "product = 100". No choices. try2:0 pause card, 5 s.
- variant-answer:0 100 = 2 × 2 × 5 × 5; :1 strip 5 5 _ _, "_ × _ = 4", pairs 1 & 4, 2 & 2; :2 1 4 5 5 "12", 2 2 5 5 "6"; :3 12 + 6 = ?; :4 reveal 18.
- recap:0 the set table, biggest digit column glows; :1 24 → 12 → 6 with one and two twin pairs; :2 SignOff "Multiply a house number!".

## As built (where it differs from the plan)
- The house plate (four "?" tiles) is the figure on question, pause, sol1-list:0 and variant; intro puts it on a house.
- sol1-list: one row per biggest digit (36 ÷ d, then its sets); sol1-orders: the twin tiles really swap places.
- sol2: 12, 18 and 36 are each built once in box 1 on line 5; the right panel tallies the ways.
- traps: all six sets with their orders on every card; the missing one goes dashed, the repeated one is added in red.
- variant-answer:0 also shows the digits 1–9 with 5 lit. recap:1 = 24, 24 ÷ 2, 24 ÷ 2 ÷ 2.

## Traps (from the bank notes)
- A 60: one set with 12 orders is missing, such as 1, 1, 4, 9.
- B 66: the set 2, 2, 3, 3 is missing.
- D 78: the set 2, 2, 3, 3 is counted twice.
- E 84: the set 1, 1, 4, 9 is counted twice (also: 12 orders instead of 6 for both two-pair sets).

**Thumb:** chip "AMC 8 Practice", hook "Which House Number?" (last word red), house plate with four "?" tiles joined by × signs, "= 36". No digit sets, no 72.
