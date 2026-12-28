# Review: 2026-12-24-fold-b-onto-cd
1. MUST, variant-sol L1: the sheet jumps from the off-scale drawing to true scale with no note (sol1 has one). Fix: "now drawn to scale" beside the first row during L1.
2. NICE, sol2 L6: the right panel is empty for about 5 s while triangle D′CE is named. Fix: keep the angle rows until "Same angles".
3. NICE, variant-sol L1: `30² − 18²` has no left side, so the reader can't see what it finds. Fix: start the row with `BD′² =`.
4. NICE, sol1 L1 and recap L1: the letter D′ stands on side BC before the corner has landed. Fix: show it as the flap arrives.
5. NICE, verify.py: only the main figure's off-scale drawing was asserted. Fix: assert the variant's too.

## Fixed
1. Note added beside `AD′ = 30`, gone when L2 starts.
2. Angle rows stay until "same angles", when the green pill replaces them.
3. Row now reads `BD′² = 30² − 18² = 900 − 324` (ends at x ≈ 1858).
4. D′ fades in as the flap reaches BC, in both scenes.
5. verify.py asserts that neither label used as a ruler reads 10 on the 18 by 22 sheet.
