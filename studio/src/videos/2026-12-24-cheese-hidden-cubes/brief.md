# Build brief: 2026-12-24-cheese-hidden-cubes
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-323` (level 4). Answer **15** (choice B, index 1): 8 cm cubes, a 3 × 5 × 7 block, inside 1 × 3 × 5. Variant (wax 36 × 45 × 54) answer **24**: 9 cm cubes, 4 × 5 × 6, inside 2 × 3 × 4.
Nearest: `2026-12-15-bare-core-box` and `2026-12-21-box-from-two-counts` (NEAR; painted boxes). Reuse the see-through block with a solid core (parent `sol1-core`), cheese yellow, no paint.
Lines are 1-based per scene. Line numbers follow `narration.json`; `verify.py` holds the maths. `caption_digits` on. Badge "AMC 8-style · Level 4".
One equation per row, numbers ≥ 48 px. Reveals: own line, chime at line end. Traps red `#ef4343`, correct green `#21c45d`.
question L1 shows the full prompt card + choice row; choice chips pulse as said. try1 / try2: pause card, 5 s, question still visible.

Prompt (verbatim): "A \(24\) cm by \(40\) cm by \(56\) cm block of cheese is cut into the largest possible identical cubes with whole-number edges. How many of the cubes have no face on the outside of the block?"
Choices, in order: A 8, B 15, C 35, D 90, E 105.

## Must not be on screen early
- Before the pause: a plain cheese block with NO cube lines, labelled 24, 40, 56 cm, drawn OFF scale: edges 300, 400, 480 px (true would be 3 : 5 : 7).
- Cube edge 8 not before sol1-edge L3; 3 × 5 × 7 grid not before L4-5; core and 15 not before sol1-peel (15 and the tick on B only at L5).
- Variant: 9, 4 × 5 × 6 and the core not before variant-answer; 24 as the count only at L4. Its card shows a plain off-scale block.

## Scenes
- **intro**: the plain block; dashed cut marks flicker without a countable grid.
- **question**: L2 three lengths light up; L3 one small cube tagged "largest, identical"; L4 "no face outside"; L5 choices.
- **asked**: L1 "nothing left over"; L2 a "?" inside the block.
- **sol1-edge**: L2 chips 1, 2, 4, 8 under 24 and 40; L3 8 lights, `56 = 7 × 8`; L4 `24 ÷ 8 = 3`, `40 ÷ 8 = 5`, `56 ÷ 8 = 7`, cube lines appear, the block is now true to 3 : 5 : 7; L5 "3 × 5 × 7".
- **sol1-peel**: L1 the shell fades, the core shows purple; L2 "− 2" on each length; L3 3 → 1, 5 → 3, 7 → 5; L4 `1 × 3 × 5 = ?`; L5 `= 15`, B ticks.
- **sol2**: L1 three slabs of 5 × 7 slide apart along the 3; L2 top and bottom slabs grey; L3 the middle slab flat, `5 × 7 = 35`; L4 ring amber: rows of 7 (14), then 3 at each end (6), `14 + 6 = 20`;
  L5 `35 − 20 = 15`; L6 pill "3 cubes thick".
- **variant / try2**: plain wax block 36, 45, 54 cm.
- **variant-answer**: L1 `45 − 36 = 9`; L2 `4 × 5 × 6`; L3 `2 × 3 × 4 = ?`; L4 `= 24`.
- **recap**: L1 "largest cube that fits → count in cubes"; L2 "− 2, − 2, − 2, then multiply"; L3 sign-off "See you soon!".

## Traps
A 8: the cube's edge in cm (L1). C 35: one big 5 × 7 face, all outside (L2). E 105: every cube (L3). D 90 = 105 − 15: the cubes that touch the outside (L4).
L5 (no choice): taking one, not two, from each length gives 2 × 4 × 6 = 48.

## Thumb
Chip "AMC 8 Practice", hook **"What's Inside?"** (red "Inside?"). Figure: the plain off-scale cheese block with a "?" glowing in it. No cube grid, no core, no 15.
