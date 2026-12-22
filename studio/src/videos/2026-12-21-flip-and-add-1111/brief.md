# Build brief: 2026-12-21-flip-and-add-1111

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c2-059` (difficulty 5, number theory).
Answer **561** (choice C, index 2). Variant (every digit of N odd) answer **85**.
App-first: `meta.json` has `"mp4": "pending"` (no full render). `narration.json` (60 lines, `caption_digits` + caption overrides)
and `verify.py` are the contract: don't change maths or meaning; reword only for TTS mishears and list each reword.
Hook pattern: **surprise** (2817 + 7182 = 9999 = 9 × 1111). Sign-off: "Keep that pencil moving!" (`SignOff text="Keep that pencil moving!"`).
Title: "2817 + 7182 = 9999. How Many More? | AMC 10 Number Theory". **Thumb hook: "Think It's 670?"** (670 in red).
Fill `CHAPTERS` in the meta.json description with the tts.py chapter lines.
Related (not a duplicate): `2026-11-29-reverse-sum-8778` (N + R = 8778, fixed sums); this one is the mod-1111 condition + counting.

## Visual language for this video
- **Digit tiles**: N is 4 rounded tiles, 150×150, gap 24. Outer digits (thousands, units) = green `#0cc281` tiles;
  inner digits (hundreds, tens) = purple `#7b61ff` tiles. White bold digits ≥ 80 px. Keep this colour coding ALL video:
  "outer sum" always green, "inner sum" always purple (pills, table columns, equation terms).
- **R row** sits under N, same tiles read right to left; draw the flip as each tile arcing to its mirror slot (tile 1 ↔ 4, 2 ↔ 3),
  colours travel with the tiles (so R also has green ends, purple middle). Generic tiles show letters a b c d only on screen
  (never spoken); the voice says "outer digits" / "inner digits".
- On screen use the words "outer sum" / "inner sum" (or green box `a + d`, purple box `b + c`). Don't introduce new letters.
- Maths rows in KaTeX ≥ 56 px, one idea per row, right panel x 980–1860 or full-width rows; keep all above y 860.
- Write 1111 as `1111` (no comma) everywhere, also 9999, 11110 (`11\,110` is fine).

