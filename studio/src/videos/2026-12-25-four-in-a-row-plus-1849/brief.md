# Builder brief: 2026-12-25-four-in-a-row-plus-1849

Question `amc_practice_amc10_mock_test_template:c2-102` (AMC 10, level 4).
Prompt: For how many positive integers n is n(n+1)(n+2)(n+3) + 1849 a perfect square? Choices A 2, B 3, C 4, D 7, E 8. **Answer B = 3** (n = 3, 7, 20).
Core trick: outer pair × inner pair → the product is x² − 1 with x = n² + 3n + 1; then y² − x² = 1848 (difference of squares), and check which x come from an n.
Variant: add 1369 instead → **2** (n = 4, 17).
`verify.py` asserts every number below. Contract: `narration.json` (59 lines). Line refs are 0-based (L0 = first line of the scene).
APP-FIRST: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.
Hook pattern: **which is bigger / guess first**, as assigned ("just a few, or endlessly many?"). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Nearest relative: `2026-12-24-hundred-apart-square-product` (n(n + 100) a square: also completes a square and halves factors). Here the product of four in a row,
the "+1" pattern and the "does x come from an n?" filter are the lesson. Don't reuse its rectangle colours and factor table layout one to one.

Title: "Four in a Row Plus 1849: A Square? | AMC 10 Number Theory" (57) · **Thumb hook: "Rare or Endless?"**
Pairs considered: (1) chosen; (2) "4 Numbers in a Row + 1849 | AMC 10 Number Theory" / "Which n Work?"; (3) "Can You Find Every n? | AMC 10 Number Theory" / "Plus 1849?";
(4) "The Four-in-a-Row Shortcut | AMC 10 Number Theory" / "Add 1849"; (5) "It Looks Endless: n(n+1)(n+2)(n+3) + 1849" / "Square When?".
(1) beats (2): it asks the actual question and its thumb asks for a guess, while (2) only names the expression. Title and thumb share no word.

## Global rules
- Never show 3, 7 or 20 as values of n before sol1-check L1 (20) and L2 (7, 3). The plain choice row may show 3 and 7. Never highlight choice B before sol1-check L7.
- Never write "24 = 25 − 1" (or any "one below a square") before sol1-pattern L0. In `asked`, 24 stands alone.
- 1848, 462 and the factor pairs only from their lines: sol1-middle L2, sol1-factor L4, sol1-list L0.
- Never point out that 1849 = 43² before sol2-run L1. `asked` L1 does say "between 43² and 44²", so there write `43^2 < 1873 < 44^2` and never 1849 = 43².
- In sol1-list the x column carries no ticks or crosses; those come only in sol1-check.
- Variant: no 1368, 342, pairs, x values, 4, 17 or 2 as an answer before their variant-answer lines.
- Colours: outer pair purple #7b61ff, inner pair green #0cc281, x amber, y ink. Red only for wrong or crossed-out things.
- Maths in KaTeX, ≥ 48 px. Stage above y = 860. One figure slot (x 140–860) and one row slot (x 920–1860) in the figure scenes.

## Shared figure A: outer rectangle becomes inner rectangle (sol1-pair, small in sol1-middle and recap)
Unit cells 64 px, drawn with n = 5 (no solution of the question or the variant). Label sides only with n; never write 5, 8, 40 or 42.
- Start: x 160–672, y 480–800 (8 cells wide, 5 tall), purple tint. Left label `n`, bottom label `n + 3`.
- Last column: x 608–672, y 480–800. It lifts clear, turns 90° about its centre, lands at x 160–480, y 416–480 (centre (640, 640) → (320, 448)). No overlap while turning.
- End: x 160–608 (7 cells), y 416–800 (6 cells). The two missing cells: x 480–608, y 416–480, dashed red outline, empty. Left label `n + 1`, bottom label `n + 2`.

## Shared figure B: the odd square (sol2-test)
Square with side 13 cells of 44 px, again n = 5: x 160–732, y 240–812. Each side is cut as n, 1, 1, 1, n (breaks at 220 px and 352 px from the corner).
Four corner blocks 220 × 220 = `n²` (green); four arms of the cross, each three strips n by 1 (purple); centre 3 × 3 single cells (amber). Label the sides `n`, `3`, `n`, never 13.

