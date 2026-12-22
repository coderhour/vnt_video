# Builder brief: 2026-12-21-hundred-cube-remainders

Question `amc_practice_amc10_mock_test_template:c2-101` (AMC 10, level 5). r(n) = remainder of n³ ÷ (2n+1); r(1)+…+r(100) = **5075 (C)**.
Choices: A 4950, B 5050, C 5075, D 5100, E 5125. Variant: r(n) = n² mod (2n+1), sum n = 1..20 = **230**.
`verify.py` asserts every number below. 59 lines. Hook: trap-first (assigned). Sign-off: "Keep exploring!".
Duplicate check: `2026-12-01-cube-remainders-tie` uses the same r(n) but asks when r(n) = s(n) (coprime-product trick);
this video's trick (2n ≡ −1, times 8, which copy fits mod 8, sum by rows) is different. Not a duplicate. Don't reuse its visuals.

No figure in the bank: the "figure" is a **remainder table**, 4 columns (n ≡ 1, 2, 3, 0 mod 4), rows m = 0, 1, 2, … Cell shows
small grey "n = 4m+c" and big r value (≥ 48 px). Column header colours (keep throughout): col1 (n = 4m+1) purple #7b61ff,
col2 (4m+2) teal #0cc281, col3 (4m+3) orange #f59e0b, col4 (4m+4) blue #3b82f6. Row-sum column on the right.

Table data (row m: n = 4m+1..4m+4 → r):
m=0: 1, 3, 6, 1 | sum 11
m=1: 4, 8, 13, 2 | sum 27
m=2: 7, 13, 20, 3 | sum 43
m=3: 10, 18, 27, 4 | sum 59
m=24 (n = 97–100): 73, 123, 174, 25 | sum 395

## Global rules
- Never show 5075 (or "C" highlighted) before sol1-sum line 1. The row-sum ladder must not show any running total before that.
- The answer 230 for the variant: not before variant-sol line 3.
- Never show the general row formula 16m+11 or the column formulas (3m+1…) before sol2: in solution 1 only numbers, plus "+3, +5, +7, +1" step arrows.
- Choices on screen with LaTeX: 4950, 5050, 5075, 5100, 5125 (no thousands commas, consistent).
- Remainder notation on screen: r(n). Division as "n³ ÷ (2n+1)". Keep "2n+1" in parentheses everywhere.

## Scenes
**intro** (chapter The question; ≤ 8 s). Frame 0: the question card in short form: "r(n) = remainder of n³ ÷ (2n+1)" and
"r(1) + r(2) + ⋯ + r(100) = ?". L0: big red "5050?" stamp with a red ✗ (trap-first). L1: the stamp shrinks to a corner chip.

**question**: full question text card (prompt) by ~8 s. L2–L4: the 5 choice chips (A–E) appear as each is read. L5 name line: no extra visual.

**asked**: L0: highlight "remainder" and "up to r(100)"; show "100 divisions → 100 remainders → add". A small "Pattern?" pill.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, compact question + choices visible.

**sol1-start** (chapter Solution 1: rows of four). L1: four division rows appear one by one, synced to the words:
1 ÷ 3, 8 ÷ 5, 27 ÷ 7, 64 ÷ 9 (n = 1, 2, 3, 4 labels). L2: their remainders 1, 3, 6, 1 pop in green, then fly into row m=0 of the table.
(Optional on-screen working: 8 = 1·5 + 3, 27 = 3·7 + 6, 64 = 7·9 + 1.)

**sol1-table**: L0: table rows m=0..3 (16 cells) build row by row. L1: highlight column 1 (1, 4, 7, 10) with "+3" arrows between cells.
L2: "+5" arrows on column 2 (3, 8, 13, 18), "+7" on column 3 (6, 13, 20, 27), "+1" on column 4 (1, 2, 3, 4), each as said.
Keep the step arrows visible (small) for the rest of solution 1.

**sol1-rows**: L0: row 0 cells sweep into its sum: 1 + 3 + 6 + 1 = 11 (row-sum column). L1: row sums 27, 43, 59 fill in.
L2: "+16" arrows between row sums, and the column steps 3 + 5 + 7 + 1 = 16 shown under the table (colour each term by its column).
L3: a "⋮" gap, then row m=24 appears at the bottom: n = 97, 98, 99, 100 (label "25 rows"). Cells 73, 123, 174, 25 may show.
L4: its sum: 11 + 24 × 16 = 395.

**sol1-sum**: L0: arc linking the first row sum 11 and last 395: "11 + 395 = 406". L1: "average row = 406 ÷ 2 = 203", then
"25 × 203 = 5075", the C chip turns green (answer reveal: the one strong motion beat + chime at the END of the line). L2: a small "pattern = guess?" note
with a question mark over the step arrows.

