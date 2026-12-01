# Builder brief: 2026-12-01-floor-roots-flip-grid

Question `amc_practice_amc10_mock_test_template:c2-096`: sum of floor(sqrt(5j)), j = 1..500. Answer **16445 (C)**.
Choices: A 16415, B 16435, C 16445, D 16455, E 16465. 60 lines. `verify.py` asserts every number below.
Hook pattern: real-world setup (dead calculator). Sign-off: "See you at the next one!" (`SignOff text="See you at the next one!"`).
Thumb hook: **"Flip It Sideways!"** (title: "Add 500 Square Roots, Rounded Down | AMC 10 Floor Function"; no shared words).

## The shared figure: "DotZoom"
Maths plane, y up. Show only the first 20 columns (j = 1..20) of the real grid, rows 1..10, as a zoomed window
(label "first 20 of 500 columns" in small grey, ≥ 32 px; it's a label, not maths). Unit ≈ 38 px horizontally, 38 px vertically,
origin around (220, 800) so the window spans x 220..980, y 420..800 (screen). Column j has floor(sqrt(5j)) filled dots
(green #0cc281), heights for j = 1..20:
`2,3,3,4,5,5,5,6,6,7,7,7,8,8,8,8,9,9,9,10`.
Empty spots (rows above the column top, up to row 10) are hollow light-grey circles.
Curve y = sqrt(5x) in purple #7b61ff drawn over x 0.2..20. The curve passes EXACTLY through the dot tops at j = 5 (height 5) and
j = 20 (height 10): these are "on the curve" dots, mark them with a ring when the traps scene needs them. Elsewhere the
curve passes strictly above the column top (don't let rounding in the drawing make it look like it touches another dot;
check j = 4 (curve 4.47 vs top 4), j = 9 (6.71 vs 6), j = 16 (8.94 vs 8)). Use exact sqrt for the curve path.
Never show the full 500 columns as dots (unreadable); the full box is a schematic rectangle when needed.

## Scenes

**intro** (chapter "The question", figure from frame 0): a small cartoon calculator with a dark/cracked screen at left; on the right
the DotZoom columns self-draw left to right (no curve yet). Line 1: big "500 √'s" counter-ish label "500 square roots"
(on screen: `\lfloor\sqrt5\rfloor + \lfloor\sqrt{10}\rfloor + \cdots`). Line 2: "a box of dots" → draw the box outline round the dots.

**question**: question card with `\lfloor\sqrt{5}\rfloor+\lfloor\sqrt{10}\rfloor+\lfloor\sqrt{15}\rfloor+\cdots+\lfloor\sqrt{2500}\rfloor`
(full width, ≥ 56 px) and the subline "sum of ⌊√(5j)⌋ for j = 1, 2, …, 500" + the floor definition, up by ~8 s. Line 2 highlights the
√5, √10, √15 … √2500 terms in turn; line 3 highlights the floor brackets then "500". Choices row A–E (16415 … 16465) appears on
line 4/5/6, each chip lighting as read. No answer highlighted.

**asked**: line 1 "Hi, I'm Vantee." Line 2: zoom on ⌊√5⌋: show `\sqrt5 \approx 2.24` → `\lfloor\sqrt5\rfloor = 2` (on screen only;
voice says "a bit more than two"). Line 3: choices chips with small "+10" brackets between neighbours.

**try1**: pause card, `<Countdown seconds={5}>`, question sum still visible.

**sol1-gaps** (chapter "Solution 1: Count each value"): a number line of multiples of 5 (45, 50, 55, 60, 65) with square marks 49 and 64
(purple ticks above the line). L2: shade the gap [49, 64) and show `\lfloor\sqrt{n}\rfloor = 7 \iff 49 \le n < 64`.
L3: 50, 55, 60 pop as green dots inside the gap. L4: "7 appears 3 times" tag; caption-level rule row "count = multiples of 5 in [k², (k+1)²)".

**sol1-block**: number line 25..100 in steps of 5 (16 ticks: 25,30,…,100), squares 25, 36, 49, 64, 81, 100 marked in purple above.
Five gaps colour-banded alternately. L2: 25, 30, 35 light up in gap [25,36) → "5 ×3". L3: count chips under each gap in turn:
6 ×2 (40,45), 7 ×3 (50,55,60), 8 ×4 (65,70,75,80), 9 ×3 (85,90,95). Note 100 itself is NOT in the 9-gap (it starts the next gap); keep
100 greyed. Final row: values 5 6 7 8 9 / counts 3 2 3 4 3.

**sol1-pattern**: table with rows "values" and "counts". L1: gap lengths: show `(k+1)^2 - k^2 = 2k+1`, then k → k+5 gives `2k+11`: "+10" badge.
L2: both ends shift by `10k+25` and `10k+35` (multiples of 5) → each count +2 (arrows from 3,2,3,4,3 down to 5,4,5,6,5).
L3: row values 10–14 / counts 5 4 5 6 5. L4: block "values 0–4": √5→2, √10→3, √15→3, √20→4 with `2+3+3+4 = 12`.

**sol1-balance**: bar chart (balance picture): five bars at values 5,6,7,8,9 with heights 3,2,3,4,3 on a seesaw centred at 7.
L1–2: every bar relabelled "7": `7 \times 15 = 105`. L3: bars 5 and 9 (both 3) glow and a "cancel" bracket (−2×3, +2×3).
L4: 6 bar (−1 × 2) and 8 bar (+1 × 4) → `-2 + 4 = +2`. L5: `105 + 2 = 107`; small note "every count +2 → still +2".

**sol1-total**: table, one row per block (10 rows, two columns if needed to stay above y 860):
block 0–4: 12; 5–9: 7×15+2 = 107; 10–14: 12×25+2 = 302; 15–19: 17×35+2 = 597; 20–24: 22×45+2 = 992; 25–29: 27×55+2 = 1487;
30–34: 32×65+2 = 2082; 35–39: 37×75+2 = 2777; 40–44: 42×85+2 = 3572; 45–49: 47×95+2 = 4467.
L1: formula `\text{middle}\times\text{size}+2`. L2 fill sizes & middles column. L3 sum → 16395 (rows fill in one by one,
running total; do not flash 16445 before L5). L4: `\lfloor\sqrt{2500}\rfloor = 50` (the only 50). L5: `16395 + 50 = 16445` → Answer
badge C, chime at line end. Optional tiny check "4 + 15 + 25 + … + 95 + 1 = 500 terms".

**sol2-dots** (chapter "Solution 2: Flip the grid"): DotZoom. L1: columns grow. L2: column j = 7 highlighted: 5 dots (√35 ≈ 5.9).
L3: schematic: full box 500 × 50 rectangle with `500 \times 50 = 25000` spots, the zoom window as a corner inset. L4: hollow
(empty) spots glow grey-orange, a row sweeps.

**sol2-rows**: DotZoom with curve. L1: rule `\text{row }k\text{ empty at column }j \iff 5j < k^2`. L2: row 4 highlighted: columns 1, 2, 3
(heights 2, 3, 3) are empty in row 4 — tag them 5, 10, 15 (= 5j) and "< 16"; column 4 (5j = 20 ≥ 16) is filled. "3 empty".
L3: `\text{empty in row }k = \left\lfloor \dfrac{k^2-1}{5} \right\rfloor` (row 4: ⌊15/5⌋ = 3 ✓).

**sol2-sum**: L1: `1^2+2^2+\cdots+50^2 = \dfrac{50\cdot51\cdot101}{6} = 42925`, then `-50` (one 1 per row). L2: table k mod 5 →
remainder of k²−1: k=1:0, 2:3, 3:3, 4:0, 5:4 → 10 per block × 10 blocks = 100. L3: `\dfrac{42925-50-100}{5} = 8555`.
L4: `25000 - 8555 = 16445` + "Same answer!" (green check, small chime at end). L5: two pills: "short list → count values",
"long list → flip, count rows".

**traps** (chapter "Common traps"): four red trap cards (each shows its sum):
A: `\sum \dfrac{k^2}{5} = \dfrac{42925}{5} = 8585` → `25000 - 8585 = 16415`.
B: `\sum \left\lfloor\dfrac{k^2}{5}\right\rfloor = 8565` (counts 5j ≤ k²) → `25000 - 8565 = 16435`. On L4 return to DotZoom: rings on the
on-curve dots at j=5 (row 5) and j=20 (row 10) — filled, not empty; "10 rows have one (k = 5, 10, …, 50)": `8565 - 10 = 8555` ✓.
D: `25000 - (8565 - 20) = 16455`. E: `25000 - (8565 - 30) = 16465`. Correct card C 16445 green at the end.

**variant** (chapter "Your turn: a variant"): `\lfloor\sqrt2\rfloor+\lfloor\sqrt4\rfloor+\lfloor\sqrt6\rfloor+\cdots+\lfloor\sqrt{100}\rfloor`
("sum of ⌊√(2j)⌋, j = 1..50"). **try2**: pause card `<Countdown seconds={5}>`, variant visible.
**variant-sol**: box `50 \times 10 = 500`. Row rule `\left\lfloor\dfrac{k^2-1}{2}\right\rfloor`. Row table k = 1..10: 0,1,4,7,12,17,24,31,40,49,
sum 185. `500 - 185 = 315` → green answer, chime at end. Don't show 315 before L4.

**recap** (chapter "Recap"): key-idea card: "Sum of rounded-down roots = dots under the curve. Flip: 25000 − empty spots, row by row."
L2: DotZoom mini with the two on-curve dots ringed: "on the curve = filled". L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: **"Flip It Sideways!"** (no "square roots"/"500"/"floor" words — they're in the title).
Figure: big DotZoom (j = 1..20) with the purple curve and a curved rotate arrow suggesting turning the grid; empty spots hollow, a
row stripe highlighted. Small `\lfloor\sqrt{5j}\rfloor` label allowed. No answer, no choice numbers.
