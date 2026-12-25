# Build brief: 2026-12-24-twenty-two-fifth-powers

Answer **3** (index 2, choice C). Variant (1⁹ + 2⁹ + ⋯ + 28⁹) answer **6**.
NEAR; nearest `2026-11-17-units-digit-self-powers` (1¹ + 2² + ⋯ + 12¹²): three stock lines reused. New here: every fifth power KEEPS its last digit, so the powers drop away.
Sibling `2026-12-24-sevens-sum-ends-seven` uses a four-seat ring: use the strips below instead, not a ring.

Question `amc_practice_amc8_mock_test_template:c2-214` (level 4). `narration.json` and `verify.py` are the contract.
Bank prompt (verbatim): "What is the units digit of \(1^5 + 2^5 + 3^5 + \cdots + 22^5\)?"
Choices in order: \(0\), \(2\), \(3\), \(5\), \(9\). No figure in the bank; nothing is to scale.

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat.
- No "mod" on screen. Never write a false equation like 2⁵ = 2: write "2⁵ = 32 → 2" or "2⁵ ends in 2".

## Not on screen before
- Any last-digit strip or "same last digit": sol1-look L3. 253: sol1-add L3. 3 as the answer: sol1-add L4 (the 3 chip only pulses with the other chips before that).
- Variant: 36 on variant-answer L4, 6 as the answer on L5.

## Shared visual: last-digit strips
A strip = five tiles in a row, headed "power 1, 2, 3, 4, 5". The first and fifth tiles have a green ring and an arc joining them once the fifth lands. Tile 100 px, gap 16 px.
```
2: 2 4 8 6 2    3: 3 9 7 1 3    7: 7 9 3 1 7    8: 8 4 2 6 8
4: 4 6 4 6 4    9: 9 1 9 1 9    0, 1, 5, 6: the same digit five times
```

## Scenes
- intro: a tall pile of blocks 1⁵, 2⁵, 3⁵, … 22⁵ pours into an adding machine; its display shows blurred digits and a last box "?".
- question: L2–L3 the prompt's expression builds, "⋯ + 22⁵"; L4 five chips.
- asked: L1 last box of the display lights up, "units digit". L2 "22⁵ = 5,153,632" may show greyed with only "over 5 million" bold; hide its last digit behind a blur. L3 "last digit = ?".
- sol1-look: L1 pill "last digits decide the last digit". L2–L3 the 2-strip fills: 2, 4, 8, 16, 32 with the last digits bold; arc from tile 1 to tile 5. L4–L5 the 7-strip: "7 × 7 = 49", "9 × 7 = 63", "3 × 7 = 21", "1 × 7 = 7".
- sol1-all: L1 strips for 3 and 8. L2 strips for 4 and 9. L3 four short strips for 0, 1, 5, 6. L4 all ten strips small in two columns, first and fifth columns glow: "n⁵ ends like n".
- sol1-add: L1 the exponents fall off: "1⁵ + 2⁵ + ⋯ + 22⁵" over "1 + 2 + ⋯ + 22", linked by "same last digit" (not "="). L2 number row 1 … 22 with arcs 1–22 and 2–21, "23". L3 "11 × 23 = 253". L4 the last digit **3** boxed, chip C ✓.
- sol2: rows of last-digit tiles: row 1 "1 2 3 4 5 6 7 8 9 0" for 1–10, row 2 the same for 11–20, row 3 "1 2" for 21, 22. L2 "45" by each full row. L3 "45 + 45 = 90", both rows fade. L4 "1 + 2 = 3". L5 tip card "20 terms → ends in 0".
- traps: L1 the third row missing, "90 → 0". L2 only row 1, "45 → 5". L3 only "22⁵ → 2". L4 all blocks light up. L5 exponents change to 3. L6 "2³ = 8" crossed, "2⁵ = 32" ticked.
- variant: "1⁹ + 2⁹ + ⋯ + 28⁹", "units digit = ?". No choices.
- variant-answer: L1 a nine-tile strip for 2: 2 4 8 6 2 4 8 6 2, arcs 1→5→9. L2 "n⁹ ends like n". L3 two full rows fade. L4 row "1 2 3 4 5 6 7 8" → "36". L5 **6**.
- recap: L1 big number shrinks to its last digit. L2 "n⁵ ends like n". L3 `<SignOff start={at('recap', 2, 0.1)} text="See you next time!" />`.

## Traps in one line
0 = stopped at 20⁵; 5 = only the first ten terms; 2 = only the last term's digit; 9 = cubes instead of fifth powers.

## Thumb
Hook "Don't Add Them!" (red "Don't"). Figure: "1⁵ + 2⁵ + ⋯ + 22⁵ = ▯▯▯ ?" with the last box glowing. No strips, no 253, no digit in the last box.
