# 2026-12-24-band-round-six-coins (amc_practice_amc8_geometry_template:c1-710)
**Answer:** 12 + 2π cm, choice C (index 2). **Variant** (ten coins, radius 3 cm, rows 1 to 4): 54 + 6π cm.

**Prompt (verbatim):** Six coins, each with a radius of 1 cm, are set in rows of 1, 2 and 3, each touching its neighbors, as shown. A tight band goes around all six. How long is the band?
**Choices:** A \(6 + 2\pi\), B \(12 + \pi\), C \(12 + 2\pi\), D \(18 + 2\pi\), E \(12 + 4\pi\)

**Parent:** none really (NEAR; no recorded band video). New figures. Siblings with the same idea: 2026-12-24-six-cans-one-band (same picture, radius 2),
2026-12-24-strap-three-pipes (share a `Band` drawing helper). Keep this one coins and an ant. Level badge "AMC 8-style · Level 4".

## Figure (px, y down, 100 px = 1 cm; coins gold, band thick #0cc281, center triangle dashed dark, radii #7b61ff)
- Coin centers: top (460,383.6); middle (360,556.8), (560,556.8); bottom (260,730), (460,730), (660,730). Radius 100.
- Band: bottom (260,830)-(660,830); right (746.6,680)-(546.6,333.6); left (373.4,333.6)-(173.4,680); arcs of radius 100 at the three corner coins, 120 degrees each.
- Equal touching coins fit only this shape, so an off-scale drawing isn't possible. Before the pause show no center dots, no center triangle, no jumps;
  the one length label is the given radius, 1 cm, on the top coin, pointing up and right.
- Variant: ten coins, radius 75 px: rows at y 350.3 (x 460), 480.2 (385, 535), 610.1 (310, 460, 610), 740 (235, 385, 535, 685); radius label 3 cm.

## Not on screen before
- Centers and triangle: sol1-straight:0. Jump 2: sol1-straight:2. Side 4: :3. 12: sol1-straight:6. 120: sol1-curves:2. 2π as a result: sol1-curves:4.
  12 + 2π outside the choice chips, tick on C: sol1-curves:6 (box empty in :5).
- Variant: 6 as a jump in variant-answer:0, 18 and 54 in :1, 6π in :2, 54 + 6π in :3.

## Scenes (scene:line, lines from 0)
- intro:0 six coins drop into place, a rubber band snaps around them, "?".
- question:0 name; :1 prompt card, radius label 1 cm pulses; :2 rows 1, 2, 3 light up, band glows; :3 chips A, B, C; :4 chips D, E.
- asked:0 one coin, then the stack; :1 straight pieces green, curved pieces orange. try1:0 pause card.
- sol1-straight:0 three corner centers pop, triangle joins them; :1 bottom side: two hop arrows over three centers; :2 zoom on two touching coins, `1 + 1 = 2`;
  :3 `2 x 2 = 4` on the side; :4 radii down from the bottom corner centers, right-angle marks; :5 radii labelled 1, rectangle fills, 4 slides down to the band; :6 `3 x 4 = 12`.
- sol1-curves:0 triangle corners marked 60; :1 ring around the bottom right center, 360; :2 sectors 90, 90, 60 and the orange rest, `360 - 90 - 90 - 60 = 120`;
  :3 `120` is `\dfrac{1}{3}` of `360`; :4 three orange arcs slide onto one coin and close it, `2 x \pi x 1 = 2\pi`; :5 12 and 2π slide toward an empty box;
  :6 box fills `12 + 2\pi`, C ticks green, chime at line end.
- sol2:0 a small ant with a direction arrow on the band; :1 arrow steady on straights, turning at the corner coins; :2 back at start, dial shows one full turn;
  :3 arcs form one circle, `2\pi`; :4 `12` + `2\pi`, tick; :5 pill "One lap = one full turn".
- traps:0 card D, three whole coins along a side, `3 x 2 = 6`, `3 x 6 = 18`; :1 true piece center to center, 4; :2 card A, one hop only, `3 x 2 = 6`, then the second hop;
  :3 card B, half circle against a whole one; :4 card E, `2 x \pi x 2`, coin width labelled 2.
- variant:0 ten coins, rows 1 to 4; :1 radius 3 cm, band glows, "?". try2:0 pause card.
- variant-answer:0 side with three hops, `3 + 3 = 6`; :1 `3 x 6 = 18`, `3 x 18 = 54`; :2 `2 x \pi x 3 = 6\pi`, empty box; :3 `54 + 6\pi`, chime.
- recap:0 hops along the sides; :1 one coin's edge glows; :2 SignOff "Have fun with it!".

## Traps
- D (no bank note): each side as three whole coins, 6. - A: triangle side 2, one jump. - B: half a circle for the curves. - E: diameter 2 as the radius.

**Thumb:** chip "AMC 8 Practice", hook "Guess the Stretch" (last word red), the six coins and the band, label 1 cm. No center triangle, no answer.
