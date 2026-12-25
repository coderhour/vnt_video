# 2026-12-24-amy-bo-picky-line (amc_practice_amc8_counting_template:c1-391)
**Answer:** 504, choice B (index 1). **Variant** (cards 1 to 4, card 1 not first, card 4 not last): 14.

**Prompt (verbatim):** Six kids, including Amy and Bo, line up. Amy will not stand first, and Bo will not stand last. In how many orders can they line up?
**Choices:** A 480, B 504, C 528, D 600, E 720

**Parent:** 2026-11-18-six-kids-not-next (NEAR: same subtract-then-add-back idea, but here the rules are about END SPOTS: no glue, no flips, no blocks).

## Stage (no lengths anywhere, so no off-scale figure is needed)
- Row of grey rounded spots 180 x 180, 24 px apart, centred, top y 420; left edge x = 258 + 204i (7 spots), 360 + 204i (6), 462 + 204i (5), 564 + 204i (4).
  "First" / left is the LEFT end; put a small "first" flag on it and a "last" flag on the right end.
- Named kids are coloured name tokens: Amy green #0cc281, Bo violet #7b61ff. The rest are slate. Never a bare letter A to E as a token (those are answer letters).
- Equation rows KaTeX, 56 px or more, one idea per row. Bad = red #ef4343 ring and cross. Correct = green #21c45d. Variant accents purple.

## Not on screen before
- 504 or a lit B: sol1-total:1 (the unlit choice row is fine). 14: variant-answer:4. 24 and "both": sol1-both:0.

## Scenes (scene:line, lines from 0)
- intro:0 six spots with flags; Amy hops off the first spot, Bo hops off the last. No numbers.
- question:0 prompt card, six tokens; :1 mark both rules in turn; :2 mark the question, choices light in order; :3 name line, nothing new.
- asked:0 red cross on Amy's first spot and Bo's last spot; the slate kids move freely. try1:0 pause card.
- sol1-all:0 empty row; :1 counts 6 5 4 3 2 1 drop into the spots; :2 product = 720.
- sol1-bad:0 Amy locked on spot 1 with a red ring, spots 2 to 6 bracketed "5 kids"; :1 product = 120; :2 same with Bo locked on spot 6, second 120.
- sol1-both:0 two red circles (Amy first / Bo last) overlap, the overlap pulses; :1 Amy and Bo locked, 4 middle spots, = 24 in the overlap; :2 tags "taken away twice", "+ 24 once".
- sol1-total:0 row 720 - 120 - 120 + 24; :1 reveal "504 orders", badge B.
- sol2:0 empty row, "Case 1 / Case 2" headers; :1 Amy on spot 6, Bo's rule gets a tick; :2 120 under case 1; :3 Amy steps through spots 2, 3, 4, 5;
  :4 Amy on spot 3, Bo's 4 open spots glow, 6 - 2 = 4; :5 24; :6 4 x 4 x 24 = 384; :7 384 + 120 = 504, tick; :8 tip card.
- traps:0 A card, the + 24 crossed out; :1 C card, two circles with the overlap left unshaded; :2 120 - 24 = 96 in each outer part; :3 the overlap glows, "still in"; :4 D card, only Amy's circle removed; :5 E card, nothing removed.
- variant:0 number cards 1 2 3 4 on four spots; :1 the two rule chips. try2:0 pause card.
- variant-answer:0 = 24; :1 card 1 locked first, 6, then card 4 locked last, 6; :2 1 _ _ 4 with the middle cards swapping, 2; :3 24 - 6 - 6 + 2; :4 reveal "14 orders".
- recap:0 the two circles leave the big box; :1 the overlap comes back once; :2 SignOff "See you at the next puzzle!".

## Traps
- A 480: forgot to add back 24 (bank note).
- C 528: removed only the orders breaking exactly one rule, 720 - 96 - 96.
- D 600: only Amy's rule (bank note).
- E 720: no rules at all (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Not my spot!" ("spot" red), row of six, Amy leaning away from the first spot and Bo from the last, the others slate. No numbers.
