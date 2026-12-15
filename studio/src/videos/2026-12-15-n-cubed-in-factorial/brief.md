# Builder brief: 2026-12-15-n-cubed-in-factorial

Question `amc_practice_amc10_number_theory_template:c2-068` (AMC 10, level 5): for how many n, 1 ≤ n ≤ 100, is n! NOT
divisible by n³? Choices A 25, B 40, C 41, **D 42** (correct), E 51. `verify.py` asserts every number below.
App-first (`"mp4": "pending"`): build scenes, voice, stills and the Thumb, but do NOT render video.mp4.

Hook pattern: **real-world setup** (sugar cubes packed in n × n × n crates). Sign-off: "Happy solving!" (`SignOff text="Happy solving!"`).
59 narration lines. Line numbers below = global 1-based order (scene id, index in scene).

## Global rules
- Never show 42, a "42" tally, or a highlight on choice D before line 38 (sol1-total, 1). Chime at the END of line 38.
- Never show the failure counts 25 / 15 before the lines that say them (15 and 18). Never show 40 / 41 / 51 as results outside the traps scene.
- The variant's 16 appears only on line 57. Its "15 primes" only on line 53.
- Persistent visual for Solution 1: a **hundred chart** (10 × 10, cells 1–100, row 1 = 1..10 at top). It is the running tally:
  primes red `#ef4343` (25 cells), doubles of primes orange (15 cells: 4, 6, 10, 14, 22, 26, 34, 38, 46, 58, 62, 74, 82, 86, 94),
  8 and 9 red-purple, every other cell (incl. 1) green `#21c45d` once shown to work. Keep it on the right in sol1-fails,
  sol1-special and sol1-total; the left is the working.
- Math at ≥ 48 px, `\dfrac` for fractions. Write n! / n³ with KaTeX. Stage above y ≈ 860.

## Scenes

**intro** (lines 1–2, chapter "The question"; figure from frame 0). Left: a pile of small sugar cubes labelled `6! = 720 cubes`.
Right: an isometric crate drawn as a 6 × 6 × 6 cube (grid lines on the 3 visible faces) labelled `6 × 6 × 6 = 216`.
Line 1: keep 6 as the worked example and add the general chip `n! cubes → n × n × n crates` above it.
Line 2: a big "?" over a small leftover pile.

**question** (lines 3–6). Full question card by ~8 s: "For how many integers n with 1 ≤ n ≤ 100 is n! not divisible by n³?" and the
choice row A 25 · B 40 · C 41 · D 42 · E 51. Line 5: `n! = 1 · 2 · 3 ⋯ n`. Line 6: name line.

**asked** (lines 7–8). Line 7: highlight "not divisible" (Mark sweep) and `1 ≤ n ≤ 100`. Line 8: the crate example returns:
`720 = 3 × 216 + 72`; three crates fill, the `72` leftover pile in red. (6 being a failing case is fine; it is not the answer.)

**try1** (line 9): pause card, Countdown 5, question + choices visible.

**sol1-copies** (lines 10–12, chapter "Solution 1: Find three copies of n"). A row of tiles `1 2 3 ⋯ n−1 | n`.
Line 10: `n! = (1 · 2 ⋯ (n−1)) × n`. Line 11: the `n` tile glows green with tag "copy 1 (free)". Line 12: a bracket under
`1 · 2 ⋯ (n−1)` labelled "need n × n here" (i.e. n² must divide (n−1)!), two empty slots "copy 2", "copy 3".

**sol1-fails** (lines 13–19). Left working, right the hundred chart (blank).
- 13: tiles 1..7, tile 7 green "free". `7! = 7 × (1·2·3·4·5·6)`.
- 14: tiles 1–6 each get a small grey "no 7" cross; copies 2–3 slots stay empty → red "7 fails".
- 15: all 25 primes turn red on the hundred chart (a quick sweep in order), counter `primes: 25`.
- 16: tiles 1..14, tile 14 green "free"; tile 7 gold, tag "the only 7 below 14".
- 17: show `14 × 14 = 2 · 2 · 7 · 7` → "need two 7s, have one" → red "14 fails".
- 18: the 15 doubles turn orange on the chart, counter `doubles of primes: 15`, small note `4 = 2 × 2 too`
  (below 4 only 2 is even: one 2, but 4 × 4 needs four 2s; optional subtitle chip, not spoken beyond "even four").
- 19: cell 1 turns green; `1! = 1`, `1 ÷ 1 = 1 ✓`.

**sol1-teams** (lines 20–25, chapter "The three-teams trick"). Tiles 1..12 on the left.
- 20: `12 = 3 × 4`.
- 21: Team box 1 `[12]` (green); Team box 2 `[3 × 4 = 12]` (purple `#7b61ff`); tiles 12, 3, 4 lit in their team colour.
- 22: Team box 3 `[6 × 8 = 48 = 4 × 12]` (teal); tiles 6, 8 lit. Mark "4 × 12".
- 23: the five lit tiles 3, 4, 6, 8, 12 pulse once; check mark "12 works ✓".
- 24: generalise: team boxes become `[n]`, `[a × b = n]`, `[2a × 2b = 4n]`; chip `a, b ≥ 3` and `2a < n, 2b < n` (since the other factor ≥ 3).
- 25: two condition chips `a ≠ b` and `b ≠ 2a, a ≠ 2b`. Optional mini red examples (not spoken, small but ≥ 48 px):
  `9 = 3 × 3` (a = b) and `18 = 3 × 6` (2a = 6 = b, a repeat). If shown, keep them small and grey-red, no counts.

