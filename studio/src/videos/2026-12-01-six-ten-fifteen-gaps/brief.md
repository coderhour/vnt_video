# Builder brief: 2026-12-01-six-ten-fifteen-gaps

Question `amc_practice_amc10_number_theory_template:c1-510`: how many positive integers cannot be written as
6a + 10b + 15c (a, b, c >= 0)? Choices 14, 15, 17, 29, 30. Answer **B, 15**. Gaps: 1, 2, 3, 4, 5, 7, 8, 9, 11, 13, 14, 17, 19, 23, 29.
`verify.py` asserts everything below. 60 narration lines. Hook pattern: which is bigger / guess first. Sign-off text: "Keep exploring!".
Title: "6a+10b+15c: How Many Can't You Make? | AMC 10 Number Theory". **Thumb hook: "Guess the Gaps"** (no word shared with the title).
meta.json has "CHAPTERS" as a placeholder line in the description: replace with tts.py chapter lines.

## Main figure: the 6-wide table (reuse in intro, sol1, traps, thumb)
Numbers 1..36 in rows of six (row 1: 1-6, row 2: 7-12, ... row 6: 31-36). Cell 100-110 px, numbers >= 48 px.
Suggested placement: left half, grid x 140..800, y 180..840 (keep above y 860). Column k (k = 1..6) holds numbers = k mod 6;
label the columns "under 1" ... "under 6" lightly above row 1 (narration says "the column under four").
Colours: buildable cell = success green tint, gap = grey (keep it neutral grey in sol1, red only in traps),
"starter" cell (first tens-and-fifteens total) = primary #0cc281 outline + bold.
Starters form a staircase: 6 (col 6, row 1), 10 (col 4, row 2), 15 (col 3, row 3), 20 (col 2, row 4), 25 (col 1, row 5), 35 (col 5, row 6).
Right panel (x 900..1860) for block tiles and equation rows.

## Scenes
- **intro** (L1-2): from frame 0, three block tiles "6", "10", "15" (colours: 6 = secondary #7b61ff, 10 = primary, 15 = amber) and the empty 6-wide table. L2: a big "> 10 ?  or  < 10 ?" guess chip. No grey cells yet (no answer).
- **question** (L3-7): full question card by ~8 s: "How many positive integers cannot be written as 6a + 10b + 15c, with a, b, c nonnegative integers?" (KaTeX), choices row A 14, B 15, C 17, D 29, E 30 on L7.
- **asked** (L8-9): blocks as tiles; L9 shows e.g. 6+6+10 = 22 and 15+15 = 30 buildable, highlight "how many" with Mark.
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-tens** (L11-13): right panel lists tens-and-fifteens totals 0, 10, 15, 20, 25, 30, 35, ... appearing word-by-word on L12. L13: under 25 write "10 + 15", under 35 write "20 + 15".
- **sol1-grid** (L14-17): L14 fill the 1..36 table row by row. L15: an arrow "+6" from a cell straight down one row (e.g. 10 -> 16). L16: in one column, the cells below a green cell turn green in a cascade. L17: show "n = (some 6s) + (a 10/15 total in its column)", e.g. 31 = 6 + 25.
- **sol1-fill** (L18-24), one column per line, in this order: L18 col 6 all green (6 = one block). L19 col 4: 10 starter, 16/22/28/34 green, 4 grey. L20 col 3: 15 starter, 21/27/33 green, 3 and 9 grey. L21 col 2: 20 starter, 26/32 green, 2, 8, 14 grey. L22 col 1: 25 starter, 31 green, 1, 7, 13, 19 grey. L23 col 5: travel down the column to 35 (starter). L24: 5, 11, 17, 23, 29 grey. Each grey number lights as it is spoken.
- **sol1-count** (L25-27): count badge on top of each column: 0 (col 6), 1 (col 4), 2 (col 3), 3 (col 2), 4 (col 1), 5 (col 5). L26 row "0 + 1 + 2 + 3 + 4 + 5 = 15". L27 Answer reveal "B 15", chime at END of line.
- **sol2-forced** (L28-33): three rules as rows on the right, each with its reason:
  - L29: "6, 10 even  ->  odd total needs >= 1 fifteen" (fewest fifteens = remainder by 2: 0 or 1).
  - L30-31: "6, 15 multiples of 3; 10 = 9 + 1" -> "fewest tens = remainder by 3 (0, 1, 2)".
  - L32-33: "10, 15 multiples of 5; 6 = 5 + 1" -> "fewest sixes = remainder by 5 (0..4)".
  Worked example on the left the whole scene: n = 23: odd -> 1 fifteen; 23 = 3·7 + 2 -> 2 tens; 23 = 5·4 + 3 -> 3 sixes.
- **sol2-starter** (L34-39): L34 starter(23) = 15 + 20 + 18 = 53. L35-36: "23 and 53: same remainders by 2, 3, 5 -> differ by 30 = 6+6+6+6+6". L37 rule box "buildable  <=>  n >= starter"; 23 < 53 -> can't (grey); 53 = 23 + 30 can. L38: "biggest starter = 6·4 + 10·2 + 15·1 = 59". L39: "59 - 30 = 29 = largest gap".
- **sol2-pairs** (L40-45): two rows of 15 cells: top 0..14, bottom 29..15 (pairs add to 29, each pair joined by a thin line). L41 example pair 6 & 23: starters 6 and 53, "6 + 53 = 59". L42: "starter = n  or  n + 30". L43-44: mark the impossible member of every pair in grey/red: 29 (with 0), 1, 2, 3, 4, 5, 23 (with 6), 7, 8, 9, 19 (with 10), 11, 17 (with 12), 13, 14. Exactly one per pair. L44 "15 pairs -> 15". L45 small "too tall to draw? use pairs" note.
- **traps** (L46-50), red trap cards with sums:
  - D 29: "29 = largest gap, not how many".
  - A 14: "15 - 1 = 14 (forgot 1)".
  - C 17: "15 + 2 = 17 (counted 25, 35)"; L49 "25 = 10 + 15, 35 = 20 + 15" with green ticks.
  - E 30: "all 30 starters (5 × 3 × 2) - only the 15 big ones (over 30) make gaps".
- **variant** (L51-52): card "How many positive integers cannot be written as 4a + 6b + 9c?" (a, b, c nonnegative integers).
- **try2**: pause card, `<Countdown seconds={5}>`, variant visible.
- **variant-answer** (L54-57): table 1..16 in rows of four (columns under 1..4). Right panel totals 0, 6, 9, 12, 15, ... Starters: 9 (col 1, row 3), 6 (col 2, row 2), 15 (col 3, row 4), col 4 is all green (0 / 4 = one block). Grey: 1, 5 | 2 | 3, 7, 11. L57 "2 + 1 + 3 = 6", answer chip 6.
- **recap** (L58-60): key idea card "Sort by remainder -> first buildable number unlocks its column -> count the gaps above"; `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook "Guess the Gaps" at 96 px; figure: the 6-wide 1..36 table, big, with the three block tiles 6 / 10 / 15 beside it and a handful of cells showing "?" (no grey gap pattern, no count, no 15).
