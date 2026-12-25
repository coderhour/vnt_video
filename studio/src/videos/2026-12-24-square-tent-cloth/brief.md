# Build brief: 2026-12-24-square-tent-cloth

Question `amc_practice_amc8_mixed_template:c1-759` (Level 4). Answer **260** (choice B, index 1). Variant (floor 16, height 6) **320**.
No parent video: new scenes. `narration.json` + `verify.py` are the contract. Line numbers are 1-based in each scene.
Prompt (verbatim): "A tent is a pyramid with a square floor \(10\) feet on a side. Its top point is \(12\) feet straight above the center of
the floor. What is the total area of the four slanted sides, in square feet?"
Choices: A 240, B 260, C 360, D 480, E 520. No bank figure.

## Figure
- One projection for the whole video, from true 3D corners (±5, ±5, 0) and top (0, 0, 12): e.g. x' = x + 0.45y, y' = z + 0.3y.
  Front walls light green at 60 % opacity, back edges dashed, floor square pale. Pole dashed with a base dot and a right-angle mark.
- Labels before the pause: **10** on a front floor edge, **12** on the pole. Areas are asked, so no length measured in the picture is a
  choice; don't draw the slant height before sol1 L3. Small tag "not to scale": stretch y' by 0.8 before the pause.

## Not on screen before
Slant segment before sol1 L3; 5 before sol1b L2; 13 before sol1b L4; 65 before L5; 260 or a check on B before sol1b L7 (the choice row is
fine). Variant: 8, 10, 80 before their lines, 320 before variant-sol L4.

## Scenes
- **intro**: tent from frame 0, the four walls shimmer in turn. **question**: prompt card + chips; L2 floor and 10; L3 pole and 12; L4 walls lit; L5 chips.
- **asked**: L1 walls lift off a little, floor grey. L2 pole. **try1**: PauseCard 5 s, tent, chips.
- **sol1**: L1 one wall lit, "× 4". L2 the wall drawn flat beside the tent: base 10, height "?". L3 slant segment violet `#7b61ff`, top → middle of
  the front edge. L4 pole beside slant, "≠".
- **sol1b**: L1–L2 right triangle inside: 12 up, 5 along the floor to the edge's middle (NOT to a corner). L3 `12² + 5² = 169`. L4 slant 13, also on the
  flat wall. L5 `½ × 10 × 13 = 65`. L6 `4 × 65`. L7 reveal **260**, chip B green, strongest beat.
- **sol2**: L1 camera to top view: square with both diagonals, top point at the center. L2 one quarter lit, base 10. L3 heights 5 (floor piece) and
  13 (flat wall) side by side on one base 10. L4 `13/5`. L5 all four. L6 `100 → 20 → 13 × 20 = 260`. L7 takeaway card.
- **traps** (red cards): L1 `4 × ½ × 10 × 12`. L2 walls ×2. L3 `4 × 10 × 13`. L4 `4 × 10 × 12`. L5 `260 + 100`. L6 floor greyed out.
- **variant** / **try2**: wide low tent, labels 16 and 6, no slant, no choices. **variant-sol**: 8; `6² + 8² = 100`, slant 10; `80`, ×4; L4 reveal **320**;
  L5 `256 × 10/8 = 320`.
- **recap**: L1 pole and slant side by side. L2 the inner triangle traced: pole, floor, slant. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy camping!" />`.

## Traps
A 240 = pole 12 as the wall's height. C 360 = floor added. D 480 = pole and no ½. E 520 = each wall twice (or no ½).

## Thumb
Chip "AMC 8 Practice". Hook: **"4 Walls, How Big?"** The tent with 10 and 12. No slant segment, no 5, no 13.
