# Brief: 2026-12-24-equal-steps-or-ratios

Question `amc_practice_amc10_algebra_template:c4-094` (AMC 10, level 4): how many 3-element subsets of {1, 2, …, 25} can be put in an
order that forms an arithmetic or a geometric sequence? Choices (A) 144 (B) 154 (C) 160 (D) 166 (E) 288.
Answer **C, 160** = 144 arithmetic + 16 geometric, no overlap (brute force over every subset and order in `verify.py`; bank correct_index 2).
Variant: same question on 1 to 16 → **64** = 56 + 8.
Hook: "which is bigger / guess first" (as assigned). Sign-off: "Keep exploring!". 60 narration lines. App-first (`"mp4": "pending"`).

Fixed colours all video: arithmetic = green `#0cc281`, geometric = purple `#7b61ff`, text `#333`, traps red `#ef4343`.
A "trio" = three round number tiles in a row, smallest on the left, with an arc arrow between neighbours labelled `+2` (green) or `×2` (purple).
Number strip = tiles 1…25 in one row: tile centre x = 120 + 70·(n − 1) (n = 1 → 120, n = 25 → 1800), tile 60 px, digits ≥ 34 px;
or 2 rows if the digits look small. Tiles are equally spaced, so "halfway" is true on screen.
Lines are numbered L0, L1, … inside each scene. Fractions with `\dfrac`, ≥ 48 px.

