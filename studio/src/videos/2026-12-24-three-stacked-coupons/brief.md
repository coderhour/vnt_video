# 2026-12-24-three-stacked-coupons (amc_practice_amc8_mixed_template:c1-059)
**Answer:** 84 dollars, choice D (index 3). **Variant answer:** 80 dollars

**Prompt (verbatim):** Nora has three coupons for one item: \(25\%\) off, \(12\) dollars off, and one third off. She must use all three, one after another, in any order she picks, and each one applies to the price at that moment. The lowest final price she can get is \(30\) dollars. What is the item's price before the coupons, in dollars?
**Choices:** A \(60\) · B \(72\) · C \(76\) · D \(84\) · E \(90\)

**Parent:** none (NEAR; 2026-11-18-cupcake-price is a different problem). All scenes are new. Lines are scene:line, counted from 0.

## Figure
Three coupon cards: "25% off" violet #7b61ff, "$12 off" orange, "1/3 off" green #0cc281, and one price tag "?" passing through three slots to "$30". From sol2 on, a price strip cut into equal parts (3 thirds, 4 fourths).
Before the pause use cards and slots only, no strip and no lengths. Coupon order in intro, question and asked: as spoken (25%, $12, 1/3), with the slots empty.

## Not on screen before
- 3/4 and 2/3: sol1-order:1. "$12 off" in the last slot: sol1-order:4. 1/2: sol1-solve:0. 42: sol1-solve:2. 84 as the answer: sol1-solve:4, badge D: sol1-solve:5. Variant 80: variant-answer:4.

## Scenes
- intro:0 tag "?" , three coupons, "$30". question:1 coupons fan out; :2 each lights as spoken; :3 three slots in a row, coupons hover; :4 "price at that moment" under the slots, then "lowest final price $30"; :5 tag "?" glows; :6 choices.
- asked:0 slots and tag pulse; :1 "lowest = $30". try1 pause card.
- sol1-order:0 three empty slots; :1 25% off → x 3/4, 1/3 off → x 2/3; :2 $12 in slot 1; :3 the $12 chip shrinks 12 → 9 → 6; :4 $12 in slot 2 (shrinks once, no number), then slot 3 (stays 12, tick); :5 lock slot 3, the other two swap places with "same".
- sol1-solve:0 3/4 x 2/3 = 1/2; :1 price ÷ 2 - 12 = 30; :2 price ÷ 2 = 42; :3 "2 x 42 = ?"; :4 reveal; :5 badge D.
- sol2:0 "$30" on the right, arrow pointing left; :1 30 + 12 = 42; :2 strip of 3 thirds, two shaded = 42, each 21, whole 63; :3 strip of 4 fourths, three shaded = 63, each 21; :4 4 x 21 = 84, tick; :5 tip card.
- traps, one red card each: :0 A 60 → 30, the $12 card left over; :1 B 72 - 12 = 60 → 30; :2 72 → 36 - 12 = 24 < 30; :3 C with $12 in slot 2; :4 76 → 57 → 45 → 30, then 38 - 12 = 26; :5 E 90 → 45 → 33.
- variant:0 coupons "20% off", "$15 off", "1/4 off"; :1 "lowest final price $33", tag "?". No choices. try2 pause.
- variant-answer:0 33 + 15 = 48; :1 x 4/5, x 3/4; :2 = 3/5, strip of 5 with three shaded = 48; :3 each 16; :4 reveal 80.
- recap:0 percent, percent, then dollars; :1 SignOff "Keep saving!".

## Traps
- A 60: the $12 coupon forgotten. B 72: $12 off first. C 76: $12 off in the middle (after 25%, before 1/3). E 90: no slip behind it, the check gives 33.

**Thumb:** chip "AMC 8 Practice", hook "Guess the price" (last word red; never "undo": that names a method); the three coupons, tag "?" and "$30". No order numbers, no slots.
