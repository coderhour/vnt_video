# Build brief: 2026-12-28-stick-six-pieces-over-one

Question `amc_practice_amc10_counting_template:c1-979` (level 4). Answer **C = 1/6** (index 2). Variant (stick of 8, every piece still > 1) answer **13/64**.
Parent (TWIN): `2026-12-21-stick-triangle-tenth` (stick of 1, every piece >= 1/10). Same scenes, plane, stick, colours. **All coordinates change**: real lengths 0 to 6, not fractions.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px (`\\dfrac`),
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A stick of length \(6\) is cut at two points chosen independently and uniformly at random along it, making three pieces. What is the probability that every piece is longer than \(1\) and the three pieces are the side lengths of a triangle?"
Choices: A \(\frac{1}{12}\), B \(\frac{1}{9}\), C \(\frac{1}{6}\), D \(\frac{1}{4}\), E \(\frac{1}{3}\).

## What differs from the parent
- Stick 6, walls at 1, "too long" at 3; the rule is "longer than 1" (strict), never ">= 1". The question says "cut", not "broken" (only sol2 L4 says "plain broken stick").
- The two rules alone are EQUALLY likely here (1/4 each). Parent: 49/100 against 1/4. The hook asks "or a tie?", paid off in sol2 L9.
- Shares are counted in 36ths (variant: 64ths). Trap stories A, B, D, E are all new; the parent's "wrong wall" picture is not used.
- Variant answer has no second way. Parent numbers to grep for: 1/10, 7/10, 49/100, 9/100, 22/100, 11/50, 37/100, 3/20, 1/5, 13/100.

## Figure (maths plane, y UP)
- Suggested origin at screen (260, 800), 1 unit = 113 px, so (6, 6) is at (938, 122). Ticks 0 to 6. Right panel x 1000 to 1880 for the stick, rules and sums.
- Big triangle: (0,0), (0,6), (6,6), the half of the square above y = x.
- Stick: pieces left = green `#0cc281`, middle = purple `#7b61ff`, right = orange; the matching walls keep those colours. Example cuts x = 1.4, y = 3.9 (pieces 1.4, 2.5, 2.1; inside the answer region).
- Shrunk copy: (1,2), (1,5), (4,5). Its red corners: left too long (3,4), (3,5), (4,5); middle (1,4), (1,5), (2,5); right (1,2), (1,3), (2,3).
- Middle triangle: (0,3), (3,3), (3,6). Its tiny corners: left (0,3), (1,3), (1,4); middle (2,3), (3,3), (3,4); right (2,5), (3,5), (3,6).
- Final green hexagon, the same in both solutions: (1,3), (2,3), (3,4), (3,5), (2,5), (1,4).
- Optional faint lattice (x = k, y = k, y - x = k) splits the big triangle into 36 equal small triangles: copy 9, each corner 1, hexagon 6. Show it from sol1-cut L3 at the earliest.
- Walls slide in from their own side. Dots on a wall have no area, so strict or not doesn't matter (don't write ">=" for rule 1).

## Not on screen too early
- 1/6 or a tick on C: not as a result before sol1-cut L7 (plain choice chips are fine). 6/36 not before L7; L6 shows `9 - 3 = 6`.
- Copy = 1/4 not before sol1-shrink L6; 1/36 not before sol1-cut L3; triangle rule = 1/4 not before sol2 L3. Hook cards show "?" only; "tie" is not confirmed before sol2 L9.
- No walls, lattice, triangle plane or "< 3" before the pause, except "< 3" in `asked` L1-L2.
- Variant: 5 not before variant-answer L0, 25/64 not before L1, 4/64 not before L3, 13/64 not before L4.

