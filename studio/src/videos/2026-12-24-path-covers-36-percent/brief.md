# 2026-12-24-path-covers-36-percent (amc_practice_amc8_mock_test_template:c2-032)
**Answer:** 20, choice D (index 3). **Variant** (path 3 m wide, covers 64%): 15 meters.
**Prompt (verbatim):** A square garden has a path 2 meters wide running along the inside of all four edges. The path covers \(36\%\) of the garden's area. What is the side length of the garden, in meters?
**Choices:** A 10, B 12, C 16, D 20, E 25. No bank figure.
**Nearest video (NEAR):** 2026-11-29-garden-path-equal (path OUTSIDE a rectangle, equal areas): only the look of the path can be reused.
Lines are scene:line, counted from 0. `captions` in narration.json carries every formula as it should look on screen. Shown == said: no extra numbers.

## Geometry (path sand #f3d9a4, lawn pale green, garden edge dark)
- **Before the pause OFF-scale:** garden 560 px square, path 90 px wide, labels "2 m" on the path and "36%" on it, "?" on the side, chip
  "Not to scale". verify.py: the 2 m label used as a ruler reads about 12, not 20; the drawn share is not 36%. Keep the proportions.
- True scale from sol1-lawn:0: garden 600 px square = 20 m, path 60 px, lawn 480 px. A 10 by 10 grid cell is 60 px, exactly the path's width.
- **Variant / try2 OFF-scale:** garden 560 px, path 70 px, labels "3 m", "64%". True scale from variant-answer:0: 600 px = 15 m, path 120 px, lawn 360 px.

## Not on screen early
- Before sol1-lawn:1: no 64%. Before sol1-lawn:4: no 8/10 on the lawn's side. No grid before sol2:0.
- 20 as a length and the tick on D only at sol1-side:5. 16 as the lawn's side only in traps:3.
- Variant: 36% from variant-answer:0, 15 only at :5.

## Scenes
- intro:0 garden from above, a dot walks once around the path, "?" on the side.
- question:0 card + choice row; :1 all four edges of the path glow; :2 labels 2 m and 36%; :3 side bracket "?", then chips in order.
- asked:0 the inner square lights up, tag "lawn"; :1 path labels pulse, then the garden's side. try1:0 pause, countdown 5.
- sol1-lawn:0 path fades, lawn stays; :1 100% − 36% = 64% on the lawn; :2 "side × side" on the lawn, "? × ? = 64%"; :3 8/10 × 8/10 = 64/100;
  :4 "8/10" on the lawn's side, garden's side marked in tenths.
- sol1-side:0 the two end tenths of the side glow, "2/10"; :1 a dot walks straight across, path crossings flash; :2 2 + 2 = 4 m;
  :3 2/10 → 4 m, 1/10 → 2 m; :4 ten tenths, "10 × 2 m ="; :5 reveal, D green, chime at line end.
- sol2:0 10 by 10 grid drops onto the garden; :1 100 squares, 1% each; :2 outer ring coloured, 8 by 8 block, 64; :3 100 − 64 = 36;
  :4 ring grows, shrinks and snaps onto the path; :5 one cell "2 m"; :6 ten cells in a row; :7 pill.
- traps:0 A; :1–2 B; :3 C; :4–5 E.
- variant:0 new garden; :1 labels 3 m, 64%; :2 "?" on the side. try2:0 pause.
- variant-answer:0 100% − 64% = 36% on the lawn; :1 6/10 × 6/10 = 36/100; :2 4/10 = 3 + 3 = 6 m; :3 2/10 = 3 m; :4 five double tenths, "5 × 3 m ="; :5 reveal.
- recap:0 lawn area → lawn side; :1 both path crossings flash; :2 sign-off "Happy planting!".

## Traps
- A 10: only 2 m of path across, so 2/10 = 2 m (bank note). - B 12: 64% read as 64 square meters, 8 + 4. - C 16: the lawn's side.
- E 25: lawn 21 of 25 is 84% of the side, not 80%.

## Thumb
Chip "AMC 8 Practice", hook "How Big Is It?" (last two words red; not "How Wide?": the path's width is given). The off-scale garden, labels "2 m" and "36%", "?" bracket on the whole side.
No grid, no lawn label, no 64%, no choice row.

## As built
Small layout (figure left 360 px, path 58 px main / 45 px variant, "Not to scale" chip) for question, asked, try1, variant, try2; the intro garden is 560 / 90 with the same chip.
asked = question card + choice row + two fact panels + goal panel. True-scale 600 px garden (right-hand tenths bracket, rows at x 920) for sol1, sol2, variant-answer; "Drawn to scale" chip in sol1-lawn (y 730) and variant-answer.
Traps: figure left (420 px, p 42), choice row with struck chips on top, rows at x 800; for E the garden is redrawn as 25 m (p 33.6) with "21 m" and "25 m". Recap: figure + two chips, then "path takes its width from both sides".
The Thumb shows "2 m", "36%" and "?" on an off-scale garden (440 / 72). verify.py reads all these sizes from Composition.tsx.