**sol1-special** (lines 26–36, chapter "Nine special cases"). Hundred chart on the right (primes red, doubles orange still on).
- 26: the 9 special cells get a dashed outline: 8, 9, 16, 18, 25, 32, 49, 50, 98. Label "9 special".
- 27: three group chips: `3² = 9, 5² = 25, 7² = 49` and `2·3² = 18, 2·5² = 50, 2·7² = 98`.
- 28: chip `8, 16, 32` (powers of two). Title "count the prime factors".
- 29: tiles 2, 4, 6, 8 with little badge counts 1, 2, 1, 3 under them.
- 30: `1 + 2 + 1 + 3 = 7` vs `8³ = 2⁹` needs 9 → red "8 fails"; cell 8 red-purple.
- 31: tiles 3, 6, 9 with badges 1, 1, 2 → `= 4`.
- 32: `9³ = 3⁶` needs 6 → red "9 fails"; cell 9 red-purple.
- 33: `16! : 8 + 4 + 2 + 1 = 15` twos (show as 16/2, 16/4, 16/8, 16/16 → 8, 4, 2, 1), vs `16³ = 2¹²` → green ✓.
- 34: `32! : 31 twos` vs `32³ = 2¹⁵` → ✓. Cells 16, 32 green.
- 35: `25! : 6 fives` (tiles 5, 10, 15, 20, 25 with badges 1,1,1,1,2) vs `25³ = 5⁶` → ✓ "just enough". Cell 25 green.
- 36: `49! : 8 sevens` vs `49³ = 7⁶` → ✓. Then 18, 50, 98 tick green ("even more"). Do not put the numbers 8/12/16 for the doubles on screen
  (not spoken). After this line every non-red/orange/purple cell (1, 12, 15, 16, …) is green: sweep the remaining cells green.

**sol1-total** (lines 37–38). Line 37: tally `25 (primes) + 15 (doubles) + 2 (8 and 9)`. Line 38: `= 42`, then choice row with D
highlighted green, Answer badge "D · 42". Chime at end of line 38. Small confetti OK.

**sol2** (lines 39–44, chapter "Solution 2: The biggest prime").
- 39: `n = … × p`, p = biggest prime factor (boxed).
- 40: number line 0..n with ticks at p, 2p, 3p, … (generic).
- 41: row "1 or 2 multiples → n = p or 2p → fails" (red).
- 42: row "3 or more → works" (green), footnote chip "except 8 and 9" (red-purple).
- 43: `91 = 7 × 13`; number line 0..91 with ticks at 13, 26, 39, 52, 65, 78, 91, counter "7 multiples" → ✓ "91 works".
- 44: two chips: "Biggest prime → fast" / "Three teams → why".

**traps** (lines 45–49, chapter "Common traps"). One red trap card per wrong choice, each with its sum:
- A `25` = primes only (line 45), small example "misses 14".
- B `25 + 15 = 40` (line 46), "misses 8 and 9".
- C `25 + 15 + 1 = 41` (line 47), "caught 9, missed 8".
- E `25 + 15 + 11 = 51` (line 48), "if 3 × prime failed too" (3p ≤ 100: 11 numbers).
- 49: on card E: `15 = 3 × 5`, teams `[15]`, `[3 × 5]`, `[6 × 10 = 60 = 4 × 15]` → ✓.

**variant** (line 50, chapter "Your turn: a variant"): card "For how many n with 1 ≤ n ≤ 50 is n! NOT divisible by n²?" (no choices).
**try2** (line 51): pause card, Countdown 5, variant card visible.

**variant-sol** (lines 52–57). A 1–50 chart (5 × 10) as tally.
- 52: team boxes `[n]`, `[ ? ]` (only two teams).
- 53: the 15 primes ≤ 50 red, counter `15`.
- 54: `14`: teams `[14]`, `[2 × 7]` ✓.
- 55: `4`: `1 · 2 · 3 = 6`, `6 ÷ 4` not whole → red, cell 4 red.
- 56: `9`: `[9]`, `[3 × 6 = 18 = 2 × 9]` ✓.
- 57: `15 + 1 = 16`, answer badge "16", chime at end of line.

**recap** (lines 58–59). Line 58: one card: `n! = (1 · 2 ⋯ (n−1)) × n` with "one n free", "build the rest", "watch the primes".
Line 59: `<SignOff start={at('recap', 1, 0.1)} text="Happy solving!" />`. Recap `hold: 2`.

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"Just the Primes?"** with "Primes" in red `#ef4343` (the choice-A trap).
- Figure: big KaTeX `n! ÷ n³` with `1 ≤ n ≤ 100` under it on the left; on the right a 10 × 10 hundred chart with the prime cells
  tinted red and a few non-prime cells (e.g. 8, 9, 14) showing "?" in purple. No answer, no count, no choices.
- Title "Is n! Divisible by n³? Check 1 to 100 | AMC 10 Number Theory" shares no word with the hook.

Title pairs considered: (1) "Is n! Divisible by n³? Check 1 to 100" / "Just the Primes?" ← chosen; (2) "When Does n³ Fail to Divide n!?" /
"Leftover Cubes?"; (3) "n! vs n³: Which n Leave a Remainder?" / "1 to 100: Which Fail?"; (4) "Sugar Cubes in n×n×n Crates" / "Any Left Over?";
(5) "Three Copies of n Inside n!?" / "Only Primes Fail?". (1) beat (2): it contains the exact search phrase "n! divisible by n³" and its thumb names the real trap (choice A).
