# Build brief: 2026-12-24-twelve-gon-ae-bh

AMC 8-style, Level 4, question `amc_practice_amc8_mock_test_template:c2-401`. Answer **60°** (choice C, index 2; the parent's was choice B). Variant answer **80°**.
TWIN of `2026-11-18-dodecagon-diagonals`: same polygon, same diagonals; other choices, traps and variant. Its brief.md has the vertex coordinates.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "\(ABCDEFGHIJKL\) is a regular \(12\)-sided polygon. Diagonals \(AE\) and \(BH\) cross at point \(P\), as shown. What is the measure of \(\angle APB\)?"
Choices: A 30°, B 45°, C 60°, D 75°, E 90°.

## Not on screen before its line
- 60 and ✓ on C: sol1-p L2 (L1 shows `180 − 45 − 75 = ?`). In sol1-a do NOT write `180 − 120 = 60`: show `(180 − 120) ÷ 2 = 30` in one step.
- Before the pause no angle numbers on the figure, only the "?" arc at P. No circle or center O before sol1 L1. 80: variant-sol L6; L5 shows `180 − 60 − 40 = ?`.

## Figure
The parent's 12-gon, unchanged (center O (480, 450), radius 330, AB at the bottom, letters as in its table; the bank figure is the same shape turned).
It must stay regular; it has no lengths. BH passes exactly through O; P lies between B and O. Colors as in the parent: angle at A green, at B violet, at P amber.
Variant: regular 9-gon A…I, same center and radius, AB at the bottom, letters counterclockwise; diagonals AE and BH.

## Scenes
- intro: the parent's figure on screen from frame 0; no 75° chip, no numbers: amber "?" arc at P. New line.
- question: parent scene; L3 is one line with the NEW choice row 30°, 45°, 60°, 75°, 90°. asked, try1: parent scenes unchanged.
- sol1, sol1-b: parent scenes unchanged (30° per side at O; B–H six sides, 180°, through O; triangle AOB, `180 − 30 = 150`, 75° each).
- sol1-a: parent scene, but its lines 2–3 are now L2 `(180 − 120) ÷ 2` and L3 `30°` at A and E. L4 `75 − 30`, L5 `45°` at BAE.
- sol1-p: L1 `180 − 45 − 75 = ?`; L2 `60°` + ✓ C, chime.
- sol2: parent scene without its last line: L1 `75 + 75`; L2 `150`, 9 lines from A fan in, 10 slices counted; L3 `150 ÷ 10 = 15` on every slice.
- (The parent's sol2-count is dropped.)
- sol2-cross: L1 segment BE, triangle BPE shaded, 15° at E with side AB thick; L2 45° at B with sides EF, FG, GH thick, counter 1, 2, 3, `3 × 15`;
  L3 the outside angle at P; L4 `(1 + 3) × 15 = 60`; L5 tip card.
- traps: a card per choice (NEW letters): L1 30° arc at O between OA and OB, with P marked away from O; L2 45° at A; L3 75° at B; L4 dashed right-angle square at P, crossed out.
- variant: the 9-gon with AE, BH, P, "?". try2: PauseCard.
- variant-sol: L1 `360 ÷ 9 = 40` at the center; L2 `40 ÷ 2 = 20`; L3 sides BC, CD, DE lit, `3 × 20 = 60` at A; L4 sides AI, IH lit, `2 × 20 = 40` at B;
  L5 `180 − 60 − 40 = ?`; L6 `80°`, chime.
- recap: parent scenes; SignOff "See you next time!".

## Traps
- 30 (A): the central angle of one side, 360 ÷ 12. 45 (B): angle BAE. 75 (D): angle ABP. 90 (E): a guessed right-angle crossing.

## Thumb
Hook "How Wide?" (chip "AMC 8 Practice"). Figure: the 12-gon with AE, BH, P and a red "?" arc in APB. No angle numbers (the parent's thumb shows 75°: don't reuse it), no center O.
