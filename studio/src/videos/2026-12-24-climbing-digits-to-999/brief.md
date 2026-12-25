# Build brief: 2026-12-24-climbing-digits-to-999

AMC 8-style, Level 4. Question `amc_practice_amc8_mixed_template:c1-439`. Answer **129** (choice D, index 3). Variant (digits get smaller, 1 to 999) **174**.
Bank prompt (verbatim): "How many whole numbers from \(1\) to \(999\) have digits that get bigger from left to right? One-digit numbers count."
Choices A–E: 84, 120, 128, 129, 130.
Related videos, for ideas only (NEAR, new script): `2026-12-21-climb-or-fall-digits` (three digits, up or down). No figure, nothing to scale.
Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before the pause: no row counts, no 9, 36 or 84 as counts (84 only on its chip).
- Before sol1-total L2: 129 only on its chip, no ✓; L1 shows `9 + 36 + 84 = ?`.
- No "sets" idea before sol2. Before variant-answer L7: no 174. The variant card has no choices.

## Shared visual
A number is a row of digit tiles standing on stair steps: the height of a tile = its digit. Climbing = green #0cc281, not climbing = grey.
Tally tiles for the three lengths, top right, from sol1 on.

## Scenes
- intro L1: 25 steps up (green), 52 steps down (grey), then "? climbers".
- question L1: prompt card in; L2: highlight "1 to 999"; L3: highlight "get bigger from left to right" and "one-digit numbers count"; L4: chips A–E light one by one.
- asked L1: stairs for 7, 48, 259. L2: 55 on a flat step, crossed out, `5 > 5 ?` no.
- try1: PauseCard, countdown 5, prompt and choices visible.
- sol1-two L1: tiles 1–9, tally "9". L2: row 12, 13, …, 19, "8". L3: rows below, first digit 2 to 8, counts 7, 6, 5, 4, 3, 2, 1; the last row is just 89.
  L4: `8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 36`, tally. L5: tile 0 tries the front (05 → 5) and the back (50 falls), crossed out.
- sol1-three L1: a 1 in front, two slots with "2 to 9". L2: the two-digit triangle with its top row (12–19) faded: `7 + 6 + … + 1 = 28`. L3: next row faded too: 21.
  L4: table first digit 1–7 → 28, 21, 15, 10, 6, 3, 1; card 789 at the last. L5: sum `= 84`, tally.
- sol1-total L1: `9 + 36 + 84 = ?`. L2: `= 129`, chip D green (strong beat, chime at line end).
- sol2 L1: a bag of tiles 1–9, picks 8, 2, 5. L2: the tiles slide into 2 5 8; the other five orders grey. L3: "1 digit: 9 sets". L4: `9 × 8 = 72`.
  L5: {2, 5} = {5, 2}, `72 ÷ 2 = 36`. L6: `9 × 8 × 7 = 504`. L7: six orders of 2, 5, 8, `504 ÷ 6 = 84`. L8: `9 + 36 + 84 = 129`. L9: tip pill "order fixed → count sets".
- traps, red cards: L1 A tally 84 alone. L2 B `36 + 84 = 120`, tiles 1–9 left outside. L3 E tile 0 added to 1–9, `129 + 1 = 130`, "list starts at 1".
  L4 C `129 − 1 = 128`, the three full tallies 9, 36, 84.
- variant L1: card "1 to 999, digits shrink", stairs going down (use 52, not a count). L2: "one-digit numbers count". try2: PauseCard, countdown 5.
- variant-answer L1: "1 digit: 9". L2: 70 on falling stairs, bag now 0–9 (ten tiles). L3: a set such as {0, 4, 9} → 940, 0 never in front. L4: `10 × 9 ÷ 2 = 45`.
  L5: `10 × 9 × 8 = 720`, `720 ÷ 6 = 120`. L6: `9 + 45 + 120 = ?`. L7: `= 174`, green badge.
- recap L1: set → one number. L2: three tallies with "+". L3: `<SignOff text="Happy reading!" />`.

## Traps (one line each)
A 84: three-digit numbers only (bank note). B 120: one-digit numbers left out (bank note). C 128: one short, no natural slip. E 130: counted 0 (bank note).

## Thumb
Chip "AMC 8 Practice". Hook "Count the Climbers!". Figure: digit tiles 2, 5, 9 on rising steps, a big "?". Never 129, no 9 / 36 / 84.
