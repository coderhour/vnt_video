# Builder brief: 2026-12-25-self-power-square-and-cube

Question `amc_practice_amc10_algebra_template:c6-076` (AMC 10, level 4): For how many positive integers n <= 1000 is n^n a perfect sixth power?
Choices: A 166 · B 171 · C 175 · D 176 · E 180. Answer **D = 176** (166 + 5 + 4 + 1).
Core trick: n^n is a kth power when k divides n times every prime exponent of n; split by which primes of k divide n.
`verify.py` asserts everything (exact integer roots of all 1000 powers, both tests, the four boxes, traps, variant = 13).

Nearest sibling: `2026-12-24-n-to-the-n-plus-two` (n^(n+2), fourth powers). Not a duplicate: 6 has two different primes, so this one uses a
square test AND a cube test and a 2 x 2 table, where the sibling counts factors of the single prime 2. Do not publish the two back to back.

Hook pattern: **trap-first** (166 = multiples of 6 only). Sign-off: "Now go try the variant again without me!".
Chapters: The question / Solution 1: Two Tests / Solution 2: Count the Copies / Common traps / Your turn: a variant / Recap.

Title: "When Is nⁿ a Perfect Sixth Power? | AMC 10 Number Theory" · **Thumb hook: "Who Sneaks In?"**
Pairs considered: "Not Just Multiples of 6: nⁿ Puzzle" / "Who Sneaks In?"; "Is 8⁸ a Sixth Power?" / "Count Them All"; "1,000 Self-Powers, Two Tests" / "Who Passes?" (gives the method);
"8⁸ Works, 10¹⁰ Doesn't. Why?" / "Spot The Rule" (too close to the sibling's title); chosen: the title a parent or kid would type ("perfect sixth power"), with the mystery on the thumb.
It beats the runner-up "Not Just Multiples of 6" because that one gives away half the idea. (No "Think it's 166?" hook: `lib/Thumb.tsx` rules that form out.)

## Global rules
- Never show 176 as a result, or highlight choice D, before sol1-table2 line 5. The plain choice row may show it. Chime at the END of that line.
- Never show the box counts early: 166 as a box count only from sol1-table line 3, 5 from sol1-table line 5, 4 from sol1-table2 line 2, 1 from sol1-table2 line 4.
  (The intro shows 166 as the struck tempting answer; nothing there says why.) The running tally "166 + 5 + 4 + 1" grows only on those lines.
- Before sol1 never show why 8 works (no 2^24, no 16^6). The intro shows only a "8⁸ ?" card.
- Variant: never show 10, 25, 32, 1 or 13 as results before variant-answer lines 2, 3, 4, 5, 5.
- Colours everywhere: square test / factor 2 = green #0cc281; cube test / factor 3 = purple #7b61ff; red #ef4343 only for failures and trap cards; amber for a left-over copy.
- n italic (KaTeX). Exponent digits >= 48 px too. Stage above y = 860. "Copies" = how many times a factor appears; label the tray or pile, never the bare word "exponent" for it.

## Figure T: the 2 x 2 table (sol1-table, sol1-table2; small in sol2-missing; same layout with new labels in variant-answer)
Column headers at y = 150: "multiple of 3" (centre x = 700, purple) and "not a multiple of 3" (centre x = 1340). Row headers centred x = 200: "even" (y = 310, green), "odd" (y = 590).
Boxes 600 x 250: columns x 400-1000 and 1040-1640, rows y 185-435 and 465-715. Box 1 = top left (even, mult. of 3), Box 2 = bottom left (odd, mult. of 3),
Box 3 = top right (even, not), last box = bottom right. Two small tags inside each box, top edge: "square: free" (green) or "square: n = ▢²", "cube: free" (purple) or "cube: n = ▢³".
Number chips (48 px) in the middle, the count as a badge in the box's lower right corner. Tally row at y = 790, x from 400.

## Figure P: copy groups (sol1-square, sol1-cube)
Copies of n as 84 px rounded tiles in one row at y = 400, pitch 104, centred on x = 960 (10 tiles: x = 492 ... 1428; 9 tiles: x = 544 ... 1376). Pairs / threes are bracketed below. The left-over tile is amber and drops 60 px.

## Scenes
**intro** (<= 8 s): frame 0 has the question in short, "n ≤ 1000: when is n^n a perfect sixth power?", at the top and a large 166 below. L1 red strike through 166 on "wrong". L2 card `8^8` with an amber "?" slides in beside it.
**question**: full question card at once: "For how many positive integers n ≤ 1000 is n^n a perfect sixth power?" L1 highlight n ≤ 1000. L2 highlight n^n, then "perfect sixth power". L3 hold. L4 chips A, B, C as read. L5 chips D, E.
**asked**: L1 `2^6 = 2·2·2·2·2·2 = 64` (six equal tiles). L2 `n^n` with an arrow to the base and one to the exponent; then `6^6`, green check.
**try1**: pause card, countdown 5 (= hold), question + choices visible.

**sol1-tests** (chapter): L1 six tiles "x" at y = 330, regrouped as 3 + 3, then as 2 + 2 + 2. L2 `x^6 = (x^3)^2` with a green tag "square", `x^6 = (x^2)^3` with a purple tag "cube".
L3 a prime's tokens dealt into two equal piles (left) and into three equal piles (right), 12 tokens p in each picture: 6 + 6 and 4 + 4 + 4. L4 "count: a multiple of 2 AND of 3 → a multiple of 6"; the same 12 tokens in six piles of 2.
**sol1-square**: L1 figure P with ten 10-tiles in 5 pairs; `10^{10} = (10^5)^2`, check. L2 nine 9-tiles in 4 pairs + 1 amber; `9^9 = (9^4)^2 × 9`. L3 the amber 9 becomes `3^2`; `(9^4)^2 × 3^2 = (9^4 × 3)^2`, check. Side note: "square × n is a square only when n is a square".
L4 rule card (green): "Square test: n is even, or n = ▢²".
**sol1-cube**: L1 empty brackets of three. L2 six 6-tiles in 2 threes, `6^6 = (6^2)^3`. L3 seven n-tiles (n = 7): 2 threes + 1 amber: `n^n = (cube) × n`, "so n is a cube". L4 eight n-tiles (n = 8): 2 threes + 2 amber + one dashed empty slot;
`(cube) × n^2`, then `n = n^3 ÷ n^2`: "cube ÷ cube = cube". L5 rule card (purple): "Cube test: n is a multiple of 3, or n = ▢³". Both rule cards stay in the corner.
**sol1-table**: L1 figure T draws itself, empty. L2 Box 1 lights up, both tags "free". L3 chips 6, 12, 18, …, 996; `1000 = 6 × 166 + 4`; badge 166; tally 166. L4 Box 2: cube "free", square `n = ▢²`.
L5 one by one `3^2 = 9`, `9^2 = 81`, `15^2 = 225`, `21^2 = 441`, `27^2 = 729`; then a faded `33^2 = 1089 > 1000`. Small note: "n is an odd multiple of 3, so its root is too". Badge 5; tally 166 + 5.
**sol1-table2** (figure T stays): L1 Box 3: square "free", cube `n = ▢³`. L2 `2^3 = 8`, `4^3 = 64`, `8^3 = 512`, `10^3 = 1000`; `6^3 = 216` appears greyed and flies to Box 1 on "skip six". Badge 4; tally + 4.
L3 last box, both tags needed. L4 chips `1`, `64 = 2^6`, `729 = 3^6`; 64 bounces back to Box 3 ("even"), 729 to Box 2 ("multiple of 3"), 1 stays; badge 1. L5 `166 + 5 + 4 + 1 = 176`, choice D green + chime.

**sol2-copies** (chapter): L1 `8 = 2 × 2 × 2`, `8^8`: 8 rows of three 2-tokens, "3 × 8 = 24". L2 the 24 tokens dealt into six boxes of four, round by round, each box "16"; `8^8 = 2^{24} = 16^6`. L3 `10 = 2 × 5`; ten 2-tokens dealt into the six boxes: one each, 4 left in a red tray; red cross. (The ten 5s stay faint, same story.)
L4 rule card: `(copies in n) × n = multiple of 6`, "for every prime".
**sol2-missing**: two slots `6 = 2 × 3` at the top (green slot 2, purple slot 3), left hand "n brings", right hand "copies bring"; small figure T at the right.
L1 slots empty. L2 both filled by n; 166. L3 slot 3 filled by n, slot 2 by the copies: "copies even → n = ▢²"; 5. L4 slot 2 by n, slot 3 by the copies: "copies in threes → n = ▢³"; 4. L5 both by the copies: n = 1; `166 + 5 + 4 + 1 = 176`.
L6 two mini cards: "Two tests: neat for sixth powers" / "Count copies: works for any power".

**traps** (chapter): red-header cards, sums shown. L1 A `166`: only 6, 12, 18, …; `8^8 = 16^6` ✓ left out. L2 B `166 + 4 + 1 = 171`: 9, 81, 225, 441, 729 missing; `9^9 = 27^6` ✓. L3 C `166 + 5 + 4 = 175`: n = 1 missing; `1^1 = 1 = 1^6`.
L4 E `166 + 5 + 9 = 180`: the nine cubes that aren't multiples of 6: 1, 8, 27, 64, 125, 343, 512, 729, 1000; ring 27, 125, 343 in red, and mark 729 "counted twice" (it is also one of the five squares): 3 + 1 = 4 too many.
L5 `27^{27} = (3^3)^{27} = 3^{81}`, "81 is odd", ✗.

**variant** (chapter): card "1 ≤ n ≤ 100: for how many n is n^n a perfect tenth power?"; the changed parts (100, tenth) highlighted. No answer.
**try2**: pause, countdown 5, variant card + empty figure T with columns "multiple of 5" / "not a multiple of 5", rows "even" / "odd".
**variant-answer** (that table): L1 `10 = 2 × 5` → tags `n = ▢²`, `n = ▢⁵`. L2 top left: 10, 20, …, 100, count 10. L3 bottom left: `5^2 = 25`, faded `15^2 = 225 > 100`, count 1. L4 top right: `2^5 = 32`, faded `4^5 = 1024 > 100`, count 1.
L5 bottom right: `1`, faded `3^{10} > 100`, count 1; `10 + 1 + 1 + 1 = 13`, green + chime.
**recap**: L1 `n^n` with arrows "exponent" and "prime copies". L2 the two slots of sol2-missing, one filled by n, one by the copies. L3 `<SignOff text="Now go try the variant again without me!" />`.

## Voice watch
"twenty-four twos", "eighty-one threes": if `--check` flags the plural, reword with "copies of two" / "copies of three". Keep `captions` keys identical to the line text after any reword (verify.py checks it).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook lines "Who" / "Sneaks" / "In?" ("Sneaks" in red, 96 px). Figure: a 2 x 2 group of big white cards, 260 x 230 each: `6^6` with a green check, then `8^8`, `9^9`, `10^{10}` each with a purple "?".
No 166, no 176, no choice row, no hint which "?" passes.
