# Builder brief: 2026-12-22-two-ones-each-way

Question `amc_practice_amc10_counting_template:c2-019` (AMC 10, level 4, counting, no figure in the bank).
"Each square of a 4×4 grid is filled with 0 or 1 so that every row and every column has exactly two 1s. How many fillings?"
Choices A 36, B 48, C 84, D 90, E 96. Answer **D, 90**. Variant: same rules on a 3×3 grid → **6**.
`verify.py` (brute force of all grids, every case count, both solutions, trap sums, variant, and the example grids below) passes.
58 lines. Hook pattern: **real-world setup** (dog-walk schedule: rows = kids, columns = Mon–Thu, 1 = walks that day).

## Packaging
Title (57 chars): **"Two 1s in Every Row and Column? | AMC 10 Counting Problem"**. Thumb hook: **"Think It's 84?"** ("84" in error red).
Pairs considered:
1. "Two 1s in Every Row and Column? | AMC 10 Counting Problem" + "Think It's 84?"  ← chosen
2. "Four Kids, Four Days, Two Walks Each | AMC 10 Counting" + "How Many Plans?"
3. "Is It 84? The Case Everyone Skips…" (rejected: implied statistic) + "Two 1s Each Way"
4. "Fill a 4x4 Grid: Two 1s Per Line | AMC 10 Counting" + "Count Them All?"
5. "The Missing Case in This 4x4 Grid | AMC 10 Counting" + "Only 84?"
Why 1 beat 2: it carries the searchable rule ("two 1s", "row and column") in the first 40 chars; the thumb names the real
trap (84 = forgetting the same-columns case) and shares no word with the title.

## Global rules
- Never show 90 (or 15 as "per top row" total) before sol1-total line 0; never the case total before its own line.
- Every example grid on screen must be one of these (all valid, checked in verify.py), rows top→bottom, columns left→right:
  intro_schedule 1100/0110/1001/0011 · case_one 1100/1100/0011/0011 · case_two 1100/0011/1010/0101 · case_three 1100/1010/0101/0011.
- Grid look: 4×4 cells, 1 = filled green `#0cc281` cell with a white "1" (≥ 56 px), 0 = light grey cell with grey "0".
  Never animate through an invalid grid while claiming it's valid (rows appear whole, one at a time).
- Column tallies: a small counter under each column ("2", "1", "0") updated as rows are added; full column (2) gets a grey
  lock/"full" tint, empty column (0) an amber outline. Keep tallies above y ≈ 820.
- Captions own the bottom: stage above y ≈ 860.

## Layout (default)
Main grid left: cell 120 px, top-left corner (300, 190) → grid spans x 300–780, y 190–670; column labels above
(y ≈ 160), row labels left (x ≈ 250). Tally row at y ≈ 720. Right panel x 900–1860 for case cards, math rows (KaTeX ≥ 48 px).

## Scenes
- **intro** (L0–1; figure from frame 0): 4×4 schedule grid with column labels Mon Tue Wed Thu and four kid avatars (simple
  coloured circles with initials, NOT "A"/"Ann") as row labels; cells show paw/check icons per intro_schedule. On L1 tick badges
  "2" at each row end and under each column; big "?" "How many schedules?" on the right.
- **question** (L0 name line; L1 paws morph into 1s, blanks into 0s: same grid, now 0/1; L2–4 full question card on the right with
  the text; L5 choice chips A 36, B 48, C 84, D 90, E 96). Full question on screen by ~8 s (start the card on L1 if needed).
- **asked**: L0 highlight one row bracket "two 1s" and one column bracket "two 1s"; L1 both brackets together, "both rules".
- **try1**: question card + choices, `<Countdown seconds={5}>`.
- **sol1-row1**: empty grid. L1 top row lights two cells. L2 right panel: six mini rows of 4 cells (1100, 1010, 1001, 0110,
  0101, 0011) appear one by one, "4 columns, pick 2 → 6" (where-from). Keep 1100 as the working top row. L3–4: three case
  chips: "same 2 columns", "share 1", "share 0", each with a mini row-pair picture (1100/1100, 1100/1010, 1100/0011).
