# 2026-12-24-strap-three-pipes (amc_practice_amc8_geometry_template:c1-709)
**Answer:** 24 + 4π, choice B (index 1). **Variant** (radius 3, centers 9, 10, 11 apart): 30 + 6π.

**Prompt (verbatim):** Three pipes, each with a radius of 2, have centers that form a triangle with sides 6, 8 and 10, as shown. A tight band goes around all three pipes. How long is the band?
**Choices:** A \(24 + 2\pi\), B \(24 + 4\pi\), C \(36 + 4\pi\), D \(24 + 8\pi\), E \(48 + 4\pi\)

**Parent:** none really (NEAR; no recorded band video). New figures. Siblings with the same idea: 2026-12-24-band-round-six-coins, 2026-12-24-six-cans-one-band
(share a `Band` drawing helper: circles, centers, outer tangent path). Level badge "AMC 8-style · Level 4".

## Figures (px, y down; pipes light grey, band thick #0cc281, center triangle dashed dark, radii #7b61ff)
- **Before the pause, OFF-scale, tag "not to scale":** centers C (250,740), B (610,740), A (250,220), radius 90. Labels 8 on CB, 6 on CA, 10 on AB, 2 on one radius
  drawn toward the outside. (Rulers give 46, 24, 33, 46, never nearest 36.6; asserted in verify.py.)
- **From sol1 on, TO SCALE, 50 px per unit:** C (260,740), B (660,740), A (260,440), radius 100. Square corner at C. Bends: C 90 degrees, B about 143, A about 127.
  The three bends are NOT equal: never label them "one third" and don't show 143 or 127 (not spoken).
- Band path: outer tangents. Bottom (260,840)-(660,840); left (160,440)-(160,740); slanted: AB moved outward by 100 along unit (0.6,-0.8): (320,360)-(720,660).
- **Variant:** three circles, labels 9, 10, 11, radius 3, tag "not to scale" (centers (250,740), (610,740), (430,430), radius 90).
  To scale in variant-answer, 36 px per unit: (200,740), (596,740), (367,462), radius 108; left side 9, right side 10, bottom 11.

## Not on screen before
- Rectangles, touch points, right-angle marks: sol1-straight:2. The sum 24: sol1-straight:5. "full circle": sol1-bends:5. 4π as a result: sol1-bends:6.
  24 + 4π outside the choice chips, tick on B: sol1-bends:8 (box empty in :7).
- Variant: 30 in variant-answer:0, 6π in :2, 30 + 6π in :3.

## Scenes (scene:line, lines from 0)
- intro:0 the three pipes; the band draws itself around them and pulls tight, then a "?".
- question:0 name; :1 prompt card, radius label 2 pulses; :2 sides 6, 8, 10 pulse, band glows; :3 chips A, B, C; :4 chips D, E.
- asked:0 center triangle and radius glow; :1 a dot runs once around the band. try1:0 pause card.
- sol1-straight:0 dot follows the band, straight parts green, bends orange; :1 counters "3 straight", "3 bends"; :2 two radii drop from C and B to the bottom band;
  :3 right-angle marks, both radii labelled 2, rectangle fills; :4 the center line 8 slides down onto the band, label 8; :5 rectangles on the other two sides, row `6 + 8 + 10 = 24`.
- sol1-bends:0 zoom on pipe B, its bend orange, "?"; :1 full ring around the center, 360; :2 four sectors: two squares, triangle corner, bend;
  :3 row `90 + 90 = 180`, corner and bend tagged "180 together"; :4 the same at all three centers, `3 x 180 = 540`;
  :5 `540 - 180 = 360`, tag "full circle"; :6 `2 x \pi x 2 = 4\pi`; :7 `24 + 4\pi` as two parts sliding toward an empty box; :8 box fills, B ticks green, chime at line end.
- sol2:0 a small walker with a direction arrow at the bottom left of the band; :1 arrow steady on straights, turning on bends; :2 arrow back to start, a dial sweeps one full turn;
  :3 the three orange bends slide (no rotation needed) onto one circle and close it, `4\pi`; :4 `24` + `4\pi`, tick; :5 pill "One lap = one full turn".
- traps:0 card A, bend circle of radius 1, `2 x \pi x 1`; :1 card D, `2 x \pi x 4`, diameter line labelled 4; :2 card E, doubled straight parts, `2 x 24 = 48`;
  :3 card C, each side pushed out by a radius at both ends; :4 `+4` three times, `12`, the over-long part turns red where the bend begins.
- variant:0 figure with 9, 10, 11, 3; :1 band glows, "?". try2:0 pause card.
- variant-answer:0 `9 + 10 + 11 = 30`; :1 dial makes one full turn; :2 `2 x \pi x 3 = 6\pi`, empty box; :3 `30 + 6\pi`, chime.
- recap:0 straight parts and bends in two colors; :1 bends join into one circle; :2 SignOff "Stay curious!".

## Traps
- A: radius 1 for the bends. - D: diameter 4 as the radius. - E: straight parts counted twice. - C (no bank note): a radius added at both ends of each side, 3 x 4 = 12 extra.

**Thumb:** chip "AMC 8 Practice", hook "Strap Them Up!" (last word red), the off-scale figure with labels 6, 8, 10, 2 and the band. No rectangles, no full circle, no answer.
