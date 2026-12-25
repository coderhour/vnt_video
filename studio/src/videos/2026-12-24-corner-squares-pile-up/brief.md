# 2026-12-24-corner-squares-pile-up (amc_practice_amc8_geometry_template:c1-258)
**Answer:** 24 (choice D, index 3). **Variant:** 11 by 11 with four 8 by 8 squares: 60.

**Prompt (verbatim):** Four \(5\) by \(5\) squares are placed inside an \(8\) by \(8\) square, one in each corner, with their sides along the sides of the large square. The small squares overlap. What is the total area covered by exactly two of the small squares?
**Choices:** A \(4\)  B \(16\)  C \(20\)  D \(24\)  E \(36\)

**Relation:** NEAR, no parent (2026-11-19-squares-in-a-row is another problem). All figures new.

## Figure (px, y down, OFF-scale before the pause)
- Big square (160,110)-(800,750), 640 px for 8. Small squares 370 px for 5 (true 400), one in each corner: cuts at x 430 and 530, y 380 and 480.
  Measuring the middle-side pieces gives 16.9 with the big side as ruler and 19.7 with the small side: nearest 16 and 20, not the answer (verify.py).
- Labels before the pause: 8 below the big square, 5 on the lower left square only. Each small square: own outline, 20% fill, so overlaps look darker.
- From sol1-split:0 redraw to scale: 80 px per unit, cuts at x 400 and 560, y 350 and 510 (say so with a short morph, no label "to scale" needed).
- Variant: big (160,110)-(820,770), 660 px for 11; small squares 450 px (true 480), cuts at x 370 and 610, y 320 and 560; to scale (60 px per unit) in variant-answer: x 340 and 640.

## Style
Badge "AMC 8-style · Level 4". Shading #0cc281 at 35%, outlines #333333, second colour #7b61ff, traps #ef4343, success #21c45d. Numbers at least 48 px.
Lines count from 0. Question card with the verbatim prompt and the A to E chips is up from question:0. No chip is ticked or crossed before the reveal.

## Not on screen before
- The cuts 3, 2, 3: sol1-split:1 to :3 (left 5 and right 3 first, then left 3, then 2). Nine pieces: :5. Any layer number: sol1-count:0.
- 24 outside the chips, tick on D: sol1-count:6. Variant 3, 5: variant-answer:0, :1; 15: :2; 60: :3. Try2 card shows no pieces.

## Scenes
- intro:0 four squares slide into the corners one by one, overlaps darken, "?". question:1 label 8 then 5; :2 each corner square flashes; :3 the words "exactly two" glow; :4 chips.
- asked:0 a dot moves over a corner spot and a side spot (no counts shown); :1 pill "exactly 2".
- sol1-split:0 bottom side 8; :1 lower left square's 5, rest `8 - 5 = 3`; :2 lower right square's 5, left rest 3; :3 `3 + 3 = 6`, `8 - 6 = 2`; :4 same on the left side; :5 cuts run across, nine pieces.
- sol1-count:0 lower left piece `3 x 3`, badge 1 on all four corner pieces; :1 center `2 x 2`, badge 4; :2 the four side pieces glow; :3 bottom piece: the lower left and lower right squares light up, badge 2 on all four;
  :4 `2 x 3 = 6`; :5 `4 x 6 = ?`; :6 `24`, tick D, chime at line end.
- sol2:0 the four squares lie side by side, `4 x 25 = 100`; :1 layer badges come back; :2 `4 x 9 = 36`; :3 `4 x 4 = 16`; :4 `100 - 36 - 16 = 48`; :5 `48 / 2 = 24`; :6 pill "layers add up to 100".
- traps:0 card E, corner pieces, badge 1; :1 card A, center, badge 4; :2 card B, one strip `2 x 8`, then the other strip outlined; :3 card C, `16 + 16 - 4 - 4 - 4 = 20`; :4 `32 - 4 - 4 = 24`.
- variant:0 new big square, 11; :1 four squares, 8. variant-answer:0 `11 - 8 = 3` at each end; :1 `3 + 3 = 6`, 5; :2 `3 x 5 = 15`, `4 x 15 = ?`; :3 `60`, chime.
- recap:0 pieces with badges; :1 only the badge 2 pieces stay lit; :2 SignOff "See you at the next puzzle!".

## Traps
- A 4: the center only (four layers). B 16: one middle strip, 2 by 8. C 20 (no bank note): both strips minus the center three times. E 36 (no bank note): the four corner pieces, one layer.

**Thumb:** chip "AMC 8 Practice", hook "Which Parts Count?" (last word red), the four overlapping squares in see-through colours, label 8 only. No cuts, no badges. No answer.
