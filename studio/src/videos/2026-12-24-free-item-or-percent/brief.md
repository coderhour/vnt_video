# 2026-12-24-free-item-or-percent (amc_practice_amc8_arithmetic_template:c1-300)
**Answer:** 110 dollars, choice A (index 0). **Variant answer:** 133 dollars (60 + 50 with 20% off, the other three with the 15 free)

**Prompt (verbatim):** A store has two deals, and each order can use only one of them. Deal 1: buy \(3\) or more items and the cheapest one is free. Deal 2: spend \(100\) dollars or more and get \(20\%\) off. Ivan buys items priced \(40\), \(35\), \(30\), \(25\) and \(10\) dollars. He may split them into separate orders. What is the least he can pay, in dollars?
**Choices:** A \(110\) · B \(112\) · C \(114\) · D \(119\) · E \(130\)

**Parent:** none (NEAR; 2026-11-07-no-double-triple is unrelated). All scenes are new. Lines are scene:line, counted from 0.

## Figure
Five price-tag cards, all the same size (no bars): 40, 35, 30, 25, 10. Two deal posters: Deal 1 violet #7b61ff "3+ items: cheapest free", Deal 2 green #0cc281 "$100+: 20% off". Orders are bags; a "saved" counter sits on the right.

## Not on screen before
- 140: asked:0. 28: sol1-deals:2. The bag 40 + 35 + 30 with 30 free: sol1-deals:5. Saving 30 as the best: sol1-both:2. 110 as the answer: sol1-both:3, badge A: sol1-both:4 (110 is only a choice row entry before that).
- Never put 40, 35 and 30 together in a bag in intro, question or asked. Variant: 133 only at variant-answer:5.

## Scenes
- intro:0 both posters, five tags. question:1 tags light as spoken; :2 poster 1; :3 poster 2; :4 a bag with one poster allowed, then two bags; :5 "least total?"; :6 choices.
- asked:0 140 under the tags; :1 "saved: ?". try1 pause card.
- sol1-deals:0 poster 2 forward; :1 all tags in one bag; :2 20% of 140 = 28, "saves up to 28"; :3 poster 1, one tag with two empty spots "pricier" beside it; :4 tags in price order, 40 and 35 marked as not possible;
  :5 bag 40, 35, 30 with 30 struck to 0; :6 3 + 3 = 6 > 5, "saves up to 30".
- sol1-both:0 bag of 3 and two left-over spots; :1 40 + 35 = 75 < 100, cross; :2 140 - 30 = ?; :3 reveal; :4 badge A.
- sol2:0 empty table "free item / pays"; :1 rows 10 → 130, 25 → 115, 30 → 110; :2 row "20% off all" 140 - 28 = 112; :3 a tag slides out of the bag, its "20% off" sticker drops; :4 "both deals" row crossed out, 110 row glows, tick; :5 tip card.
- traps, one red card each: :0 B 112 next to 110; :1 and :2 C 130 → 104, + 10 = 114; :3 and :4 D 105 → 84, + 35 = 119; :5 E one bag of five, only the 10 is struck.
- variant:0 posters stay, tags 60 50 25 20 15; :1 "least total?". No choices. try2 pause.
- variant-answer:0 170, 20% → 34; :1 25 struck, "25"; :2 bag 60 + 50 = 110 with poster 2; :3 saves 22, bag 25, 20, 15 with 15 struck; :4 22 + 15 = 37 beside 34 and 25; 170 - 37; :5 reveal 133.
- recap:0 two different splits side by side, savings compared; :1 SignOff "Check before you buy!".

## As built (differs from the plan above)
- Solutions 1 and the variant answer: posters stacked on the left, each with its own "max saved" / "alone saves" strip instead of one counter on the right.
- sol2: small tags beside each table row show which items are in the order with the deal; the leaving tag is the 25.
- sol2:4 the winning order comes back beside its row; traps cut straight from card to card, B stays until "one hundred fourteen" of :1.
- Traps: D also shows 40 + 35 + 30 = 105; the wrong choice chip is struck.
- Thumb: tags in rows of 2 + 3, never 40, 35, 30 together (that is the winning order).

## Traps
- B 112: 20% off all five. C 114: 20% off all but the 10. D 119: 20% off the three priciest only. E 130: all five in one free-item order.

**Thumb:** chip "AMC 8 Practice", hook "Which one wins?" (last word red); the two posters face to face, five loose tags below. No bag, no total, no struck-out tag.
