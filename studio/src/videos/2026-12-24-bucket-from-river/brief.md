# Build brief: 2026-12-24-bucket-from-river
Question `amc_practice_amc8_mixed_template:c1-758`. Answer **10** (choice C, index 2). Variant answer **20**.
Parent: `2026-12-01-bee-tags-both-axes` (NEAR: its mirror-flip and straighten animations fit, with ONE mirror line and no coordinate grid).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene (`at()` is 0-based).

Prompt (verbatim on the card): "Sara is at \(A\). She walks straight to the river to fill a bucket and then straight to \(B\). The river bank is a straight line; \(A\) is \(3\) m from it, \(B\) is \(5\) m from it, and the points on the bank closest to \(A\) and \(B\) are \(6\) m apart, as shown. What is the shortest total distance she can walk, in meters?"
Choices A–E: 6, 8, 10, 11, 14.

## The scene, OFF-scale before the pause (checked in verify.py; scale only uniformly; the bank's SVG is exactly to scale, don't use it)
Bank = thick horizontal line, blue water band below it, grass above. A is 140 px above the bank, B 230 px above it, gap 1000 px along the bank.
Dashed drops from A and B with right-angle marks; labels 3, 5, 6 (m). Variant: 250, 330, gap 560 px; labels 5, 7, 16.
Never draw a walk that touches the bank at a chosen spot, or B′, before Solution 1.

## Scenes
- **intro**: figure without labels, Sara (dot or small figure with a bucket) at A. **question**: L2 A → bank → B named (arrows only as icons, no path); L3 3 and 5; L4 6; L5 choice row.
- **asked**: L1 grass side glows, A and B pulse; L2 a "?" slides along the whole bank, no stop. **try1**: PauseCard, countdown 5, question visible.
- **sol1-mirror**: redraw TO SCALE (1 m = one unit both ways). L2 B flips over the bank to B′, dashed 5 below. L3 a spot M slides on the bank, with M–B and M–B′ the same color
  and equal ticks. L4 the leg M–B folds down onto M–B′.
- **sol1-straight**: L1 bent path A–M–B′; L2 M slides until A–M–B′ is straight: strong beat.
- **sol1-length**: L1 vertical bracket 3 + 5 = 8; L2 horizontal 6, right triangle fills; L3 `6² + 8² = 36 + 64 = 100`; L4 `? × ? = 100`; L5 big **10**, chime; L6 "10 m", choice C green.
- **sol2**: same figure. L1 8 and 6; L2 one 3-4-5 step triangle (4 down, 3 across, 5 along); L3 `4 down → 5 walked`, `1 down → 5/4`; L4 `3 × 5/4 = 15/4`, `5 × 5/4 = 25/4`;
  L5 `40/4 = 10`; L6 B′ flips back up, the real walk A–spot–B shows, spot at 2 1/4 of 6 from A's side (no number needed).
- **traps** (letter + value cards on the off-scale figure): L1 A 6: gap glows. L2 B `3 + 5 = 8`, 6 glows red "left out". L3 E `3 + 6 + 5 = 14`, trail down, along, up.
  L4 D: trail straight down from A, then slanted to B. L5 `3 + √61`, "just under 11", "> 10".
- **variant**: new figure, horse at the 5 side, barn at the 7 side. **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 barn flips, `5 + 7 = 12`, 16. L2 `144 + 256 = 400`. L3 `√400 = ?`. L4 **20 m**, chime.
- **recap**: L1 flip once; L2 straight line; L3 both ends glow on the grass side. L4 `<SignOff text="Happy walking!" />`.

## Traps in one line each
A 6 = the gap; B 8 = 3 + 5; D 11 = down first, 3 + √61 rounded; E 14 = 3 + 6 + 5.

## Never on screen before
10 as a length: before sol1-length L5 (choice row excepted); 100 before its L3. B′, mirror, a touch spot: before sol1-mirror. 5/4, 40/4: before sol2.
Variant 12, 400: only on their variant-answer lines; 20 not before its L4.

## Thumb
Off-scale river, A, B, Sara's bucket, labels 3, 5, 6, a "?" on the bank, no path. Hook: **"Which Spot?"**. Never the answer.
