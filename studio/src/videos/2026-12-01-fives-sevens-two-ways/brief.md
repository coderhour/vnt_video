# Builder brief: 2026-12-01-fives-sevens-two-ways

Question `amc_practice_amc10_number_theory_template:c1-509`. Answer **35 (choice E)**. Variant (3x + 4y = n, 1 ≤ n ≤ 25, exactly 2 solutions): **10**.
57 narration lines (L1-L57 = order in narration.json). `verify.py` asserts every number below. Hook: "which is bigger / guess first" ("more than thirty, or fewer?"). Sign-off: "You have got this!"
Duplicate check: nearest is `2026-12-01-six-ten-fifteen-gaps` (counts numbers NOT representable as 6a+10b+15c) and the formula video `2026-11-19-coin-problems`; this one counts n with exactly two representations, so not a duplicate.
No bank figure. Recurring visual: **coin bars**: a "5" tile (green #0cc281, width w) and a "7" tile (purple #7b61ff, width 1.4w) laid end to end, so a row of tiles has length proportional to its total. Equal totals = equal bar lengths (that is the point of the trade picture). Pair labels always as (x, y) = (fives, sevens).

## Scenes
- **intro** (L1-2, chapter "The question"): frame 0: big `5x + 7y = n` (Tex, ≥ 96 px). L1: under it, two coin-bar rows for 72 (13 fives + 1 seven; 6 fives + 6 sevens), equal length, a "= 72" at the end of each, tag "2 ways". L2: two guess buttons "More than 30" / "Fewer than 30", pulsing "?". Never show 35.
- **question** (L3-8): L3 name line. L4-6 question card: "For how many integers n with 1 ≤ n ≤ 100 does 5x + 7y = n have exactly 2 solutions in nonnegative integers?" L7-8 choice row A 25, B 28, C 30, D 34, E 35 (3 then 2, in sync).
- **asked** (L9-10): L9: "x = number of 5s, y = number of 7s", chip "0 allowed" (highlight "nonnegative" in the card). L10: "(x, y) = one solution", goal chip "exactly 2".
- **try1** (L11): pause card, `<Countdown seconds={5}>`, question + choices visible.
- **sol1-trade** (chapter "Solution 1: trade fives for sevens", L12-17):
  - L12: big "72". L13: the two coin-bar rows from the intro with labels `(13, 1)` and `(6, 6)`; `13·5 + 1·7 = 72`, `6·5 + 6·7 = 72`.
  - L14: highlight 7 green tiles in row 1 (bracket "7 × 5 = 35") and 5 purple tiles (bracket "5 × 7 = 35"): equal-length brackets.
  - L15: animate the 7 fives sliding out and 5 sevens sliding in: row (13,1) becomes (6,6); arrow label "trade: x − 7, y + 5". Total stays 72 (bar length unchanged).
  - L16: reverse arrow "trade back: x + 7, y − 5".
  - L17: chip "bottom solution: y ≤ 4" (fewer than 5 sevens). Mark (13, 1) as 72's bottom.
- **sol1-bottom** (L18-24):
  - L18: table: sevens 0,1,2,3,4 → 0, 7, 14, 21, 28.
  - L19: remainder column ÷5: 0, 2, 4, 1, 3; all five different (each in its own colour).
  - L20: note "5x adds multiples of 5: remainder unchanged" → arrow "n's remainder → y of the bottom".
  - L21: chain picture: bottom (x0, y0) → (x0 − 7, y0 + 5) → (x0 − 14, y0 + 10) → … as linked nodes.
  - L22: "each trade uses 7 fives"; highlight: exactly 2 solutions = exactly 1 trade.
  - L23: number line of x0 (bottom's fives): 0-6 red "0 trades", 7-13 green "1 trade", 14+ red "2+ trades".
  - L24: `7 \le x_0 \le 13` boxed.
- **sol1-grid** (L25-29): grid 7 columns (x0 = 7..13 across) × 5 rows (y0 = 0..4 down). Cell value = 5·x0 + 7·y0:
  - row y0=0: 35 40 45 50 55 60 65; y0=1: 42 47 52 57 62 67 72; y0=2: 49 54 59 64 69 74 79; y0=3: 56 61 66 71 76 81 86; y0=4: 63 68 73 78 83 88 93.
  - L25: draw headers; L26: fill top-left 35 and bottom-right 93 first (highlight), then the rest fill row by row; 72 at (13,1) ringed (links back to the example).
  - L27: `93 \le 100` ✓ green.
  - L28: tag "one bottom per n → no repeats".
  - L29: `7 \times 5 = 35` → Answer badge **E 35** (chime at END of the line). Strong motion beat here. Do not show 35 as a total before L29 (the cell 35 is just the smallest value, fine).
- **sol2** (chapter "Solution 2: windows on the number line", L30-41): a number line 0 … 100 across the stage.
  - L30-31: "n multiple of 5" → `7y` multiple of 5 → `y = 0, 5, 10, …`.
  - L32: `7y \le n`; `x = (n - 7y) / 5`.
  - L33: tick at 35 ("y = 5 fits"), L34: tick at 70 ("y = 10 fits"); shade the window 35 … 69 green, label "exactly 2".
  - L35: dots on 35, 40, 45, 50, 55, 60, 65 inside the window → "7".
  - L36: chip "remainder → y starts at 0, 1, 2, 3, 4" (re-use the remainder table from sol1-bottom: n remainder 0, 2, 4, 1, 3 ↔ y start 0, 1, 2, 3, 4).
  - L37: second window row 42 … 76 (y = 6 needs 42, y = 11 needs 77) with dots 42, 47, …, 72 → "7".
  - L38: all five windows stacked as rows: [35, 69], [42, 76], [49, 83], [56, 90], [63, 97], each "35 long, 7 dots".
  - L39: last window [63, 97] ends before the 100 marker (dashed line at 100) ✓; dots 63 … 93.
  - L40: `5 \times 7 = 35` green check next to the sol1 result.
  - L41: chip "limit could cut a window → use windows".
- **traps** (chapter "Common traps", L42-46): red trap cards:
  - D 34: "x, y ≥ 1" → 34 (L43: highlight "nonnegative", "0 allowed").
  - C 30: "grid stops at 12 fives": `6 \times 5 = 30` (sol1 grid with column 13 struck).
  - B 28: "dropped the 0-sevens row": `7 \times 4 = 28` (grid with row y0 = 0 struck).
  - A 25: "every 7th number per window": `35 \div 7 = 5`, `5 \times 5 = 25`.
- **variant** (chapter "Your turn: threes and fours", L47-48): card "For how many n with 1 ≤ n ≤ 25 does 3x + 4y = n have exactly 2 solutions in nonnegative integers?" (3, 4, 25 highlighted). **try2** (L49): pause, Countdown 5.
- **variant-answer** (chapter "Variant: the answer", L50-54): L50 trade `4 \times 3 = 3 \times 4 = 12`. L51 "bottom: 0 to 2 fours, 4 to 7 threes". L52-53 grid 4 columns (x0 = 4..7) × 3 rows (y0 = 0..2): row0 12 15 18 21 ✓, row1 16 19 22 25 ✓, row2 20 23 ✓ then 26 29 struck red "> 25". L54 `4 + 4 + 2 = 10` green badge (chime at end of line).
- **recap** (chapter "Recap", L55-57): L55 trade picture `7 \times 5 = 5 \times 7`. L56 three-step strip: find the trade → bottom solutions with room for 1 trade → check the limit. L57 `<SignOff text="You have got this!" />`.

## Thumb
Chip "AMC 10 Practice", hook **"Just Twice?"** (96 px), figure: big `5x + 7y = n` plus the two equal-length coin-bar rows for 72 (13 fives + 1 seven, 6 fives + 6 sevens). No 35, no choices.
Title "5x + 7y = n: Exactly 2 Solutions? | AMC 10 Number Theory" (56 chars) shares no key word with the hook.

Spoken vs shown: captions use digits (`caption_digits`). "five x plus seven y" = `5x + 7y`. Spoken "(x, y)" pairs are shown as `(13, 1)` etc.
