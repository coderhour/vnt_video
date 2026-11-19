# Builder brief: 2026-11-18-palindromes-by-11

Question `amc_practice_amc8_number_theory_template:c1-099` (no bank figure). Answer **C = 82**. Variant (EVEN five-digit
palindromes divisible by 11) answer **36**. `narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean).
Don't change maths or meaning; list any reworded line. Line numbers are 0-indexed within each scene (L0 = first line).
`caption_digits: true`, plus a `captions` map that writes digit pairs as `(a, b)` (so "8 2" never reads as 82). 50 lines. Hook pattern: surprise (1 6 _ 6 1 can never be made a multiple of 11).

Choices (letters fixed): A 74, B 81, C 82, D 86, E 90.

## Global rules
- **Letters clash:** digit letters a, b, c (lowercase italic KaTeX, inside coloured tiles) vs choice letters A–E (uppercase, in
  choice chips). Keep them visually distinct. "Choice C" in `sol1-count` L3 is the choice chip, not the digit tile c.
- **TTS risk:** the lowercase letter "a" at the start of a phrase may be read as the article "uh". The script says "digit a" where it
  could blur. If `--check` flags "a" / "b" / "c", reword to "digit a" etc. (and report it).
- **Never show 82** outside the choice row before `sol1-count` L3 (no badge, no "90 − 8 = 82" row until L3). Never show 8 stuck pairs
  as a total before `sol1-count` L3 either ("4" chips per side are fine from L1/L2).
- **Never show 36** before `variant-answer` L3. No variant numbers (40, 4) before `variant-answer` either.
- No "mod", no ≡, no Σ. Words or plain arithmetic only. Use "×" for times, "−" for minus.
- Central object: **digit-tile row** of 5 rounded tiles (~130 px, digit ≥ 72 px). Roles by colour, same in every scene:
  a (outer pair) = primary `#0cc281`, b (inner pair) = secondary `#7b61ff`, c (middle) = amber/neutral highlight (e.g. `#f5a524`)
  so the middle slot reads as "the fixer". Palindrome symmetry: outer tiles same colour, inner tiles same colour.
- Above each tile in the rule scenes: a sign chip `+ − + − +` (≥ 48 px).
- "Score" = the alternating sum. Show it as a labelled box: `score = 2(a - b) + c`.
- Stage above y ≈ 860. Maths ≥ 48 px. Red `#ef4343` only for traps, ✗ marks and the two STUCK table rows; success `#21c45d` for the answer.
- SFX: soft chime at the END of `sol1-count` L3 and `variant-answer` L3; tick per second on both pause cards.
- No figures to measure: nothing here is geometry, so no off-scale concern. The table must not show a row-count total.

## intro (1 line) — chapter "The question"
- L0: from frame 0, tiles `1 6 ? 6 1` (middle tile empty with a "?"), "÷ 11" tag beside. On "No middle digit", the middle tile
  quickly flickers through 0, 1, 2 … 9 (one digit per ~4 frames, steps, no tween), each with a tiny red ✗; ends back on "?".
  Shown: 1, 6, 6, 1, 11, digits 0–9. Don't show any quotient.

## question (4 lines)
- L0: question card fades in: "A palindrome reads the same forward and backward." No example tiles here (`asked` L0 says one).
- L1: card line 2: "How many five-digit palindromes are divisible by 11?"
- L2: choice row A 74 · B 81 · C 82 · D 86 · E 90, each chip highlights as it's said.
- L3: name line; keep the card, nothing new.

## asked (3 lines)
- L0: tiles `a b c b a` (coloured by role), mirror arcs linking a↔a and b↔b; under it small tiles `1 2 3 2 1`.
- L1: under the first tile: "a ≠ 0" chip ("a is 1 to 9"); show `0 _ _ _ 0` greyed with ✗ "only 4 digits". Shown: 0, five.
- L2: goal chip: "Count the ones 11 divides exactly (remainder 0)". Choice row stays small at the top.

## try1 (pause, hold 5) — PauseCard (`<Countdown seconds={5}>`), question card + choices visible.

## sol1-rule — chapter "Solution 1: the eleven rule" (4 lines)
- L0: title "Test for 11". Five blank tiles with sign chips `+ − + − +` appearing left to right.
- L1: rule card: "Result is 0, 11, −11, … (any multiple of 11) → 11 divides the number".
- L2: tiles `1 2 2 2 1` with signs; row `1 - 2 + 2 - 2 + 1 = 0` (build term by term), ✓ "multiple of 11".
- L3: row `11 \times 1111 = 12221` ✓.

## sol1-score (3 lines)
- L0: tiles `a b c b a` with signs; row `a - b + c - b + a` built term by term.
- L1: the two a terms travel together, the two b terms together: row `2a - 2b + c`. Label box "score".
- L2: row `2a - 2b = 2(a - b)` then `score = 2(a - b) + c`. Bracket `a − b` and label it "difference".

## sol1-table (9 lines) — the main visual
A two-column table (or two side-by-side tables): column "difference a − b", column "middle digit c", column "score reached".
Build rows as said; never pop the whole table in at once. Keep the `score = 2(a - b) + c` box pinned at the top.
Positive differences in the left table (0 to 9), negatives in the right table (−1 to −8), so it fits without scrolling.
- L0: headers + range chip "difference: −8 … 9" with two mini rows `1 - 9 = -8` (smallest) and `9 - 0 = 9` (largest).
- L1: row `0 | c = 0 | 0` + example tiles `1 1 0 1 1` (small).
- L2: row `1 | 2 + c → c = 9 | 11`.
- L3: rows 2, 3, 4, 5 with c = 7, 5, 3, 1, score 11 each; a "−2" step arrow down the c column. Don't show the 4, 6, 8, 10
  partial scores (not said).
