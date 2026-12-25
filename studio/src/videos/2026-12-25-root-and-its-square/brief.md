# Builder brief: 2026-12-25-root-and-its-square

Question id: `amc_practice_amc10_algebra_template:c6-096` (AMC 10, level 4)
Prompt: For how many ordered pairs \((b,c)\) of integers with \(1\le b\le100\) and \(1\le c\le100\) does \(x^2-bx+c=0\) have real roots \(r\) and \(s\), not necessarily different, with \(s=r^2\)?
Choices: A 2, B 3, **C 4 (correct)**, D 5, E 9.
Core trick: one root is the square of the other, so b = r + r² and c = r³; r must be whole; count r with r³ ≤ 100.
Pairs: r = 1, 2, 3, 4 → (2, 1), (6, 8), (12, 27), (20, 64). r = 5 → (30, 125), out.
Solution 1: list the whole r, then prove r is whole: c = (b + 1)r − b, so r = (b + c)/(b + 1). Solution 2: if D = b² − 4c is not a perfect square, squaring the minus root keeps the minus, but the partner has a plus.
Variant: b and c from −30 to 30 → r = −3 … 3 → **7**.

Hook pattern: **guess first** (as assigned): "closer to two, or nine?"; paid off by the reveal (4 is closer to 2). Sign-off: `<SignOff text="Now go try the variant again without me!" />`.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py. `verify.py` proves every number here (brute force over all 10,000 pairs).
Duplicate check: no other video or sibling has linked roots s = r².

## Look
Fixed colors: r = purple #7b61ff, s and r² = green #0cc281, b = orange, c = blue. Red only for traps and "too big". Maths ≥ 48 px, `\dfrac` for fractions, one idea per row, each row on its own voice line.

GRID (right half; intro, sol1-list, traps, Thumb): a square with b across and c UP, both 0 to 100, to scale at 5.6 px per unit.
Origin (1180, 800), right edge x = 1740, top edge y = 240: point (b, c) sits at (1180 + 5.6b, 800 − 5.6c).
Draw only faint lines every 10; axis labels "b" and "c", ticks "100" at the ends. Dots radius 10:
| r | pair | dot | label (48 px) |
|---|---|---|---|
| 1 | (2, 1) | (1191, 794) | starts x = 1330, centre y = 785, thin leader line to the dot |
| 2 | (6, 8) | (1214, 755) | starts x = 1250, centre y = 725 |
| 3 | (12, 27) | (1247, 649) | starts x = 1275, centre y = 645 |
| 4 | (20, 64) | (1292, 442) | starts x = 1320, centre y = 442 |
| 5 | (30, 125) | (1348, 100) | red, ABOVE the top edge; label starts x = 1376, centre y = 100 |
Do not join the dots with a curve.

TABLE (left half, x < 1080; sol1-list, reused in sol1-whole, sol2-count, traps): columns r | b = r + r² | c = r³ | ok?

## Never show X before line Y
- The count 4 as the answer, or choice C highlighted: not before `sol1-whole` line 4 ("4 pairs so far" is fine from `sol1-gap` line 1). In `question` and `try1` it is only a plain choice.
- The listed pairs and grid dots: not before their own lines in `sol1-list`. The pair (6, 8) appears in `asked` as the example, as an equation only, never as a dot on the grid.
- "c = r³": not before `sol1-link` line 4.
- Variant: −3 … 3 and 7 only on their own lines in `variant-sol`.

