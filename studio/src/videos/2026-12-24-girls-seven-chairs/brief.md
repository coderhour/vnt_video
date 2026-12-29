# 2026-12-24-girls-seven-chairs (amc_practice_amc8_mock_test_template:c2-309)
**Answer:** 1440, choice C (index 2). **Variant** (five boys, two girls, seven chairs): 3600.

**Prompt (verbatim):** Four boys and three girls sit in a row of \(7\) chairs. No two girls may sit next to each other. How many seatings are possible?
**Choices:** A 144, B 240, C 1440, D 2880, E 5040

**Parent:** 2026-12-21-elbow-room-chairs (NEAR: chair row, gap markers and chair-set list are useful. There the chairs between are EMPTY; here boys fill them,
so the order of the boys counts too, and nobody is called Penny). Sibling 2026-12-24-ava-ben-cal-apart has the same answer number: keep the look different.

## Stage (no lengths anywhere, so no off-scale figure is needed)
- Seven chairs (numbered 1 to 7 only in the solutions), 180 px wide, 24 px apart, left edge x = 258 + 204i, seat y 560. Boys blue #228be6 discs P, Q, R, S; girls orange #f5a524
  discs X, Y, Z (never A to E). Equation rows KaTeX, 56 px or more. Bad = red #ef4343, correct = green #21c45d.

## Not on screen before
- 1440 or a lit C: sol1-girls:4 (the unlit choice row is fine). Gap markers: sol1-boys:3. 3600: variant-answer:4.
- Before try1 don't show boy, girl, boy, girl, boy, girl, boy as THE pattern: use X P Q Y R S Z.

## Scenes (scene:line, lines from 0)
- intro:0 seven chairs, three girl discs hover, two try chairs side by side and bounce apart into chairs 2 and 5.
- question:0 name line, prompt card up; :1 mark "Four boys and three girls", "7 chairs"; :2 mark "No two girls"; :3 choices light in order.
- asked:0 X P Q Y R S Z, boys between girls ringed, P Q "fine"; :1 two girls swap, tag "new seating". try1:0 pause card.
- sol1-boys:0 four boys above four empty places, NO chairs shown; :1 each boy drops into place, badges 4, 3, 2, 1; :2 row 4 x 3 x 2 x 1 = 24; :3 three inside markers, then two end markers;
  :4 girl X takes a marker, Y bounces off it, then takes the next one (R between them ringed).
- sol1-girls:0 girls drop in, 5, 4, 3; :1 row 5 x 4 x 3 = 60; :2 chairs 1 to 7 slide in under the seven people; :3 24 x 60 = ?; :4 reveal "1440 seatings", badge C.
- sol2-list:0 empty chairs, title "Girls' chairs"; :1 135, 136, 137; :2 146, 147, then 157, counter 6; :3 246, 247, 257, counter 3; :4 357, counter 1, a try at
  chair 4 needs chairs 4, 6, 8 and 8 is missing; :5 6 + 3 + 1 = 10. Draw each set as a mini row of seven squares with three orange.
- sol2-seat:0 one set (chairs 2, 5, 7), girls trade places, 6, and boys, 24; :1 10 x 6 x 24 = 1440, tick.
- traps:0 A card, one mini row; :1 6 x 24 = 144, then all ten rows; :2 B card, the same ten rows, 10 x 24 = 240; :3 the six girl orders; :4 D card, 2 x 1440;
  :5 a row and its mirror, both already in the list; :6 E card, 7 x 6 x 5 x 4 x 3 x 2 x 1 = 5040, two girls side by side ringed red.
- variant:0 five blue, two orange discs, seven chairs; :1 rule chip. try2:0 pause card.
- variant-answer:0 120; :1 six markers; :2 6 x 5 = 30; :3 120 x 30 = ?; :4 reveal "3600 seatings".
- recap:0 boys then girls into gaps; :1 two girls trade places; :2 SignOff "Bring a friend!".

## Traps
- A 144: one set of girls' chairs, 6 x 24.
- B 240: girls' chairs (= gaps) picked, girls' order forgotten, 10 x 24 (bank note).
- D 2880: doubled, but reversed rows are already counted.
- E 5040: rule ignored, 7! (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Keep them apart!" ("apart!" red; "side by side" is in the title), four chairs, two girls side by side with a red bolt between them, other chairs empty. No numbers.
