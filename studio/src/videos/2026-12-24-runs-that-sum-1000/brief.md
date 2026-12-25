# Video brief: 2026-12-24-runs-that-sum-1000

Question `amc_practice_amc8_number_theory_template:c1-923`, answer **D, 46** (index 3; counts 5, 16, 25). Variant (84) answer **18** (3, 7, 8).
Parent `2026-11-17-consecutive-sum-150` (it asks for the LONGEST run; here ADD UP all possible counts above two).

Prompt: The number \(1000\) is written as a sum of more than two consecutive positive integers. What is the sum of all the possible numbers of terms?
Choices: A 21, B 30, C 41, D 46, E 47. No bank figure.

Runs: 5 terms 198 … 202; 16 terms 55 … 70; 25 terms 28 … 52. (One term, 1000 alone, is excluded.)
Colours as parent: middle tile green #0cc281, pair arcs violet #7b61ff, fails red. Lines are 1-based.
A **ledger** "counts that work" stays top-right from `middle` to `count1`: add 5 (middle L5), 25 (middle L6), 16 (pairs L6). No running total on it.

## Scenes (parent scene → changes)
- **intro**: big 1000 at the right end, "? + ? + ? + …" blank tiles before it.
- **question**: card; L2 mark "more than two", "consecutive positive integers"; L3 mark "sum" and "numbers of terms"; L4 choices.
- **asked** (parent `asked`): L1 tiles 7, 8, 9, "≥ 1". L2 same tiles, brace "3 terms". L3 goal pill "find every count → add the counts".
- **try1**: Countdown 5.
- **middle** (parent `middle`):
  - L1 strip 3, 4, 5, middle 4 green, 3 × 4. L2 rule card "odd count: sum = count × middle".
  - L3 1000 = 8 × 125. L4 chips 1, 5, 25, 125; the 1 struck "need more than 2".
  - L5 1000 = 5 × 200; tiles 198 199 200 201 202 ✓. L6 1000 = 25 × 40; strip 28 … 40 … 52, braces 12 and 12 ✓.
  - L7 1000 = 125 × 8; middle 8, brace 62 on the left running past 1 ✗ (don't show −54).
- **pairs** (parent `pairs`):
  - L1 strip of blank even-count tiles, arcs first ↔ last. L2 rule card "pairs × pair sum = 1000".
  - L3 tiles tagged odd / even alternately, ends highlighted. L4 "odd + even = odd"; chips 125, 25, 5, 1 return as pair sums.
  - L5 125 × 8 pairs → 16 terms. L6 strip 55 … 62 | 63 … 70, middle arc 125, "+7" each way ✓.
  - L7 25 × 40 pairs → 80 terms, "last term > 25" ✗. L8 chips 5 and 1 greyed ✗ (no pair counts).
- **count1**: L1 ledger 5, 16, 25 joined by "+". L2 "= 46", Answer badge "D  46", chime, confetti.
- **sol2** (new): staircase picture drawn with a SMALL model run, 3 + 4 + 5 + 6 columns of blocks, unlabelled "model"; no numbers of the model shown.
  - L1 staircase (green), the flipped copy (violet) drops on top → rectangle. L2 height label "first + last", width label "count".
  - L3 1000 + 1000 = 2000; row count × (first + last) = 2000. L4 card "odd count → first + last even". L5 card "even count → first + last odd"; "odd × even".
  - L6 table odd × even: 1 × 2000, 5 × 400, 25 × 80, 125 × 16. L7 "last ≥ count" → "count < first + last"; the smaller number in each row gets a ring.
  - L8 rings read 1, 5, 25, 16; 1 struck; 5 + 25 + 16 = 46. L9 the three runs 198 … 202, 28 … 52, 55 … 70, each ✓. L10 when-card.
- **traps** (one red card per line; three run cards 5, 16, 25 at the top, the missing one greyed):
  - L1 A 21 = 5 + 16, 25 missing. L2 B 30 = 5 + 25, 16 missing. L3 C 41 = 16 + 25, 5 missing. L4 E 47 = 46 + 1: card "1000 = 1000, one term", chip E struck, "we need more than 2 terms".
- **variant**: card with 84. **try2**: Countdown 5.
- **variant-answer**: L1 84 × 2 = 168. L2 rows 1 × 168, 3 × 56, 7 × 24, 21 × 8. L3 rings 1, 3, 7, 8; 1 struck.
  L4 27 + 28 + 29, 9 + … + 15, 7 + … + 14, each = 84 ✓. L5 3 + 7 + 8 = 18 badge.
- **recap**: L1 row "2 × total = odd × even", smaller part ringed "count". L2 parent's SignOff (`start={at(scene, 1, 0.1)}`, "Keep adding!").

## Never on screen too early
- Counts 5, 16, 25 as winners only on the lines above; 46 (and any partial sum 21, 30, 41) not before count1 L2, apart from the choices row.
- 18 and the list 3, 7, 8 not before variant-answer L3 (list) / L5 (18).

## Thumb
Chip "AMC 8 Practice". Hook "How long a run?" Figure: a rising staircase of columns with "?" labels and a big 1000. No counts, no answer.
