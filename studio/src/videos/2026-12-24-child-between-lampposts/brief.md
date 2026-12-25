# 2026-12-24-child-between-lampposts (amc_practice_amc8_mixed_template:c1-958)
**Answer:** 12, choice C (index 2), from every spot between the posts. **Variant** (20 ft posts, 60 ft apart, Leo 4 ft): 15 feet.
**Prompt (verbatim):** Two lampposts, each \(8\) m tall, stand \(36\) m apart. A child \(2\) m tall stands somewhere between them, so each lamp makes one shadow of the child on the ground, as shown. What is the total length of the two shadows, in meters?
**Choices:** A 6, B 9, C 12, D 18, E 24.
**Parent (TWIN):** 2026-11-29-two-lamps-shadows (20 ft lamps, 30 ft apart, Ava at a KNOWN spot, 10 ft). Reuse its posts, rays, shadows and dashed line.
Changes: the spot is unknown (no distance label at all), its one-third idea is now solution 1, meters. Lines are scene:line, counted from 0. `captions` in narration.json carries every formula as it should look on screen. Shown == said: no extra numbers.

## Geometry (origin = left post's base, x right, y up)
- **Before the pause OFF-scale** (parent's proportions; the bank SVG is to scale, don't use it): posts at x = 0 and 900, 620 tall; child at
  x = 330, 100 tall. Left lamp's shadow [330, 393.5], right lamp's shadow [220.4, 330]. Labels 8 m, 8 m, 2 m, 36 m; chip "Not to scale".
  verify.py: every label used as a ruler reads about 7 or less. Keep the proportions.
- True scale from sol1-left:0, 28 px per meter: posts 224 tall, 1008 apart, child 56 tall at 12 m (x = 336); shadow tips at 16 m and 4 m.
  Zoom ×1.8 on the left lamp's triangles in sol1-left. The left lamp's shadow points RIGHT, the right lamp's points LEFT. Rays pass exactly
  through the top of the child's head to the shadow's tip.
- sol2: child at 18 m, shadow tips at 24 m and 12 m.
- **Variant / try2 OFF-scale:** gap 900, posts 620, child 170 at x = 400. True scale from variant-answer:0, 16 px per foot, Leo at 24 ft (shadows 6 and 9 ft,
  but don't label them).

## Not on screen early
- Before sol1-left:2: no dashed line, no 6. Before sol1-left:5: no 1/3. Never a number for the child's distance in sol1 (it isn't given).
- 12 as a total and the tick on C only at sol1-total:3. Don't label the true-scale shadows (4 and 8) at all.
- Variant: 16 from variant-answer:0, 1/4 from :1, 15 only at :4.

## Scenes
- intro:0 off-scale figure, both rays glow on, both shadows darken, "?" on each.
- question:0 card + choice row; :1 labels 8 m, 8 m, 36 m; :2 label 2 m, child sways left and right a little; :3 shadow braces pulse, then chips in order.
- asked:0 arrows on the shadows, opposite ways; :1 child slides between the posts, rays and shadows follow. try1:0 pause, countdown 5.
- sol1-left:0 right lamp dims; :1 ray draws from the lamp over the head to the ground; :2 dashed line at head height; :3 upper triangle, 8 − 2 = 6;
  :4 its width "distance to the lamp"; :5 shadow triangle, height 2, "2 = 1/3 of 6"; :6 right angles and equal angles along the ray marked;
  :7 "shadow = 1/3 of distance".
- sol1-total:0 same on the right, purple; :1 the two distances join into one bar, 36 m; :2 the bar splits in thirds, "1/3 of 36 ="; :3 reveal, C green.
- sol2:0 child walks to the middle; :1 18 and 18, shadow x; :2 big triangle, 8 and 18 + x; :3 x = 1/4 of (18 + x); :4 4x = 18 + x, 3x = 18;
  :5 x = 6, 6 + 6 = 12; :6 pill, child slides, total bar stays the same length.
- traps:0–1 A; :2–3 B; :4 D; :5–6 E.
- variant:0 posts 20 ft, 60 ft; :1 Leo 4 ft; :2 goal pill. try2:0 pause.
- variant-answer:0 20 − 4 = 16; :1 4 = 1/4 of 16; :2 shadow = 1/4 of distance; :3 distances join, 60; "1/4 of 60 ="; :4 reveal.
- recap:0 one fraction on both shadows; :1 child slides, total bar fixed; :2 sign-off "See you under the next streetlight!".

## Traps
- A 6 = 8 − 2, the height of the lamp above the child's head. - B 9 = 1/4 of 36: 1/4 goes with post-to-tip, not post-to-child.
- D 18 = half the gap (bank note). - E 24 = 12 + 12: a third of the WHOLE gap for each lamp.

## Thumb
Chip "AMC 8 Practice", hook "How Long Together?". The off-scale figure at dusk, both rays and shadows, "?" on each shadow, labels 8 m, 2 m, 36 m.
No dashed line, no fraction, no child in the exact middle, no choice row.
