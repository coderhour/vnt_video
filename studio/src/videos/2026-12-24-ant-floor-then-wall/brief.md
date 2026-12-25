# Build brief: 2026-12-24-ant-floor-then-wall
Question `amc_practice_amc8_geometry_template:c1-467`. Answer **15** (choice C, index 2). Variant answer **17**.
Parent: none (NEAR; same unfolding idea as `2026-12-24-ant-box-6-5-3`, whose ant, flag/crumb and refold drawing can be borrowed). New figures.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene (`at()` is 0-based).

Prompt (verbatim on the card): "An ant at \(P\) on the floor wants to reach a crumb at \(C\) on a wall. \(PQ = 6\) is the distance from the ant to the wall, \(QR = 12\) runs along the bottom of the wall, and \(C\) is \(3\) above \(R\). The ant walks on the floor and then up the wall. How long is its shortest path?"
Choices A–E: 9, 12, 15, 18, 21.

## The room, OFF-scale before the pause (checked in verify.py; scale only uniformly; do NOT use the bank's proportions, a ruler on them reads 15.2)
Pixels from Q = (0, 0), y down: R = (560, 0), C = (560, −200), P = (90, 170). Wall = light grey rectangle above the line QR (wider than Q–R on both sides),
floor = pale green parallelogram below it, its slanted sides parallel to QP. Dashed: P–Q "6", Q–R "12", R–C "3". Right-angle marks at Q (slanted) and R.
Variant room: Q = (0, 0), R = (480, 0), C = (480, −200), P = (90, 170), letters P, Q, R, C shown (the line names Q and R), labels PQ 10, QR 8, RC 5.
Never draw a line or trail from P to C, or a mark on QR between Q and R, before Solution 1.

## Scenes
- **intro**: room from frame 0, no labels; crumb pops at "crumb", ant wiggles at "ant". **question**: L2 ant P, Q, "6"; L3 "12", R, C, "3"; L4 floor glows, then wall; L5 choice row.
- **asked**: L1 floor glows green, wall violet. L2 a small "?" slides along the whole bottom edge (no path drawn, no stop). **try1**: PauseCard, countdown 5, question visible.
- **sol1-unfold**: L2 the wall tips back about its bottom edge, then the picture turns to a flat top view, TO SCALE: P at bottom left, line QR in the middle,
  C above R. L3 labels 6, 12, 3 stay as they are. L4 straight line P→C draws: strong beat.
- **sol1-triangle**: L2 vertical bracket 6 + 3 = 9; L3 horizontal 12, the right triangle fills.
- **sol1-pyth**: L1 `9² + 12² = 81 + 144`; L2 `= 225`, `? × ? = 225`; L3 big **15**, chime; L4 choice C green.
- **sol2**: same flat view. L2 9 and 12 on the triangle; L3 little 3-by-4 steps (three of them) along the line; L4 floor triangle 6, 8, `36 + 64 = 100`, "10";
  L5 wall triangle 3, 4, `9 + 16 = 25`, "5"; L6 `8 + 4 = 12`, `10 + 5 = 15`, then the wall folds back up and the path bends at the crossing spot.
- **traps** (letter + value cards on the off-scale room): L1 E `6 + 12 + 3 = 21`, trail P→Q→R→C. L2 D `6 + 12 = 18`, 3 glows red "left out". L3 A `6 + 3 = 9`, 12 glows red.
  L4 B `12`, 6 and 3 glow red.
- **variant**: new room with labels; **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 flat view to scale, 10 + 5 = 15 and 8. L2 `225 + 64 = 289`. L3 `√289 = ?`. L4 **17**, chime. L5 `17 × 17 = 289`.
- **recap**: L1 fold animation once; L2 straight line. L3 `<SignOff text="See you soon!" />`.

## Traps in one line each
E 21 = the three dashed segments; D 18 = 6 + 12, no climb; A 9 = 6 + 3, no sideways; B 12 = sideways only.

## Never on screen before
15 as a length: before sol1-pyth L3 (choice row excepted). Flat view, 9 as a length: before sol1-unfold / sol1-triangle. Crossing spot, 8, 4, 10, 5: before sol2.
Variant 289: before variant-answer L2; 17: before its L4.

## Thumb
Off-scale room, ant and crumb, labels 6, 12, 3, no path. Hook: **"Where to Climb?"**. Never the answer.
