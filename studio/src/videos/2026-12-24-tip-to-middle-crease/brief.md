# Builder brief: 2026-12-24-tip-to-middle-crease
Question `amc_practice_amc8_geometry_template:c1-518` (AMC 8, level 4). Answer **6** (index 2, 3rd choice). Variant answer **50**.
NEAR (`2026-11-17-fold-rectangle-a-to-c` folds a rectangle, another problem); nothing reused but stock lines. The bank has no figure: draw this one. App-first (`"mp4": "pending"`).

## Prompt (verbatim)
A paper equilateral triangle \(ABC\) has side length \(12\). It is folded along a straight line so that corner \(A\) lands exactly on the midpoint of side \(BC\). How long is the fold line, from one side of the triangle to the other?
Choices: 3, 4, 6, 8, 12.

## Figure (side = 1, y UP, scale by about 800 px)
A (0.5, 0.866), B (0, 0), C (1, 0), M (0.5, 0). Crease P (0.25, 0.433), Q (0.75, 0.433).
**Before the pause the crease is NOT drawn at its place** (its length against the side of 12 would give the answer, and an equilateral triangle can't be drawn off-scale honestly). Show only the paper, M, and a curved dashed arrow from A to M, plus a loose chip "crease = ?". In the intro the tip only starts to bend: a 20° curl of the top 10%, no full fold, no crease line.
Crease dashed purple #7b61ff; flap light green; label 12 on side AB only.

## Must not be on screen early
- P, Q, the crease and the finished flap before `sol1` line 0. **6 nowhere (except the choice row) before `sol1b` line 5**, so never label BM, MC, AP or PB with a number earlier.
- The four small triangles only from `sol2` line 0. 50 not before `variant-answer` line 4; no 10 in the variant before `variant-answer` line 0.

## Scenes
- **intro**: triangle from frame 0, tip curls, "?".
- **question**: line 1 "12" and tick marks on all sides; line 2 M pops with equal ticks on BM and MC, arrow A → M; line 3 chip "crease = ?"; line 4 choice row, each pops as spoken.
- **asked**: line 0 M pulses; line 1 chip "crease = ?" pulses.
- **try1**: `<Countdown seconds={5}>`, figure + question + choices.
- **sol1** (chapter): line 0 the tip folds down for real, A onto M, crease appears; equal ticks on the two halves of AM; line 1 square corner at crease × AM; line 2 left and right halves swap once (mirror flip about AM), square corner at M; line 3 parallel arrows on the crease and BC.
- **sol1b**: line 0 letters P, Q; line 1 triangle APQ amber; line 2 height bracket: two equal halves of AM; line 3 PQ copy slides down onto BC and fits twice; line 4 "12 ÷ 2"; line 5 green 6 on PQ, chime at END.
- **sol2** (chapter): fresh triangle; line 0 three midpoint dots, joined; line 1 one corner piece: 6, 6, 60°, then third side 6; line 2 the four triangles in four soft colours; line 3 top one flips down over PQ onto the middle one; line 4 A lands on M, "crease = 6"; line 5 tip card "midpoint to midpoint = half the third side".
- **traps** (chapter), red cards with a ghost crease at the wrong height: 12 = the bottom side itself; 8 = 2/3 of the way down; 4 = 1/3 of the way down; 3 = "12 ÷ 2 ÷ 2". Line 4: true crease halfway between A and M.
- **variant** (chapter): same triangle, label 20; line 1 folded shape shown as a blob outline "4 sides, ? around" (no lengths). **try2**: Countdown 5.
- **variant-answer**: folded trapezoid PBCQ with the flap inside; line 0 top 10; line 1 slanted sides 10, 10; line 2 bottom 20; line 3 "10 + 10 + 10 + 20"; line 4 green 50, chime.
- **recap**: line 0 fold replay; line 1 "halfway down → half as long"; line 2 `SignOff` text "Until next time!".

## Thumb
Hook "Where Does It Bend?" (chip "AMC 8 Practice"). Figure: triangle with 12, M, and the arrow A → M. No crease line, no 6, no small triangles.
