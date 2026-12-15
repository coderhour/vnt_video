# Build brief: 2026-12-14-divisor-sums-1296

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-237` (difficulty 5). Answer **15**
(choice C, index 2). Variant (divisors of 2000) answer **10**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-30-odd-divisor-sums`** (AMC 10, "σ(n) odd for n ≤ 2024", squares and twice-squares, number lists).
Same idea (odd divisor sum), different problem; it also has a "one bracket per prime" solution, so both share that idea.
Keep visuals different: our core visual is the DIVISOR GRID with parity-colored ROW BANDS, no number line, no pairing arcs,
no "σ" symbol anywhere (say "sum of divisors"). Our examples avoid its 12, 18, 20, 36.
Also **`2026-12-01-square-factors-not-36`** uses the same number 1296 and a plain 5×5 powers-of-2 × powers-of-3 grid: style
ours differently (rounded row bands that light up whole rows, column of pure powers of 3 as a highlighted "spine", cells as
pills, not a plain table).

**No figure in the bank.** Number theory: visuals are the 1296 tile, the divisor grid, odd-term chips and equation rows.
Nothing is a length or area, so there is no off-scale concern. Keep every grid cell the same size (no cell may look "bigger").

Bank prompt (verbatim on the question card): "For how many positive divisors \(d\) of \(1296\) is the sum of all the
positive divisors of \(d\) odd?"
Choices (in this order, lettered A–E): 6, 9, 15, 16, 25.

Hook pattern: **question-first** ("Odd or even? Isla adds up the divisors of every divisor of this number."). Assigned
trap-first was skipped: the bank's tempting trap 9 (B) sits right next to the answer 15 (C). The hook makes no size claim
and names no method.

## Global rules
- Nothing of the factorization 2⁴ × 3⁴, the divisor grid, "odd terms" or "power of 3" before sol1-grid.
- No 15, no ✓ on choice C, no completed `3 × 5 = 15` before sol1-count L4. The three green row bands from sol1-odd L4 on
  are fine (the kid has to count them; no total shown).
- The pre-pause scenes (intro, question, asked, try1) show only: the 1296 tile, blank divisor chips, the prompt card, the
  choice row, and (asked) the "1 + 2 + 4 = 7" example.
- Never show the variant answer 10, "2⁴ × 5³", "0 or 2" or "5 × 2" before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears (grid cell values
  are "the divisors" and may appear as a block when the line says so).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions (none expected): `\dfrac`, never
  `\tfrac`. No chained false equations (each `=` row must be true end to end). No "σ", no "mod", no "⇔".
- Answer reveals (sol1-count L4, variant-answer L4): the answer is its own short line; chime at the start of that line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Odd = green tint, even = grey (not red) in
  the solution scenes; red is only for traps.
- Full question card AND the choice row must be on screen by ~8 s (question L1 "Hi, I'm Vantee." is ~4–5 s in: bring both in
  on that line).

## Shared visual: the divisor grid (1296)
5 columns = powers of 2 (header chips `1 2 4 8 16`, caption "powers of 2", primary `#0cc281`), 5 rows = powers of 3
(header chips `1 3 9 27 81`, caption "powers of 3", secondary `#7b61ff`). Cell = product. Cells 150×100, gap 10, grid top-left
at (760, 230), headers 70 px outside. Values:
```
        1    2    4    8    16
 1      1    2    4    8    16
 3      3    6   12   24    48
 9      9   18   36   72   144
27     27   54  108  216   432
81     81  162  324  648  1296
```
Reused scaled 0.6 on the left (top-left at (80, 230)) when a right-hand panel is needed.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a big `1296` tile, center-left ("this number"). Five blank divisor chips (no numbers, just "?" in each) fan out
from it, each with a small "sum: odd or even?" bubble; "Odd or even?" as a pill at the top from frame 0. No grid, no choices yet.

### question, 4 lines
Tile shrinks to top-left; full prompt card + the choice row (A 6, B 9, C 15, D 16, E 25) appear on L1.
- L2: highlight "positive divisors d of 1296". L3: highlight "sum of all the positive divisors of d" and "odd".
- L4: each choice chip pulses as it's read.

### asked, 2 lines
- L1: a chip `4` drops out of the 1296 tile ("pick a divisor"). Numbers: 1296, 4.
- L2: under it, row `1 + 2 + 4 = 7` and an "odd ✓ counts" tag. Numbers: 1, 2, 4, 7.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-grid (chapter "Solution 1: count the odd terms"), 3 lines
- L1: row `1296 = 6⁴ = 2⁴ × 3⁴` (true chain). Numbers: 1296, 6, 4, 2, 3.
- L2: headers appear: powers of 2 across (`2⁰…2⁴` above the values `1 2 4 8 16`), powers of 3 down. Label "powers 0 to 4".
- L3: the 25 cells fill row by row (fast stagger, ~1 s), then a counter chip "25 divisors". Numbers: 5, 25.

### sol1-odd, 7 lines
Grid moves left (scale 0.6), its first column (1, 3, 9, 27, 81: the pure powers of 3) outlined as the "spine"; right panel.
- L1: spine glows. Panel title "add up the divisors". Numbers: 3.
- L2: rows `1 → 1` and `3: 1 + 3 = 4`. Numbers: 1, 3, 4.
- L3: rows `9: 1 + 3 + 9 = 13` and `27 → 40`. Numbers: 9, 13, 27, 40.
- L4: row `81 → 121`. Then the five sums get tags odd / even / odd / even / odd (green / grey), and the grid rows of 1, 9, 81
  turn into green bands, rows of 3, 27 grey bands. Numbers: 81, 121.