## Shared table C (sol1-list, sol1-check, sol2-run)
Eight rows, y = 200 to 830, step 90: `1 · 462 → x = 461`; `2 · 231 → 229`; `3 · 154 → 151`; `6 · 77 → 71`; `7 · 66 → 59`; `11 · 42 → 31`; `14 · 33 → 19`; `21 · 22 → 1`.
Table at x 140–800. In sol1-check a third column `x − 1`: 460, 228, 150, 70, 58, 30, 18, 0. In sol2-run that column becomes `4x + 5`: 1849, 921, 609, 289, 241, 129, 81, 9.

## Scenes
**intro** (≤ 8 s), from frame 0: four blocks in a row growing like stairs, labelled `n`, `n+1`, `n+2`, `n+3`, × between them, then a block `+ 1849`, then an empty square outline with "?".
L0 blocks light up left to right, then 1849 pulses on "extra number". L1 two cards: "just a few" / "endlessly many", equal size and colour.

**question**: the full card is up at once: "For how many positive integers n is n(n+1)(n+2)(n+3) + 1849 a perfect square?" L0 highlight the four factors in turn. L1 highlight `+ 1849`, then "how many", then "perfect square". L2 hold. L3 choices pop in as read.
**asked**: L0 `n = 1: 1 · 2 · 3 · 4 = 24`, `24 + 1849 = 1873`. L1 `43^2 < 1873 < 44^2`, red cross on n = 1. L2 goal pill "Count every n that works".
**try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.

**sol1-pattern** (chapter): L0 `1 · 2 · 3 · 4 = 24 = 25 − 1 = 5² − 1`. L1 `2 · 3 · 4 · 5 = 120 = 121 − 1 = 11² − 1`. The two "− 1" pulse together at the end.
**sol1-pair**: L0 row `n (n+1)(n+2)(n+3)`; a purple arc joins the outer two, a green arc the inner two. L1 figure A draws itself. L2 last column moves. L3 new side labels, the two empty cells pulse.
Count the widths on screen: `n + 3 − 1 = n + 2`; the turned strip is n long, so `(n + 2) − n = 2` cells are missing. L4 `(n+1)(n+2) = n(n+3) + 2`.
**sol1-middle** (figure A small): L0 number line with three neighbours: `n(n+3) = x − 1`, `x`, `(n+1)(n+2) = x + 1`. L1 `(x − 1)(x + 1) = x² + x − x − 1 = x² − 1` (the middle terms fade), then
two small checks: n = 1 gives `4 · 6 = 5² − 1`, n = 2 gives `10 · 12 = 11² − 1`. L2 `x² − 1 + 1849 = x² + 1848`.
**sol1-factor**: L0 `x² + 1848 = y²`, then `y² − x² = 1848`. L1 `(y − x)(y + x) = 1848`. L2 a bar from y − x to y + x with a gap `2x`; chips "both even" / "both odd". L3 strike "both odd": "odd × odd = odd, but 1848 is even".
L4 `\dfrac{y-x}{2} · \dfrac{y+x}{2} = \dfrac{1848}{4} = 462`; below: `\dfrac{y+x}{2} − \dfrac{y-x}{2} = x`. Box "small half × big half = 462" and "big half − small half = x".
**sol1-list**: L0 `462 = 2 · 3 · 7 · 11`; prime tokens drop to one side or the other; side note `2 · 2 · 2 · 2 = 16 factors → 8 pairs`; left column of table C fills. L1 the x column fills top to bottom, `462 − 1 = 461` shown as the first example.
**sol1-check**: L0 rule card `x − 1 = n(n + 3)`; column x − 1 fades in. L1 row 461: `460 = 20 · 23`, tick, `n = 20`. L2 rows 71 and 19: `70 = 7 · 10`, `18 = 3 · 6`, ticks. L3 row 229: `13 · 16 = 208 < 228 < 238 = 14 · 17`, cross.
L4 crosses with small working: `10 · 13 = 130 < 150 < 154 = 11 · 14`; `6 · 9 = 54 < 58 < 70 = 7 · 10`; `4 · 7 = 28 < 30 < 40 = 5 · 8`. L5 row 1: `0 = 0 · 3`, `n = 0`, struck: "not positive".
L6 `3 · 4 · 5 · 6 = 360`, `360 + 1849 = 2209 = 47²`. L7 `n = 3, 7, 20`, choice B turns green, chime at the END of the line.

