# Build brief: 2026-12-24-tree-shadow-climbs-wall

AMC 8-style, `amc_practice_amc8_mixed_template:c1-956` (difficulty 4). Answer **10** (choice B, index 1).
Variant (3 m pole, 4 m shadow, tree 8 m from the wall, 3 m up the wall) answer **9**.
Prompt (verbatim): "At the same moment, a 2 m pole casts a 3 m shadow on flat ground, and a tree 12 m from a wall casts a shadow that covers the ground up to the wall and then goes 2 m up the wall, as shown. How tall is the tree, in meters?"
Choices: A 8, B 10, C 14, D 18, E 20.
Parent: none (NEAR; `2026-10-31-tree-in-yard` shares only a tree). Draw new scenes.
Line numbers are 1-based inside each scene.

## Figure (all question scenes)
- The bank's SVG is to scale and gives the answer away: do NOT trace it. Off-scale px: ground foot-to-wall 600, wall shadow 130,
  tree 400, pole 130 tall with a 289 shadow (same slant for both rays, 270 down per 600 across). Tag "not to scale".
- Wall shaded grey and taller than the tree (460 px). Shadow = thick dark line on the ground, then up the wall. Ray dashed amber.
- Pole drawn at the left, its own small patch of ground; labels 2 m, 3 m. Tree labels 12 m (ground), 2 m (wall), "?" (tree).
- Colours: top piece violet #7b61ff, bottom piece green #0cc281, ratio groups 2 : 3 as paired blocks.

## Rules
- Before the pause: no level line, no slice, no ray beyond the wall, no 8 or 15, no 2/3.
- The 10 as a result only from sol1-ratio L4. Variant 6 and 9 only from variant-answer L2 / L4.
- Shown = said. Numbers at least 48 px, equation rows at least 56 px.

## Scenes
- **intro** L1: tree and wall, the shadow grows along the ground and bends up the wall. No numbers.
- **question** L1 prompt card + choice row + figure. L2 pole, 2 m and 3 m. L3 tree, 12 m. L4 shadow drawn along the ground, then 2 m up. L5 "?" on the tree. L6 chips pulse.
- **asked** L1 both dashed rays flash, parallel. L2 paired blocks: 2 m tall, 3 m shadow.
- **try1** countdown 5, figure + choices stay.
- **sol1-slice** L1 the wall part glows. L2 ray from tree top to its spot on the wall. L3 level line from that spot to the tree, "2 m" on both ends. L4 tree splits: green bottom 2 m, violet top "?".
- **sol1-ratio** L1 everything below the level line dims; the level line becomes ground, 12 m. L2 four blocks of 3 m under it, four blocks of 2 m beside the violet piece, "4 × 2 = 8". L3 bottom undims, row "8 + 2 = ?". L4 reveal 10 m, chip B green, chime at line end.
- **sol2** L1 wall fades out, shadow and ray run on. L2 dashed 2 m post where the wall stood. L3 the pole slides over onto that post, its 3 m shadow fills the rest. L4 row 12 + 3 = 15. L5 five blocks of 3, five blocks of 2, "5 × 2 = 10". L6 pill "one long shadow".
- **traps** red cards. L1–L2 A 8: violet piece only, then the green piece blinks. L3–L4 C 14: 12 + 2, the 12 marked "shadow"; pole 2 m next to its 3 m shadow. L5–L6 D 18: 12 ÷ 2/3 = 18; "18 m tree, 12 m shadow?" against the pole. L7 E 20: 18 + 2.
- **variant** new figure, same style, tag "not to scale": ground 480 px (8 m), wall shadow 200 px (3 m), tree 400 px, pole 3 m, shadow 4 m. **try2** countdown 5.
- **variant-answer** L1 level line at 3 m, top piece above 8 m. L2 2 groups, 2 × 3 = 6. L3 "6 + 3 = ?". L4 reveal 9 m, chime. L5 wall gone, 8 + 4 = 12 = 3 × 4. L6 3 × 3 = 9.
- **recap** L1 level line on the figure. L2 "top: ratio", "bottom: as tall as the wall part". L3 SignOff text "Happy shadow hunting!".

## Traps
A only the top piece · C adds ground shadow and wall part · D ratio flipped · E ratio flipped, then + 2.

## Thumb
Hook "Bent Shadow?". Tree, wall and the bent shadow, big, off-scale px above. No level line, no ray past the wall, labels "12 m" and "2 m" at most, no tree height, no choice row.
