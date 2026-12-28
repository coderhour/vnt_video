# Build brief: 2026-12-28-six-ladybugs-around-center

Question `amc_practice_amc10_mixed_template:c2-021` (level 5). Answer **E = 13/16** (index 4). Variant (eight points, octagon) answer **15/16** (not a choice).
Parent: `2026-11-30-three-points-wide-angle` (same circle, leader argument and gap picture). Also useful: `2026-10-30-polygon-center`
(one side and its empty arc, hit / miss tags; there the points are the corners of a 13-gon, here they land anywhere).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px
(`\dfrac`), badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Six points are chosen independently and uniformly at random on a circle. What is the probability that the center of the circle lies inside the hexagon whose vertices are the six points?"
Choices: A \(\dfrac{3}{16}\), B \(\dfrac12\), C \(\dfrac{11}{16}\), D \(\dfrac34\), E \(\dfrac{13}{16}\).

## What differs from the parent (check for leftovers)
- Six points, one HALF of the circle, factor 1/2 five times. No angles, no degrees, no thirds, no 1/9 or 1/3, no towels or pool, no points A, B, C
  (letters are only for the choices; the leader is "the green point").
- The parent stops at the crowd's probability. Here the crowd is the MISS, so there is a last step: 1 - 3/16.
- Solution 2 is new: six lines and coin flips, not the parent's unit square.

## Figure
A point at turn t (clockwise from the top) sits at `(cx + R sin(2 pi t), cy - R cos(2 pi t))`. Main circle: centre (560, 450), R = 300; right panel x 1000-1880.
Center dot r = 10, always visible. Points r ~ 16. The hexagon always joins the points in order around the circle, never crossing itself. Sets (all checked in verify.py):
- HIT `0.03 0.12 0.30 0.52 0.66 0.90` (biggest gap 0.24, center well inside)
- MISS `0.05 0.11 0.20 0.27 0.36 0.44` (empty arc 0.61, from 0.44 clockwise to 0.05; that side passes about 100 px from the center)
- CROWD `0.00 0.07 0.16 0.24 0.33 0.41` (leader = 0.00, green, at the top; its half = the right half, t 0 to 0.5)
- LINES for solution 2: `0.03 0.12 0.20 0.29 0.37 0.46`, each with its other end at +0.5 (12 ends)
- FLIP_HIT `0.03 0.62 0.20 0.79 0.37 0.96`, FLIP_MISS `0.20 0.29 0.37 0.46 0.53 0.62` (six ends in a row). One end per line in both.
- OCT (variant, a hit) `0.02 0.13 0.25 0.34 0.49 0.61 0.78 0.90`
Never tween points along the circle between sets: cut or re-drop. Never write gap sizes on screen.
Colours: hit green `#21c45d`, miss red `#ef4343`, leader and its half primary `#0cc281`, other points violet `#7b61ff`, big empty arc grey dashed.

## Not on screen too early
- Before the pause: no half circle, no arcs, no word "miss" (use "inside" / "left out"), no fractions except the choices.
- 1/32 not before sol1-leader L4. `6 x 1/32` not before L8, without its value. 3/16 as a result not before sol1-answer L0.
- 13/16 as a result, or a tick on E, not before sol1-answer L3 (L2 shows `16/16 - 3/16 = ?`).
- 12 not before sol2 L6, 52 not before L7.
- 1/128 not before variant-answer L1, 1/16 not before L2, 15/16 not before L4 (L3 shows `1 - 1/16 = ?`). No hint in variant / try2.

## Scenes
- **intro**: a hula hoop (the main circle, thick coloured stroke) from frame 0. L0 six ladybugs drop on at HIT. L1 the hexagon draws itself, the center dot pulses with "?".
- **question**: card and choices up on L0; the hoop becomes a plain circle with HIT. L2 marks "independently and uniformly at random". L3 marks "center ... inside the hexagon". L4-L5 choices pulse as read.
- **asked**: L0 HIT, sides drawn one after another clockwise. L1 HIT with "inside", then cut to MISS with "left out", then a goal pill "P(center inside) = ?".
- **try1**: pause card with question and choices.
- **sol1-half**: L0 MISS, tag "miss". L1 cut to HIT: one side (0.30 to 0.52) and its empty arc glow together. L2 that arc green, "less than half", center on the inner side.
  L3 MISS: side 0.44 to 0.05 and its arc red, "more than half", center on the far side of that side. L4 shade a half circle holding all six points (t 0 to 0.5), pill "miss = all 6 in one half".
  L5 small inset: two points exactly opposite, their side passing through the center, tag "chance 0".
