# Build brief: 2026-12-24-thirty-factorial-three-primes

Answer **47 (index 3, choice D); a = 26, b = 14, c = 7**. Variant: **28!: 25 + 13 + 6 = 44**.
NEAR; topic neighbors `2026-12-14-sevens-in-factorial` and `2026-12-24-dividing-by-eight-again`: stock lines only. New here: three primes in one factorial.

Question `amc_practice_amc8_number_theory_template:c1-661` (level 4). No figure in the bank; nothing is drawn to scale.
Bank prompt (verbatim): "Here \(n!\) means \(1 \times 2 \times \cdots \times n\). Write \(30! = 2^a \times 3^b \times 5^c \times m\), where \(m\) is not divisible by \(2\), \(3\) or \(5\). What is \(a + b + c\)?"
Choices in order: \(40\), \(43\), \(45\), \(47\), \(48\).

## Global rules
- 1920×1080, stage above y ≈ 860. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed). `narration.json` and `verify.py` are the contract.
- question: full prompt card and all five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, the question (or variant) card still visible, calm. Variant cards show no choices.
- Show only numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line, the one strong motion beat. Never write a false chained equation.

## Not on screen before
- Any count of 2s: sol1-twos L1; a = 26: sol1-twos L5; b = 14 and c = 7: sol1-rest L1, L2; 47 as the answer: sol1-rest L5.
- Variant: 25, 13, 6 on variant-answer L1, L2, L3; 44 only on L5.

## Shared visual
A 1–30 tile grid (three rows of ten) above three bins: 2s (purple), 3s (green), 5s (orange), each with a counter a, b, c. Coins stack above a tile in layers.

## Scenes
- intro: a big "30!" crate rattling with 2, 3 and 5 coins, "how many?".
- question: L2 "30! = 1 × 2 × ⋯ × 30". L3 "= 2ᵃ × 3ᵇ × 5ᶜ × m". L4 m tagged "no 2, 3 or 5", "a + b + c = ?". L5 five chips.
- asked: L1 a, b, c each point to an empty bin. L2 the m box with "nothing left inside".
- sol1-twos: L1 fifteen even tiles light, layer 1 = 15. L2 multiples of 4 get a second coin, layer 2 = 7. L3 8, 16, 24 a third, + 3. L4 16 a fourth, + 1; a ghost tile 32 past the edge. L5 "15 + 7 + 3 + 1 = 26", a = 26.
- sol1-rest: L1 "10 + 3 + 1 = 14", b = 14. L2 "6 + 1 = 7", c = 7. L3 ghost tiles 81 and 125 past the edge. L4 "26 + 14 + 7 = ?". L5 **47**, chip D ✓.
- sol2: chains with ÷ arrows: L2 "30 → 15 → 7 → 3 → 1", "15 + 7 + 3 + 1 = 26". L3 "30 → 10 → 3 → 1" = 14 and "30 → 6 → 1" = 7. L4 even tiles 2, 4, …, 30 shrink to 1, 2, …, 15. L5 the shorter list lights its own even tiles. L6 tip card.
- traps: L1 5s bin greyed, "26 + 14 = 40". L2 tile 25 with three coins, one red. L3 the 2s bin with only layers 15 and 7. L4 layers 3 and 1 return, "4 short". L5 tile 27 with two coins and tile 25 with one, ghosts for the missing ones.
- variant: "28! = 2ᵃ × 3ᵇ × 5ᶜ × m", "a + b + c = ?".
- variant-answer: L1 "28 → 14 → 7 → 3 → 1", 25. L2 "28 → 9 → 3 → 1", 13. L3 "28 → 5 → 1", 6. L4 "25 + 13 + 6 = ?". L5 **44**.
- recap: L1 the layers on tile 16. L2 three bins, then "+". L3 `<SignOff start={at('recap', 2, 0.1)} text="See you next time!" />`.

## Traps in one line
40 = no 5s; 43 = 2s stopped at multiples of 4; 45 = missed the third 3 of 27 and the second 5 of 25; 48 = counted 25's extra 5 twice.

## Thumb
Hook "How Many Hide?" (red "Hide?"). Figure: crate "30!" with loose 2, 3 and 5 coins spilling out (fewer than ten coins). No layers, no 26, 14, 7 or 47.
