# Build brief: 2026-12-24-fold-b-onto-cd

Question `amc_practice_amc8_mixed_template:c1-773` (level 5). Answer **5** (choice C, index 2). Variant (18 by 30) answer **10**.
(The slug's letters are not the question's: corner **D** lands on side **BC**.) Parent: `2026-11-15-folded-square-corner` (TWIN: a square, D′ inside it).
**Best visual source: `2026-11-11-pythagorean-theorem`**, Example 3 = this very question: `Fold` in `figs.tsx` (points FA…FE, FDp) and `Ex3`, `FoldSolve`, `Ex3Solve1`, `Ex3Solve2` in `Composition.tsx`.
`narration.json` and `verify.py` are the contract. Line numbers are 1-based (`at()` is 0-based). Text ≥ 48 px, stage above y ≈ 860.

Prompt (verbatim): "Rectangle \(ABCD\) has \(AB = 8\) and \(AD = 10\). It is folded along a line from \(A\) to a point \(E\) on side \(CD\), so that corner \(D\) lands at a point \(D'\) on side \(BC\), as shown. What is \(DE\)?"
Choices: A 3, B 4, C 5, D 6, E 8.

## Figure (y up, A bottom-left, B bottom-right, C top-right, D top-left)
- **Before and during the pause (intro, question, asked, try1): OFF scale**, sheet 8 wide and **8.8** tall, labels still 8 and 10. Then D′ = (8, 3.666), E = (5.647, 8.8).
  A ruler set by either label reads nearest 6, never 5 (asserted in verify.py). It is a true fold of that sheet, so the flip animation works.
- **From sol1 on: true scale** (cut to the new figure at the scene change): D (0, 10), C (8, 10), D′ (8, 6), E (5, 10). Small tag "now drawn to scale" (sol1 L1).
- Crease AE dashed; flap A E D′ light violet; old triangle A D E as a faint ghost. Flip = mirror in AE (as in `Fold`), D never slides along an arc in the page.

## Not on screen too early
- Before the pause: no BD′, D′C, EC, x; no right-angle mark at D′. Only 8 and 10 as lengths.
- 5 as DE or ✓ on C: not before sol1b L8. Variant's 10: not before variant-sol L5.

## Scenes
- **intro** (1): sheet at frame 0, top-left corner flips onto the right edge; crease glows with "?".
- **question** (5): prompt card + choices from L1. L2 8 and 10 pulse. L3 crease and E. L4 D → D′, DE marked "?". L5 chips pulse as read.
- **asked** (2): L1 triangle A D E ghost, then the flap. L2 DE on the top edge thick violet, "?".
- **try1**: short prompt card, countdown, choices in two rows beside it.
- **sol1** (6): L1 flip replay, "lengths stay". L2 AD = 10 and AD′ = 10 same colour. L3–L6 = `Ex3Solve1` L3–L6: triangle A B D′ tinted, `8² + BD′² = 10²`, `BD′² = 100 − 64 = 36`, `BD′ = 6`, `D′C = 10 − 6 = 4`.
- **sol1b** (8): `Ex3Solve2`: L1 `DE = x`, `ED′ = x`. L2 `EC = 8 − x`. L3 triangle E C D′ tinted, right angle at C. L4 `(8 − x)² + 4² = x²`. L5 `64 − 16x + x²`.
  L6 `64 − 16x + x² + 16 = x²`, both x² struck on "cancels". L7 `16x = 64 + 16 = 80`, `÷ 16`. L8 `DE = 5`, C ✓, chime at line END.
- **sol2** (9), figure clean, no x: L2 right-angle mark at D′ inside the flap. L3 straight angle 180° along BC at D′: lower angle (A D′ B, orange) + 90° + top angle (E D′ C, violet). L4 triangle A B D′: angle at A + lower = 90°.
  L5 the angle at A (blue in L4) turns violet = top. L6 small triangle D′ C E tinted as it is named, right angles at B and C; copy of A B D′ lifts off, turns a quarter turn counter-clockwise, shrinks to half and lands on D′ C E (A→D′, B→C, D′→E; checked in verify.py).
  L7 `AB = 8` ↔ `D′C = 4`, "half". L8 `AD′ = 10` ↔ `ED′ = 5` ✓. L9 when-to-use pill.
- **traps** (6), parent TrapCard, each length lit red on the figure: L1 D 6 = BD′. L2 B 4 = D′C. L3 A 3 = EC, `8 − 5 = 3`.
  L4 E 8: E drawn on C as a ghost, card "all of CD, but D′C = 4". L5 all four lit with their names. L6 green triangle `3² + 4² = 5²`.
- **variant** (2): sheet labelled 18 and 30, drawn 18 wide and 22 tall (off scale) until the pause ends, D′ and E lettered, DE "?". **try2**: parent pause.
- **variant-sol** (6): true scale, note "now drawn to scale" during L1: D′ (18, 24), E (10, 30). L1 `30² − 18² = 900 − 324`. L2 `= 576 = 24²`, BD′ = 24. L3 `D′C = 6`. L4 `18 → 6`: `÷ 3`, `30 ÷ 3` (no result yet). L5 `DE = 10`, chime at END. L6 `EC = 8`, `6–8–10`.
- **recap** (3): L1 flap flips once more. L2 matching lengths same colour, right-angle marks at B, C, D′. L3 `<SignOff start={at(scene, 2, 0.1)} text="Try the fold yourself!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Where's the Fold?"** (last word red). Figure: the off-scale sheet with the flap folded, D′ on the right edge, crease dashed, DE marked "?". Labels 8 and 10 only; no 3, 4, 5, 6 lengths, no right-angle marks.