- **sol1-same** (case_one): L0 row 2 = 1100; L1 tallies 2,2,0,0, columns 1–2 tinted "full"; L2 rows 3–4 drop in as 0011, 0011;
  L3 card "Case 1: 1 way".
- **sol1-none** (case_two): L0 row 2 = 0011; L1 tallies 1,1,1,1, each with "+1 needed"; L2 row 3 cycles through the six pair
  choices (step, no tween; land on 1010) with counter ×6; L3 row 4 = 0101 snaps in as the leftover; card "Case 2: 6 ways".
- **sol1-one** (case_three): L1 row 2's kept cell: highlight col 1 or col 2 (2 choices, show both briefly); L2 its new cell:
  col 3 or col 4 → mini list of the 4 second rows (1010, 1001, 0110, 0101), land on 1010. L3 tallies 2,1,1,0 with labels
  "full / half / half / empty". L4 column 4 fills for BOTH rows 3 and 4 (amber → green). L5 row 3 picks col 2 or col 3
  (show both options, counter ×2), land on 0101; L6 row 4 = 0011 forced; card "Case 3: 4 × 2 = 8".
- **sol1-total**: right panel rows: `1 + 6 + 8 = 15` (L0), `6 × 15 = 90` (L1), then answer reveal (Answer component, chime at
  END of L2): "90 · D" plus small dog-walk grid icon. One strong motion beat here.
- **sol2**: grid with a horizontal cut line between rows 2 and 3 (top half tinted blue-ish, bottom half purple `#7b61ff` tint).
  L1 top-half tallies (use case_three top half → 2,1,1,0). L2 under each column "needs 2 − top": 0,1,1,2 shown below the bottom half,
  with the three pairs 2→0, 1→1, 0→2 as a small legend. L3 arrow from top tallies to bottom needs ("mirror").
  L4–7 a 3-row table on the right: pattern | orders | tops | bottoms | total:
  `2,2,0,0 | 6 | 1 | 1 | 6` (L4), `1,1,1,1 | 1 | 6 | 6 | 36` (L5), `2,1,1,0 | 12 (=4×3) | 2 | 2 | 48` (L6–7; on L6 show 4×3=12,
  on L7 the 2, 2 and 12 × 4 = 48). For 1,1,1,1 "orders" = 1 (only one way to have all 1s), so the row reads 1 × 6 × 6 = 36 —
  say nothing extra; voice says "six tops, six bottoms". L8 `6 + 36 + 48 = 90` (row sum, green). L9 two puzzle-piece halves click.
- **traps** (each a red trap card with its sum): L0 "A 36 = 6 × 6 (case 2 only)"; L1 "B 48 = 6 × 8 (case 3 only)";
  L2 "C 84 = 36 + 48 (missing case 1)" with a mini case_one grid crossed in; L3 "E 96 = 36 + 48 + 12 (case 1 counted 6 × 2)";
  L4 show case_one rows 3 and 4 (0011 / 0011) swapping places → identical grid, "= same grid" badge, the 12 struck to 6.
- **variant**: 3×3 grid (cell 130 px), rule badges "2 in each row / column". **try2**: `<Countdown seconds={5}>` with the
  3×3 question visible.
- **variant-answer**: L0 top row 110 + mini list of 3 options (110, 101, 011). L1 row 2 = 110 attempt: tallies 2,2,0, row 3
  would need "2 in one column" → red ✗ (show it as a crossed-out attempt, faded, not as a valid grid). L2 row 2 = 101 (and 011
  as the other option), row 3 = 011 forced; L3 `3 × 2 = 6` green.
- **recap**: key-idea card: "Fixed row & column totals → split on how two rows overlap", mini three-case strip (same / share 1 / none).
  Last line: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Think It's **84**?" at 96 px with 84 in `#ef4343`. Figure: big 4×4 grid (right half),
top two rows filled as 1100 / 1010 (green 1s, grey 0s), bottom two rows as "?" cells, small column tallies 2,1,1,0 under it
in grey. No answer, no choices, no captions.
