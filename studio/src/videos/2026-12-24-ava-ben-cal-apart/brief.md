# 2026-12-24-ava-ben-cal-apart (amc_practice_amc8_counting_template:c1-197)
**Answer:** 1440, choice C (index 2). **Variant** (seven kids, four kept apart): 144.

**Prompt (verbatim):** Seven kids stand in a row. No two of Ava, Ben and Cal may stand next to each other. How many orders are possible?
**Choices:** A 720, B 1200, C 1440, D 2400, E 2880

**Parent:** 2026-11-17-kids-row-ann-ben-cal (NEAR: its gap scene and bunch block are useful; the rules are different, nobody is glued in the real answer).

## Stage (no lengths anywhere, so no off-scale figure is needed)
- Parent spot row and kid tokens (`2026-11-17-kids-row-ann-ben-cal`): grey rounded spots 180 x 180, 24 px apart, centred, top y 420; left edge x = 258 + 204i for 7 spots. Ava green #0cc281, Ben orange #f5a524, Cal violet #7b61ff, full name on each.
- Other kids are slate tokens W, X, Y, Z (never A to E alone: those are answer letters). Equation rows KaTeX, 56 px or more, one idea per row.
- Bad = red #ef4343 ring and cross. Correct = green #21c45d.

## Not on screen before
- 1440 or a lit C: sol1-place:4 (the unlit choice row is fine). Gap markers or "gaps": sol1-line:2. 144: variant-answer:4.
- 1440 in sol2-pairs is a DIFFERENT count (Ava-Ben glued): label it "Ava + Ben glued", grey, never green.

## Scenes (scene:line, lines from 0)
- intro:0 seven kids in a row with Ava, Ben, Cal side by side, chat bubbles over the three, red "?".
- question:0 name line, full prompt card already up; :1 mark "Seven kids"; :2 mark "No two of Ava, Ben and Cal"; :3 choices light in order.
- asked:0 W Ava X Y Ben Z Cal, brackets over the kids between; :1 two tokens swap, tag "new order". try1:0 pause card.
- sol1-line:0 only W X Y Z stand, the three wait below; :1 row 4 x 3 x 2 x 1 = 24; :2 five carets, three inside then the two ends, numbered 1 to 5;
  :3 one token drops in a caret, a second one bounces off the same caret.
- sol1-place:0 Ava picks a caret, "5"; :1 Ben "4", Cal "3"; :2 row 5 x 4 x 3 = 60; :3 row 24 x 60 = ?; :4 reveal "1440 orders", badge C.
- sol2-pairs:0 row "all orders: 7 x 6 x 5 x 4 x 3 x 2 x 1 = 5040"; :1 Ava-Ben block, six pieces; :2 720; :3 block flips, 2 x 720 = 1440 labelled "Ava + Ben glued";
  :4 three pair chips Ava-Ben, Ava-Cal, Ben-Cal, 3 x 1440 = 4320; :5 5040 - 4320 = 720, tag "not done".
- sol2-bunch:0 bunch Ava Ben Cal, two glue links meet at Ben, tag "taken away twice"; :1 the six inside orders, 3 x 2 x 1 = 6;
  :2 bunch + W X Y Z = five things, 5 x 4 x 3 x 2 x 1 = 120; :3 6 x 120 = 720; :4 720 + 720 = 1440, tick.
- traps:0 A card; :1 B card, bunches with Ava or Ben in the middle; :2 those four lit (4 x 120 = 480, 720 + 480 = 1200), then the two with Cal in the
  middle light up; :3 D card, choices for Ava, Ben, Cal: 5, 5, 4 (only the first crossing-off is late); :4 5 x 5 x 4 = 100, 100 x 24 = 2400, Ben steps to Ava's caret, red ring where they touch; :5 E card, 2 x 1440;
  :6 a row and its mirror, both already in the list.
- variant:0 seven tokens, Dee pink #e64980 joins the three; :1 rule chip. No carets yet. try2:0 pause card.
- variant-answer:0 X Y Z, 6; :1 four carets; :2 all four filled, 4 x 3 x 2 x 1 = 24 (row reads chatty, X, chatty, Y, chatty, Z, chatty); :3 6 x 24 = ?;
  :4 reveal "144 orders".
- recap:0 caret card; :1 one token per caret; :2 SignOff "Mind the gaps!".

## Traps
- A 720: subtracts the three glued pairs, never adds the bunches back (5040 - 4320).
- B 1200: adds back 4 of the 6 bunch orders (720 + 480).
- D 2400: gaps crossed off one kid too late, 5 x 5 x 4 x 24 (so Ben could share Ava's gap).
- E 2880: doubled, but reversed rows are already counted.

**Thumb:** chip "AMC 8 Practice", hook "Too chatty!" ("chatty" red), Ava, Ben and Cal side by side in the row of seven with chat bubbles and a red bolt. No numbers, no gaps.
