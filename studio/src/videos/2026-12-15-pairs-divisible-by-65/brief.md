# Builder brief: 2026-12-15-pairs-divisible-by-65

Question `amc_practice_amc10_mock_test_template:c2-068` (AMC 10, level 5). Answer **900 (choice C)**. Variant answer **72**.
Contract: `narration.json` (60 lines) + `verify.py` (runs, asserts). App-first: `"mp4": "pending"`, do NOT render video.mp4.
Hook pattern: which is bigger / guess first ("more or fewer than 1,000?"). Sign-off "Keep exploring!".
Thumb hook: **"Over 1,000?"** (title: "a² + b² Divisible by 65: How Many? | AMC 10 Number Theory"; runner-up title
"Over 1,000 Pairs Pass This Test?" lost because it lacks the search words "a² + b²" / "divisible by 65").

Line numbers below are 0-based within each scene (`at(scene, i)`).

## Global rules
- Never show **900** (or highlight choice C) before `sol1-blocks` line 1. In `sol2-count`, the total 900 appears only on line 6.
- Never show **225** before `sol1-glue` line 4; never show **72** before `variant-sol` line 3.
- The 130×130 dot picture of good pairs (below) must not be shown before `sol1-blocks` line 0, and never with a running counter that passes 900 early.
- Grids: columns = a's remainder (left→right 0,1,2,…), rows = b's remainder (top→bottom 0,1,2,…). Label axes "a" and "b".
- Colours: green `#21c45d` good cells, purple `#7b61ff` second family, red `#ef4343` traps. Math ≥ 48 px. Stage above y ≈ 860.

## Scenes
**intro** (figure from frame 0): a big square (~620 px) labelled "a: 1 → 130" along the top, "b: 1 → 130" down the left, faint fine grid
texture (do NOT draw the good-pair pattern). Above or beside it: `a² + b²` and "÷ 65 ?". L0: counter "130 × 130 = 16,900 pairs".
L1: two pills "More than 1,000?" / "Fewer than 1,000?" pulse (no answer).

**question**: full question card (prompt with KaTeX `1\le a\le130`, `1\le b\le130`, `a^2+b^2`, divisible by 65), choices row
A 225 · B 450 · C 900 · D 1296 · E 1800 (neutral). L3/L4 light A–C then D–E as read.

**name**: shared "Hi, I'm Vantee." beat, question card stays.

**asked**: L0: two cells (1, 2) and (2, 1) shown as different coloured dots in a small corner of the big square, "ordered: (1, 2) ≠ (2, 1)".
L1: "130 × 130 = 16,900" row; goal chip "count pairs with 65 | a² + b²".

**try1** (pause, `<Countdown seconds={5}>`): question card visible.

**sol1-split** (chapter "Solution 1: split 65"): L0: `65 = 5 × 13` (5 and 13 in different colours), "no common factor".
L1: `65 | N ⟺ 5 | N and 13 | N`. L2: `(a+5)^2 = a^2 + 10a + 25` with `10a + 25` underlined "multiple of 5" → "only remainders matter".

**sol1-five**: 5×5 grid, header row and column show square remainders `0, 1, 4, 4, 1` (for remainders 0–4).
L0: the header values appear one by one as spoken. L1: three sum chips `0+0`, `1+4`, `4+1` (each = 0 or 5).
L2: light the 9 good cells in groups: (a,b) = (0,0) [1, grey-green]; a∈{1,4}, b∈{2,3} → (1,2),(1,3),(4,2),(4,3) [green, "1+4"];
a∈{2,3}, b∈{1,4} → (2,1),(3,1),(2,4),(3,4) [purple, "4+1"]. Running sum `1 + 4 + 4 = 9`, badge "9 of 25". Keep this small grid parked (top-left) for later scenes.

**sol1-thirteen**: 13×13 grid (cells ≈ 40 px), header row = square remainders by 13 for 0–12:
`0, 1, 4, 9, 3, 12, 10, 10, 12, 3, 9, 4, 1`.
L0: `5^2 = 25 = 26 - 1`. L1: `(5b)^2 + b^2 = 26b^2`. L2: light the 12 cells a = 5b mod 13 (green), for b = 1..12:
a = 5, 10, 2, 7, 12, 4, 9, 1, 6, 11, 3, 8.
L3: in the header row, tie equal values with small arcs (1↔12, 2↔11, …, 6↔7: each nonzero value twice).
L4: light the second partner a = 8b mod 13 (purple), for b = 1..12: a = 8, 3, 11, 6, 1, 9, 4, 12, 7, 2, 10, 5; then cell (0,0).
L5: `1 + 12 × 2 = 25`, badge "25 of 169". (These two families form two "lines" of cells: a nice lattice; this is the thumb figure.)

