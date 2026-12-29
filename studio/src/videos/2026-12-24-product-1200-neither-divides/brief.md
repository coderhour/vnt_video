# Build brief: 2026-12-24-product-1200-neither-divides

Question `amc_practice_amc8_number_theory_template:c1-394` (level 4). Answer **C = 40** (index 2): the numbers are 30 and 40. Variant answer **45**: 10 and 45. Parent (NEAR): `2026-11-19-lcm-gcf-squared`; closer in method: `2026-11-18-product-3600-gcf-30` (reuse its `PairCard`, `Tile`, `MathChip` helpers and sol2-split layout, never its numbers).
Sister in this batch: `2026-12-24-gcf-six-lcm-sixty` (suspect cards); here three clue stamps.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed per scene (L0 = first). 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px.
Badge "AMC 8-style". Pauses hold 5 (`<Countdown seconds={5}>`), question card still visible. SFX: tick on pauses, chime at the END of the two reveal lines.

Prompt (verbatim): "Two positive integers have product \(1200\) and greatest common factor \(10\). Neither number divides the other. What is the larger number?"
Choices: A 12, B 30, C 40, D 60, E 120.

## Not on screen too early
- 40: only as choice C before sol1-check L3 (L2 shows `30 × ? = 1200`). No ✓ on C before then. No list of all three pairs at once before L3.
- 45: not before variant-answer L4 (L3 shows `5 × 2 = 10`, `5 × 9 =`).

## Scenes
- **intro**: two hidden cards `?` × `?` `= 1200`, the right one larger, no other clue yet.
- **question**: L0 name line, nothing new. L1 clue 1 "product 1200". L2 clue 2 "GCF 10" (spelled out). L3 clue 3 "neither divides the other", `?` on the larger card. L4 choices.
- **asked**: L0, L1, L2: the three stamps in a column, each with its meaning.
- **sol1-list**: L0 `10 × □`, `10 × □`. L1 `35 × 35 = 1225 > 1200`. L2 smaller: chips 10, 20, 30.
- **sol1-check**: rows with three stamp boxes. L0 `10 × 120`: ✓ ✓ ✗ (clue 3). L1 `20 × 60`: ✓ ✗ ✗ (20 goes into both). L2 `30 × ?`. L3 `40`, C badge, confetti. L4 factors of 30 above 10: 15, 30, both ✗ into 40. L5 ✓ ✓ ✓.
- **sol2** (parent-style blocks): L0 `[10][x]`, `[10][y]`. L1 `10 × 10 × xy = 100 × xy`. L2 `= 1200`, `xy = 12`. L3 rule chip. L4 1×12, 2×6, 3×4. L5 2×6 struck, "GCF 20". L6 1×12 struck, "10 divides 120". L7 `3, 4 → 30, 40`. L8 tip card.
- **traps** (red cards): L0 A `x × y = 3 × 4 = 12`. L1 B 30 tagged "smaller". L2 D `20 × 60 = 1200`, clue 2 and 3 ✗. L3 E `LCM(30, 40) = 120`. L4 `10 × 120`: clue 1 ✓, 2 ✓, 3 ✗. L5 the three stamps.
- **variant**: card "product 450, GCF 5, neither divides the other. Larger number?". **try2** pause.
- **variant-answer**: L0 `5 × 5 = 25`, `450 ÷ 25 = 18`, `xy = 18`. L1 1×18, 2×9, 3×6. L2 3×6 struck "share a 3"; 1×18 → (5, 90) struck. L3 `2, 9`, `5 × 2 = 10`, `5 × 9 =`. L4 `45`.
- **recap**: L0 blocks. L1 "share no factor" and "no partner is 1" chips. L2 `<SignOff start={at(scene, 2, 0.5)} text="Happy number hunting!" />`.

## Traps in one line each
A 12 is xy, a step · B 30 is the smaller number · D 60 from 20 × 60, GCF 20 · E 120 is the LCM of 30 and 40, or 10's partner (10 divides it).

## Thumb
Chip "AMC 8 Practice", hook **"Two Picky Numbers"**; figure: two `?` cards, stamps "product 1200", "GCF 10", "neither divides". No pair, no 40.

## As built
- Own `kit.tsx` + `s1–s4.tsx` (no figures: nothing to scale). Clue stamps = coloured numbered pills (1 violet product, 2 green GCF, 3 amber divides); verdict boxes `Boxes3` (✓/✗ on 1, 2, 3).
- **question**: small `? × ? = 1200` row and a "greatest common factor = 10" chip under the choices. **asked**: three stamps + a short meaning each (`? × ? = 1200`, biggest shared factor, smaller doesn't fit into larger).
- **sol1-list**: `10 × □` twice, `35 × 35 = 1225 > 1200`, chips 10 / 20 / 30. **sol1-check**: three rows (10×120, 20×60, 30×?→40) with `Boxes3`, factors-of-30 line, C 40 badge + confetti at the end of L3.
- **sol2**: blocks `[10][x]`, `[10][y]`; rows to `100 × xy = 1200`, `xy = 12` boxed top right; pair chips 1×12 / 2×6 / 3×4 struck or approved; `10 × 3 = 30`, `10 × 4 = 40`; tip chip.
- **traps**: A/B/D/E heads on top, one note per line; E's second line shows `10 × 120` with ✓ ✓ ✗; last line = three stamps. **variant-answer**: `xy = 18`, chips 1×18 / 2×9 / 3×6, `5 × 2 = 10`, `5 × 9 = ?` → `45` + badge. **recap**: blocks GCF·x, GCF·y, two rule chips, sign-off.
- After review: trap notes are held into the next line; the **variant-answer** rows stay to the end; question card in asked / try1 is 1740 wide (two lines).
