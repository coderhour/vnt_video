# Build brief: 2026-12-01-gcd-sum-5184

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c2-031` (difficulty 5). Answer **374**
(choice C, index 2). Variant (ab = 900) answer **140**.
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides (GCD instead of "G C D", ×, exponents, pairs).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920x1080 frame (y down).
Stage above y ~ 860. App-first: no full render (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "For each ordered pair \((a,b)\) of positive integers with \(ab=5184\), take
\(\gcd(a,b)\). What is the sum of all these gcds? (Note \(5184=2^6\cdot3^4\).)" Choices: A 39, B 223, C 374, D 748, E 1296.

Hook pattern: **which is bigger / guess first** ("Over five hundred, or under? Guess now!"). Paid off in sol1-grid L8.
Sign-off: `<SignOff text="You have got this!" />` on recap L4.
Thumb hook: **"Over 500?"** (title: "Add 35 GCDs Without Listing Them | AMC 10 Number Theory"; no shared word).

## Global rules
- Full question card + choice chips A-E on screen by ~8 s (card enters on question L1 "Hi, I'm Vantee."; chips light on L6-L7).
- No ✓ on C, no "374" total, no green answer badge before sol1-grid L7 (chime at END of L7). Row sums 17, 34, 68, 136 may
  appear on L4-L6, but no running total that passes through 374 (or 223 / 748) before L7: show the seven row sums in a
  column, then the total pops in once on L7.
- Variant: no "140" before variant-answer L3 (chime at END of L3).
- Never write "τ", "min", "σ", "multiplicative" on screen. Words: "twos part", "threes part", "smaller count".
- KaTeX >= 48 px; grid numbers >= 48 px. Write GCD (caps) in on-screen words, `\gcd(a,b)` in formulas.

## Figure A: the 7 x 5 GCD grid (main visual of Solution 1, reused in Solution 2 and traps)
Rows = how many twos a takes (i = 0..6, top to bottom); columns = how many threes a takes (j = 0..4, left to right).
Cell (i, j) is the pair a = 2^i 3^j, b = 5184 / a, and its GCD = rowLabel[i] × colLabel[j].
- Row labels (twos parts), left of the grid: **1, 2, 4, 8, 4, 2, 1** (green `#0cc281`).
- Column labels (threes parts), above the grid: **1, 3, 9, 3, 1** (purple `#7b61ff`).
- Layout: grid box x 260-860 (5 cols x 120 w), y 200-760 (7 rows x 80 h); row labels at x ~ 210, column labels at y ~ 165.
  Row sums column at x ~ 930 ("= 17" ...). Right panel x 1040-1880 for equation rows.
- Cell values (all asserted in verify.py `grid`):

| row i | label | cells (j = 0..4)        | row sum |
|-------|-------|-------------------------|---------|
| 0     | 1     | 1, 3, 9, 3, 1           | 17      |
| 1     | 2     | 2, 6, 18, 6, 2          | 34      |
| 2     | 4     | 4, 12, 36, 12, 4        | 68      |
| 3     | 8     | 8, 24, 72, 24, 8        | 136     |
| 4     | 4     | 4, 12, 36, 12, 4        | 68      |
| 5     | 2     | 2, 6, 18, 6, 2          | 34      |
| 6     | 1     | 1, 3, 9, 3, 1           | 17      |

Optional small grey header "a's twos: 0 … 6" beside row labels and "a's threes: 0 … 4" above columns (>= 36 px, can be
smaller than math since it is a side note; or skip). Note: two rows are labelled 4 (i = 2 and i = 4); the 48/108 example
is row **i = 4** (a = 48 has 4 twos), column **j = 1** (1 three), cell 12. No geometry, so nothing can mislead; keep cells equal.

## Scenes

### intro (chapter "The question"), 2 lines, figure from frame 0
- Frame 0: big `ab = 5184` at top centre (x 960, y 180, ~110 px). Below it a strip of pair cards drifting in from the right
  (seeded): (1, 5184), (2, 2592), (48, 108), (64, 81), (72, 72), (81, 64) … with a counter "×35" (counter can tick up to 35
  across L1). Each card shows a small grey "gcd = ?" under it.
- L2: a big Σ-free label "GCD total" and two buttons: "UNDER 500" (purple outline) vs "OVER 500" (green outline), pulsing "?"
  between them, equal size and intensity. No hint.

### question, 7 lines
- L1: question card (prompt verbatim, KaTeX) fills the top half. L2-L3: highlight "ordered pair (a, b)" and "ab = 5184".
- L4: highlight "gcd(a, b)" and "sum".  L5: highlight the note `5184 = 2^6 \cdot 3^4`.
- L6-L7: choice chips A-E under the card, each lights as read (A, B, C on L6; D, E on L7).

### asked, 3 lines
- L1: example: 12 and 18 with divisor dots; common divisors 1, 2, 3, 6 → biggest **6** circled: `\gcd(12, 18) = 6`.
- L2: two pair cards (64, 81) and (81, 64) with a swap arrow and a "2 different pairs" tag (both `64 × 81 = 5184` ✓).
- L3: goal card: "Add the GCD of every pair" with a crossed-out long list icon ("no listing!").

### try1 (pause, hold 5): `<PauseCard>` with `<Countdown seconds={5}>`; question card + choices visible, calm.

### sol1-split (chapter "Solution 1: a twos and threes grid"), 8 lines
- L1: `5184 = 2^6 \times 3^4` shown as 6 green "2" tokens and 4 purple "3" tokens in a tray.
- L2: the six green 2 tokens split between an "a" box and a "b" box: a slider moves 0 → 6 in integer steps (step, don't
  tween through fractions) with b getting the rest; label "a: 0 to 6 twos" → "7 choices".
