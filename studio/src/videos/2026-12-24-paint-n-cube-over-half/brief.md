# Build brief: 2026-12-24-paint-n-cube-over-half

Question `amc_practice_amc8_mock_test_template:c2-628` (level 5). Answer **10** (choice E, index 4). Variant (bottom not painted) answer **9**.
Parent: `2026-11-16-painted-box-36` (TWIN; borrow its IsoBox, PeelBox, EdgeLabels, NetFace, Card, TrapCard, ChoiceRow, PauseCard).
`narration.json` and `verify.py` are the contract. Line numbers are 1-based (`at()` is 0-based). Numbers ≥ 48 px, stage above y ≈ 860.

Prompt (verbatim): "An \(n\) by \(n\) by \(n\) cube is painted on all six faces and cut into unit cubes. What is the smallest \(n\) for which more than half of the unit cubes have no paint?"
Choices: A 6, B 7, C 8, D 9, E 10. No bank figure.

## Big changes from the parent
- A CUBE, not a box: all three edge labels are `n` (parent has n, n, n + 1). Hidden block: `n − 2` on all three edges.
- No one-face counting, no net of six faces, no surface-area solution. The question compares the hidden block with the whole cube.
- Colours as in the parent: paint green tints, hidden block violet, traps red. "Too few" marks: amber.

## Not on screen too early
- Before the pause: only the smooth generic cube (no grid, labels n). No hidden block, no `n − 2`, no numbers besides the choices.
- 10 as a result, 512 as a BARE count (it is the whole-cube total in row 8, sol1 L6), 1000 or ✓ on E: bare 512 and 1000 with sol1 L9, 1024 with L10, the ✓ with L11. Never show the n = 10 table row in advance.
- Variant's 9, 392, 784, 729: not before variant-answer L4 / L5. Badge 9 only on L6.

## Scenes
- **intro** (1): generic green cube at frame 0; on "cut it up" its unit cubes drift apart slightly behind a soft blur (count not readable), one green and one grey little cube pop out with "?".
- **question** (4): prompt card from L1, choices row; marks: L2 "all six faces", L3 "smallest n" and "more than half", L4 chips pulse as read.
- **asked** (2): L1 `n × n × n` = "whole cube". L2 two equal grey bars "bare + bare" against one bar "whole cube", tag "more than half = double beats the total". No numbers, bars drawn equal-ish with a "?".
- **try1**: parent pause.
- **sol1** (12): parent PeelBox. L1 violet ghost block inside. L2 peel; both ends of an edge lose a cube, `n → n − 2`.
  L3–L10 table, columns `n | bare | whole | double`, rows appear only as spoken, small violet block redrawn with real cubes (parent's find scene):
  L3–4 `6 | 4³ = 64 | 216 | 128 ✗`; L5 `7 | 5³ = 125 | 343 | 250 ✗`; L6 `8 | 6³ = 216 | 512 | 432 ✗`; L7–8 `9 | 7³ = 343 | 729 | 686 ✗` ("so close");
  L9–10 `10 | 8³ = 512 | 1000 | 1024 ✓`. L11 answer chip `10 · E`, chime at line END. L12 small side card: `5: 27 of 125`, `4: 8 of 64`, `3: 1 of 27`, `1, 2: 0`.
- **sol2** (10), new, simple strips: one edge drawn as a row of n small squares, the two END squares green (painted), the others violet.
  L1 one strip. L2 strip of 6 and strip of 10 (same total width), two ends green in each. L3 strips 6 → 8 → 10 → 14, green part shrinks. L4 "flip between 9 and 10?".
  L5 strip of 9: `7/9`, then arrows length, width, height. L6 `7/9 × 7/9 × 7/9 = 343/729`, `686 < 729`. L7 strip of 10: `8/10 = 4/5`. L8 `4/5 × 4/5 × 4/5 = 64/125`.
  L9 `2 × 64 = 128 > 125`, ✓ 10. L10 when-to-use pill.
- **traps** (7), parent TrapCard, header "Common traps":
  - L1–L2 D 9: `343 of 729`, then `700 ÷ 2 = 350`, `343 < 350`, ✗.
  - L3 C 8: violet block edge "8", whole cube edge "8 + 2 = 10".
  - L4–L6 B 7: one flat 7 × 7 face, middle 5 × 5 violet, `25 of 49`; L6 the cube with top and bottom layers lifted off.
  - L7 A 6: `64 of 216`, bar with a "1/3" mark at 72; 64 falls short of it.
- **variant** (2): cube on a table slab, bottom face tagged "no paint", top and sides green. Labels n. **try2**: parent pause.
- **variant-answer** (6): L1 peel only the four sides and the top: `n − 2`, `n − 2`, `n − 1` (block stays on the table). L2–L5 table:
  `7 | 5 × 5 × 6 = 150 | 343 | 300 ✗`, `8 | 6 × 6 × 7 = 252 | 512 | 504 ✗`, `9 | 7 × 7 × 8 = 392 | 729 | 784 ✓`. L6 badge `n = 9`, chime at END.
- **recap** (3): L1 card "peel, then compare". L2 a small and a big cube cut open, same thin green skin on both. L3 `<SignOff start={at(scene, 2, 0.1)} text="See you next time!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"More Than Half?"** (last word red). Figure: the smooth green cube with labels n, n, n and a "?" badge.
Do NOT reuse the parent's thumb figure (it shows the hidden block, the key idea). No grid, no numbers.

## Built differently
- sol1 / variant-answer table shows the bare product in full (`4 × 4 × 4 = 64`), columns `n | no paint | whole | 2 × no paint` (the voice says "no paint"); "too few" / "so close!" pill under it.
- sol1 L2: one edge as a row of cubes, both ends lift off, `n → n − 2`. sol2 L6 shows "under half", no `686 < 729` (already in sol1).
- traps: one card at a time, chapter pill is the header. Before the pause every label is "n", so no figure can be used as a ruler.
- recap L2: a 4-cube and a 10-cube sliced in half, same unit, one-cube skin around the violet inside.
