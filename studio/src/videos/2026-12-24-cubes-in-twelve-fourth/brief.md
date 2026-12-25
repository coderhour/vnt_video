# Build brief: 2026-12-24-cubes-in-twelve-fourth
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_number_theory_template:c1-141`. Answer **6 (C, index 2)**. Variant answer **8 (18⁵)**.
Parent: 2026-11-19-million-square-cube-factors (NEAR: no shared scenes to copy, only helpers). The bank has no figure. Visual language: prime chips dealt into three trays, then a small 3 × 2 table (not the parent's 7 × 7 dot grid).
Title: Can You Find the Cubes Inside 12⁴? | AMC 8 Factors
Prompt (verbatim): "How many positive factors of \(12^4\) are perfect cubes? Count \(1\) as a perfect cube."
Choices: A \(2\), B \(4\), C \(6\), D \(9\), E \(45\)

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers (L1...) are 1-based within each scene; `at()` is 0-indexed.
  A `captions` map writes fractions and short lists as digits: if you reword a line, update its key.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, `\dfrac`, one step per row.
- Prompt card and choice row (A-E, order above) on screen from the question scene and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- Any factorization before sol1 L1; exponent options before sol1 L6. The list of cubes only from sol1 L10.
- "6" as the count first at sol1 L9 (sol1 L6 and L7 use 6 as a number of twos or threes: keep it inside the option row). Do not number the table cells before L9.
- Variant card without choices; count 8 first at variant-answer L5.
## Scenes
Chips: two = violet `#7b61ff`, three = amber `#f59e0b`; allowed options green, others grey.
- intro: a big `12^4` with loose number tiles drifting around it, all marked "?".
- question: card right, `12^4` left. L4 `1 × 1 × 1 = 1`; L5 pulse the choices.
- asked: L1 `12 × 12 × 12 × 12`; L2 `2 × 2 × 2 = 8`; L3 chips "divides 12⁴" and "perfect cube".
- sol1: L1 `12 = 2 × 2 × 3`. L2 four 12s burst into 8 violet and 4 amber chips, `2^8 × 3^4`. L3 a factor tray takes some chips. L4 three equal trays. L5 "multiple of 3" on both rows.
  L6 row 0-8, 0, 3, 6 green, 9 crossed out past the end. L7 row 0-4, 0, 3 green, 6 crossed out. L8 empty 3 × 2 table, `3 × 2 = ?`. L9 `6`, tick C.
  L10 cells fill in spoken order: row without threes 1, 8, 64; row with three threes 27, 216, 1728.
- sol2: L1 `root³ = cube`. L2 one root tray copied three times. L3 `3 × (twos) ≤ 8`, at most 2. L4 `3 × (threes) ≤ 4`, at most 1. L5 `2 × 2 × 3 = 12`.
  L6 the six factors of 12, each with an arrow to its cube from the table. L7 tip card.
- traps: L1 E, `9 × 5 = 45`. L2-L3 D, three-options row 0, 1, 2 with 1 and 2 struck, one chip that can't fill three trays. L4 B, table without its "6 twos" column (64 and 1728 = 64 × 27 fall out). L5-L6 A, only the no-twos column 1, 27.
- variant: `18^5`. variant-answer: L1 `18 = 2 × 3 × 3`, `2^5 × 3^10`; L2 0, 3 green; L3 0, 3, 6, 9 green; L4 `2 × 4 = ?`; L5 `8`.
- recap: L1 the two option rows; L2 "0, 3, 6, 9, ..."; L3 `<SignOff text="Happy factor hunting!" />`.
## Traps in one line each
A 2 = options for the threes only; B 4 = forgets six twos (bank note); D 9 = threes used 0, 1 or 2 times (bank note); E 45 = every factor (bank note).
## Thumb
"Which Ones Fit?": big `12⁴` with number tiles 8, 12, 36 marked "?" (mix of cubes and non-cubes, no ticks, no count).
