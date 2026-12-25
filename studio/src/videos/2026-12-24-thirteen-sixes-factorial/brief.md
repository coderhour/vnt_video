# Build brief: 2026-12-24-thirteen-sixes-factorial

Answer **27 (index 2, choice C)**. Variant: **smallest n with 14⁸ dividing n!: 49**.
NEAR; topic neighbors `2026-12-14-sevens-in-factorial` (sevens jar) and `2026-12-24-five-threes-to-thirty`: stock lines only. Different look: two collecting trays, 2s and 3s.

Question `amc_practice_amc8_number_theory_template:c1-659` (level 4). No figure in the bank; nothing is drawn to scale.
Bank prompt (verbatim): "Here \(n!\) means \(1 \times 2 \times \cdots \times n\). What is the smallest positive integer \(n\) such that \(6^{13}\) divides \(n!\)?"
Choices in order: \(24\), \(26\), \(27\), \(28\), \(30\).

## Global rules
- 1920×1080, stage above y ≈ 860. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed). `narration.json` and `verify.py` are the contract.
- question: full prompt card and all five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, the question (or variant) card still visible, calm. Variant cards show no choices.
- Show only numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line, the one strong motion beat. Never write a false chained equation.

## Not on screen before
- "3s are harder to find": sol1-scarce L1. Any multiple of 3 past 24, or 27, outside the choice chips: sol1-grow L4 shows only "3 × 3 × 3", the tile number 27 at sol1-grow L8.
- Variant: which prime matters before variant-answer L1; "7 × 7" only on L3, 49 as a number only on L5.

## Shared visual
Number tiles 1, 2, 3, … in rows of ten; a multiple of 3 drops one green "3" coin per factor into a tray with 13 slots (primary); even tiles drop purple "2" coins into a second 13-slot tray.

## Scenes
- intro: an empty 13-slot tray labelled "6", a factorial strip 1 × 2 × 3 × ⋯ feeding it.
- question: L2 definition strip. L3 "6¹³ divides n!", "smallest n = ?". L4 five chips.
- asked: L1 6¹³ as thirteen "6" coins. L2 each coin splits into a 2 and a 3; two 13-slot trays. L3 "enough of both".
- sol1-scarce: L1 tiles: every second one tagged 2, every third one tagged 3. L2 the 2-tray slides aside, "check later".
- sol1-grow: counter "3s". L1 3, 6 one coin each, 9 two: counter 4. L2 12, 15 → 6; 18 = 2 × 3 × 3 → 8. L3 21, 24 → 10, three empty slots glow. L4 next tile shows "3 × 3 × 3" with its number covered. L5 three coins land, counter 10 → 13. L6 the 2-tray fills from thirteen even tiles (at least one each). L7 "n = ?". L8 the cover lifts: **27**, chip C ✓. L9 tile 26 with counter 10.
- sol2: three layer rows "multiples of 3", "of 9", "of 27". L2 an example 27 with three coins, one per layer. L3 a ghost row "of 81", crossed out. L4 "26!: 8 + 2 = 10". L5 "27!: 9 + 3 + 1 = 13", 2-tray ticked. L6 tip card.
- traps: L1 "24!: 8 + 2 = 10". L2 tiles 25, 26 empty. L3–L4 tile 27 with one coin missing, counter 12, then 30 → 13. L5 28! = 28 × 27! ticked, tag "not the smallest".
- variant: "14⁸ divides n!", "smallest n = ?".
- variant-answer: L1 "14 = 2 × 7", 8-slot tray for 7s. L2 tiles 7, 14, 21, 28, 35, 42: counter 6. L3 covered tile "7 × 7", two coins, 6 → 8. L4 "24 even numbers", "n = ?". L5 **49**.
- recap: L1 the base splits, the scarce prime glows. L2 a tile dropping several coins. L3 `<SignOff start={at('recap', 2, 0.1)} text="Happy factor hunting!" />`.

## Traps in one line
24 = a multiple of 6 but only ten 3s; 26 = still ten 3s; 30 = gave 27 only two 3s; 28 = works, not the smallest.

## Thumb
Hook "Enough Yet?" (red "Yet?"). Figure: a 13-slot tray of "6" coins half full under "1 × 2 × 3 × ⋯ × n". No 2s-and-3s split, no 27.
