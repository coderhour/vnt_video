# 2026-12-24-ann-bob-fussy-five (amc_practice_amc8_counting_template:c1-441)
**Answer:** 78, choice D (index 3). **Variant** (seven books, atlas not first, comic not last): 3720.

**Prompt (verbatim):** Five kids, including Ann and Bob, line up in a row. Ann does not want to be first, and Bob does not want to be last. How many orders are possible?
**Choices:** A 42, B 66, C 72, D 78, E 96

**Parent:** 2026-11-18-six-kids-not-next (NEAR: same subtract-then-add-back idea, no glue here). Sibling with six kids: 2026-12-24-amy-bo-picky-line; its scenes fit, but solution 2 is different.

## Stage (no lengths anywhere, so no off-scale figure is needed)
- Row of grey rounded spots 180 x 180, 24 px apart, centred, top y 420; left edge x = 258 + 204i (7 spots), 360 + 204i (6), 462 + 204i (5), 564 + 204i (4).
  "First" / left is the LEFT end; small "first" flag there, "last" flag on the right end.
- Named kids are coloured name tokens: Ann green #0cc281, Bob violet #7b61ff; Cal, Dee and Eve slate. The rest are slate. Never a bare letter A to E as a token (those are answer letters).
- Equation rows KaTeX, 56 px or more, one idea per row. Bad = red #ef4343 ring and cross. Correct = green #21c45d. Variant accents purple.
- Happy / unhappy face on the Ann and Bob tokens (smile = rule kept, frown = rule broken).

## Not on screen before
- 78 or a lit D: sol1-total:1 (the unlit choice row is fine). 3720: variant-answer:6. The 6 and the overlap: sol1-both:0.

## Scenes (scene:line, lines from 0)
- intro:0 five spots; Ann frowns on the first spot, Bob frowns on the last; they step off and smile. No numbers.
- question:0 prompt card; :1 mark both wishes in turn; :2 mark the question, choices light in order; :3 name line, nothing new.
- asked:0 slate tokens get the names Cal, Dee, Eve; :1 both faces smile, goal card "Ann not first, Bob not last". try1:0 pause card.
- sol1-all:0 empty row; :1 5 x 4 x 3 x 2 x 1 = 120.
- sol1-bad:0 Ann locked first, frown, 4 spots bracketed; :1 = 24; :2 Bob locked last, frown, second 24.
- sol1-both:0 Ann first and Bob last, two frowns, two circles overlap; :1 three middle spots, 3 x 2 x 1 = 6 in the overlap; :2 "- 6 twice, + 6 once".
- sol1-total:0 row 120 - 24 - 24 + 6; :1 reveal "78 orders", badge D.
- sol2:0 the two end spots glow, middle dims; :1 Bob on spot 1, both smile; :2 24 under "Case 1"; :3 Cal, Dee, Eve take spot 1 in turn, "3";
  :4 with Cal on spot 1, Bob and Cal crossed out for the last spot; Ann, Dee, Eve light, 5 - 2 = 3; :5 middle 6, 3 x 3 x 6 = 54; :6 24 + 54 = 78, tick; :7 tip card.
- traps:0 C card, the + 6 crossed out; :1 B card, + 6 turned into - 6; :2 E card, Bob still last with a frown; :3 A card 24 + 24 - 6 = 42; :4 the two circles filled red, the outside green "we want these".
- variant:0 seven book spines, atlas green, comic violet; :1 the two rule chips. try2:0 pause card.
- variant-answer:0 the product row; :1 = 5040; :2 atlas locked first, 6 x 5 x 4 x 3 x 2 x 1; :3 = 720, then comic locked last, 720; :4 both locked, five middle books, + 120; :5 5040 - 720 - 720 + 120; :6 reveal "3720 orders".
- recap:0 both circles leave; :1 the overlap returns once; :2 SignOff "See you soon!".

## Traps
- A 42: counted the unhappy orders, 24 + 24 - 6.
- B 66: subtracted the 6, 72 - 6.
- C 72: overlap not added back (bank note).
- E 96: only Ann's rule (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Can both smile?" ("smile" red), five spots with Ann frowning on the first and Bob frowning on the last. No numbers.
