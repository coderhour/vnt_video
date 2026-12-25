# 2026-12-24-bottom-triangle-doubles-top (amc_practice_amc8_mock_test_template:c2-363)
**Answer:** 1/3, choice A (index 0). **Variant** (10 by 8, more than three times): 1/4.

**Prompt (verbatim):** Rectangle \(ABCD\) has \(AB = 8\) and \(BC = 6\). A point \(P\) is chosen at random inside it, as shown. What is the probability that the area of triangle \(ABP\) is more than twice the area of triangle \(CDP\)?
**Choices:** A 1/3, B 1/2, C 2/3, D 3/4, E 5/6

**Nearest video:** 2026-12-15-closest-corner (NEAR: other problem); all scenes are new.
Colours: main shape outline #333, green #0cc281, violet #7b61ff, amber #f5a524, traps red #ef4343. Px, y down. Fractions as \\dfrac. Line numbers start at 0 in each scene.
ABP green, CDP violet, winning strip green at 25%.

## Figures (A bottom-left, B bottom-right, C top-right, D top-left)
- **Main, 90 px a unit:** A (160,780), B (880,780), C (880,240), D (160,240). P starts at (610,564), as in the bank figure. The sides are to scale; no line or height is
  drawn before the pause, and P must not rest at y = 420 (that is the boundary).
- **Variant, 66 px a unit:** A (160,780), B (820,780), C (820,252), D (160,252), P (420,600). Boundary y = 384.

## Not on screen before
- h > 4: sol1:6. The line y = 420 and the strip: sol1-answer:0 / :1. 1/3 (beyond its place in the choice row) or choice A lit: sol1-answer:3 (2/6 = ? on :2).
- Variant line: variant-sol:1. 1/4: variant-sol:3 (2/8 = ? on :2).

## Scenes
- intro:0 a dot drops into the rectangle, four lines to the corners, bottom and top triangles tint.
- question:0 title card; :1 8 and 6; :2 P and the four lines; :3 "ABP > 2 × CDP" chip; :4 choices pulse in order; :5 name line.
- asked:0 ABP then CDP pulse; :1 ghost dots scatter evenly (seeded), "winning area / whole area". try1:0 pause card, 5 s.
- sol1:0 vertical line through P, h below and 6 - h above; :1 ABP = 8h/2 = 4h; :2 CDP = 4(6 - h); :3 the 4 in both glows, areas become the two height bars;
  :4 h > 2(6 - h) = 12 - 2h; :5 + 2h on both sides; :6 3h > 12, h > 4.
- sol1-answer:0 line at height 4 (y = 420), P slides left and right above it; :1 strip y 240 to 420 fills, "2" beside it, 6 for the whole; :2 2/6 = ?; :3 reveal 1/3, badge A (strong beat).
- sol2:0 clear, P moves, a bar ABP + CDP keeps its length; :1 bases 8 and 8, heights sum to 6; :2 8 × 6 ÷ 2 = 24; :3 the bar cut into three equal shares, 2 green and 1 violet;
  :4 8, 16, P at height 4; :5 P rises, green grows, violet shrinks, strip fills, 1/3.
- traps:0 top half red, P just above the middle, areas nearly equal; :1 strip below y = 420 red, 2/3; :2 3/4 and 5/6 chips; :3 a strip from the top grows past the middle line y = 510;
  :4 P below the middle, ABP smaller.
- variant:0 new rectangle 10 by 8 with P; :1 "ABP > 3 × CDP". No choices. try2:0 pause, 5 s.
- variant-sol:0 height bar in four equal shares, 3 and 1; :1 each share 2, line at height 6; :2 strip 2 tall of 8, 2/8 = ?; :3 reveal 1/4; :4 the base 10 fades.
- recap:0 two equal bases, two height bars; :1 line at "exactly twice", strip above it; :2 SignOff "Keep exploring!".

## Traps
- B 1/2: ABP just bigger, not twice (bank note). C 2/3: the losing strip below the line.
- D 3/4, E 5/6: no natural slip; more than half would include points below the middle, where ABP is the smaller triangle.

**Thumb:** chip "AMC 8 Practice", hook "Where can P land?" (last word red), main figure with 8, 6 and P at (610,564), both triangles tinted. No line, no strip, no heights.
