# Build brief: 2026-12-24-nine-bases-2026

Answer **5 (index 3, choice D)**. Variant: **1²⁰²⁸ + 2²⁰²⁸ + ⋯ + 8²⁰²⁸ ends in 2**.
NEAR; nearest `2026-11-17-units-digit-self-powers` (1¹ + 2² + ⋯ + 12¹²): five stock lines reused. There each term has its own power; here one power, so every term ends like its square, plus mirror pairs.

Question `amc_practice_amc8_mixed_template:c1-337` (level 4). No figure in the bank; nothing is drawn to scale.
Bank prompt (verbatim): "What is the units digit of \(1^{2026} + 2^{2026} + 3^{2026} + \cdots + 9^{2026}\)?"
Choices in order: \(0\), \(1\), \(4\), \(5\), \(9\).

## Global rules
- 1920×1080, stage above y ≈ 860. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed). `narration.json` and `verify.py` are the contract.
- question: full prompt card and all five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, the question (or variant) card still visible, calm. Variant cards show no choices.
- Show only numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line, the one strong motion beat. Never write a false chained equation.

## Not on screen before
- Any cycle: sol1-cycle L2. "Ends like its square": sol1-cycle L7. The digit row 1 4 9 6 5 6 9 4 1: sol1-add L1–L2. 5 as the answer: sol1-add L4; 45: L5.
- Variant: any last digit before variant-answer L3; 2 as the result before L5; 32 before L6.

## Scenes
- intro: nine towers of blocks labelled 1²⁰²⁶ … 9²⁰²⁶ pour into a display whose last box is "?".
- question: L2–L3 the expression builds. L4 five chips.
- asked: L1 last box lights up, "units digit". L2 a long digit ribbon with "more than 1,900 digits" (don't show its last digit). L3 "last digit = ?".
- sol1-cycle: a four-seat lap track per digit (seats = power 1, 2, 3, 4). L1 pill "only last digits matter". L2 track for 2: 2, 4, 8, 6. L3 tracks for 3: 3 9 7 1, 7: 7 9 3 1, 8: 8 4 2 6. L4 4: 4 6 4 6, 9: 9 1 9 1, and 1, 5, 6 constant. L5 all nine tracks small, "4 steps = full lap(s)". L6 "2026 = 4 × 506 + 2". L7 seat 2 glows on every track, "ends like n²".
- sol1-add: L1 squares 1, 4, 9, 16, 25 with last digits bold. L2 36, 49, 64, 81. L3 the nine last digits drop into a sum, "= ?". L4 **5**, chip D ✓. L5 "45", its last 5 boxed.
- sol2: L1 the row 1 4 9 6 5 6 9 4 1 with a mirror line through the 5. L2 bases 1–9 above, arcs joining 1–9, 2–8, 3–7, 4–6; 3–7 bright. L3 "7² = (10 − 3)² = 100 − 60 + 9 = 49" and "3² = 9". L4 left half 1 + 4 + 9 + 6 = 20, right half 20, "40 → 0". L5 the middle 5 alone. L6 tip card.
- traps: L1 middle tile missing, "40 → 0". L2 only the last tile, "9² = 81 → 1". L3 last tile missing, "44 → 4". L4 one 6 missing, "45 − 6 = 39 → 9". L5 "1 + 2 + ⋯ + 9 = 45" with a clover "luck". L6 the "luck" row gets a red ✗ (no other power shown: it would hint at the variant).
- variant: "1²⁰²⁸ + 2²⁰²⁸ + ⋯ + 8²⁰²⁸", "units digit = ?".
- variant-answer: L1 "2028 = 4 × 507". L2 seat 4 glows on each track, "ends like n⁴". L3 the eight digits 1 6 1 6 5 6 1 6. L4 grouped 6 6 6 6, 1 1 1, 5, "= ?". L5 **2**. L6 "32", its last 2 boxed.
- recap: L1 a giant power shrinks to a small one. L2 last digits add. L3 `<SignOff start={at('recap', 2, 0.1)} text="See you next time!" />`.

## Traps in one line
0 = forgot the middle 5; 1 = only the last term; 4 = stopped at 8; 9 = skipped one 6 (39). Adding the bases with no powers also gives 45: a coincidence (4th powers end in 3).

## Thumb
Hook "How Does It End?" (red "End?"). Figure: "1²⁰²⁶ + 2²⁰²⁶ + ⋯ + 9²⁰²⁶ = ▯▯▯ ?" with the last box glowing. No cycles, no squares, no digit in the last box.

## As built (differences from the plan above)
- sol1-cycle: the "lap tracks" are nine rows of four seats under a "power 1 2 3 4" header (rows appear as spoken, ↻ icon = start over, "n laps" labels at L5), not circular loops; the 2, 4, 8, 16, 32 row sits on the right at L2. L7 glows seat 2 on every row and shows "n²⁰²⁶ ends like n²".
- sol1-add: bases 1–9 above nine square tiles (last digit ringed), digit slots under them, the sum row, then "units digit = ?" → 5 with chip D lit.
- sol2: slot row with a dashed mirror line (two segments, nothing drawn through the 5), arcs under the bases 1–9, a tip card.
- traps: slot row with the dropped tile dimmed, chips A/B/C/E get ✗ as each is named, the "45" + clover "luck" row gets a red ✗ at L6.
- variant-answer: rows 1–8 of the seat tracks with seat 4 glowing, then eight tiles/slots and "6+6+6+6 + 1+1+1 + 5 = 32".
- Thumb: hook "How Does It End?", the sum with four boxes, last one "?".
- After review: lap table headed "number" / "power"; L5 tag "4 steps = full laps"; sol1-add row shows 1² … 9²; sol2 L5 adds "0 + 5 = 5"; traps L6 is ✗ "not a rule" under "luck".
