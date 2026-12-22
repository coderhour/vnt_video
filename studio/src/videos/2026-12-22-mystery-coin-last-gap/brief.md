# Builder brief: 2026-12-22-mystery-coin-last-gap

Question `amc_practice_amc10_number_theory_template:c1-590` (AMC 10, level 4). Answer **37 (D)**. 60 lines.
Coins 7¢ and b¢ (b > 7, not a multiple of 7); largest unpayable amount in [100, 110] → 6b − 7 ∈ [100, 110] → b = 18, 19 → 37.
Hook pattern: **surprise** (7¢ + 10¢ pay every amount above 53¢, but not 53). The hook's coins are reused in Solution 1.
`verify.py` asserts every number below (run it; do not change maths or meaning).

Title: "A 7¢ Coin and a Mystery Coin | AMC 10 McNugget Theorem" (54 chars).
Pairs considered: (1) that title + thumb "Can't Pay 100–110?" (chosen: the problem's own numbers, McNugget = search words);
(2) "Can't Pay 53¢ With 7¢ and 10¢? | AMC 10 Coin Problem" + "Find b!" (hook is a side example, not the problem);
(3) "Find the Mystery Coin b | AMC 10 Number Theory" + "Last Gap: 100 to 110"; (4) "The Largest Amount You Can't Pay | AMC 10 Coin Problem" + "7¢ + ?¢" (generic, no number);
(5) "7¢ Coins: Which b Leaves a Gap Near 105?…" (too long). Runner-up (4) lost: no number from the problem.

## Global rules
- Never show 37, "18 + 19", or highlight 18/19 as sizes before `sol1-table` line 2 (b = 18 row). The 0–69 amount grid in
  Solution 1 naturally contains the cells 18, 19, 36, 37, 55: never highlight / pulse those cells (they are amounts, not answers).
- Never show the variant answer 54 before `variant-solve` line 3.
- Colors: payable cell = success green `#21c45d` fill (light tint + green number), gap (can't pay) = light grey cell; the final
  last-gap cell 53 / "6b − 7" = error red `#ef4343` outline. Primary `#0cc281` for the 7¢ coin, secondary `#7b61ff` for the b¢ (and 10¢) coin.
- Coins are drawn as circles with "7¢" / "10¢" / "b¢" inside (≥ 48 px text). Stage above y ≈ 860.
- "Above" in the grid = toward the top of the screen (smaller amounts); rows grow downward.

## Scenes

### intro (chapter "The question", 2 lines)
From frame 0: a 7¢ coin and a 10¢ coin (left), and a number strip 50 51 52 **53** 54 55 56 57 … (right, ≥ 56 px).
Line 0: cells 54, 55, 56, 57, … tick green one by one with "✓" and a "→ every amount" arrow; 53 stays grey.
Line 1: 53 gets a red outline + big red ✗ ("53¢: impossible").

### question (4 lines)
Full question card by ~8 s: KaTeX prompt "Coins come in 7¢ and b¢, b > 7, b not a multiple of 7. The largest amount that
cannot be paid is between 100 and 110, inclusive. Sum of all possible b?" + the choice row A 18 · B 19 · C 36 · D 37 · E 55 (line 3).
Small coin pair 7¢ / b¢ (purple, with "?" under b).

### hello (1 line): question card stays; small greeting.

### asked (2 lines)
Line 0: highlight (Mark sweep) "b" and "between 100 and 110, inclusive"; a goal chip "largest gap ∈ [100, 110]".
Line 1: chips "any number of each coin (even none)" and "find every b, then ADD".

### try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, question still visible.

### sol1-grid (chapter "Solution 1: Columns of seven", 5 lines)
The grid: 7 columns × 10 rows = amounts 0–69, cell (row r, col c) = 7r + c. Suggested: cells 104 × 68 px, grid at x 120–848,
y 160–840, numbers 48 px. Column headers at y ≈ 110, above row 0, show remainders 0 1 2 3 4 5 6 (small chips, ≥ 40 px; or put them
under the grid if space is short). Right panel x ≥ 940 for notes/equations.
Line 0: coins 7¢ and 10¢ in the right panel; grid draws in row by row. Line 1: rows fill 0–6, 7–13, … to 69.
Line 2: column-header chips glow, label "column = remainder ÷ 7". Line 3: an arrow from a cell to the
cell below it (e.g. 10 → 17) labelled "+7¢". Line 4: a downward "everything below" bracket in that column.

### sol1-open (7 lines, hold 1)
Line 0: column 0 (0, 7, …, 63) all turns green (0 = "no coins").
Line 1: a "+7" arrow loops inside a column (stays in it); the 10¢ coin pulses.
Line 2: cell 10 (row 1, col 3) turns green with "1×10" tag, then 17, 24, … 66 below it go green; then 20 (row 2, col 6) "2×10" and below.
Line 3: 30 (row 4, col 2) "3×10", 40 (row 5, col 5) "4×10", 50 (row 7, col 1) "5×10", each with its column below going green.
Line 4: 60 (row 8, col 4) "6×10" opens column 4 (60, 67 green). Right panel tally: 0, 10, 20, 30, 40, 50, 60 → columns 0, 3, 6, 2, 5, 1, 4.
Line 5: column-4 cells above 60 (4, 11, 18, 25, 32, 39, 46, 53) are grey gaps; say/point 53 and 46 (bracket labelled "all gaps").
Line 6: other columns' first greens (0, 10, 20, 30, 40, 50) all sit above 53 → "opened earlier"; 53 gets the red outline and the
right panel shows "60 − 7 = 53 = last gap". Every cell above 53 that is not green stays grey; everything after 53 is green
(check in verify.py: 54–69 all payable).

### sol1-general (6 lines, hold 1)
Right panel / new layout, 7 column chips 0–6 in a row.
Line 0: "10¢" coin morphs to "b¢" (purple). Line 1: row of amounts 0, b, 2b, 3b, 4b, 5b, 6b (KaTeX) appears.
Line 2: two of them dropped into one column with a "?" — "difference = multiple of 7?".
Line 3: "difference = b × (1 to 6)"; two crosses: "7 ∤ b" and "7 ∤ 1…6", plus "7 is prime".
Line 4: the seven amounts land in seven different columns (one per chip); the last one, "6b", lands last and its column lights.
Line 5: one row up from 6b: big boxed "last gap = 6b − 7" (red outline).

### sol1-table (6 lines)
Table, one row per line (b | 6b | 6b − 7 | verdict), all on screen at ≥ 48 px:
- Line 0: header + range bar "100 ≤ 6b − 7 ≤ 110".
- Line 1: 17 | 102 | 95 | "too small" (red).  Line 2: 18 | 108 | 101 | ✓ in range (green).
- Line 3: 19 | 114 | 107 | ✓.  Line 4: 20 | 120 | 113 | "too big" (red).
- Line 5: "+6" arrows between consecutive 6b − 7 values (95 → 101 → 107 → 113); side notes "b ≤ 17: too small" / "b ≥ 20: too big".
Optional: a number line 90–120 with the [100, 110] band shaded and dots at 95, 101, 107, 113.

### sol1-answer (1 line, hold 1.5)
"18, 19: not multiples of 7 ✓", then "18 + 19 = 37" and the Answer badge D 37. Chime at the END of the line.

### sol2 (chapter "Solution 2: The McNugget formula", 9 lines, hold 1)
Line 0: "a, b share no factor". Line 1: big KaTeX "largest gap = ab − a − b". Line 2: label "Chicken McNugget theorem";
small thumbnail of the column grid with "a = 7". Line 3: "7b − 7 − b = 6b − 7" (term by term: 7b − b → 6b).
Line 4: "100 ≤ 6b − 7 ≤ 110", "+7" on each part. Line 5: "107 ≤ 6b ≤ 117".
Line 6: multiples of 6 strip 102, **108**, **114**, 120 with 108 and 114 inside the bracket.
Line 7: "b = 18 or 19 → 18 + 19 = 37". Line 8: two cards "formula: fast" / "columns: rebuilds it".

### traps (chapter "Common traps", 5 lines, hold 1)
Trap cards (red header, sum shown on card):
- Line 0: cards A "18" and B "19", each stamped "only ONE size"; "SUM of all" highlighted.
- Line 1: card C "36 = 17 + 19"; then "b = 17: 6·17 − 7 = 95 < 100 ✗".
- Line 2: card E "55 = 17 + 18 + 20". Line 3: "17 → 95 ✗", "20 → 113 ✗" on the range bar [100, 110].
- Line 4: coins 7¢ + 14¢: amounts 7, 14, 21, … green, every non-multiple grey → "no last gap" (formula needs no shared factor).

### variant (chapter "Your turn", 3 lines)
Card: "Coins 5¢ and b¢, b > 5, b not a multiple of 5. Largest amount that can't be paid: 60 to 75, inclusive. Sum of all possible b?"

### try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

### variant-solve (4 lines, hold 1.5)
Line 0: "5b − 5 − b = 4b − 5". Line 1: "60 ≤ 4b − 5 ≤ 75 → 65 ≤ 4b ≤ 80".
Line 2: "b = 17, 18, 19, 20" (4b = 68, 72, 76, 80; gaps 63, 67, 71), then 20 struck through red: "20 = 4 × 5, multiple of 5".
Line 3: "17 + 18 + 19 = 54" success badge, chime at the end.

### recap (chapter "Recap", 3 lines, hold 1)
Line 0: "last gap = 6b − 7" (formula in the mystery size). Line 1: checklist "in range ✓  no shared factor ✓  add ✓".
Line 2: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px, 3 words): "Can't Pay 100–110?" with "100–110" in red. Figure, big: a green 7¢ coin and a
purple "?¢" coin side by side, and behind/below them a 7-column strip of amount cells where six columns are green and
ONE column is red with a "?" — no numbers 18, 19, 37, 101 or 107 anywhere. Hook shares no word with the title (Coin, Mystery, McNugget).