**sol2-test** (chapter): L0 figure B outline, side label `2n + 3` split into n, 3, n. L1 count the pieces with counters ×4, ×12, ×9 as each kind lights up; row `(2n+3)² = 4n² + 12n + 9`.
L2 `x = n(n+3) + 1 = n² + 3n + 1`, then `4x = 4n² + 12n + 4`, lined up under the row from L1. L3 the difference 9 − 4 = 5 lights up: `(2n+3)² = 4x + 5`. Note "2n + 3 is odd".
**sol2-run**: table C with ticks and crosses cleared and the column `4x + 5`. L0 `4 · 461 + 5 = 1849`. L1 the 1849 in the question card (small, top right) pulses; `1849 = 43²`, `2n + 3 = 43`, `n = 20`. L2 `4 · 71 + 5 = 289 = 17²`, `2n + 3 = 17`, `n = 7`;
`4 · 19 + 5 = 81 = 9²`, `2n + 3 = 9`, `n = 3`. L3 `4 · 1 + 5 = 9 = 3²`, `2n + 3 = 3`, `n = 0`, struck.
L4 crosses with bounds: `30² = 900 < 921 < 961 = 31²`; `24² = 576 < 609 < 625 = 25²`; `15² = 225 < 241 < 256 = 16²`; `11² = 121 < 129 < 144 = 12²`. L5 two cards "Small x: hunt for n" / "Big x: is 4x + 5 a square?".

**traps** (chapter): cards with red headers. L0 C `4`: n = 3, 7, 20 and 0, the 0 struck. L1 D `7`: x = 461, 229, 151, 71, 59, 31, 19 with 229, 151, 59, 31 struck "no n".
L2 E `8`: "8 factor pairs ≠ 8 values of n". L3 A `2`: n = 3, 7 found, a line "stopped here", then 20 in green further along.

**variant** (chapter): card "For how many positive integers n is n(n+1)(n+2)(n+3) + 1369 a perfect square?"; 1369 highlighted. No choices, no answer.
**try2**: pause, `<Countdown seconds={5}>`, variant card visible.
**variant-answer**: L0 `y² − x² = 1368`, `\dfrac{1368}{4} = 342`. L1 table: `1 · 342 → 341`; `2 · 171 → 169`; `3 · 114 → 111`; `6 · 57 → 51`; `9 · 38 → 29`; `18 · 19 → 1`.
L2 `341 − 1 = 340 = 17 · 20` tick, `29 − 1 = 28 = 4 · 7` tick. L3 `1 − 1 = 0 · 3`, n = 0 struck; crosses with working: `11 · 14 = 154 < 168 < 180 = 12 · 15`; `9 · 12 = 108 < 110 < 130 = 10 · 13`; `5 · 8 = 40 < 50 < 54 = 6 · 9`.
Then `n = 4, 17 → 2 values`, chime at the end. Don't add the check 4 · 5 · 6 · 7 + 1369: it is 2209 again and looks like a mix-up.
**recap**: L0 end state of figure A, small, and `n(n+1)(n+2)(n+3) = x² − 1`. L1 three chips in order: `y² − x² = 1848` → "8 factor pairs" → `x − 1 = n(n + 3), n > 0`. L2 SignOff.

## Voice watch
Single letters n, x, y: if `--check` flags one, add its noun ("the number x"). Keep "choice" before every answer letter.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Rare or / Endless?" ("Endless?" in red, ≥ 96 px). Figure, right half: the intro's four stair blocks `n`, `n+1`, `n+2`, `n+3` with × between them, `+ 1849` below, then `=` and a big empty square outline with "?".
No pairing arcs, no x² − 1, no 43², no values of n, no choice row.
