# 2026-12-24-hexagon-every-other-side (amc_practice_amc8_mixed_template:c1-715)
**Answer:** 24, choice B (index 1). **Variant** (triangle 27, find the hexagon): 72.
**Prompt (verbatim):** A regular hexagon has area \(64\). The midpoints of every other side are joined to form the shaded triangle. What is the area of the triangle?
**Choices:** A 16, B 24, C 28, D 32, E 48.
**Parent:** none (NEAR). New scenes. Lines below are scene:line, counted from 0. Formulas are in `captions`.

## Geometry (as the bank figure: flat top and bottom sides, shaded triangle pointing DOWN)
- Unit h = one little side = half a hexagon side; h = 150 px, row height k = h·√3/2 = 129.9 px. Centre (0,0), y down.
- Hexagon corners: (±2h, 0), (±h, −2k), (±h, 2k).
- Shaded triangle: (−1.5h, −k), (1.5h, −k), (0, 2k): midpoints of the upper-left, upper-right and bottom sides.
- Little triangles: rows of height k between y = −2k and 2k, sides h, in all six big triangles, 6 × 4 pieces. Shaded rows from the bottom tip: 1, 3, 5.
- White parts: 3, five pieces each (one on top, two at the lower sides).
- Tick marks on the half sides as in the bank figure (off once the hexagon is cut). The hexagon is regular, so its shape can't be changed and no lengths are labelled:
  nothing to measure off with. Only "area 64" is written.

## Not on screen early
- Before sol1-cut: no cuts, no centre. Never write the hexagon's total number of little pieces before sol1-groups:4: it equals the answer!
  Show "6 × 4 pieces" and "8 × 3 pieces" without the product. No bare "24" before then (choice chips excepted).
- Variant: 72 only from variant-answer:2 (:1 shows 8 × 9 = ?).

## Scenes
- intro:0 the pen walks round the hexagon marking every other midpoint, joins them, shades. question:0 name line; :1 area 64; :2 midpoints glow; :3 goal; :4 choices.
- asked:0 equal sides and angles tick; :1 shaded part pulses. try1:0 pause.
- sol1-cut:0 centre to the six corners; :1 one big triangle lifts, its midpoints; :2 four little pieces, copied to all six; :3 "6 × 4 pieces".
- sol1-count:0 shaded triangle outlined over the cuts; :1 cursor at the bottom tip; :2 rows light up 1, 3, 5, counter 9.
- sol1-groups:0 the 9 pieces take three colours, 3 pieces each: a pinwheel of three equal trapezoids, one at each corner (NOT the rows, which are 1, 3, 5); :1 "6 × 4 = 8 × 3" as arrays of pieces regrouping, 8 group chips;
  :2 64 ÷ 8 = 8 on each chip; :3 the 8s of three chips move into the triangle's three trapezoids, 3 × 8 = ?; :4 reveal, B turns green.
- sol2: both shapes side by side at one scale, right of the hexagon; equations under each. :0 one of the six big triangles, side = 2 little sides; :1 triangle side = 3, "3/2"; :2 (3/2)² = 9/4, shaded beside one big triangle; :3 64 ÷ 6 = 64/6 = 32/3 on that big triangle; :4 9/4 × 32/3 = 24, check.
- traps: choice row on top; from :1 the triangle in 3 colours on the left, the hexagon's 8 groups of 8 as cells on the right. :0 D, triangle on every other CORNER beside ours; :1 A, 2 chips of 8; :2 C, 3½ chips; :3 E, 6 chips of 8; :4 white parts counted 5 + 5 + 5, five chips.
- variant:0 new hexagon, triangle labelled 27; :1 "hexagon = ?". try2:0 pause.
- variant-answer:0 27 ÷ 3 = 9; :1 8 × 9 = ?; :2 reveal. recap:0 both shapes cut; :1 3/8; :2 sign-off "See you there!".

## Timing notes
- words.json puts "or forty-eight" (question:4) on one frame; 48 starts about 8 frames later (waveform), so its pulse has a fixed +8.
- sol2: "3/2 times as long" stays until "as tall", then × 3/2 joins the same 3/2. Recap: the 3 steps stay until "triangle" (recap:1).
- Twenty-seven (variant-answer:0) starts 6 frames before its cue: fixed -6.

## Traps
- A 16: a quarter of the hexagon (bank note). - C 28: no natural slip; 3½ groups, not a whole number of pieces.
- D 32: half the hexagon, the triangle on every other corner. - E 48: double; the white parts are too big for it.

## Thumb
Chip "AMC 8 Practice", hook "What's the Share?" (last word red). Figure: hexagon with the shaded triangle and "64" beside the hexagon.
No cuts, no centre, no big corner triangle, no answer.
