# Build brief: 2026-12-24-multiply-factors-of-36

Answer **6⁹** (index 3, choice D). Variant (factors of 64 as a power of 8) answer **8⁷**.
TWIN of `2026-12-14-multiply-factors-72` and close to `2026-12-24-multiply-divisors-144`, `2026-12-24-seventy-two-to-the-k`: space them apart.

Question `amc_practice_amc8_mixed_template:c1-386` (level 4). `narration.json` and `verify.py` are the contract.
Bank prompt (verbatim): "What is the product of all the positive factors of \(36\)?"
Choices in order: \(6^{2}\), \(6^{4}\), \(6^{8}\), \(6^{9}\), \(6^{18}\).

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips (lettered A–E) on screen by ~8 s; each chip pulses as it is said.
- Badge "AMC 8-style · Level 4". Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Never chain false equations.
- The bank has no figure; nothing is to scale.

## Not on screen before
- Pairs, factor list, "9 factors": sol1-pairs. 6⁹ as the answer: sol1-sixes L4 (chip D ticks on L5). Table: sol2 L2.
- Before the pause the product shows only as "1 × 2 × … × 36" with the tag "factors only", never its size.
- Variant: no pairs before variant-answer L1; 8⁷ on L4.

## Shared visual: factor table (sol2), 3 × 3, cells 170 × 120 px, gap 14 px, x ≈ 260 to 798, y ≈ 270 to 658; right panel x 1000–1840
```
 1   2   4
 3   6  12
 9  18  36
```

## Scenes
- intro: factor tiles, all face down, drop into a big "×" machine; "?" on the output slot. No values, no count.
- question: prompt card, five chips.
- asked: L1 "36 ÷ 4 = 9 ✓", "1 and 36 count". L2 "product = multiply", "6^?" pulses.
- sol1-pairs: L2 rows 1 × 36, 2 × 18, 3 × 12, 4 × 9 at the left (small teal, partner purple). L3 "5 ✗", then "6 × 6" with one 6 dashed. L4 the dashed copy fades; one 6 tile stands alone (gold). L5 "4 pairs + one 6 = 9 factors".
- sol1-sixes (KEY VISUAL): L1 a pair card splits into two "6" tiles ("36 = 6 × 6"). L2 all four cards split: a row of eight 6 tiles, the lone gold 6 slides to the end. L3 "8 + 1". L4 **6⁹**. L5 chip D ✓.
- sol2: L1 "36 = 4 × 9 = 2² × 3²". L2 headers 1 2 4 across, ×1 ×3 ×9 down. L3 rows fill. L4 column tags 0, 1, 2. L5 "0 + 1 + 2 = 3", "3 × 3 = 9 twos". L6 row tags 0, 1, 2, "9 threes". L7 2 and 3 tiles join into nine 6s, "2⁹ × 3⁹ = 6⁹". L8 tip card.
- traps: L1 the row of nine 6 tiles, the gold one drops out → 6⁸. L2 "36⁹ = 6¹⁸". L3 a pair joins into one 36, "counted twice". L4 four pair cards each stamped "6" ✗, "each is 6 × 6", and the gold 6 drops out. L5 "6² = 36", one tile lit of nine.
- variant: card "Factors of 64, multiplied = 8^?".
- variant-answer: L1 1 × 64, 2 × 32, 4 × 16, 8 alone. L2 six 8 tiles. L3 "6 + 1". L4 **8⁷**.
- recap: L1 pairs with the gold tile in the middle. L2 "2 per pair + 1". L3 `<SignOff start={at('recap', 2, 0.1)} text="Keep on pairing!" />`.

## Traps in one line
6² = 36 itself; 6⁴ = each pair counted as one 6 and the lone 6 lost; 6⁸ = forgets the lone 6; 6¹⁸ = 36⁹, everything twice.

## Thumb
Hook "What Comes Out?" (red "Out?"). Figure: the "×" machine with face-down tiles going in and "36" on its front. No lone 6, no pairs, no powers.

## As built (Composition.tsx)
- Table is 3 × 3 at x 300–838, y 330–718 (headers above, 0/1/2 tags below for the 2s, to the right for the 3s); right panel x 1000.
- sol1-sixes: four pair cards on top, a row of nine slots (eight green 6s, the lone amber 6 slides in at the end), choice chips at y 735 (D ✓ on L5).
- traps: one choice chip per trap at the top (struck once explained); C drops the middle tile, E shows nine "36" tiles and a pair merging into one 36, B stamps a struck "6" under each pair card, A lights the 36 among the nine factors.
- Thumb: the "×" machine with "36" on its front, four face-down tiles, "?" slot; hook "What Comes Out?".
- After review: captions spell powers out ("6 to the 9th"); every KaTeX exponent sits on a base of 60 px or more; choice chips in sol1-sixes at y 718.
- sol2: "36 = 4 × 9 = 2² × 3²" slides to the right panel and stays until L4. traps E: 2 × 18 = 36 stays on screen with 36⁹ = 6¹⁸. Thumb: "factors of 36" on the machine.
