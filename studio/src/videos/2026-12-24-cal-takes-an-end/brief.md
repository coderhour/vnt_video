# 2026-12-24-cal-takes-an-end (amc_practice_amc8_counting_template:c1-210)
**Answer:** 480, choice C (index 2). **Variant** (six kids, same rules): 96.

**Prompt (verbatim):** Seven kids stand in a row. Ann and Ben must stand next to each other, and Cal must stand at one of the ends. How many orders are possible?
**Choices:** A 240, B 400, C 480, D 960, E 1440

**Parent:** 2026-11-17-kids-row-ann-ben-cal (NEAR: same kids and same glued block, but here Cal must be at an END; drop its big block of three and every "Cal touches" ring).

## Stage (no lengths anywhere, so no off-scale figure is needed)
- Parent spot row and kid tokens (`2026-11-17-kids-row-ann-ben-cal`): grey rounded spots 180 x 180, 24 px apart, centred, top y 420; left edge x = 258 + 204i for 7 spots, 360 + 204i for 6. Ann and Ben green #0cc281 with the glue link, Cal violet #7b61ff.
- Other kids are slate tokens W, X, Y, Z (never A to E alone: those are answer letters). Equation rows KaTeX, 56 px or more, one idea per row.
- Bad = red #ef4343 ring and cross. Correct = green #21c45d.

## Not on screen before
- 480 or a lit C: sol1-answer:1 (the unlit choice row is fine). The block outline: sol1-glue:0. 96: variant-answer:4.

## Scenes (scene:line, lines from 0)
- intro:0 row Cal W Ann Ben X Y Z, Cal hugging the left end, small heart between Ann and Ben.
- question:0 name line, prompt card up; :1 mark "Seven kids"; :2 mark both rules in turn; :3 "How many"; :4 choices light in order.
- asked:0 Ann and Ben touching, tick, then one token between, cross; :1 both end spots glow; :2 two tokens swap. try1:0 pause card.
- sol1-cal:0 empty row, Cal beside it; :1 Cal hops left end, right end, "2 ways"; :2 Cal on the left, spots 2 to 7 bracketed "6 spots".
- sol1-glue:0 block closes round Ann and Ben; :1 five pieces under the bracket; :2 row 5 x 4 x 3 x 2 x 1 = 120; :3 block flips, "2 ways".
- sol1-answer:0 row 2 x 120 x 2 = ?; :1 reveal "480 orders", badge C.
- sol2:0 Cal's rule chip greyed; :1 six pieces; :2 720; :3 720 x 2 = 1440; :4 six place boxes, Cal steps 1st to 6th (boxes are PLACES in the line of
  six pieces, not spots; the block counts as one); :5 six equal bars; :6 1440 / 6 = 240 in every box; :7 boxes 1 and 6 green, 240 + 240 = 480, tick; :8 tip card.
- traps:0 A card, one end lit then the other; :1 D card, the four middle boxes, 4 x 240 = 960; :2 1440 - 480 = 960; :3 E card, all six boxes;
  :4 B card "?"; :5 four stacks of 120 (Cal left/right by Ann-Ben/Ben-Ann); :6 number line 360, 400, 480 with ticks at multiples of 120.
- variant:0 six spots, the same two rule chips. try2:0 pause card.
- variant-answer:0 Cal, "2"; :1 four pieces; :2 24; :3 2 x 24 x 2 = ?; :4 reveal "96 orders".
- recap:0 Cal placed, then the block closes; :1 block flips; :2 SignOff "Keep exploring!".

## Traps
- A 240: one end only (bank note).
- B 400: no natural slip; not a multiple of 120.
- D 960: Cal NOT at an end, 1440 - 480.
- E 1440: Cal's rule left out (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Cal wants the end!" ("end" red), row of seven with Cal on the right end and Ann, Ben linked in the middle. No numbers.