## Scenes
- **intro**: frame 0 the stick, labelled 6, with two cut marks. L0 the pieces drift apart. L1 cards "Triangle?", "Every piece > 1?", "Tie?", each with "?"; pulse on "Guess now!" at "tie" (on screen only; lines shortened in review).
- **question**: L0 full question card and stick, up by frame 240 with the choices. L1 mark "longer than 1" and "triangle". L2 choice row. L3 nothing new.
- **asked**: L0 one piece laid against the other two end to end. L1 `piece < 6 - piece`, then `piece < 3`. L2 rule card `1 < each piece < 3`, pinned until the end of sol2.
- **try1**: question, choices, stick, countdown.
- **sol1-setup**: L0 marks x and y on the stick. L1 6 by 6 square, one dot linked to the marks. L2 diagonal y = x, bottom half folds onto the top and fades. L3 labels x, y - x, 6 - y; the big triangle glows.
- **sol1-shrink**: L0 "Rule 1: every piece > 1". L1 green wall x = 1. L2 orange wall y = 5, `6 - y > 1`, `y < 5`. L3 purple wall y = x + 1. L4 outline the copy, parallel marks on each wall and side.
  L5 bracket on the copy's top side from x = 1 to 4 "3", bracket on the big top side "6". L6 `(1/2)^2 = 1/4`.
- **sol1-cut**: L0 "Rule 2: every piece < 3". L1 line x = 3, left corner red. L2 bracket 3 to 4 "1". L3 `(1/6)^2 = 1/36`. L4 the other two corners red, each 1/36.
  L5 stick 3 + 3 fills all 6, third piece 0. L6 `1/4 = 9/36`, `9 - 3 = 6`, corners lift off. L7 `6/36 = 1/6`, badge C, hexagon glows.
- **sol2**: L0 fresh big triangle, no walls. L1 lines x = 3 and y = 3. L2 line y = x + 3, middle triangle green, midpoints (0,3), (3,3), (3,6) dotted. L3 `(1/2)^2 = 1/4`. L4 tag "famous answer", then "trim pieces of 1 or less".
  L5 wall x = 1 cuts the tiny left corner. L6 bracket "1 of 6", `1/36`, then the other two corners. L7 stick 1 + 1 + 4, the 4 in red. L8 `9/36 - 3/36 = 6/36 = 1/6`, hexagon.
  L9 hook cards return: Triangle 1/4, Every piece > 1 1/4, "Tie!" lights up. L10 tag "already know 1/4".
- **traps**: L0 card D: copy and middle triangle side by side, 1/4 under each. L1-L2 card A: only the three red corners lit, `3/36`. L3 card E: `9/36 + 3/36 = 12/36`, the plus sign struck.
  L4 card B: number line gap 1 to 3 = 2, `(2/6)^2 = 4/36`. L5 a side-2 triangle (4 small triangles) next to the hexagon (6).
- **variant**: L0 stick labelled 8, "every piece > 1". L1 "and a triangle". No plane. **try2**: same card, countdown.
- **variant-answer**: plane 0 to 8 (1 unit = 85 px). L0 copy (1,2), (1,7), (6,7), top side 1 to 6 = "5". L1 `(5/8)^2 = 25/64`. L2 line x = 4, corner (4,5), (4,7), (6,7), bracket 4 to 6 "2".
  L3 `(2/8)^2 = 4/64`, the other corners (1,5), (1,7), (3,7) and (1,2), (1,4), (3,4), `3 x 4 = 12`. L4 `25 - 12 = 13`, badge `13/64`.
- **recap**: L0 stick, dot, big triangle. L1 copy with three red corners. L2 "side x k, area x k^2". L3 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 1/12: keeps only the cut-off corners (3/36) · B 1/9: (2/6)^2, a side-2 triangle instead of the hexagon · D 1/4: only one rule, either one · E 1/3: adds the corners (12/36).

## Thumb
Title: "Stick of 6, Two Random Cuts: Triangle? | AMC 10 Probability". Chip "AMC 10 Practice", hook **"Long Enough?"** ("Enough?" red).
Figure: the stick in three coloured pieces with scissors at the two gaps, a short ruler block of length 1 under it. No plane, no chances, no choices.

## As built
- Scenes follow the plan above. Differences: sol1-cut L6-L7 fade the L1-L3 equations out so the `1/4 = 9/36`, `9 - 3 = 6`, `6/36 = 1/6` rows fit; traps order is D, A, E, B (as narrated) with D as two mini triangles in the panel; the question's choices fade in from line 1 (frame ~200) so they are up by frame 240.
- Reveals are keyed to `words.json` (`wf` throws on a missing phrase). Thumb: "Long Enough?" over the cut stick with scissors and a ruler block of length 1.
