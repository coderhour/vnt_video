# Build brief: 2026-12-24-ant-inside-cube-grid
Question `amc_practice_amc8_mock_test_template:c2-573`. Answer **90** (choice D, index 3). Variant answer **105**.
Parent: `2026-11-17-ant-two-cubes` (NEAR: its box drawing, move chips, slot row and corner-number badges fit; every number is new).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene (`at()` is 0-based).

Prompt (verbatim on the card): "A \(2\) by \(2\) by \(2\) cube is built from \(8\) small cubes. An ant walks along the edges of the small cubes from one corner of the big cube to the opposite corner, taking a shortest route. How many different shortest routes are there?"
Choices A–E: 27, 36, 60, 90, 216.

## The cube
Oblique view, x right, y back, z up; 27 grid dots, all 54 unit edges. Outer visible edges dark, the hidden and inside ones thin and lighter, but all visible.
Ant at (0,0,0) = front-bottom-left; crumb flag at (2,2,2) = back-top-right. Choose the slant so no two dots overlap. No points are named in the prompt: don't letter them.
Direction colors everywhere: right green #0cc281, back violet #7b61ff, up amber.

## Scenes
- **intro**: cube and ant, edges light up in a ripple. **question**: L2 eight small cubes snap together; L3 ant, then flag; L4 "shortest route"; L5 choice row.
- **asked**: L1 the inside edges glow; L2 goal pill. No sample route before the pause. **try1**: PauseCard, countdown 5, question visible.
- **sol1-moves**: L1 three arrows right, back, up; L2 `2 right, 2 back, 2 up` chips; L3 "6 moves"; L4 the ant walks R U B B U R while the chips drop into a list.
- **sol1-count**: L1 six numbered slots; L2 two R chips, `6 × 5 = 30`; L3 slots 1 and 4 swap their two chips, `30 ÷ 2 = 15`; L4 four slots left, `4 × 3 ÷ 2 = 6`; L5 two U chips, `× 1`;
  L6 `15 × 6 = ?`; L7 big **90**, chime; L8 choice D green.
- **sol2**: the cube split into three flat 3 × 3 layers side by side (bottom, middle, top), front row at the bottom, start at the front left.
  Bottom, front to back: 1 1 1 / 1 2 3 / 1 3 6. Middle: 1 2 3 / 2 6 12 / 3 12 30. Top: 1 3 6 / 3 12 30 / 6 30 90.
  L1 empty badges, a 1 on the start. L2 three arrows into one corner. L3 the bottom layer fills. L4 middle layer fills up to the center, `2 + 2 + 2 = 6`. L5 the corners right of and behind the center `3 + 3 + 6 = 12` each, then the last corner `12 + 12 + 6 = 30`.
  L6 top layer, last corner empty with three arrows, the lower one from 30. L7 the other two 30s, then `30 + 30 + 30 = 90`. L8 "When to use it" pill.
- **traps** (letter + value cards): L1 A `3 × 3 × 3 = 27`, dots pulse. L2 B: center dot glows. L3 `6 × 6 = 36`, then one route that misses the center. L4 E `6 × 6 × 6 = 216`. L5 C `15 × 4 = 60`.
- **variant**: L1 the 8 cubes regroup into a 4 (right) × 2 (back) × 1 (up) box; L2 ant and flag at opposite corners, all small-cube edges glow; L3 "shortest routes?". **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 chips 4 R, 2 B, 1 U, "7 moves"; L2 seven slots, one U, `7`; L3 `6 × 5 ÷ 2 = 15`; L4 `7 × 15 = ?`; L5 **105**, chime.
- **recap**: L1 route → list; L2 two R chips swap, same route. L3 `<SignOff text="Bye for now!" />`.

## Traps in one line each
A 27 = grid dots; B 36 = routes through the center only (6 × 6); C 60 = 15 × 4, one back slot instead of two; E 216 = 6 × 6 × 6.

## Never on screen before
90: before sol1-count L7 (choice row excepted). Move chips, slots, "6 moves": before sol1-moves. Corner numbers: before sol2.
Variant 7, 15: only on their variant-answer lines; 105 not before its L5.

## Thumb
The cube of 8 small cubes, ant at one corner, flag at the other, no route. Hook: **"Which Way Up?"**. Never the answer.
