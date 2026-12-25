# Builder brief: 2026-12-24-sheet-sixteen-by-twenty-flap
Question `amc_practice_amc8_geometry_template:c1-435` (AMC 8, level 4). Answer **10** (index 2, 3rd choice). Variant answer **5**.
NEAR to its listed parent (`2026-12-01-diagonal-fold-overlap`: another fold). It IS the sheet of `2026-12-24-fold-b-onto-cd` (8 by 10) made twice as big, so this script differs on purpose: other hook, other second solution (areas), other variant. App-first (`"mp4": "pending"`).

## Prompt (verbatim)
Rectangle \(ABCD\) shown has \(AB = 16\) and \(AD = 20\). It is folded along \(AF\), with \(F\) on side \(CD\), so that corner \(D\) lands on point \(E\) on side \(BC\). What is \(DF\)?
Choices: 6, 8, 10, 12, 16.

## Figure (height 1, y UP, scale by about 780 px)
Drawn OFF-scale on purpose: the sheet is 0.93 wide and 1 tall although the labels say 16 and 20. A (0, 0), B (0.93, 0), C (0.93, 1), D (0, 1), E (0.93, 0.368), F (0.680, 1) (exact values: `verify.py` prints them). It is a true mirror fold, so the flap animation closes exactly.
Letters outside. Crease AF dashed purple #7b61ff; flap AEF light green; old corner triangle ADF dashed ghost. The solutions keep this drawing. No ruler, no grid.

## Must not be on screen early
- BE = 12 before `sol1` line 4, EC = 8 before line 5. **10 nowhere (except the choice row) before `sol1b` line 5**; FC = 6 only in traps. The "10x" of the areas is after the reveal.
- Variant: 5 not before `variant-answer` line 4; 4 only on line 5.

## Scenes
- **intro**: sheet from frame 0, corner D folds over AF onto E; the top piece DF glows with "?".
- **question**: line 1 labels 16 (AB) and 20 (AD); line 2 crease, flap, letters E and F; line 3 DF glows; line 4 choice row, each pops as spoken.
- **asked**: line 0 DF swings down onto EF (same colour); line 1 FC grey.
- **try1**: `<Countdown seconds={5}>`, figure + question + choices.
- **sol1** (chapter): line 0 AD and AE same colour, "AE = 20"; line 1 triangle ABE shaded, square corner at B; line 2 "BE² + 16² = 20²" on the triangle; line 3 "20² − 16² = 400 − 256"; line 4 "= 144 = 12², BE = 12"; line 5 "EC = 20 − 12 = 8".
- **sol1b**: line 0 DF = EF = x, FC = 16 − x; line 1 triangle ECF shaded, "x² = 8² + (16 − x)²"; line 2 "(16 − x)² = 256 − 32x + x²"; line 3 both x² fade, 32x travels left; line 4 "32x = 64 + 256 = 320"; line 5 green "DF = 10", chime at END.
- **sol2** (chapter): line 0 the four triangles ABE, ADF (ghost), AEF, ECF in four soft colours, pulled apart a little; line 1 "16 × 20 = 320"; line 2 "ABE = 96"; line 3 "ADF = 10x", "AEF = 10x"; line 4 "ECF = ½ × 8 × (16 − x) = 64 − 4x"; line 5 "96 + 64 = 160"; line 6 "10x + 10x − 4x = 16x"; line 7 "160 + 16x = 320 → x = 10"; line 8 tip card.
- **traps** (chapter), red cards with that length glowing: 12 = BE; 8 = EC; 6 = FC = 16 − 10; 16 = all of CD: ghost F at C, "EF = 8 ≠ 16". Line 4: "x = DF" note.
- **variant** (chapter): same drawing, labels 9 (AB) and 15 (AD). **try2**: Countdown 5.
- **variant-answer**: line 0 "15² − 9² = 225 − 81"; line 1 "= 144, BE = 12, EC = 15 − 12 = 3"; line 2 "x² = 3² + (9 − x)²"; line 3 "18x = 9 + 81 = 90"; line 4 green 5, chime; line 5 "FC = 9 − 5 = 4", triangle ECF with 3, 4, 5.
- **recap**: line 0 fold replay with equal lengths in the same colour; line 1 `SignOff` text "Keep your corners sharp!".

## Thumb
Hook "One Fold. How Far?" (chip "AMC 8 Practice"). Figure: folded sheet with 16 and 20, DF glowing with "?". No 10, 12 or 8, no x equation.
