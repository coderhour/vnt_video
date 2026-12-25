# 2026-12-24-ann-beside-ben-or-cal (amc_practice_amc8_counting_template:c1-215)
**Answer:** 84, choice C (index 2). **Variant** (six kids, same rule): 432.

**Prompt (verbatim):** Five kids stand in a row. Ann must stand next to Ben or next to Cal (or both). How many orders are possible?
**Choices:** A 36, B 72, C 84, D 96, E 120

**Parent:** 2026-11-17-kids-row-ann-ben-cal (NEAR: tokens and glued block). Also 2026-11-18-six-kids-not-next: its VARIANT is the opposite question (Ann next to neither),
its block-of-three drawing fits sol1-both. Here the overlap is SUBTRACTED once, not added back.

## Stage (no lengths anywhere, so no off-scale figure is needed)
- Parent spot row and kid tokens (`2026-11-17-kids-row-ann-ben-cal`): grey rounded spots 180 x 180, 24 px apart, centred, top y 420; left edge x = 462 + 204i for 5 spots, 360 + 204i for 6. Ann green #0cc281, Ben orange #f5a524, Cal violet #7b61ff, Dee and Eve slate with full names.
- Full names on every token, never a letter A to E alone (those are answer letters). In lines that say only "other kids", they are still Dee and Eve. Equation rows KaTeX, 56 px or more, one idea per row.
- Bad = red #ef4343 ring and cross. Correct = green #21c45d.

## Not on screen before
- 84 or a lit C: sol1-answer:1 (the unlit choice row is fine). Two overlapping circles: sol1-both:0. 432: variant-answer:6.

## Scenes (scene:line, lines from 0)
- intro:0 Ann in the middle of the row with an empty glowing spot on each side; Ben and Cal wave from outside.
- question:0 name line, prompt card up; :1 mark "Five kids"; :2 mark "next to Ben", "next to Cal", "or both"; :3 choices light in order.
- asked:0 Dee and Eve named; :1 touching pair, tick, then one token between, cross; :2 three mini rows: Ben Ann, Ann Cal, Ben Ann Cal, all ticked. try1:0 pause card.
- sol1-one:0 left circle "Ann next to Ben"; :1 block, four pieces; :2 24; :3 block flips, 24 x 2 = 48 in the left circle; :4 right circle "Ann next to Cal", 48.
- sol1-both:0 the circles slide together, the overlap glows; :1 blocks Ben Ann Cal and Cal Ann Ben; :2 three pieces, 3 x 2 x 1 = 6, 6 x 2 = 12 in the overlap;
  :3 tag "counted twice, take away once". Circle labels 48 mean the WHOLE circle: put them outside, on brackets.
- sol1-answer:0 row 48 + 48 - 12 = ?; :1 reveal "84 orders", badge C.
- sol2:0 title "Orders that fail"; :1 Ann in spot 1, spot 2 flips Dee / Eve; :2 last three spots, 6, then 2 x 6 = 12; :3 both ends, 24; :4 Ann in spot 3, Dee and Eve
  beside her (spots 2 and 4 also glow for Ann); :5 the two swaps, 2 x 2 = 4, 3 x 4 = 12; :6 24 + 12 = 36; :7 120 - 36 = 84, tick.
- traps:0 A card; :1 B card, 120 - 48 = 72; :2 mini row Ann Cal Dee Ben Eve (Ann not next to Ben, but it is a good order), tag "Cal ignored"; :3 D card, 48 + 48 = 96;
  :4 Dee Ben Ann Cal Eve with links to both circles; :5 E card, all orders; mini row Dee Ann Eve Ben Cal, cross.
- variant:0 six spots, one more slate token F labelled Fay, rule chip. try2:0 pause card.
- variant-answer:0 five pieces, 120; :1 240; :2 240 + 240 = 480; :3 block of three, 2 ways, four pieces, 24; :4 2 x 24 = 48; :5 480 - 48 = ?; :6 reveal "432 orders".
- recap:0 two circles, add; :1 overlap taken away once; :2 SignOff "Find a buddy!".

## Traps
- A 36: the failing orders.
- B 72: 120 - 48, Ann not next to Ben, Cal ignored (bank note).
- D 96: overlap forgotten (bank note).
- E 120: all orders, rule ignored.

**Thumb:** chip "AMC 8 Practice", hook "Ben, Cal, or both?" ("both" red), Ann between two dashed empty spots, Ben and Cal at the sides. No numbers, no circles.
