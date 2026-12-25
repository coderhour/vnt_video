# Builder brief: 2026-12-24-two-three-powers-35

Question `amc_practice_amc10_number_theory_template:c3-020` (AMC 10, level 4): ordered pairs (m, n), 1 ≤ m, n ≤ 60, with 2^m + 3^n
divisible by 35. Answer **C = 150**. `verify.py` asserts everything (brute force over all 3,600 pairs, both cycles, the slide identity, the
12×12 tile, trap sums, variant = 54). Hook pattern: **surprise** (2⁵ + 3 = 35 = 2³ + 3³; Solution 2 explains why). Sign-off: "Keep that pencil moving!".
Chapters: The question / Solution 1: Test 7, Then Test 5 / Solution 2: The Slide Trick / Common traps / Your turn: a variant / Recap.
Related, not duplicates: 2026-12-15-split-247-cycles (one exponent n), 2026-12-14-two-power-tests (one n, two "minus 1" tests).

Title: "2⁵ + 3 = 2³ + 3³: Coincidence? | AMC 10 Number Theory" · **Thumb hook: "Both Make 35!"**
Pairs considered: "2ᵐ + 3ⁿ Divisible by 35: How Many?"/"3,600 Pairs?"; "Powers of 2 + Powers of 3: When Does 35 Divide?"/"Spot The Cycle" (too long);
"36 = 35 + 1 Cracks This Puzzle"/"Slide It!" (gives the method away); "3,600 Pairs of Powers, One Pattern"/"2ᵐ + 3ⁿ". Chosen: a true equality that looks
wrong reads alone at feed size; it beats the runner-up "Divisible by 35: How Many?" because it is the video's own hook. The search words are in the description.

## Global rules
- Never show "150" as a result or highlight C before sol1-count line 6. The choice row may show it as a plain choice.
- Never show "n is odd" / the 30 before sol1-seven line 7; never show the full dot pattern (or any count of dots) before sol2-rows line 5.
- Never show 36 = 35 + 1 before sol2-slide line 4. Intro shows only the two sums, no slide arrows.
- Variant: never show 54, "even" or 18 before their variant-answer lines (54: line 5; even: line 2; 18: line 3).
- Colours everywhere: base 2 and m = green #0cc281; base 3 and n = purple #7b61ff. Red only on trap cards. m and n always italic (KaTeX).
- Top cycle = powers of 2, bottom cycle = powers of 3 (the voice says "top cycle" / "bottom cycle"). Spot numbers (exponents) sit in small grey above/below
  each remainder, ≥ 36 px and labelled "exponent"; remainders are the big numbers (≥ 56 px). Do not let the two kinds look alike.
- Stage above y ≈ 860. Maths ≥ 48 px. "m" and "n" sound alike: if `--check` mixes them up, reword to "the exponent on two / on three".

## Shared figure: cycle strips
Two rows of 84×84 rounded tiles, tile i at x = 330 + 104·(i−1), i = 1..12 (last centre 1474). Top (2^m) y = 330, bottom (3^n) y = 560; row labels
`2^m` / `3^n` at x = 170. A heavier divider marks each full repeat. The first cycle is coloured, repeats are paler.
Remainders by 7: top 2 4 1 | 2 4 1 | 2 4 1 | 2 4 1; bottom 3 2 6 4 5 1 | 3 2 6 4 5 1.
Remainders by 5: top 2 4 3 1 | 2 4 3 1 | 2 4 3 1; bottom 3 4 2 1 | 3 4 2 1 | 3 4 2 1.
The strips show independent exponents: never link a top tile to the bottom tile directly under it as if m = n.

## Shared figure: 12×12 grid (sol2-rows)
Columns m = 1..12, rows n = 1..12, y UP. Cell 50 px: centre x = 190 + 50·(m−1) (190…740), y = 790 − 50·(n−1) (790…240). Axis numbers outside; axis names
"m" and "n". Above the columns: remainder row 2, 4, 8, 16, 32, 29, 23, 11, 22, 9, 18, 1 (2^m ÷ 35). At 50 px cells use 28–30 px digits there and show the
remainder row also large on the right panel as 2 rows of 6 (≥ 48 px). Right panel x from 860 to 1860.
Good dots: (5,1) (3,3) (1,5) (11,7) (9,9) (7,11). A slide is (m, n) → (m−2, n+2), "two left, two up". From (1,5) it leaves the left edge and
re-enters at column 11: (1,5) is the same column as 13, and 13 − 2 = 11 → (11,7). From (7,11) it leaves the top (next is (5,13), row 13 of the 60-row grid).
Step dot to dot with an arrow; do not tween through illegal in-between positions.

## Scenes
**intro** (one line, ≤ 8 s): two big sum cards side by side from frame 0: `2^5 + 3` and `2^3 + 3^3`. "= 35" lands on each as spoken; small workings 32 + 3 and 8 + 27.

**question**: full card at once: "How many ordered pairs of integers (m, n) with 1 ≤ m ≤ 60 and 1 ≤ n ≤ 60 have the property that 2^m + 3^n is divisible by 35?"
L1 highlight 2^m + 3^n; L2 the two ranges; L3 "divisible by 35"; L4 hold; L5 choices A 75 · B 120 · C 150 · D 300 · E 450 (plain, pop in as read).
**asked**: L1 `2^□ + 3^□`, two sliders/number wheels 1–60 filling the boxes. L2 `(5, 1)` → `2^5 + 3^1` and `(1, 5)` → `2^1 + 3^5` shown as separate cards, no verdict
marks (both do work; not mentioned). L3 60×60 dotted square, `60 × 60 = 3{,}600`.
**try1**: pause card, countdown 5 (= hold), question + choices still visible.

