# 2026-12-24-three-coupon-orders (amc_practice_amc8_arithmetic_template:c1-290)
**Answer:** 64 dollars, choice B (index 1). **Variant answer:** 86 dollars

**Prompt (verbatim):** Nora wants six items that cost \(25\), \(22\), \(17\), \(14\), \(9\) and \(7\) dollars. A coupon takes \(10\) dollars off each order of \(30\) dollars or more. She may split the items into separate orders. What is the least she can pay for all six items, in dollars?
**Choices:** A \(54\) · B \(64\) · C \(74\) · D \(84\) · E \(94\)

**Parent:** none (NEAR; 2026-12-15-balance-tips-left is unrelated). All scenes are new. Lines are scene:line, counted from 0.

## Figure
Six price-tag cards (same size, no bars or lengths): 25, 22, 17, 14, 9, 7. An "order" is a shopping bag with a running total and a meter that ticks at 30; a green $10 coupon stamp lands when it reaches 30. All six tags are ONE neutral colour until sol1-pack:1; only then big items (25, 22, 17) turn violet #7b61ff and small items (14, 9, 7) green #0cc281 (two colours earlier give away the pairing).

## Not on screen before
- The total 94 as a sum: sol1-cap:2 (as choice E it may show at question:5). "3 coupons": sol1-cap:5. Any pairing into bags: sol1-pack:2. 64 as the answer: sol1-pack:5, badge B: sol1-pack:6.
- Never write 25 + 22 + 17 as a running sum: it is 64. Variant pairs: variant-answer:2. 86: variant-answer:5.

## Scenes
- intro:0 six tags drop in around one coupon. question:1 tags gather; :2 each price lights as spoken; :3 coupon "$10 off each order of $30 or more"; :4 empty bags, "least total?"; :5 choices.
- asked:0 one big bag, one coupon stamp, a second stamp bounces off; :1 tags hover over the bags. try1 pause card.
- sol1-cap:0 tags line up in pairs; :1 47, 31, 16 under the pairs; :2 "94"; :3 one empty bag with "30+"; :4 four bags, 4 x 30 = 120 > 94, red cross; :5 three bags, 3 x 30 = 90, tick.
- sol1-pack:0 "94 - 90 = 4 to spare"; :1 big tags left, small tags right; :2 bag 25 + 7 = 32, stamp; :3 bags 22 + 9 = 31 and 17 + 14 = 31, stamps; :4 3 x 10 = 30, then 94 - 30 = ?; :5 reveal; :6 badge B.
- sol2:0 three bags, empty; :1 tag 25 alone in a bag, meter stops short of 30; :2 "at least 2 items"; :3 six tags into 3 pairs; :4 bags 32, 31, 31, each -10; :5 22 + 21 + 21 = 64, tick; :6 tip card.
- traps, one red card each: :0 four bags, the last not filled; :1 and :2 bag 25 + 22 = 47, bag 17 + 14 = 31 (stamped), bag 9 + 7 = 16 (no stamp); :3 one bag 94, one stamp; :4 bare tags, no coupon.
- variant:0 tags 33 28 24 16 13 8; :1 coupon "$12 off each order of $40 or more"; :2 empty bags, "least total?". No choices. try2 pause.
- variant-answer:0 122; :1 3 x 40 = 120, 4 x 40 = 160 crossed; :2 three pairs; :3 41, 41, 40; :4 122 - 36; :5 reveal 86.
- recap:0 "how many orders?" then "big + small"; :1 SignOff "Happy shopping!".

## Traps
- A 54: four coupons (impossible, 4 x 30 > 94). C 74: two coupons (25 + 22 put together). D 84: one order, one coupon. E 94: no coupon.

**Thumb:** chip "AMC 8 Practice", hook "Beat the coupon" (last word red); six loose price tags and the "$10 off $30+" coupon. No pairs, no bags, no total.
