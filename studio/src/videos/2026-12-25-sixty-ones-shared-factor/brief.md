# Builder brief: 2026-12-25-sixty-ones-shared-factor

Question `amc_practice_amc10_number_theory_template:c2-009` (AMC 10, level 4). Answer **44 = choice C**
(A 16, B 40, C 44, D 48, E 59). `verify.py` asserts every number below. 55 lines.
Prompt: Let \(R_k\) be the positive integer written with \(k\) ones, so \(R_1=1\), \(R_2=11\), \(R_3=111\), and so on. For how many \(k\) with
\(1 \le k \le 60\) do \(R_k\) and \(R_{60}\) have a common factor greater than \(1\)?
Core trick: repunits: gcd(R_a, R_b) = R_gcd(a,b), so count the lengths k <= 60 that share a factor with 60.
Hook: "which is bigger / guess first" (nine ones or seven ones; paid off in `sol1-lengths` L4). Sign-off: `<SignOff text="You have got this!" />` on the last line.
Not a duplicate: `2026-12-01-all-ones-sevens` counts all-ones numbers divisible by 7 with a remainder cycle; no common factors.

Title: "60 Ones in a Row: Any Shared Factor? | AMC 10 Number Theory" (59 chars). Thumb hook: **"9 or 7?"**
Pairs considered: "60 Ones in a Row: Any Shared Factor?" + "9 or 7?"; "Numbers Made of Ones: Who Matches?" + "Not 40!";
"111 Meets a 60-Digit Giant" + "Shared or Not?"; "The GCD of 60 Ones and 9 Ones" + "Too Long?"; "It's Not 40: All-Ones Factors" + "One Prime Missing".
The first beat "It's Not 40" because it shows the strange object at once and the thumb asks a guess that needs no setup.

## Global rules
- **An all-ones number = a row of equal cells, one "1" per cell.** Always print its length as a purple `#7b61ff` tag ("9 ones"). Lengths are purple,
  actual numbers (11, 111) dark text; never let a length and a number share a colour, since mixing them up is the main confusion here.
- 60 ones are drawn as TWO rows of 30 cells: cell 56 px, x = 120 to 1800, digits 48 px, rows 80 px apart, one bracket and a "60 ones" tag
  joining both, plus a small bend arrow from the end of row 1 to the start of row 2, so it reads as one number.
- "Shares a factor" always means a factor greater than 1: keep a small "factor > 1" chip in `intro`, `sol1-nine` and `sol1-small`.
- Shared = green, no shared factor = grey. Traps red `#ef4343`.
- Don't mark nine ones as the winner before `sol1-nine` L2, or seven ones as the loser before `sol1-lengths` L4.
- Never show the total 44 or highlight choice C before `sol1-count` L6 (chime at the END of that line). Keep counters per colour (30, 10, 4), not a running
  total: 40 is choice B. Never show 16 as a result before `sol2` L5, or the variant's 21 before `variant-sol` L4.
- Write R_k with KaTeX (`R_{60}`), at least 48 px. The voice says "R sub k" only in `question`; elsewhere "nine ones".
- Keep the stage above y = 860. Captions are preset in narration.json.

## Scenes
**intro** (figure from frame 0): the two rows of 30 cells at y about 250 and 330. Below, two cards with cells the same 56 px size:
left (centre x 560, y 600) nine ones, right (centre x 1360, y 600) seven ones. L2: each card pulses as it is named, then "?" on both. Chip "shares a factor > 1?".

**question**: full prompt card up from the scene's first frame. L1: 1, 11, 111 appear as cells tagged k = 1, 2, 3.
L2: highlight `1 \le k \le 60` and "common factor greater than 1". L3: choices 16, 40, 44, 48, 59, no highlight. L4: name line.

**asked**: L1: `R_4 = 1111`, "4" bracketed as its length (purple). L2: `R_1 = 1` greys out, "only factor: 1".
L3: the 60 cells with a "60 digits!" tag.

**try1**: pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-cut**: six large cells (96 px, centred on x = 960).
- L1: scissors cuts after cells 2 and 4. L2: the pairs drop to rows `110000 + 1100 + 11`; then `111111 = 11 \times 10101`.
- L3: rejoin, cut after cell 3: `111000 + 111`, then `111111 = 111 \times 1001`. Never show both cuttings at the same time.

**sol1-nine**:
- L1: nine ones above the 60 ones; tags `9 = 3 \times 3` and `60 = 3 \times 20`.
- L2: cuts every 3 cells in both numbers (3 blocks; 20 blocks, 10 per row, none crossing the row end), alternating two light greens. "Both are multiples of 111".
  Nine ones gets a green check.
