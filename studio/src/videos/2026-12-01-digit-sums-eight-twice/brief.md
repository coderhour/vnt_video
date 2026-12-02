# Brief: 2026-12-01-digit-sums-eight-twice
Question amc_practice_amc10_mixed_template:c4-115, answer B = 112. 59 lines. verify.py asserts every number below.
Hook pattern: which is bigger / guess first (as assigned). Sign-off: "Keep exploring!".
Related (not a duplicate): 2026-11-16-digit-sum-drop-8 (AMC 8) uses the same trailing-nines carry rule; this one adds the mod-8 choice of j and a remainder count. Reuse its carry visual style if handy.
No figure in the bank: the visual language is DIGIT TILES (4 boxes, thousands..units) with a digit-sum badge under each number, plus count tables. On screen write S(n), S(n+1) in KaTeX; the voice says "S of n plus one" = S(n+1) always (never S(n)+1 on screen).

## intro (L0-1; line 0 is 12 words, ok)
Frame 0: big "n" and "n+1" digit-tile rows side by side, each with a badge "S = ?" and a "÷8 ?" chip. L1: a large "Guess first!" pill + "n < 10 000". No answer, no choices yet.

## question (L2-6)
Question card: "Let S(m) be the sum of the digits of m. For how many positive integers n < 10000 are both S(n) and S(n+1) divisible by 8?" Full card up by ~8 s. L6: Choices row A 11, B 112, C 124, D 156, E 1248 (KaTeX, ≥48 px).

## asked (L7-8)
L7 highlight "S(n)" + "divisible by 8" (Mark sweep). L8 highlight "S(n+1)". Goal pill: "count n < 10000".

## try1: pause card, Countdown 5, question + choices still visible.

## carry (chapter "Key step: Watch the carry")
L1 two tile rows appear. L2: 23 -> 24, badges 5 -> 6, green "+1" arrow between badges.
L2: rule chip "usually +1". L3: number line snippet 0..16 with 8 and 16 marked; show two neighbours (e.g. 8 and 9) and a red X: "one apart: not both multiples of 8".
L4: 39 -> 40; the units tile 9 flips to 0 (red "-9"), tens tile 3 -> 4 (green "+1"). Badges 12 -> 4. L5: total change chip "-9 + 1 = -8" (big). L6: general rule "S(n+1) = S(n) - 8" with a green check ("multiple of 8 stays a multiple of 8", e.g. 24 -> 16). NOTE: 12 and 4 are not multiples of 8, so don't imply 39 itself works.

## carry-more
L0: 99 -> 100, two red "-9" + one green "+1": "-17". L1: table of trailing nines j vs change: j=0 +1, j=1 -8, j=2 -17, j=3 -26, j=4 -35 (build rows as said; 26/35 appear on L1). L2: only the j=1 row gets a green ring; others red X ("not multiples of 8"). Caption "exactly one 9 at the end".
L3: four tiles labelled a b c 9 (units tile filled "9", green). Small example under it: 0039 = 39 (leading zeros greyed). L4: tens tile c gets a "≠ 9" tag in red.
L5: equation row a + b + c + 9 = multiple of 8. L6: a + b + c = (multiple of 8) - 1. L7: "max 9 + 9 + 8 = 26" then three chips 7, 15, 23 (list -1? no: only 7, 15, 23; 31 is crossed off as too big if you want).

## sol1 (chapter "Solution 1: Sum by sum")
L0-1: tool card "ways two digits make t". L2: "t ≤ 9: t + 1 ways", example 7: 0+7, 1+6, ..., 7+0 -> 8. L3: "t ≥ 9: 19 - t ways", example 15: 6+9, 7+8, 8+7, 9+6 -> 4.
L4: Table for sum 7: columns c = 0..7, below each the a+b target 7..0 and its count 8 7 6 5 4 3 2 1. L5: total 36.
## sol1-more
L0: table for sum 15: c = 0..8, a+b = 15..7. L1: counts 4 5 6 7 8 9 10 9 8 fill one by one, total 66. L2: table for 23: c = 5..8, a+b = 18,17,16,15, counts 1 2 3 4 = 10 (c = 0..4 greyed: a+b > 18 impossible). L3: 36 + 66 + 10 = 112, Answer badge on B with chime at END of the line.

## sol2 (chapter "Solution 2: Choose c last")
L0: a, b tiles: "10 × 10 = 100 ways". L1: row of nine c tiles 0 1 2 3 4 5 6 7 8, under each its remainder mod 8: 0 1 2 3 4 5 6 7 0 (the two 0s highlighted same colour). L2: for a generic (a, b) highlight exactly one c; then show the case where c needs remainder 0 -> both 0 and 8 light up. L3: "a + b = 7 or 15". L4: pairs: 0+7 ... 7+0 (8) and 6+9, 7+8, 8+7, 9+6 (4) -> "+12". L5: 100 + 12 = 112. L6: chip "best for long numbers".
Concrete checks if you want examples: a=0,b=0 -> c=7 only (0079 = 79: S 16, 80: S 8). a=0,b=7 -> c=0 or 8 (0709, 0789: S 16 and 24; 710 S 8, 790 S 16).

## traps (chapter "Common traps"): red trap cards
L0 E 1248 = count of n with S(n) divisible by 8 only (show "S(n) ✓, S(n+1) ?").
L1-2 D 156 = 1248 ÷ 8; "not random: the carry decides".
L3-5 C 124 = 112 + 12: the 12 numbers ending in 99 with S divisible by 8 (e.g. 699: S 24 -> 700: S 7). Show 699 -> 700 tiles, badges 24 -> 7, red X. (One of the 12 is 5999 -> 6000, drop 26; the line says "two or more nines", so fine.)
L6 A 11 = only n < 1000 (thousands digit a = 0): 10 + 1 = 11; show "misses 4-digit n".

## variant (chapter "Your turn: a variant")
Card: "n < 1000. How many n have S(n) and S(n+1) both divisible by 4?" try2: Countdown 5.
variant-sol L0: drops 8 ✓, 17 ✗, 26 ✗ (mod 4). L1: tiles b c 9, c ≠ 9, b + c + 1 divisible by 4. L2: c tiles 0..8 with remainders by 4: 0 1 2 3 0 1 2 3 0 -> two of each, three 0s. L3: b = 3 or 7 -> c ∈ {0, 4, 8}; 10 × 2 + 2 = 22, answer reveal (chime at end).

## recap (chapter "Recap")
L0 rule card: "Add 1: digit sum +1, unless nines roll over". L1: "each trailing 9: −9, carry: +1". L2 SignOff text="Keep exploring!".

## Thumb
Chip "AMC 10 Practice". Hook (96 px): "Add One… Still?" (shares no word with title). Figure: big digit tiles 2679 -> 2680 with badges "24" and "16" and a "÷8 ?" chip between (2679 is a valid n; this is an example, not the answer). No choices, no 112.

## Title / meta
Title: "Digit Sums Divisible by 8 Twice? | AMC 10 Number Theory" (55). Picked over "Add 1, Still a Multiple of 8? | AMC 10 Digit Sums" because it carries the search words "digit sums divisible by 8". Others considered: "1248 Have It. How Many Keep It?", "n and n+1: Both Digit Sums ÷ 8?", "Not 156! n and n+1 Digit Sums".
