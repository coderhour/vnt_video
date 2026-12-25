# 2026-12-24-coin-around-8-by-5 (amc_practice_amc8_mixed_template:c1-819)
**Answer:** 52 + 4π, choice D (index 3). **Variant** (coin radius 3 around a 7 by 4 rectangle): 132 + 36π.
**Prompt (verbatim):** A coin of radius \(1\) rolls all the way around the outside of an \(8\) by \(5\) rectangle, always touching it, as shown. What is the area of the region the coin passes over?
**Choices:** A 26 + π, B 52 + π, C 52 + 2π, D 52 + 4π, E 104 + 4π.
**Parent (TWIN):** 2026-12-14-coin-band-triangle (3-4-5 triangle, 24 + 4π). Same scenes; the triangle becomes a rectangle, three wedges become
four quarter circles, and there is no Nell. Lines are scene:line, counted from 0. `captions` in narration.json carries every formula as it should look on screen. Shown == said: no extra numbers.

## Geometry (origin = rectangle's bottom-left corner, y up)
- True scale, 60 px per unit: rectangle 480 × 300, coin radius 60, track 120 wide. Whole figure 720 × 540.
- Strips: (0,-2)-(8,0), (0,5)-(8,7), (-2,0)-(0,5), (8,0)-(10,5). Quarter circles of radius 2 centred on the four corners, outside the rectangle.
- Center path: 4 straights 1 outside the sides + 4 quarter arcs of radius 1 centred on the corners.
- **Before the pause OFF-scale** (the bank SVG is to scale, don't use it): rectangle 300 × 210 px, coin radius 24 px, chip "Not to scale".
  verify.py: no label used as a ruler lands on D. Keep these proportions. True scale from sol1-strips:0.
- **Variant / try2 OFF-scale:** rectangle 360 × 150 px, coin radius 40 px. From variant-answer:0 true scale, 36 px per unit (252 × 144, coin 108).

## Not on screen early
- Before sol1-strips:1: no track width, no "2", no coloured strips or wedges, no center path. The plain grey track is fine.
- 52 only from sol1-strips:3 (choice chips excepted). 4π from sol1-total:0. 52 + 4π as a result, and the tick on D, only at sol1-total:2.
- Variant card: question only. 132 from variant-answer:1, 36π from :2, the sum only at :4.

## Scenes (parent scene → change)
- intro:0 coin rolls along the top side, grey track painting in behind it, "?" badge. No Nell chip.
- question:0 card + choice row in; :1 radius label 1; :2 labels 8 and 5, coin does a lap; :3 track pulses; :4 chips light up in order.
- asked:0 lap again; :1 track outline, "area = ?". try1:0 pause, countdown 5.
- sol1-strips:0 track splits; :1 width bracket 2; :2 strips tagged 8 × 2, 8 × 2, 5 × 2, 5 × 2; :3 row 16 + 16 + 10 + 10 = 52; :4 corner gaps blink.
- sol1-corners:0 zoom on the top-right corner, coin pivots on the tip; :1 radius 2 to the far edge, red crossed-out 1; :2 full turn 360°;
  :3 three right-angle marks (rectangle, two strips) go grey; :4 90° wedge fills; :5 four quarters slide together into one disc.
- sol1-total:0 π × 2 × 2 = 4π; :1 strips + disc side by side; :2 reveal, D green.
- sol2:0 dashed center path, gap 1; :1 row 8 + 5 + 8 + 5 = 26; :2 four arcs join into a small circle, 2π; :3 paint roller, 2 wide, path tagged 26 + 2π at the line's end;
  :4 zoom on one bend: center arc splits the wedge, outer half tinted "more", inner half "less"; :5 (26 + 2π) × 2 = 52 + 4π; :6 pill.
- traps:0 A; :1 B; :2 C; :3–4 E (see below). Red cards, small true-scale figure beside them.
- variant:0 new figure, labels 3, 7, 4; :1 goal pill. try2:0 pause.
- variant-answer:0 width 6, sides 22; :1 22 × 6 = 132; :2 quarters join into one circle, then 36π; :3 strips + circle; :4 reveal.
- recap:0 strips, then wedges glow; :1 wedges snap into a circle; :2 sign-off "See you on the next lap!".

## Traps
- A 26 + π: the track drawn only 1 wide everywhere. - B 52 + π: corner circle of radius 1.
- C 52 + 2π: only half of the corner circle. - E 104 + 4π: a strip on both sides of each edge.

## Thumb
Chip "AMC 8 Practice", hook "Follow That Coin". Off-scale rectangle with the coin on its top side and a motion arrow, labels 8, 5 and 1.
No center path, no strips, no wedges, no numbers besides the labels.
