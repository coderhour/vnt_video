# Build brief: 2026-12-24-box-360-least-wrap

Question `amc_practice_amc8_mock_test_template:c2-616` (level 4). Answer **A = 312** (index 0), only the 6 × 6 × 10 box. Variant answer **144** (3 × 6 × 6). Parent (NEAR): `2026-11-17-box-volume-area` (its box with three coloured face pairs is reusable; not its numbers).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed per scene (L0 = first). 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px.
Badge "AMC 8-style". Pauses hold 5 (`<Countdown seconds={5}>`), question card still visible. SFX: tick on pauses, chime at the END of the two reveal lines.

Prompt (verbatim): "A box has whole-number edge lengths and a volume of \(360\) cubic units. What is the smallest possible surface area, in square units?"
Choices: A 312, B 314, C 324, D 332, E 348.

## Not on screen too early
- 312: only as choice A before sol1-list L5 (L4 shows `(36 + 60 + 60) × 2 =`, no 156 and no result). No ✓ on A before then.
- No box with labelled edges before the pause. 6 × 6 × 10 not before sol1-list L4. The pair 6 × 10 as a "60" example in sol1-plan L5 is fine: two bars, no box.
- 144: not before variant-answer L5 (L4 shows `72 × 2 =`).

## Scenes
- **intro**: a pile of little cubes, a roll of wrapping paper, an empty box outline with `?` edges.
- **question**: L0 name line, nothing new. L1 card "whole-number edges", "volume 360". L2 `?` on the paper. L3–L4 choices one by one.
- **asked**: L0 a long thin box and a chunky box, both tagged "same volume" (no edges, not to scale). L1 both unwrap; paper sizes differ, no numbers.
- **sol1-plan**: L0 box, shortest edge purple. L1 `8 × 8 × 8 = 512 > 360`, "shortest ≤ 7". L2 chips 1–7, 7 struck. L3 the two faces made by the other two edges glow, "fixed". L4 the four other faces unroll into one strip: height = shortest edge, length = around the big face. L5 bars `5 + 12 = 17` and `6 + 10 = 16`. L6 chip "closest pair only".
- **sol1-list**: a table (shortest edge | other two | faces | surface). L0 rows 1 and 2: "≥ 360" ✗. L1 `3 | 10 × 12 | 30, 36, 120 | 372`. L2 `4 | 9 × 10 | 36, 40, 90 | 332`. L3 `5 | 8 × 9 | 40, 45, 72 | 314`. L4 `6 | 6 × 10 | 36, 60, 60 |` blank. L5 `312` lands, A badge, confetti.
- **sol2**: L0 prime tiles 2 2 2 3 3 5. L1 the 5 drops onto one edge. L2 `5 | 8 × 9 | 314`. L3 `10 | 6 × 6 | 312`. L4 `15 | 4 × 6 | 348`. L5 `20 | 3 × 6 | 396`, a box stretching longer and thinner, arrow up (30, 40, 45 … all more; in verify.py). L6 row 10 glows, tip card.
- **traps**: true-scale boxes side by side (same px per unit). L0 four real boxes. L1 B 5 × 8 × 9. L2 `5 + 8 + 9 = 22`, `6 + 6 + 10 = 22`, then 314 against 312. L3 C 5 × 6 × 12 with 5 × 8 × 9 beside it. L4 D 4 × 9 × 10, the 4 red. L5 E 4 × 6 × 15, the 15 red.
- **variant**: card "whole-number edges, volume 108, smallest surface area?". **try2** pause.
- **variant-answer**: L0 `5 × 5 × 5 = 125 > 108`. L1 `4 | 27 = 1 × 27 = 3 × 9` ✗ "4 isn't shortest". L2 `3 | 6 × 6 | 18 + 18 + 36 = 72`. L3 `2 | 6 × 9 | 12 + 18 + 54 = 84` ✗; `1 | one face = 108` ✗. L4 `72 × 2 =`. L5 `144`.
- **recap**: L0 cube outline, "close to equal". L1 `<SignOff start={at(scene, 1, 0.4)} text="Happy wrapping!" />`.

## Traps in one line each
Every wrong choice is a real box: B 314 = 5×8×9 · C 324 = 5×6×12 · D 332 = 4×9×10 · E 348 = 4×6×15.

## Thumb
Chip "AMC 8 Practice", hook **"Least Paper?"**; figure: the thin and the chunky box from asked, tag "360 cubes", a big `?`. No edges, no 312, no 6 × 6 × 10.
