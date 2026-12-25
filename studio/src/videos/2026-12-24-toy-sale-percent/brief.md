# 2026-12-24-toy-sale-percent (amc_practice_amc8_mock_test_template:c2-527)
**Answer:** 40% off, choice C (index 2). **Variant answer:** 25% off

**Prompt (verbatim):** A shop prices a toy \(50\%\) above what it paid for it. It sells \(\frac{3}{4}\) of its toys at that price and the rest at a sale price. In total, it takes in \(35\%\) more money than it paid for all the toys. What percent off was the sale price?
**Choices:** A \(20\%\) · B \(30\%\) · C \(40\%\) · D \(45\%\) · E \(60\%\)

**Parent:** 2026-11-18-markup-then-sale (NEAR: it asks for a number of boxes, this one for the percent off). Its price-tag and goal-line drawings may be restyled; every number here is new. Lines are scene:line, counted from 0.

## Figure
Four identical toys in a row, three with violet #7b61ff tags (full price), one with a green #0cc281 tag (sale price). Plain tags, no price bars before the pause (a sale bar's height would give the answer).
Before the pause show the tags as "full" and "sale ?" only. Off-scale, no lengths.

## Not on screen before
- $100, four toys as a model: sol1-setup:1 and :2. 150: sol1-setup:3. 540: sol1-setup:5. Sale price 90: sol1-sale:1. 60 dollars off: sol1-sale:2. 40% as the answer: sol1-sale:4, badge C: sol1-sale:5. Variant 25%: variant-answer:4.

## Scenes
- intro:0 a shelf of many toys, some with a blank "SALE ?" tag. question:1 one toy, "paid" tag → "+50%" tag; :2 a circle split 3/4 "full price", 1/4 "sale price"; :3 "money in = 35% more than paid"; :4 "? % off"; :5 choices.
- asked:0 "% off the FULL price", "paid" crossed out; :1 two tags "full price" and "sale price", both blank. try1 pause card.
- sol1-setup:0 the given percents and 3/4 as chips; :1 cost tag $100; :2 the shelf becomes four toys, 3 + 1; :3 $150 on the three; :4 paid 4 x 100 = 400; :5 400 + 140 = 540.
- sol1-sale:0 3 x 150 = 450; :1 540 - 450 = 90 lands on the sale tag; :2 150 → 90, "-60"; :3 60/150 = 2/5; :4 reveal; :5 badge C.
- sol2:0 horizontal average line at 135 (400 + 35% shared by 4 toys); :1 full toys 15 above; :2 3 x 15 = 45 up, one arrow 45 down; :3 135 - 45 = 90; :4 90/150 = 60% paid, 40% off, tick; :5 tip card.
- traps, one red card each: :0 A 15 ÷ 3/4 = 20; :1 15 ÷ 1/4 = 60 dollars; :2 B 150 → 105, not 90; :3 D 3/4 x 60 = 45; :4 E "$60" and "60%" side by side, not equal.
- variant:0 game, "paid" x 2; :1 circle 4/5 and 1/5; :2 "money in = 90% more"; :3 "? % off". No choices. try2 pause.
- variant-answer:0 five games, $100 → $200; :1 500 + 450 = 950; :2 4 x 200 = 800, 950 - 800 = 150; :3 200 → 150, 50/200; :4 reveal 25%.
- recap:0 "$100" tag and a small row of toys; :1 SignOff "Happy solving!".

## Traps
- A 20: 15 divided by 3/4 instead of 1/4. B 30: no step gives it, the check gives 105, not 90. D 45: 3/4 of the 60. E 60: the dollars off (with a $100 cost), read as a percent.

**Thumb:** chip "AMC 8 Practice", hook "What % off?" (last word red); three toys with "full" tags, one with "SALE ?". No dollar amounts.