- **sol1-leader**: L0 row `P(all 6 in one half) = ?`. L1 CROWD; an arrow comes clockwise across the empty side and meets the leader first, "leader" tag.
  L2 only the green point at the top, its half (right side) shaded. L3 one point drops at 0.07 with `1/2`; the row then gets 5 empty slots. L4 the other four drop, one `1/2` each: `1/2 x 1/2 x 1/2 x 1/2 x 1/2 = 1/32`.
  L5 six mini circles (CROWD's points re-dropped, a different one of six coloured points first each time). L6 CROWD with the big empty arc grey dashed. L7 the arrow follows that arc and lands on the leader only, "exactly one leader".
  L8 each mini circle gets a tag `1/32`, row `6 x 1/32`.
- **sol1-answer**: L0 `6/32 = 3/16`, tag "miss". L1 a bar of 16 equal cells, 3 of them red. L2 `16/16 - 3/16 = ?`. L3 `= 13/16`, 13 cells green, choice E ticked. The one strong motion beat.
- **sol2**: L0 LINES drawn through the center, no points yet. L1 one line: both ends glow, a coin flips, the point lands on one end. L2 the same line, both ends tagged "equally likely".
  L3 all six coins land on FLIP_HIT, then `2 x 2 x 2 x 2 x 2 x 2 = 2^6 = 64`. L4 FLIP_MISS with a half shaded (t 0.16 to 0.66), tag "miss". L5 the six ends in that half light up in a row, one per line.
  L6 the row of six steps round one end at a time (never smoothly), counter to 12, "12 misses". L7 `64 - 12 = 52`. L8 `52/64 = 13/16`, then the lines jump to another random set, same count. L9 chip "opposite twins? flip coins".
- **traps**: cards in the order read. L0 A. L1-L2 C with a five-point circle, `5 x 1/16 = 5/16`, `1 - 5/16 = 11/16`. L3 B `4 x 1/8 = 1/2`, `1 - 1/2 = 1/2`. L4 D with a triangle that misses the center, `3 x 1/4 = 3/4`.
  L5 checklist: "how many points?", "hit or miss?".
- **variant**: OCT drops, the octagon draws itself, center dot with "?". **variant-answer**: L0 "miss = all 8 in one half". L1 seven slots of `1/2`, `= 1/128`. L2 `8 x 1/128 = 8/128 = 1/16`. L3 `1 - 1/16 = ?`. L4 `= 15/16`.
- **recap**: L0 CROWD with its leader tag. L1 `n points: miss = n x (chance one point leads)` as words and picture. L2 `<SignOff text="Try the variant again!" />`.

## Traps in one line each
A 3/16: the miss, not taken away from 1 · B 1/2: four points, `1 - 4 x 1/8` · C 11/16: five points, `1 - 5 x 1/16` · D 3/4: a random triangle's miss, `3 x 1/4`.
The bank explains A and C; B and D are "what you'd get" stories (exact values checked in verify.py).

## Thumb
Chip "AMC 10 Practice", hook **"Trapped Inside?"** ("Inside?" red). Figure: the hula hoop with six ladybugs at HIT, the hexagon, a big center dot with "?". No half circle, no fraction.
Title: "Do 6 Random Points Surround the Center? | AMC 10 Probability" (no shared key word).

## As built
Composition.tsx follows the scenes above (words.json cues, throws on a missing phrase). Differences: main circle cx 560 cy 470 R 290; pauses show the figure (R 210) between the countdown and the card; choices on screen from frame 120 of `question`; traps cards hold two equations side by side for C and B; the 12-end window in sol2 steps one end per 6 frames.