## Global rules
- Never show 16 as the geometric total before s1-list L6. A 16 that is a tile, or a choice row, is fine.
- Never show 144 as the arithmetic total before s1-count L4, and never 160 as the answer before s1-answer L0. The choice row is neutral until then.
- No running counter that passes through a choice value before the reveal (fade 144 in, don't count up to it).
- Never hint before s1-answer L1 which kind wins the hook's guess (same size and weight for both kinds in the intro).
- Never show 64, 56 or 8 (as a total) for the variant before their lines.
- Sets are written with braces { }, sequences as "a, b, c". Don't draw 2/4 as a new ratio.

## Scenes
**intro** (L0–1): from frame 0, two equal cards side by side: left green trio 2, 4, 6 with arcs `+2`, `+2`; right purple trio 2, 4, 8 with
arcs `×2`, `×2`. L0: pulse the left card on "adds", the right on "multiplies". L1: strip "1 to 25" slides in below, "VS" between the cards, a "?" on each.

**question** (L0–3): the full question card is up from L0: "How many 3-element subsets of {1, 2, 3, …, 25} can be put in an order that forms an
**arithmetic** sequence or a **geometric** sequence?" (kind names in their colours). L1: highlight {1, …, 25}. L2: highlight the two kind words.
L3: choice row (A) 144 (B) 154 (C) 160 (D) 166 (E) 288, neutral.

**asked** (L0–2): L0 green trio 2, 4, 6 with `+2 +2`. L1 purple trio 2, 4, 8 with `×2 ×2`. L2: {2, 4, 6} and {6, 4, 2}: tiles of the second
slide into the order of the first, an "=" appears, badge "1 set".

**try1** (pause, hold 5): question + choices visible, `<Countdown seconds={5}>`.

**s1-ends** (chapter "Start from the ends", L0–3): number strip 1–12 (bigger tiles, equal gaps).
- L0: three slots, the two outer ones glow, the middle is dashed. L1: tiles 3 and 11 light up; two equal arcs `+4`, `+4` meet at 7; row `(3 + 11) ÷ 2 = 7`.
- L2: reset; tiles 3 and 8; the halfway marker lands on the GAP between 5 and 6, labelled 5½, red cross; row `(3 + 8) ÷ 2 = 5½`.
- L3: rule card: "odd + odd ✓   even + even ✓   odd + even ✗".

**s1-count** (L0–4): strip 1–25, odds and evens split into two rows: odd row 1, 3, …, 25 (13 tiles), even row 2, 4, …, 24 (12 tiles), counts at the right.
- L1: `13 × 12 ÷ 2 = 78` beside the odd row (13 choices for one end, 12 left for the other). L2: the tiles 3 and 11 swap places, "same pair", the ÷ 2 pulses.
- L3: `12 × 11 ÷ 2 = 66` beside the even row. L4: `78 + 66 = 144` in a green fact chip "Arithmetic: 144". The chip stays top-right until s1-answer.

**s1-shrink** (L0–3): trios drawn biggest first, left to right, with shrinking arcs.
- L0: a big tile, then two dashed smaller ones, two arcs with the same "× ?" label.
- L1: 20 → 10 → 5 with `× 1/2` twice; below it 9 → 6 → 4 with `× 2/3` twice.
- L2: `9 × 2/3 × 2/3 = 9 × (2 × 2)/(3 × 3) = 4`; the 3 × 3 glows and ties to "multiple of 9".
- L3: rule card (kept small top-left through s1-list): `biggest × (p/q) × (p/q)` whole, p/q in lowest terms ⇒ **q² divides the biggest number**.
  Small reason under it: "p shares no factor with q, so it can't cancel the q × q".

**s1-list** (L0–6): a table that builds one row per line; columns: bottom q | q² | ratios | biggest | sets | count.
- L0: q column 2, 3, 4, 5 with q² = 4, 9, 16, 25; a faded row 6: 36 > 25 struck in red.
- L1 (q = 2): ratio 1/2; biggest 4, 8, 12, 16, 20, 24; sets {1,2,4} {2,4,8} {3,6,12} {4,8,16} {5,10,20} {6,12,24}; count 6.
- L2 (q = 3): ratios 1/3, 2/3; biggest 9, 18; sets {1,3,9} {4,6,9} {2,6,18} {8,12,18}; `2 × 2 = 4`.
- L3 (q = 4): ratios 1/4, 3/4; biggest 16; sets {1,4,16} {9,12,16}; count 2.
- L4: beside row q = 4, `2/4 = 1/2`, struck, with an arrow to {4, 8, 16} in row q = 2.
- L5 (q = 5): ratios 1/5, 2/5, 3/5, 4/5; biggest 25; sets {1,5,25} {4,10,25} {9,15,25} {16,20,25}; count 4.
- L6: `6 + 4 + 2 + 4 = 16`, purple fact chip "Geometric: 16" under the green one.
Keep set digits ≥ 34 px; row q = 2 may use two lines of three sets.

**s1-overlap** (L0–3): two columns with the middle tile **x**.
- L0: two circles (green 144, purple 16) drift toward each other with "?" where they would overlap.
- L1 (purple): ends `x ÷ r` and `x × r`; the r's cancel; `(x ÷ r) × (x × r) = x²`.
- L2 (green): ends `x − d`, `x + d`; `(x − d)(x + d) = x² − d²`. Show an example: x = 6, d = 2: `4 × 8 = 32 = 36 − 4`.
- L3: `x² − d² < x²` because d > 0; the circles move apart, overlap = 0.

**s1-answer** (L0–1): `144 + 16 = 160` in `Answer`, chip C goes green, chime at the END of L0 (first time 160 is the answer).
L1: hook callback, two bars to scale, 144 (green) and 16 (purple), `144 = 9 × 16`. Hold 1.5.

**s2-arith** (chapter "Start from the middle", L0–3): bar chart, x = middle number 2…24, bar height = number of step sizes = min(m − 1, 25 − m):
1, 2, …, 11, 12, 11, …, 2, 1 (23 bars, about 60 px wide, unit height 35 px, so the tallest is 420 px; baseline y ≈ 760).
- L1: bar 2 with {1, 2, 3}; bar 3 with {2, 3, 4} and {1, 3, 5}. L2: the bars rise to 12 at m = 13, then fall to 1 at m = 24.
- L3: left 11 bars bracketed 66, centre bar 12 gold, right 11 bars bracketed 66; `66 + 12 + 66 = 144`.

**s2-geo** (L0–4): L0: `? × ? = middle²`, with 2, 4, 8 as the example (`2 × 8 = 4²`).
- L1: `6² = 36 = 4 × 9 = 3 × 12 = 2 × 18`, three trios {4,6,9} {3,6,12} {2,6,18}. L2: `1 × 36` struck, "36 > 25".
- L3: `7² = 49`: `1 × 49` struck ("49 > 25"), `7 × 7` struck ("need three different numbers").
- L4: compact list, middle: end pairs → 2: 1·4 | 3: 1·9 | 4: 2·8, 1·16 | 5: 1·25 | 6: 4·9, 3·12, 2·18 | 8: 4·16 | 10: 5·20, 4·25 |
  12: 9·16, 8·18, 6·24 | 15: 9·25 | 20: 16·25. Counts 1+1+2+1+3+1+2+3+1+1 = 16. Two columns of five middles; write pairs as "4 × 9".

**s2-when** (L0): two method cards: "From the ends: faster" / "From the middle: a great double-check".

**traps** (chapter "Common traps", L0–4): choice row on top, one red card per wrong choice.
- L0, A: `78 + 66 = 144`, a missing "+ 16" in red.
- L1, B: `144 + 10 = 154`; the ten whole-ratio sets: {1,2,4} {2,4,8} {3,6,12} {4,8,16} {5,10,20} {6,12,24} (×2), {1,3,9} {2,6,18} (×3), {1,4,16} (×4), {1,5,25} (×5).
- L2: the six missed sets light up: {4,6,9} {8,12,18} (×3/2), {9,12,16} (×4/3), {4,10,25} (×5/2), {9,15,25} (×5/3), {16,20,25} (×5/4). 4, 6, 9 is the biggest.
- L3, D: `144 + 10 + 6 + 6 = 166`, with "4, 6, 9 and 9, 6, 4 are the same set".
- L4, E: `2 × 144 = 288`, with "2, 4, 6 and 6, 4, 2 are the same set" and "+ 0 geometric".

**variant** (chapter "Your turn: a variant", L0): the question card with {1, 2, 3, …, 16}, the 16 highlighted.
**try2** (pause, hold 5): variant card visible, `<Countdown seconds={5}>`.
**variant-sol** (L0–3): L0: 8 odds, 8 evens; `8 × 7 ÷ 2 = 28` twice; `28 + 28 = 56`. L1: q = 2: {1,2,4} {2,4,8} {3,6,12} {4,8,16} → 4.
L2: q = 3: {1,3,9} {4,6,9} → 2; q = 4: {1,4,16} {9,12,16} → 2; `5² = 25 > 16` struck; `4 + 2 + 2 = 8`.
L3: `56 + 8 = 64` (green, chime at line end). Hold 1.5.

**recap** (L0–2): L0 green card "Arithmetic: two ends, both odd or both even". L1 purple card "Geometric: fraction ratios count too (4, 6, 9)", then a
small "overlap = 0 ✓" chip on "nothing is counted twice". L2 = `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Add or Multiply?"**, "Add" green, "Multiply" purple. Figure: two big trios stacked, 2 4 6 with green `+2` arcs and
2 4 8 with purple `×2` arcs, tiles about 150 px, a faint "1 … 25" strip behind. No 144, 16 or 160, no choice row. No words shared with the title.

## Title choice (5 pairs considered)
1. "2, 4, 6 or 2, 4, 8: How Many Trios? | AMC 10 Sequences" / "Add or Multiply?"  ← chosen
2. "Don't Forget 4, 6, 9! Count the Sets | AMC 10 Sequences" / "Missed One?"
3. "Equal Steps or Equal Ratios, 1 to 25 | AMC 10 Sequences" / "Which Wins?"
4. "Arithmetic or Geometric? Count Them All | AMC 10 Algebra" / "2, 4, 6 vs 2, 4, 8"
5. "How Many Trios Hide in 1 to 25? | AMC 10 Counting" / "Add or Multiply?"
#1 beat #2: the two number trios show the whole puzzle at once, while #2 gives away the main trap.