- L4: row `6 | 12 + c | ` — show "11? too small", "22 → c = 10 ✗". Row turns RED, label "STUCK".
- L5: rows 7, 8, 9 with c = 8, 6, 4, score 22.
- L6: right table: rows −1, −2, −3, −4 with c = 2, 4, 6, 8, score 0.
- L7: row `−5 | −10 + c |` — "0 → c = 10 ✗", "−11 → too low". Row RED, "STUCK".
- L8: rows −6, −7, −8 with c = 1, 3, 5, score −11.

## sol1-count — chapter "Solution 1: count the pairs" (4 lines)
- L0: grid of all (a, b) pairs: 9 rows (a = 1…9) × 10 columns (b = 0…9) of small dots/cells, labelled; row `9 \times 10 = 90`.
- L1: chip "difference 6" (red): cells (6,0), (7,1), (8,2), (9,3) turn red one by one, labelled in `(a, b)` notation:
  `(6,0) (7,1) (8,2) (9,3)`, then "4 stuck". Never write a pair as a two-digit number (the pair 8, 2 must not read "82" early).
- L2: chip "difference −5": `(1,6) (2,7) (3,8) (4,9)` turn red, "4 stuck". On "There's our one, six!" the hook tiles `1 6 ? 6 1`
  flash beside `(1,6)`.
- L3: `4 + 4 = 8`; then row `90 - 8 = 82` → answer reveal (strong motion beat): choice row returns, C 82 gets the green `Answer`
  badge. Chime at line end. The red cells on the pair grid form two diagonal lines; that's the "aha" picture, keep it visible.

## sol2 — chapter "Solution 2: hunt for the ten" (7 lines)
- L0: tiles `a b c b a` with a and b locked (padlock icon or dim); the c tile steps 0 → 1 → 2 … (steps), score meter beside it
  steps up by 1 each time. Show "c + 1 → score + 1". No specific a, b values (none said).
- L1: number line of scores: ten consecutive marks highlighted (the c = 0…9 window), and multiples of 11 ticks marked 11 apart.
  Label "10 scores in a row", "multiples of 11: 11 apart" → "at most one c".
- L2: extend the window by one mark (dashed, "c = 10?"): "11 scores in a row → exactly one multiple of 11".
- L3: the dashed c = 10 slot lights red: "stuck = the multiple needs c = 10"; row `score = 2(a - b) + 10`.
- L4: "difference −8 … 9" → row range "−6 … 28" (show `2(-8) + 10 = -6`, `2(9) + 10 = 28` as two small rows; said as "minus six to
  twenty-eight" — the inputs −8 and 9 are said, so the small working is fine).
- L5: "even" tag; number line −6 … 28 with ticks 0, 11, 22: 11 struck (✗ "odd"), 0 and 22 circled → `2(a − b) + 10 = 0 → a − b = −5`,
  `= 22 → a − b = 6`.
- L6: the two red diagonals from `sol1-count` come back (small), "same 8 stuck pairs"; chip "When? Misses rarer than hits → count the misses".

## traps — chapter "Common traps" (6 lines). Trap cards: red border + ✗, one per line, value big.
- L0: card E `90`: "every pair, no middle-digit check" (`9 \times 10 = 90`).
- L1: card D `86`: "found only one stuck difference": `90 - 4 = 86`.
- L2: card B `81`: "b not allowed to be 0": `9 \times 9 = 81`, "no check".
- L3: card A `74`: "same slip + the check": pair `(6,0)` struck out (its b is 0), "7 stuck pairs".
- L4: `81 - 7 = 74`; then a green-ish (neutral, not red) note: tiles `1 0 9 0 1` with `10901 = 11 \times 991` ✓ "b can be 0".
- L5: habit card (neutral): "A middle digit only goes up to 9. Check that the digit you need exists."

## variant — chapter "Your turn: even palindromes" (1 line)
- L0: card "How many five-digit palindromes are EVEN and divisible by 11?" with tiles `a b c b a`. No choices.

## try2 (pause, hold 5) — PauseCard (`<Countdown seconds={5}>`) with the variant card visible.

## variant-answer (4 lines)
- L0: last tile highlighted "even", mirror arc to the first tile: "a = 2, 4, 6, 8".
- L1: `4 \times 10 = 40` pairs.
- L2: chip "difference 6": `(6,0) (8,2)` red.
- L3: chip "difference −5": `(2,7) (4,9)` red; row `40 - 4 = 36` → green answer badge **36**; chime at line end.

## recap — chapter "Recap" (2 lines)
- L0: card: "11 rule → score = 2(a − b) + c" and second row "Count the pairs where a middle digit 0–9 fits".
- L1: `<SignOff start={at(scene, 1, 0.1)} text="Happy palindrome hunting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"No Digit Fits?"** (2–5 words, the trap/puzzle; never 82).
- Figure: big tiles `1 6 ? 6 1` (middle tile amber with "?") and a "÷ 11" badge. No choices, no captions.

## meta.json (videos/2026-11-18-palindromes-by-11/meta.json)
- title (61 chars): `Palindromes and 11: No Digit Fits 16?61 | AMC 8 Number Theory`
- description:
  ```
  How many five-digit palindromes, like 12321, are divisible by 11?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on palindromes and divisibility by 11, solved with the alternating-sum rule and careful counting. (Level 5 of 5)
  Vantee turns each palindrome into a score, builds a table for the middle digit, then finds a faster count and explains every wrong choice.
  Then try the variant: even palindromes divisible by 11.

  <chapter lines from tts.py>
  ```
- pinned_comment: `How many five-digit palindromes (numbers that read the same forward and backward) are divisible by 11: 74, 81, 82, 86 or 90? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_number_theory_template:c1-099`, posts `[]`, no status.