**sol1-glue**: L0: a number chip, e.g. 47 → "remainder 2 by 5, remainder 8 by 13". L1: a 5 rows (remainder by 5) × 13 columns
(remainder by 13) table; numbers 1–65 drop into their cells quickly, in order, each cell filled exactly once (no cell gets two).
L2: "same pair ⇒ difference is a multiple of 65, but 1–65 are less than 65 apart". L3: the parked 5×5 grid and 13×13 grid side by side
with "AND" between them. L4: `9 × 25 = 225` per 65×65 block (first appearance of 225).

**sol1-blocks**: L0: the big 130×130 square splits into a 2×2 of 65×65 blocks (lines at 65 across AND down); now draw the good pairs
as small dots (900 dots, 2.5–4 px, pattern identical in each block), one block first, then copy into the other three (×4 counter
1→4, never a running dot count). L1: `4 × 225 = 900`, reveal answer chip **C · 900**, chime at END of the line, choice C turns green.

**sol2-magic** (chapter "Solution 2: magic partners"): L0: "fix b, find partners a". L1: `8^2 + 1 = 65`.
L2: `(8b)^2 + b^2 = 64b^2 + b^2 = 65b^2`. L3: `18^2 + 1 = 325 = 5 × 65`. L4: `57 = 65 - 8`, `47 = 65 - 18`; four multiplier chips
8, 18, 47, 57. Optional example row: b = 1 → a = 8, 18, 47, 57 and (+65) 73, 83, 112, 122 (8 partners from 1 to 130).
L5: a 2×2 table: by 5 a ≡ 2b or 3b; by 13 a ≡ 5b or 8b; the four combos are exactly 57, 47 (2b) and 18, 8 (3b):
8 → (3, 8), 18 → (3, 5), 47 → (2, 8), 57 → (2, 5). "2 × 2 = 4 per block".

**sol2-count**: a 4-row table built row by row (columns: kind of b · how many b · partners · total):
L0: `130 ÷ 5 = 26`, `130 ÷ 13 = 10`, both (65, 130): 2. L1: `130 − 26 − 10 + 2 = 96`, partners `4 × 2 blocks = 8`.
L2: row 1 `96 × 8 = 768`. L3: row 2 "multiple of 5 only" `26 − 2 = 24`, partners `2 × 2 = 4` (a multiple of 5; 2 choices by 13; 2 blocks), `24 × 4 = 96`.
L4: row 3 "multiple of 13 only" `10 − 2 = 8`, `8 × 4 = 32`. L5: row 4 b = 65, 130 → a = 65 or 130, `2 × 2 = 4`.
L6: sum `768 + 96 + 32 + 4 = 900` (green). L7: two small badges "count by blocks" / "count by rows (check)".

**traps** (chapter "Common traps"), one red card per line, each with its sum:
L0: A `225 = 9 × 25`: 2×2 block picture with only one block lit, three greyed. L1: B `450 = 225 × 2`: two blocks lit side by side
(across only), the "down" arrow crossed. L2: E `1800 = 900 × 2`. L3: cells (1,2) and (2,1) both already in the grid → "counted twice".
L4: D `1296 = 36²`, "no step gives it".

**variant** (chapter "Your turn: a variant"): card: `1 \le a, b \le 20`, "how many ordered pairs with 10 | a² + b²?". **try2**: pause card, `<Countdown seconds={5}>`.

**variant-sol**: L0: `10 = 2 × 5`; 2×2 parity grid (even/odd × even/odd), cells (even, even) and (odd, odd) green: "2 of 4".
L1: the parked 5×5 grid, "9". L2: `2 × 9 = 18` per 10×10 block; 20×20 square split into 4 blocks of 10×10.
L3: `4 × 18 = 72` (answer chip, chime at end of line).

**recap** (chapter "Recap"): L0: the intro pills come back, "Fewer than 1,000" gets the green check, "900 — just under".
L1: three-step card: split into primes → count good remainder cells → multiply. L2: "× blocks across AND down".
L3: `<SignOff start={at('recap', 3, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Over 1,000?" at 96 px ("1,000" in purple `#7b61ff`, rest dark). Figure, big on the right: the 13×13
remainder lattice from sol1-thirteen with its 25 cells lit (a = 5b green, a = 8b purple, (0,0)), small axis labels "a", "b", and
"÷ 65" beside it. No answer, no 900/225, no choices, no captions.

## Packaging (meta.json written)
Title "a² + b² Divisible by 65: How Many? | AMC 10 Number Theory" (57 chars). Description has a "CHAPTERS" placeholder line:
replace it with the chapter lines from tts.py. Query test: "AMC 10 a^2+b^2 divisible by 65", "sum of two squares divisible by 65
ordered pairs" — key words in the title / first description lines.