- L3: same for the four purple 3 tokens: "a: 0 to 4 threes" → "5 choices".
- L4: `7 \times 5 = 35` pairs (callback to the hook's ×35).
- L5: example card: a = 48, b = 108, `48 \times 108 = 5184`.
- L6: tokens: 48 = [2 2 2 2][3]  (= `2^4 \times 3`); 108 = [2 2][3 3 3]  (= `2^2 \times 3^3`).
- L7: the shared tokens light: two 2s (the smaller of 4 and 2) and one 3 (smaller of 1 and 3), the rest dim →
  `\gcd = 2^2 \times 3 = 12`.
- L8: split card: `GCD = (twos part) × (threes part)`, twos part green, threes part purple.

### sol1-parts, 4 lines
- L1-L2: a table "a's twos | b's twos | smaller | twos part": rows 0|6|0|1, 1|5|1|2, 2|4|2|4, 3|3|3|8 appear in step with
  the words (L1 row 1; L2 rows 2-4).
- L3: rows 4|2|2|4, 5|1|1|2, 6|0|0|1; then the twos parts collect into a green column **1, 2, 4, 8, 4, 2, 1** (this becomes
  the grid's row labels).
- L4: threes version, compact: a's threes 0..4 → **1, 3, 9, 3, 1** as a purple row (becomes the column labels).

### sol1-grid, 8 lines (Figure A)
- L1: grid frame appears; the green column slides to the left as row labels, the purple row slides to the top as column labels.
- L2: cells fill (stagger row by row), each = row label × column label; a small "×" hint on the first two cells.
- L3: highlight row i = 4 (label 4) and column j = 1 (label 3), crossing at cell **12**; small tag "48 & 108".
- L4: top row glows; on the right panel `1 + 3 + 9 + 3 + 1 = 17`; row-sum "17" appears at x ~ 930.
- L5: rows 2-4 sums appear: 34 (tiny "×2" note), 68, 136.
- L6: rows 5-7 sums: 68, 34, 17 (mirror arrows showing the pattern comes back down).
- L7: the sums column adds: `17+34+68+136+68+34+17 = 374` on the right panel; on "three hundred seventy-four": answer badge
  "C  374 ✓" (strong motion beat, `Answer` with chime at END of the line).
- L8: callback to the intro buttons: "UNDER 500" lights green with a check (374 < 500).

### sol2 (chapter "Solution 2: multiply two sums"), 7 lines
- L1: grid (dimmed) with row sums written as `17 × 1, 17 × 2, 17 × 4, 17 × 8, 17 × 4, 17 × 2, 17 × 1`.
- L2: `17 \times (1+2+4+8+4+2+1)` on the right panel.
- L3: `= 17 \times 22`; the 17 is linked by an arrow to the purple column labels `1+3+9+3+1 = 17`.
- L4: card: `(1+2+4+8+4+2+1) \times (1+3+9+3+1)` with "twos sum × threes sum" under it (green / purple).
- L5: brackets "open": a line from one green term (e.g. 4) to one purple term (e.g. 3) lights the grid cell 12; repeat
  quickly for 2-3 more term pairs; caption "every box exactly once" (35 products = 35 boxes).
- L6: `22 \times 17 = 374` ✓ (green, no chime needed; it was revealed).
- L7: two small cards: "grid: see every box" vs "two sums: fast, works for 3+ primes".

### traps (chapter "Common traps"), 8 lines, one red trap card per choice, each with its sum
- L1-L2: card A: `22 + 17 = 39` struck, correct `22 \times 17 = 374`; note "added instead of multiplied".
- L3-L4: card B: `\dfrac{374 - 72}{2} + 72 = 151 + 72 = 223`; note "each pair counted once, order ignored"; show (64, 81)
  and (81, 64) as one card struck → two cards; (72, 72) has no swap partner (it's its own mirror).
- L5-L6: card D: `2 \times 374 = 748`; note "every ordered pair counted twice"; grid icon "each box = 1 pair".
- L7-L8: card E: 1296 with a size bar: biggest row 136, `7 \times 136 = 952 < 1000 < 1296`; note "too big".
- Keep the true 374 small in a corner as the reference.

### variant (chapter "Your turn: nine hundred"), 2 lines + try2 pause (hold 5, Countdown 5)
- Card: "Now ab = 900 = 2² × 3² × 5². Add up gcd(a, b) over every ordered pair (a, b)." No choices.
  try2: PauseCard with the card visible.

### variant-answer (chapter "Nine hundred: the answer"), 3 lines
- L1: three coloured bracket rows; twos `1 + 2 + 1 = 4` (green).
- L2: threes `1 + 3 + 1 = 5` (purple); fives `1 + 5 + 1 = 7` (third colour, e.g. orange `#f59e0b`).
- L3: `4 \times 5 \times 7 = 140` ✓ (chime at END of L3). Optional tiny note "27 pairs, no grid needed" (verify: 27 pairs).

### recap (chapter "Recap"), 4 lines
- L2: rule card: "ab fixed → the GCD splits prime by prime" with the mini 7×5 grid icon.
- L3: `(\text{twos sum}) \times (\text{threes sum}) \times \cdots`.
- L4: `<SignOff start={at(scene, 3, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 10 Practice"; hook **"Over 500?"** at 96 px. Figure: big `ab = 5184` plus the 7×5 grid with row labels
1, 2, 4, 8, 4, 2, 1 (green) and column labels 1, 3, 9, 3, 1 (purple), cells blank or showing "?" (do NOT show filled
cells' sums or any total). No answer, no choice row.
