# Build brief: 2026-12-24-k-square-cube-product

Question `amc_practice_amc8_number_theory_template:c1-285`. Answer **2250** (choice D, index 3). Variant (2⁷ · 3⁵ · k) answer **96**.
Parent: none (NEAR). `2026-10-30-square-and-cube` is only the same topic; two `asked` lines are its stock lines.

Prompt (verbatim): "What is the smallest positive integer \(k\) such that \(2^5 \cdot 3^4 \cdot 5^3 \cdot k\) is both a perfect square and a perfect cube?"
Choices, in this order: A \(90\) · B \(180\) · C \(450\) · D \(2250\) · E \(4500\)

## Rules for every scene
Badge "AMC 8-style · Level 4". `narration.json` and `verify.py` are the contract. Lines (L1…) are 1-based inside a scene.
New numbers appear on the line that says them. Numbers ≥ 48 px, KaTeX; one equation per row. Traps #ef4343, correct #21c45d.
Primes: 2 blue, 3 violet, 5 orange. Blocks added by k have a green #0cc281 outline. No geometric figure, so nothing has a scale.
try1 / try2: question card + `<Countdown seconds={5}>`; the variant card has no choices.

## Main visual: six-slot trays
One tray of 6 slots per prime, split 2 | 2 | 2 above (square) and 3 | 3 below (cube). Blocks fill from the left: 5 twos, 4 threes, 3 fives.
Empty slots are dashed. The trays (with six slots) must not appear before sol1-rule L4: they give the method away.

## Scenes
- intro: the product `2^5 · 3^4 · 5^3 · ?` with a "square" stamp and a "cube" stamp waiting.
- question L2: product with k; L3: stamps "perfect square", "perfect cube"; L4: "smallest k"; L5: choice row.
- asked L1: 9 = 3 × 3, 400 = 20 × 20 as squares. L2: 8 = 2 × 2 × 2, 1000 = 10 × 10 × 10 as cubes. L3: loose blocks fly into the product; one tries to leave and bounces back.
- sol1-rule L1: chip "square: even". L2: chip "cube: multiple of 3". L3: both chips join. L4: number line 0, 6, 12, … and the empty trays.
- sol1-primes L1: tray of twos, 5 filled, 1 added. L2: threes, 4 filled, 2 added. L3: fives, 3 filled, 3 added. L4: greyed-out 7, 11.
- sol1-total L1: `k = 2 · 3^2 · 5^3`, next row `2 × 9 × 125`. L2: `18 × 125`. L3: `k = 2250`, choice D green (reveal, chime).
- sol2 L2: full trays regroup into six bundles 2·3·5, `30^6`. L3: `30^3 × 30^3`, next row `900^3`. L4: the given blocks make three bundles, `30^3`.
  L5: left over 2, 2, 3 → `12`, `12 × 30^3`. L6: two rows, target `30^3 × 30^3` over product `12 × 30^3 × k`; `12k = 27000`. L7: `k = 2250`. L8: chip "aim for the target".
- traps: trays after each k, wrong tray red. L1 A 90: exponents 6, 6, 4. L2 C 450: 6, 6, 5. L3 E 4500: 7, 6, 6 (7th block spills out). L4 B 180: 7, 6, 4.
- variant: `2^7 · 3^5 · k`. variant-answer L1: threes 5 → 6. L2: twos, 7 blocks, a second tray of six opens, 12 slots. L3: 5 added, `2^5 = 32`.
  L4: `3 × 32`. L5: `k = 96` (reveal). L6: `2^{12} · 3^6`, next row `12^6`.
- recap L1: chip "multiple of 6". L2: trays fill. L3: `64 = 8 × 8`, next row `64 = 4 × 4 × 4` (don't show the next one, 729). L4: SignOff "See you next time!".

## Traps
- A 90 = 2 · 3² · 5: one 5 instead of three (bank note). B 180 = 2² · 3² · 5: 2 one too many, 5 too few (no bank note).
- C 450 = 2 · 3² · 5²: two 5s instead of three (bank note). E 4500 = 2² · 3² · 5³: two 2s instead of one (bank note).

## Not on screen early
2250 before sol1-total L3 (choice row excepted); "multiple of 6" and trays before sol1-rule L4; 30^6 before sol2 L2; 96 before variant-answer L5.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook: "Find the Missing k" + `2^5 · 3^4 · 5^3 · ?` in coloured blocks. No trays, no six, no choices.

## As built (where it differs from the plan above)
- Written fresh (no parent, no sibling copied). Cues come from words.json `w()`; bunched spoken numbers use the voiced stretches (`:segs`) via `seg()`.
- The loose blocks (5 twos, 4 threes, 3 fives) are the figure of `asked` L1/L3, try1 and try2; blocks k adds in `asked` L3 are "?" blocks.
- sol1-rule L1-L2: `400 = 2^4 · 5^2` and `1000 = 2^3 · 5^3` as blocks in two / three equal sets. L4: number line 0-12, dots mark even / multiple of 3.
- sol2: the trays stacked, so one column = 2 · 3 · 5 = 30; columns grouped 3 + 3 (30^3 each), then in pairs (900 each). L6: two bars, target over product × k.
- traps: the picture and the red chip switch in one cut, when the choice's number is spoken. E and B: the 7th block has a red outline outside the tray.
- variant-answer L6: `(2 × 2 × 3)^6` stands between `2^{12} · 3^6` and `12^6`.
- After review: windows that replace each other cut straight over (no cross-fade). variant-answer L1-L2 show "every exponent: a multiple of 6", then "7 is past 6 / next multiple of 6: 12". Captions say "2 to the 5th", not 2⁵ (the ⁴-⁷ glyphs are thin in the caption font).