**sol2-trick** (chapter Solution 2: the times-eight trick). Right panel equations, one idea per row:
L0: number line or bracket: "2n = (2n+1) − 1". L1: "(2n)³ = ((2n+1) − 1)³" then the expansion
"= (2n+1)³ − 3(2n+1)² + 3(2n+1) − 1" with the first three terms tinted as "multiples of 2n+1" and "−1" in red.
L2: "8n³ = (multiple of 2n+1) − 1". L3: n = 3 check: "8 × 27 = 216", "217 = 31 × 7", "216 = 217 − 1".
L4: "n³ = q(2n+1) + r", "8n³ = 8q(2n+1) + 8r". L5: boxed "8r + 1 = multiple of (2n+1)".

**sol2-copies**: L0: "0 ≤ r ≤ 2n ⇒ 8r + 1 ≤ 16n + 1 < 8(2n+1)". L1: "8r + 1 odd ⇒ 1, 3, 5 or 7 copies" and "8r + 1 leaves 1 on ÷ 8".
L2: column 1 lights up (purple): "n = 4m+1 ⇒ 2n+1 = 8m+3". L3: mini table k × 3 → remainder on ÷ 8:
1·3 = 3 → 3, 3·3 = 9 → 1 (green), 5·3 = 15 → 7, 7·3 = 21 → 5 (show "k(8m+3) = 8mk + 3k" small above it so "only the threes matter" has its reason).
L4: "8r + 1 = 3(8m+3) = 24m + 9 ⇒ r = 3m + 1"; drop it on top of column 1 of the table (1, 4, 7, 10 at m = 0..3).
L5: other columns: "2n+1 = 8m+5: 5·5 = 25 → 1", "8m+7: 7·7 = 49 → 1", "8m+9: 1·(8m+9)" ("one times one" = 1·1 → 1).
L6: column formulas land on the table headers: 3m+1 | 5m+3 | 7m+6 | m+1 (column colours).

**sol2-sum**: L0: "(3m+1) + (5m+3) + (7m+6) + (m+1) = 16m + 11" in the row-sum header. L1: "m = 0 … 24", "0 + 1 + ⋯ + 24 = 300".
L2: "16 × 300 + 25 × 11 = 4800 + 275 = 5075" (green). L3: pill "Pick it when a pattern needs a reason".

**traps** (chapter Common traps). Choice chips row at the top. L0: row sums 11, 27, 43, 59, … , 395 with "odd" tags. L1: "25 odd numbers ⇒ odd total".
L2: A 4950 and D 5100 get "even" and a red ✗. L3: B 5050 "even" ✗ plus "1 + 2 + ⋯ + 100 = 5050" look-alike card.
L4: trap card: "r(1) + ⋯ + r(99) = 5050" and "forgot r(100) = 25": 5050 + 25 = 5075 (true sums from verify.py).
L5: E 5125 card: "8n³ = multiple + 1?" with the "+1" in red (sign slip). L6: "remainder → (2n+1) − r".
L7: "Σ(2n+1) = 10200", "10200 − 5075 = 5125". (5075 is already revealed by now.)

**variant** (chapter Your turn: a variant): card "r(n) = remainder of n² ÷ (2n+1)", "r(1) + r(2) + ⋯ + r(20) = ?". No choices.

**try2** (pause, hold 5): countdown, variant card visible.

**variant-sol**: L0: "(2n)² = ((2n+1) − 1)² = multiple + 1", "4n² = multiple + 1". L1: "4r − 1 = 1 or 3 copies of (2n+1)".
L2: pairs table, 2 columns n = 2m+1 | 2m+2 with values m+1 | 3m+4; show rows m=0: 1, 4 (n = 1, 2) and m=1: 2, 7 (n = 3, 4) as a check.
L3: "pair sum = 4m + 5", "m = 0 … 9: 4 × 45 + 10 × 5 = 180 + 50 = 230", 230 in green + chime at line end.

**recap** (chapter Recap): L0: card "2n = (2n+1) − 1 → acts like −1". L1: "multiply (× 8, × 4) to make 2n appear, then find which copy fits".
L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`)
- Chip "AMC 10 Practice". Hook (96 px): "Think It's **5050**?" with 5050 in red. Shares no key word with the title.
- Figure: big "n³ ÷ (2n+1)" over the first three rows of the remainder table (1 3 6 1 / 4 8 13 2 / 7 13 20 3) in column colours,
  with a "⋯" fourth row fading out and a "Σ = ?" tag. No 5075, no choices, no captions.

## Title
Chosen: "Add 100 Remainders of n³ ÷ (2n+1) | AMC 10 Number Theory" (56 chars) + thumb "Think It's 5050?".
Runner-up "Not 5050! 100 Cube Remainders | AMC 10 Number Theory" put the trap number in both title and thumb; the chosen pair
splits the job (title = the concrete task, searchable "remainders n³ 2n+1"; thumb = the trap).