## Scenes
- intro: frame 0 shows the empty GRID (caption on it "10,000 equations") and at left "x² − bx + c = 0" with "one root = (other root)²" under it. Line 2: two big buttons "2" and "9" with "?" between them. No dots lit.
- question: the full question card as in the prompt, all five choices below, complete from the start of the scene. Line 1 the equation glows; line 2 "1 ≤ b ≤ 100, 1 ≤ c ≤ 100"; line 3 "s = r²"; line 4 "not necessarily different"; line 5 calm.
- asked: line 1 "x² − bx + c = 0" with an arrow "root → makes this true". Line 2 "x² − 6x + 8 = 0", then checks "2² − 6·2 + 8 = 0 ✓" and "4² − 6·4 + 8 = 0 ✓", roots 2 (purple) and 4 (green), "4 = 2²".
- try1: the question card and choices stay, `<Countdown seconds={5}>`.
- sol1-link: line 1 "10,000 equations" struck out, an arrow runs from "roots" back to "b, c". Line 2 "(x − r)(x − s) = 0". Line 3 "x² − (r + s)x + rs = 0" directly above "x² − bx + c = 0", matching parts boxed; "b = r + s", "c = r · s". Line 4 s morphs to r²: "b = r + r²", "c = r · r² = r³". These two stay as chips.
- sol1-list: TABLE left, GRID right. Line 1 "c = r³ ≥ 1 → r > 0". Line 2 row "1 | 2 | 1 ✓" + dot, small note "x² − 2x + 1 = (x − 1)², roots 1 and 1". Line 3 rows "2 | 6 | 8 ✓", then "3 | 12 | 27 ✓" + dots on their words. Line 4 row "4 | 20 | 64 ✓" + dot. Line 5 row "5 | 30 | 125 ✗" with only 125 in red; its red dot appears above the grid's top edge; "125 > 100".
- sol1-gap: shrink the TABLE to a chip "4 pairs so far"; grid gone. Line 1 "r = whole?" with "fraction? messy root?" as question marks. Line 2 "b = r + r²  →  r² = b − r" (r² green). Line 3 "r³ = br − r²". Line 4 the green r² is swapped for "(b − r)": "r³ = br − (b − r)", then "c = br + r − b". Line 5 "c + b = r(b + 1)", then "r = (b + c)/(b + 1)" boxed; test chip "(6, 8): 14/7 = 2 ✓".
- sol1-whole: the boxed row stays on top. Line 1 "r = 5/2 ?" labelled "for example". Line 2 "(5/2)³ = (5·5·5)/(2·2·2) = 125/8", note "no shared factor before → none after". Line 3 "r³ = c, a whole number → r is whole". Line 4 the TABLE with its 4 ticked rows returns, then Answer C, 4, chime at the line's end.
- sol2-formula: clear the stage. Line 1 "x = (b ± √D)/2". Line 2 "D = b² − 4c", tag "whole number, ≥ 0 because the roots are real". Line 3 "r³ = c ≥ 1 → r ≥ 1 → r² ≥ r". Line 4 "r = (b − √D)/2" (minus purple) and "r² = (b + √D)/2 ?" (plus green).
- sol2-sign: line 1 "for example: x² − 8x + 11 = 0, D = 20" small, roots "4 − √5" and "4 + √5". Line 2 "(4 − √5)² = 16 − 8√5 + 5 = 21 − 8√5". Line 3 the two signs pulse: "21 − 8√5" ≠ "4 + √5". Line 4 "(b − √D)² = b² + D − 2b√D", the last part lit, "b > 0" (the ÷ 4 may sit in small: "÷ 4 doesn't change the sign"). Line 5 "P − Q√D = R + T√D → √D = (P − R)/(Q + T)", tag "P, Q, R, T fractions; Q, T > 0", then "a fraction ✗", note "D not a perfect square".
- sol2-count: line 1 "D = k²", "roots (b − k)/2 and (b + k)/2". Line 2 "b² − k² = 4c, even", "b, k both even or both odd → b ± k even → roots whole". Line 3 "c = r³: 1, 8, 27, 64" as four blue cards, "125" faint outside. Line 4 b cards 2, 6, 12, 20 slide under them, ticks, "4 pairs" with a chime at the line's end. Line 5 two pills: "Solution 1: quick list" and "Solution 2: signs in the quadratic formula".
- traps (red cards, one per line, the TABLE extended faintly at the side): E "r = 9: b = 9 + 81 = 90 ✓, c = 9³ = 729 ✗"; D "r = 5: b = 30 ✓, c = 125 ✗"; B "r = 1: roots 1 and 1, 1 = 1² ✓", tag "not necessarily different"; A "only r = 2, 3" with rows r = 1 and r = 4 (20, 64) lit as "forgotten".
- variant / try2: card "x² − bx + c = 0, real roots r and s = r², equal roots allowed. b, c integers, −30 ≤ b ≤ 30, −30 ≤ c ≤ 30. How many pairs (b, c)?" The −30 pulses on line 2. Countdown 5 in try2, card stays.
- variant-sol: line 1 "c = r³, r < 0 or r = 0 allowed". Line 2 "r = (b + c)/(b + 1)" with b + 1 lit, then "b = −1: r² + r + 1 = 0". Line 3 "D = 1² − 4·1 = 1 − 4 = −3 < 0", "no real roots", then "r is whole". Line 4 "3³ = 27 ✓, 4³ = 64 ✗", then "(−3)³ = −27 ✓, (−4)³ = −64 ✗", then a number line with −3 … 3. Line 5 table, filled left to right on the spoken numbers:
  r: −3, −2, −1, 0, 1, 2, 3 / b = r + r²: 6, 2, 0, 0, 2, 6, 12 / c = r³: −27, −8, −1, 0, 1, 8, 27. Repeated b values are fine: every c is different. Line 6 "7 pairs", chime.
- recap: line 1 "b = r + r²", "c = r³", "count r"; line 2 tick box "whole? fraction? negative? zero?"; line 3 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook "Guess: 2 or 9?" (two lines, "2 or 9?" in red). Figure, big: a square grid with a large "?" in it and above it "x² − bx + c = 0". No lit dots, no 4, no choices row.

Title / thumb pairs considered:
1. "10,000 Quadratics, One Picky Rule | AMC 10 Algebra" / "Guess: 2 or 9?" (chosen)
2. "One Root Is the Other Squared! | AMC 10 Quadratics" / "How many pairs?"
3. "Think It's 9 Pairs? Check Again! | AMC 10 Algebra" / "What broke?"
4. "Two Linked Roots: Count the Pairs | AMC 10 Algebra" / "r and r²?"
5. "Don't Test 10,000 Equations! | AMC 10 Algebra" / "Work backwards?"
Pair 1 beats pair 3: the big number makes the puzzle feel impossible, and it doesn't rule out a choice before the kid tries.
