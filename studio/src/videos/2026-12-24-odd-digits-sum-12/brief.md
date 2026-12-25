# 2026-12-24-odd-digits-sum-12 (amc_practice_amc8_mock_test_template:c2-275)
**Answer:** 35, choice B (index 1). **Variant** (three digits, digit sum 11): 15.

**Prompt (verbatim):** How many four-digit numbers have only odd digits and a digit sum of \(12\)?
**Choices:** A 20, B 35, C 56, D 70, E 84

**Parent:** 2026-11-17-odd-digit-multiples-9 (TWIN). Same picture language (digit tiles, organized list with an "orders" column, candies and dividers,
`parts.tsx`). Different here: one fixed digit sum, so there is no `sums` scene, no 9999 card, and no "greedy kid" step, because four candies can never
push a digit past 9. Lines are numbered scene:line from 0. No bank figure.

## Colours (as the parent)
Digit tiles blue, candies amber dots, dividers dark grey bars, traps red, correct answer success green, sum chip `= 12` green.

## Scenes
- intro:0 four EMPTY tiles `? ? ? ?` with + signs and `= 12`; strip of digits 1 3 5 7 9 above.
- question:0 name line, card already up; :1 marks on "four-digit", "only odd digits", "digit sum of 12"; :2 chips pulse. Full prompt + choices up by frame 240.
- asked:0 strip 1 3 5 7 9, evens struck; :1 tiles + "sum 12", a "repeats OK" tag; :2 tiles 9 1 1 1 and 1 9 1 1 side by side, "different".
- try1:0 pause card, prompt + choices.
- list (parent `list` layout: rows of 4 tiles, biggest digit first)
  :0 header "sum 12, biggest digit first"; :1 row 9 1 1 1 (12 − 9 = 3); :2 row 7 3 1 1 (12 − 7 = 5); :3 rows 5 5 1 1 and 5 3 3 1 (12 − 5 = 7);
  :4 row 3 3 3 3; :5 ghost row 1 1 1 1 = 4 greyed, then bracket "5 groups".
- orders (parent `orders`: a number appears beside each row)
  :0 9111 → 4; :1 7311 → 4 × 3 = 12; :2 5331 → 4 × 3 = 12; :3 5511, first five 4 spots, second five 3 spots, 4 × 3 = 12 (not in the column yet);
  :4 swap the two fives, nothing changes, 12 ÷ 2 = 6 goes in the column; :5 3333 → 1; :6 4 + 12 + 12 + 6 + 1; :7 reveal 35, B.
- shift (parent `shift`)
  :0 table 1 = 1+0, 3 = 1+2, 5 = 1+4, 7 = 1+6, 9 = 1+8; :1 four 1s slide off, 12 − 4 = 8; :2 0 2 4 6 8 become 0 1 2 3 4, 8 ÷ 2 = 4;
  :3 four kids (digit 1 to 4) and 4 candies; :4 one kid with all four: 1 + 2 × 4 = 9 ✓.
- dividers (parent `dividers`, 7 spots)
  :0 `● ● | ● | | ●`, "4 + 3 = 7 spots"; :1 groups 2, 1, 0, 1 turn into tiles 5 3 1 3; :2 (7 × 6 × 5)/(3 × 2 × 1), three chosen spots light up;
  :3 the three bars swap, picture unchanged, "3 × 2 × 1 = 6 ways"; :4 210/6 = 35; :5 card "pick it when the list gets long".
- traps, one red card each: :0 E, 12 ÷ 2 = 6 candies, 9 spots, choose 3 = 84; :1 four 1s come off, 12 − 4 = 8; :2 D, 4 candies + 4 dividers, 8 spots,
  choose 4 = 70; :3 C, choose 3 of 8 = 56; :4 A, 3 candies + 3 dividers, choose 3 of 6 = 20.
- variant:0 three empty tiles, `= 11`. try2:0 pause.
- variant-answer:0 11 − 3 = 8, 8 ÷ 2 = 4; :1 4 candies, 3 kids, 1 + 2 × 4 = 9 ✓; :2 4 + 2 = 6 spots; :3 (6 × 5)/(2 × 1) = 30/2; :4 reveal 15.
- recap:0 digit = 1 + 2 × (0 to 4); :1 candies between dividers; :2 `<SignOff text="See you at the next one!" />`.

Fractions as KaTeX. Never binomial symbols and never "n!" on screen.

## Traps
- A 20: one candy lost, three of six spots.
- C 56: three of eight spots instead of seven.
- D 70: four dividers instead of three, four of eight spots.
- E 84: 12 halved before taking off the ones, six candies, three of nine spots.

## Not on screen before
Any list row except 9111 / 1911: list. 4 candies: shift:2. 35 as the answer: orders:7. Variant numbers: variant-answer:0. 15: variant-answer:4.

## Thumb
Chip "AMC 8 Practice", hook **"Can you count them all?"**, four tiles `? ? ? ?` with `= 12` and the strip 1 3 5 7 9. No choices.