- L5: rule card "an odd number of odd terms → odd sum"; under the 9 row: three green dots (1, 3, 9) = 3 odd terms. No new numbers.
- L6: the 54 cell (row 27, column 2) glows; a small arrow "× 2" from 27 to 54; chips of its new divisors with a 2 in them
  shown as grey "even" pills (2, 6, 18, 54). Numbers: 54 (the pills are "its new divisors", allowed as a block).
- L7: rule row "even terms don't change odd or even"; row `54: sum = 120` grey "even, like 40". The whole 27 band pulses
  grey: "the whole row matches its first cell". Numbers: 54, 120, 40.

### sol1-count, 4 lines
Grid back to full size, centered.
- L1: rows 3⁰ (1), 3² (9), 3⁴ (81) glow green; rows 3 and 27 fade to 30%.
- L2: a brace over the columns: "5 choices" for the power of 2. Number: 5.
- L3: row `3 × 5 =` (no result yet). Numbers: 3, 5.
- L4: `15` lands in success green; choice C chip gets ✓ (strong motion beat, chime).

### sol2 (chapter "Solution 2: two brackets"), 9 lines
New small grid for 108 (3 columns × 4 rows, cells 130×90), centered-left: across `1 2 4`, down `1 3 9 27`, cells
`1 2 4 / 3 6 12 / 9 18 36 / 27 54 108`.
- L1: grid draws in. Number: 108. L2: headers highlight as read: 1, 2, 4 across; 1, 3, 9, 27 down.
- L3: brackets slide out of the headers into the row `(1 + 2 + 4) × (1 + 3 + 9 + 27)` labelled "twos bracket" / "threes bracket".
- L4: `7 × 40 = 280`, with 40 tagged grey "even" and 280 grey "even". Numbers: 7, 40, 280.
- L5: parity card: `odd × odd = odd`, `even × anything = even` (words, no numbers).
- L6: `1 + 2 + 4 + …`: the 1 green "odd", the rest grey "even" → bracket tag "always odd".
- L7: `1 + 3 + 9 + …`: every term green "odd" → "odd only with an odd number of terms".
- L8: chips "power of 3: 0, 2, 4" and row `5 × 3 = 15`. Numbers: 3, 0, 2, 4, 5, 15.
- L9: card "several primes → one bracket each".

### traps (chapter "Common traps"), 8 lines
Choice row at top; each trap chip turns red when its line starts. Big 1296 grid (scale 0.6) on the left for L2–L5.
- L1: chip 9 red. Row "power of 2 even AND power of 3 even". Number: 9, 2.
- L2: outline the 9 square cells (powers 0, 2, 4 for both: 1, 4, 16, 9, 36, 144, 81, 324, 1296); row `3 × 3 = 9`.
- L3: cell 2 glows: "2: not a square", row `1 + 2 = 3` green "odd". Numbers: 2, 3 (the 1 is part of the sum).
- L4: chip 6 red. Outline the 6 cells with power of 2 odd and power of 3 even (2, 8, 18, 72, 162, 648); row `2 × 3 = 6`.
- L5: both groups outlined together; row `6 + 9 = 15` green. Numbers: 6, 9, 15.
- L6: chip 25 red; row `3: 1 + 3 = 4` grey "even". Numbers: 25, 3, 4.
- L7: chip 16 red; row `25 − 9 = 16`.
- L8: two mini cards: "81: square, odd sum" (green) and "3: not a square, even sum" (grey). Numbers: 81, 3.

### variant (chapter "Your turn: divisors of 2000"), 1 line
Card: "For how many positive divisors \(d\) of \(2000\) is the sum of the positive divisors of \(d\) odd?" Number: 2000.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card still visible.

### variant-answer (chapter "Divisors of 2000: the answer"), 4 lines
- L1: `2000 = 2⁴ × 5³`. Numbers: 2000, 2, 4, 5, 3.
- L2: a small 5-column × 4-row grid header (powers of 5: 0–3 down); rows 5⁰ and 5² glow green, 5¹ and 5³ grey.
  Chips "power of 5: 0 or 2". Numbers: 5, 3, 0, 2.
- L3: row `5 × 2 =` (no result). Numbers: 5, 2.
- L4: `10` in success green, chime.

### recap (chapter "Recap"), 3 lines
- L1: rule card "odd sum = an odd number of odd terms".
- L2: second row "every odd prime: even power · power of 2: free" (the 1296 grid in miniature with its 3 green rows).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next grid!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Guess the Count!"** (doesn't repeat the title's words). Figure: the intro frame:
the big 1296 tile with "?" divisor chips fanned out, each with a small "odd?" bubble. NO divisor grid (it shows the method
and the 25 total, which is choice E). No answer, no choices, no captions.

## Titles (5 title + thumb pairs)
1. `1296's Divisors: Which Sums Are Odd? | AMC 8 Number Theory` (58) + "Guess the Count!" ← picked
2. `Odd Divisor Sums Inside 1296 | AMC 8 Number Theory` (50) + "Which Ones Pass?"
3. `Add the Divisors of 1296's Divisors | AMC 8 Number Theory` (57) + "Odd or Even?"
4. `When Is a Divisor Sum Odd? Try 1296 | AMC 8 Number Theory` (57) + "25 Divisors, Guess!"
5. `Isla's 1296 Divisor Puzzle: Odd Sums | AMC 8 Number Theory` (58) + "Count the Odd Ones"
Picked 1 over 2: it leads with the problem's number and asks the question outright; 2 reads like a label. Query test:
"AMC 8 sum of divisors odd", "divisors of 1296" → "Divisors", "Sums", "Odd", "1296", "AMC 8" all in the title.