- L3: rule card "lengths share a factor > 1  ->  numbers share a factor > 1", arrow pointing ONE way only.

**sol1-small**:
- L1: seven ones and 60 ones, `\gcd(7, 60) = 1`, and a "?" on the arrow running the other way. L2: `11111` and `111` in column cells.
- L3: written subtraction, right-aligned in columns: `11111 - 11100 = 11`; the two added zeros in a lighter colour. L4: beside it, one row each: "d divides 11111",
  "d divides 111, so d divides 11100 = 111 x 100", "so d divides 11".
- L5: `111 - 110 = 1`, the added zero lighter, the working row `110 = 11 \times 10`. L6: "d divides 1, so d = 1", boxed.

**sol1-lengths**: left panel = the two subtractions from the last scene, small; right panel = length bars (purple).
- L1: bars 5, 3 -> 2, then 3, 2 -> 1; `5 - 3 = 2`, `3 - 2 = 1`.
- L2: clear; a 60 bar (24 px per unit, x = 240 to 1680) with eight 7-pieces cut off, 4 left: `60 - 8 \times 7 = 4`. L3: `7 - 4 = 3`, `4 - 3 = 1`, a single cell "1".
- L4: seven ones card goes grey ("shares only 1"), nine ones card gets the green check and "winner".
- L5: two chains side by side: `60, 7 -> 4 -> 3 -> 1` stops at `\gcd(60, 7) = 1`; `60, 9`: `60 - 6 \times 9 = 6`, `9 - 6 = 3`, `6 - 3 = 3`, stops at `\gcd(60, 9) = 3` (three ones, 111).
- L6: rule card from `sol1-nine` returns, with the second arrow "lengths share only 1  ->  numbers share only 1".

**sol1-count**: grid of 1 to 60, 6 rows of 10 (x = 120 to 1120, cell 100x100, y = 180 to 780). Right panel x from 1200 for the sums.
- L1: grid draws. L2: panel `60 = 2 \times 2 \times 3 \times 5`; circle the 2, 3 and 5.
- L3: evens go purple column by column, "30". L4: 3, 9, 15, 21, 27, 33, 39, 45, 51, 57 go orange one by one, "10".
- L5: 5, 25, 35, 55 go blue, "4" (15 and 45 are already orange). L6: `30 + 10 + 4 = 44`; choice C green + chime.
  Use one coloured tint per cell with the number still readable; no overlapping marks.

**sol2**: grid as 2 rows of 30 numbers (cell 56 px, x = 120 to 1800; digits 32 px, so the loners pop up as bigger 48 px chips).
- L1: title "share no prime with 60". L2: chips 1, 7, 11, 13, 17, 19, 23, 29 light up as spoken; chip row above row 1.
- L3: "8"; `30 = 2 \times 3 \times 5`. L4: the chips slide down a row, each with `+30`: 31, 37, 41, 43, 47, 49, 53, 59. "8 more".
- L5: `8 + 8 = 16`, then `60 - 16 = 44`, "same answer" check. L6: tip card "long list -> use the repeating pattern of 30".

**traps**: one red card per choice, small green reference chip "44".
- L1 A 16: `8 + 8 = 16` with the loner chips, "we want the others". L2 B 40: `30 + 10 = 40`, the blue numbers 5, 25, 35, 55 left out, blinking.
- L3 D 48: `44 + 4 = 48` with 10, 20, 40, 50. L4: those four shown purple (even) with a second blue mark crossed out in red.
- L5 E 59: `60 - 1 = 59`; then seven ones with "shares only 1 with 60 ones".

**variant**: card "For how many \(k\) with \(1 \le k \le 45\) do \(R_k\) and \(R_{45}\) have a common factor greater than \(1\)?" No choices.

**try2**: pause card with the variant, `<Countdown seconds={5}>`. Don't show the factorization of 45.

**variant-sol**: grid of 1 to 45 (5 rows; row 5 stops at 45).
- L1: `45 = 3 \times 3 \times 5`; "2" crossed out; cells 2, 4, 8 stay white. L2: multiples of 3 orange, "15".
- L3: 5, 10, 20, 25, 35, 40 blue, "6". L4: `15 + 6 = 21` (chime at line end).

**recap**: L1 nine ones and sixty ones morph into purple length bars 9 and 60. L2: two-way rule card "numbers share a factor > 1  <->  lengths share a factor > 1". L3: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"9 or 7?"** ("7?" in purple; neither green nor red, so nothing gives the winner away). Figure: a long strip of "1" cells running off both edges,
tagged "60 ones"; below it a nine-cell strip and a seven-cell strip, each with a "?". No 44, no 111, no choices.