## Global "never show before" rules
- 561 (or any highlight of choice C) never before line 33 (end of sol1-table). Chime at the END of line 33; again a soft chime end of line 42.
- The rule "outer sum = inner sum" is not written as a boxed fact before line 22 (the aha; one strong motion beat there).
- 670 not before line 37; 276 not before line 29; 285 not before line 32 (in sol2: line 37). 55 not before line 39.
- Variant answer 85 never before line 57. No animation counts up through 561 or 85 (show final sums as they're said).
- Choices row on the question / pause card is fine (it is the question).

## Scenes (global line numbers in brackets)
**intro** (chapter "The question", ≤ 8 s): from frame 0, tiles `2 8 1 7` (green 2, purple 8 1, green 7) centred at y≈300.
 [1] tiles flip down into a second row `7 1 8 2` (y≈480), a "+" at left, a rule line, and the sum `9 9 9 9` writes in at y≈660
 digit by digit right to left (column addition: 7+2, 1+8, 8+1, 2+7 each = 9, tiny column sums can flash). [2] chip "= 9 × 1111" pops
 beside 9999, then a big "?" over two blank-tile rows ("which other numbers?").

**question**: [3] name line; keep the tile figure small at top-left. [4]–[6] question card: "A four-digit number N has a units digit
 that is not 0. Let R be the four-digit number formed by writing the digits of N in reverse order. For how many such N is N + R
 divisible by 1111?" + choices row A 489 · B 525 · C 561 · D 615 · E 670 (`Choices`). Card fully up by ~8–10 s.

**asked**: [7] generic tiles `a b c d` (N) and reversed `d c b a` (R) with the flip animation. [8] red ✗ "0" ghosts at both ends:
 "N would lose a digit" under a, "R would start with 0" under d. [9] range labels under tiles: green "1–9" under a and d,
 purple "0–9" under b and c. Goal pill: "Count N with 1111 | N + R".

**try1** (pause, 5 s): `PauseCard` with the question + choices, `<Countdown seconds={5}>`.

**key-add** (chapter "The key rule"): place-value table. Columns Th / H / T / O. Row N: a b c d; row R: d c b a.
 [11] highlight a: "1000" in N, "1" in R → "a: 1000 + 1 = 1001"; same for d (both green) → "1001·a + 1001·d".
 [12] b and c (purple): "100 + 10 = 110". [13] equation row:
 `N + R = 1001 × (outer sum) + 110 × (inner sum)` with green/purple boxes. [14] plug 2817: `1001 × 9 + 110 × 9 = 9009 + 990 = 9999` ✓.

**key-split**: [15] row `1001 = 1111 − 110`. [16] the 1001 term morphs: `1111 × (outer) − 110 × (outer)`, so
 `N + R = 1111 × (outer) + 110 × (inner − outer)` (show the in-between row before the final one).
 [17] bracket the `110 × (inner − outer)` part, label "leftover" (orange `#f59e0b`), "inner − outer" labelled "the gap".
 [18] first term gets a green ✓ "always a multiple of 1111"; leftover gets "must be a multiple too?".

**key-rule**: [19] number line from −1980 to 1980 (x 160–1760, y≈420), ticks at −1980, 0, 1980; small note
 "each sum ≤ 18 → gap between −18 and 18 → 110 × gap between −1980 and 1980". [20] dots at −1111, 0, 1111 on the line (only these 3).
 [21] "110 × (whole number) → ends in **0**" vs "1111 → ends in **1**": red ✗ on ±1111. [22] AHA: 0 remains, big boxed
 `outer sum = inner sum` (green box = purple box), shotcraft reveal beat. [23] example row: `sum = k → N + R = 1001k + 110k = 1111k` ✓,
 with 2817 → 9 × 1111 as a tiny reminder.

**sol1** (chapter "Solution 1: A table of sums"): two columns "outer pairs (1–9)" green, "inner pairs (0–9)" purple.
 [24] headers + "common sum = ?". [25] sum = 5: green list (1,4) (2,3) (3,2) (4,1) appear one by one → "4". [26] purple list adds
 (0,5) and (5,0) in a different shade at the ends → (0,5) (1,4) (2,3) (3,2) (4,1) (5,0) → "6". [27] "4 × 6 = 24" with a mini grid
 of 4×6 dots (each dot = one N); under it one example N = `1 2 3 4` (outer 1+4 = inner 2+3 = 5).

**sol1-table**: a table, columns: sum | outer | inner | product. Rows build as said.
 [28] rows sums 2–9: outer = sum − 1, inner = sum + 1 (show "k − 1", "k + 1" in the header for these rows).
 [29] products 3, 8, 15, 24, 35, 48, 63, 80 fill in; subtotal **276**. (sum 2: 1×3, 3: 2×4, 4: 3×5, 5: 4×6, 6: 5×7, 7: 6×8, 8: 7×9, 9: 8×10.)
 [30] rows 10–18: outer and inner columns equal (both 19 − sum): 9, 8, …, 1. Small note: "sum ≥ 10: both digits ≥ 1 anyway".
 [31] highlight row 10 (9, 9) and row 18 (1, 1) with the pair (9,9). [32] products 81, 64, 49, 36, 25, 16, 9, 4, 1; subtotal **285**.
 [33] `276 + 285 = 561`, choice C chip lights green, chime at end of line. Table must fit: 17 rows won't fit at 48 px in one
 column, so split into two side-by-side blocks (sums 2–9 left, 10–18 right), each row ≈ 52 px high.

**sol2** (chapter "Solution 2: Count all, then remove"): [34] tiles a b c d all purple-ish/grey with "0–9" under each.
 [35] count bar chart for pair counts by sum 0–18: heights 1,2,…,10,…,2,1 (a tent shape). [36] bars squared: label
 `1² + 2² + … + 10² = 385` (left half incl. the 10). [37] `9² + … + 1² = 285`, total `670`.
 [38] red row "first digit 0": tiles `0 b c d`, "d = b + c". [39] list inner sums 0–9 with pair counts 1…10 → `1 + 2 + … + 10 = 55`.
 [40] "last digit 0": `a b c 0`, "a = b + c" → 55. [41] `0 0 0 0` tile row, "removed twice → add back 1".
 [42] `670 − 55 − 55 + 1 = 561` ✓ (chime end of line). [43] two small cards "table: always works" / "all-then-remove: fast if you know 1²+…+10² = 385".

**traps** (chapter "Common traps"): one red trap card per choice, sum shown on each card.
 [44] E 670: `670` = "ends may be 0" (from sol2, before removing). [45] D 615: `670 − 55 = 615` "units digit 0 allowed".
 [46] A 489: "no zeros anywhere": `1² + 2² + … + 8² + 9² + 8² + … + 1² = 489` (pair counts with digits 1–9 only).
 [47] green check card `1302 + 2031 = 3333` (outer 1+2 = inner 3+0 = 3), middle zero is fine. [48] B 525: "zero banned in one
 middle spot only" (worded "what you'd get if"; no formula needed; tile `a b c d` with only b struck "≠ 0").
 [49] grey card "only sums up to 9 → 276, not a choice". [50] `4736 + 6374 = 11110 = 10 × 1111` (outer 4+6 = inner 7+3 = 10),
 showing a sum of 10 counts even though 11110 is not "all the same digit".

**variant** (chapter "Your turn"): [51] tiles `a b c d` with "odd: 1 3 5 7 9" under each. [52] question line "how many N with
 1111 | N + R?". **try2** (pause, 5 s): PauseCard with the variant, `<Countdown seconds={5}>`.

**variant-answer**: [54] boxed rule `outer sum = inner sum` again. [55] even sums 2, 4, …, 18. [56] counts row 1 2 3 4 5 4 3 2 1
 under sums 2 4 6 8 10 12 14 16 18. [57] squares 1 + 4 + 9 + 16 + 25 + 16 + 9 + 4 + 1 = **85** (chime at end).

**recap** (chapter "Recap"): [58] card: "Split each place value: multiple of the divisor + leftover" with `1001 = 1111 − 110`.
 [59] boxed `outer sum = inner sum` + mini table icon. [60] `<SignOff start={at(recap, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's **670**?" (670 red), 96 px. Figure: the two tile rows `2 8 1 7` over `7 1 8 2` with a curved
flip arrow, a "+" and rule line, and under it a chip "÷ 1111 ?". No 561, no 9999 needed (title carries it), no choice row.
Title/thumb share no key word.

## Notes on spoken forms
"eleven eleven" = 1111 (caption overrides show 1111). Line 6 says "one thousand one hundred eleven" once.
Captions use overrides for every line with numbers that `digits()` would split (e.g. "twenty-eight seventeen" → 2817).