**sol1-seven** (chapter): L1 `35 = 5 × 7`, two test badges "÷ 7 ?" and "÷ 5 ?". L2 top strip empty, badge 7 lit, the powers 2, 4, 8, 16 as small text above.
L3 fill 2, 4, then `4×2 = 8 → 1`, then repeats fill. L4 bottom strip fills 3, 2, 6, 4, 5, 1 with side workings `3×3 = 9 → 2`, `2×3 = 6`, `6×3 = 18 → 4`,
`4×3 = 12 → 5`, `5×3 = 15 → 1`; then repeats. L5 three pair chips: `2 + 5 = 7`, `4 + 3 = 7`, `1 + 6 = 7` (base-2 number green, base-3 purple).
L6 ring 3, 6, 5 in the bottom strip (spots 1, 3, 5), then spots 7, 9, 11. L7 even spots fade; "n is odd: 30 values". L8 for n's spot 1/3/5 draw one link at a time
to its top spot in the FIRST top cycle: 3 → 4 (spot 2), 6 → 1 (spot 3), 5 → 2 (spot 1); caption chip "1 spot out of 3".
**sol1-five**: same strips, badge 5 lit. L1 top fills; L2 bottom fills; L3 dim even spots of the bottom, ring 3 (spot 1) and 2 (spot 3); L4 chips `3 + 2 = 5`, `2 + 3 = 5`;
L5 links: bottom 3 → top 2 (spot 1), bottom 2 → top 3 (spot 3); chip "1 spot out of 4".
**sol1-count**: L1 `n = 1`; number line 1–12, ring 2, 5, 8, 11 ("7 test"). L2 on a second row ring 1, 5, 9 ("5 test"); 5 glows in both; check `2^5 + 3 = 35`.
L3 empty 3×4 table: rows = spot 1/2/3 in the 7-cycle, columns = spot 1/2/3/4 in the 5-cycle; numbers 1..12 drop in one by one. L4 filled:
row 1: 1, 10, 7, 4 · row 2: 5, 2, 11, 8 · row 3: 9, 6, 3, 12. Highlight the cell holding 5 (row 2, column 1). "3 × 4 = 12 boxes".
L5 line 1–60 split into five 12s, marks at 5, 17, 29, 41, 53. L6 `30 × 5 = 150`, choice C green, chime at line end.

**sol2-slide** (chapter): L1 the two intro cards return. L2 arrows between them: `2^5 → 2^3` "−2", `3^1 → 3^3` "+2". L3 "÷ 4" under the first arrow, "× 9" under the second.
L4 `4 × 9 = 36 = 35 + 1` (the aha beat). L5 build in rows:
`4(2^{m-2} + 3^{n+2})` / `= 2^m + 36·3^n` / `= (2^m + 3^n) + 35·3^n`; label "new sum" on the bracket of row 1, "old sum" on the bracket of row 3.
L6 the `35·3^n` part gets a "divisible by 35 ✓" tag; `4 = 2×2`, `35 = 5×7` (no shared factor); two cards "old sum" ⇔ "new sum": both ✓ or both ✗.
**sol2-rows**: L1 grid draws; the slide arrow from (5,1) to (3,3), ghosted, no other dots; "columns repeat every 12". L2 remainder row fills 2 … 1, then "13 → 2 again".
L3 row n = 1 lit: `32 + 3 = 35`, ring 32, dot at (5,1). L4 row n = 2 lit: `26 + 9 = 35`, scan the remainder row, none; row 2 gets a grey "0".
L5 the dot steps (5,1) → (3,3) → (1,5) → wraps → (11,7) → (9,9) → (7,11), leaving dots; even rows grey out (row 2's zero copied up).
L6 zoom out to the 60×60 square (5 tiles × 5 tiles) and `30 × 5 = 150`. L7 two mini cards: "Two tests: works often" / "Slide: needs a lucky product (36 = 35 + 1)".

**traps** (chapter): cards, red header, sums shown, one per line: D `60 × 5 = 300` ("all n, not just odd"; even n crossed out). E `30 × 15 = 450` ("÷ 5 test only": `60 ÷ 4 = 15`;
the 7 badge greyed). B `30 × 4 = 120` (`60 ÷ 15 = 4`). L4 on card B: `3 × 5 = 15` struck, `3 × 4 = 12` in green, 5-cycle 2 4 3 1 as four tiles. A `15 × 5 = 75` (30 odd values, half faded).

**variant** (chapter): card "1 ≤ m, n ≤ 36" (L1), then "2^m and 3^n leave the SAME remainder when divided by 35" (L2). No answer.
**try2**: pause, countdown 5, the variant card visible.
**variant-answer**: L1 badges 7 and 5 with "=" between two remainders. L2 7-strips again: ring 2, 4, 1 in the bottom at spots 2, 4, 6 → "n is even". L3 `36 ÷ 2 = 18` values;
chips "1 of 3" and "1 of 4". L4 line 1–36 in three 12s; example n = 2: `3^2 = 9`, m = 10, 22, 34 (`2^10 = 1024` leaves 9). L5 `18 × 3 = 54`, green + chime.
**recap**: L1 `35 = 5 × 7` with a small cycle on each part; L2 "7 test: even n out" with the even spots dropping; L3 `<SignOff text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook lines "Both" / "Make" / "35!" ("35!" in purple, 96 px). Figure: two big stacked white cards, `2^5 + 3` over `2^3 + 3^3`, 2s green and 3s purple,
with a fat curved "?" arrow from the top card to the bottom one. No 150, no choice row, no 36.
