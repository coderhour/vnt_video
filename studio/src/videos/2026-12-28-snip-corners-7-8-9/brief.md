# Build brief: 2026-12-28-snip-corners-7-8-9

Question `amc_practice_amc10_geometry_template:c5-080` (AMC 10, level 4). Answer **C = √5** (index 2). Variant (sides 9, 10, 11) answer **2√2**.
Parent: `2026-12-15-three-corner-incircles` (sides 13, 20, 21, answer 14/3, variant 7-15-20). Scenes have the same ids and mostly the same drawings.
`narration.json` (56 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, `\dfrac` for fractions, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line.

Prompt (verbatim): "Triangle \(ABC\) has side lengths \(7\), \(8\) and \(9\). For each side, a line parallel to that side is drawn touching the
inscribed circle, cutting off a small triangle at the opposite corner. What is the sum of the radii of the circles inscribed in the three small triangles?"
Choices: A \(\dfrac{\sqrt5}{3}\), B \(\dfrac{\sqrt5}{2}\), C \(\sqrt5\), D \(2\sqrt5\), E \(3\sqrt5\).

## What differs from the parent
- Every number, and the choices: here the average is A (parent B), the whole-perimeter slip is B (parent C). D (diameters) and E (three full-size
  circles) are new stories. The parent's "every circle matches the top one" and "slip, then average" traps do NOT apply.
- No Ophelia, no "whole-number area" hook and no "as promised". The area 12√5 is not whole.
- One figure at TRUE scale throughout (the bank's own figure is to scale), not the parent's off-scale one.
- sol1-radius has the reason for area = radius x half the perimeter (L3-L4). sol2 also gets the other two corners (L5).

## Not on screen too early
- Small circles: not before sol1-scale L4. Until then each tinted corner has a "r = ?" mark.
- 12 and the pieces 5, 4, 3: not before sol1-pieces. 720, 12√5: not before sol1-radius L1 / L2.
- √5 as the answer, or a tick on C: not before sol1-radius L6 (L5 ends on `12√5 / 12 = ?`). Before that √5 is only on the choice cards.
- Variant: 6, 5, 4 not before variant-answer L1; 30√2 not before L4; 2√2 not before L6.

## Figure (true scale, 72 px per unit, y down; printed and checked by verify.py)
A (539, 208) top, B (200, 760) lower left, C (704, 760) lower right. AB = 9, AC = 8, BC = 7. Big circle: center (488, 599), r 161.0.

| corner | across from | scale | cut line | small center | small r | color |
|---|---|---|---|---|---|---|
| top A | 7 | 5/12 | (398, 438)-(608, 438) | (518, 371) | 67.1 | primary `#0cc281` |
| lower left B | 8 | 4/12 | (368, 760)-(313, 576) | (296, 706) | 53.7 | secondary `#7b61ff` |
| lower right C | 9 | 3/12 | (663, 622)-(578, 760) | (650, 720) | 40.2 | amber `#f5a524` |

Tangent pieces from the corners: A 5, B 4, C 3 (each on both sides of its corner). Equations and cards go right of x = 860.
Compute the points from the coordinates in code; the table is for checking. Letters A, B, C may stay on the figure as in the prompt,
but the voice names corners by place, because of "Choice B".

## Scenes
- **intro**: L0 the triangle with 7, 8, 9 is there from frame 0; three cut lines draw one by one and the tinted corners slide out a little, then back.
- **question**: L0 full question card and choice row on the right (up by ~8 s). L1 the big circle, then the three touching lines. L2 each side flashes with its
  parallel cut line, corners tint. L3 "r = ?" in each corner. L4 choices A, B, C pulse as read. L5 D, E.
- **asked**: L0 the three corners glow. L1 `r₁ + r₂ + r₃ = ?`. L2 each cut line's touch point on the big circle, a dot on the side facing its corner.
- **try1**: question card, choices, countdown.
- **sol1-pieces**: L0 from the top corner, two equal tangent segments with tick marks, then the other corners. L1 `7 + 8 + 9 = 24`, then `24 / 2 = 12`; the six
  segments split into two sets of three colors. L2 `12 - 7 = 5` (top), `12 - 8 = 4` (lower left), `12 - 9 = 3` (lower right); labels on the figure.
  L3 `5 + 4 = 9`, `5 + 3 = 8`, `4 + 3 = 7`, each side flashes on its row.
- **sol1-perimeter**: L0 outline the top corner triangle. L1 at each end of the cut line, the piece along the cut and the piece down the side to the
  big circle flash equal. L2 the two cut-line pieces swing onto the sides, filling them down to the touch points; `2 × 5 = 10`. L3 `2 × 4 = 8` (lower left), `2 × 3 = 6` (lower right).
- **sol1-scale**: L0 equal angle marks on the top corner triangle and the big one. L1 `10/24`, `8/24`, `6/24` as three rows. L2 `10 + 8 + 6 = 24`, "scales add to 1".
  L3 a scale tag beside each corner's "r". L4 the small circles draw in; their radii (67.1 + 53.7 + 40.2 = 161.0 px) line up end to end along a big radius. No number.
- **sol1-radius**: L0 `Area = √(12 × 5 × 4 × 3)`, with "half the perimeter" under 12 and "pieces" under 5, 4, 3. L1 `= √720`, next row `720 = 144 × 5`.
  L2 `√144 = 12`, `Area = 12√5`. L3 segments from the big center to A, B, C, and the radius as the height of each of the three triangles.
  L4 `Area = r × 12` (small row above it: `½ × 7 × r + ½ × 8 × r + ½ × 9 × r`). L5 `r₁ + r₂ + r₃ = r = 12√5 / 12 = ?`. L6 `= √5` big green, C ticked, chime.
- **sol2**: L0 side 7 highlighted. L1 dashed height from A to (539, 760); `h = 2 × 12√5 / 7 = 24√5 / 7`. L2 vertical diameter from (488, 760) to (488, 438);
  `2√5 = 14√5 / 7`. L3 bracket on the top triangle's height, y 208 to 438; `24√5/7 - 14√5/7 = 10√5/7`. L4 `10/24 = 5/12`, with a tick next to the piece 5 = 12 - 7.
  L5 `4/12`, `3/12` on the lower corners (heights onto sides 8 and 9, faint), then `5/12 + 4/12 + 3/12 = 1`. L6 cards "one corner: heights", "all three: tangent pieces".
- **traps**: choice row on top, each card turns red on its line. L0 A `√5 ÷ 3`. L1 B `12√5 ÷ 24 = √5/2`. L2 D the three small diameters end to end, `2 × √5`.
  L3 E three copies of the big circle's radius, `√5 + √5 + √5` (draw the radii as bars; full-size circles don't fit in the corners). L4 the real small circles in place, with 5/12, 4/12, 3/12.
- **variant**: new triangle, 60 px per unit: top (540, 194), lower left (200, 760), lower right (740, 760); base 9, right side 10, left side 11. Big circle center (500, 590), r 169.7.
  Cuts: top (404, 421)-(620, 421), lower left (380, 760)-(313, 571), lower right (687, 609)-(596, 760). Tinted corners, "r = ?", no small circles. **try2**: the same card.
- **variant-answer**: L0 `9 + 10 + 11 = 30`, `30 / 2 = 15`. L1 `15 - 9 = 6`, `15 - 10 = 5`, `15 - 11 = 4`. L2 `√(15 × 6 × 5 × 4)`. L3 `= √1800`.
  L4 `1800 = 900 × 2`, `Area = 30√2`. L5 `r₁ + r₂ + r₃ = r = 30√2 / 15 = ?`. L6 `= 2√2` green, chime.
- **recap**: L0 the three corner perimeters 10, 8, 6 merge into 24; "scales add to 1". L1 a different triangle, no numbers: `r₁ + r₂ + r₃ = r`.
  L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A √5/3: averaged the radii · B √5/2: area / 24 · D 2√5: added diameters · E 3√5: three big radii (bank note).

## Title and thumb
1. **7-8-9 Triangle: Sum of 3 Small Inradii? | AMC 10 Geometry** / "Snip, Snip, Snip!" <- picked: it leads with the numbers a student would search for
2. 3 Snips, 3 Incircles: Add Their Radii | AMC 10 Geometry / "Tiny Circles, Total?" (runner-up; too close to the parent's title)
3. Snip a 7-8-9 Triangle 3 Times | AMC 10 Geometry / "Add the Circles?"
4. Can You Add 3 Corner Inradii? | AMC 10 Geometry / "Three Little Circles"
5. 3 Corners Cut, 3 Circles Left: Total Radius? | AMC 10 Geometry / "Snip, Snip, Snip!"

Thumb: chip "AMC 10 Practice", hook **"Snip, Snip, Snip!"** (last "Snip!" red). The triangle with 7, 8, 9, its big circle, and the three tinted corners
pulled slightly away along the cut lines, a "?" in each. No small circles, no choices, no answer.

## Changed in review
try1: labelled figure left, countdown right of it. sol2: the "5 ✓" sits on the `10/24 = 5/12` row, not on the figure; `h` is marked and `10√5/7` has a leader line to its height.
variant-answer: labelled figure at the top middle, results from x = 1060. sol1-pieces L2: the side across flashes with each subtraction.
