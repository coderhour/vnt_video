# Builder brief: 2026-12-24-n-to-the-n-plus-two

Question `amc_practice_amc10_number_theory_template:c4-124` (AMC 10, level 4): how many n from 1 to 100 make n^(n+2) a perfect fourth power.
Answer **A = 32** (25 + 5 + 2). `verify.py` asserts everything (exact integer search over all 100 n, both solutions, traps, variant = 17).
Hook pattern: **surprise** (10^12 is a fourth power although 10 is not a square; 9^11 is not, although 9 is a square). Sign-off: "Keep that pencil moving!".
Chapters: The question / Solution 1: Four Equal Piles / Solution 2: Peel Off Fours / Common traps / Your turn: a variant / Recap.

Title: "10¹² or 9¹¹: Which Is a Fourth Power? | AMC 10 Number Theory" · **Thumb hook: "Trust The Square?"**
Pairs considered: "n^(n+2): How Many Fourth Powers?"/"Not 35!"; "25 Work Right Away. Then What?"/"Think It's 50?"; "The Exponent Moves With the Base"/"n To The What?";
"Fourth Powers From 1 to 100: The Hidden 7"/"Not Just 25!" (gives away 25 + 7); chosen: a two-way guess a kid can make at once, true, and it is the video's own hook. It beats
the runner-up "n^(n+2): How Many Fourth Powers?" because it reads without decoding a formula.

## Global rules
- Never show "32" as a result, or highlight choice A, before sol1-none line 5. The plain choice row may show it.
- Never show 25 / 5 / 2 as counts before sol1-both line 3 / sol1-one line 5 / sol1-none line 4. A running tally "25 + 5 + 2" builds only on those lines.
- Intro, question, asked and the pause never show WHY 10^12 works (no 1000^4, no piles, no 3^22) before sol1-piles.
- Never list the squares before sol1-one line 4, or the fourth powers 1, 16, 81 before sol1-none line 3.
- Variant: never show 12, 4, 1 (counts), 16 or 17 before their variant-answer lines (1, 3, 4, 4, 5).
- Colours: prime 2 / "works" = green #0cc281; exponent and prime 5 = purple #7b61ff; prime 3 = amber. Red only for failures (9^11, left-over tokens, trap cards).
- n always italic (KaTeX). Write exponents as `n^{\,n+2}` with a big readable exponent (exponent digits >= 48 px too). Stage above y = 860. Maths >= 48 px.
- Copies = tokens = how many times a prime appears. Never label the token count "exponent of n" in one scene and "exponent" in another without n shown.

## Shared figure A: four piles (sol1-piles; again small in sol1-both, sol2-peel, recap)
Four rounded boxes 330 x 300, centres x = 300, 740, 1180, 1620, y from 400 to 700. Tokens 72 px circles with the prime (40 px), 3 per row.
10^12: each box = 2 2 2 / 5 5 5; under each box "1000". 9^11: each box = 3 3 3 / 3 3; a tray at y 740-840, centre x = 960, holds the 2 left-over 3s in red.
Deal round by round (one token to each box per round), never all at once. Same picture for both numbers so the difference is the tray.

## Shared figure B: two slots (all three cases)
Row at y = 300: `4 = 2 × 2` as two big empty slots (150 x 150, centres x = 860 and 1060). Left card "n + 2 brings", right card "n brings".
Case 1: both slots filled purple from the left card. Case 2: one purple, one green from the right card. Case 3: both green from the right card.
Show the needed total `(copies in n) × (n + 2)` = multiple of 4 above the slots.

## Shared figure C: 4 x 25 table (sol2-rows)
Cells 56 px at pitch 60: x centre = 300 + 60·k (k = 0..24, last 1740), y centre = 330 + 110·(row − 1) (330, 440, 550, 660). Digits 28-30 px (dense grid, fine).
Row 1: 1, 5, …, 97 · row 2: 2, 6, …, 98 · row 3: 3, 7, …, 99 · row 4: 4, 8, …, 100. Left label per row at x = 150 (52 px KaTeX), the leftover factor:
row 1 `n^3` · row 2 `1` · row 3 `n` · row 4 `n^2`. Count chip per row at x = 1840: 2 · 25 · 0 · 5, each only on its own line.
81 is the 21st box of row 1 (k = 20); squares in row 4 at k = 0, 3, 8, 15, 24.

## Scenes
**intro** (one line, <= 8 s): two big cards from frame 0, `10^{12}` left and `9^{11}` right; small tags "10: not a square", "9 = 3²". A green check lands on the left card, a red cross on the right, as spoken.

**question**: full card at once: "For how many integers n with 1 ≤ n ≤ 100 is n^{n+2} a perfect fourth power?" L1 highlight 1 ≤ n ≤ 100; L2 the power; L3 "perfect fourth power"; L4 hold;
L5 choices A 32 · B 35 · C 50 · D 52 · E 100 pop in as read.
**asked**: L1 `n = 10 → 10^{12}`, then `n = 9 → 9^{11}`. L2 `x^4 = x · x · x · x`, x a whole number.
**try1**: pause card, countdown 5 (= hold), question + choices visible.

**sol1-piles** (chapter): L1 `x · x · x · x` turns into the four empty boxes. L2 `10 = 2 × 5`, `10^{12} = 2^{12} × 5^{12}`, 12 green + 12 purple tokens wait above. L3 deal; `2^3 × 5^3 = 1000`, `10^{12} = 1000^4`.
L4 clear, `9 = 3 × 3`, `9^{11} = 3^{22}` (small working 2 × 11 = 22). L5 deal 5 to each, tray gets 2 red; `22 = 4 × 5 + 2`. L6 rule card: "Copies of EVERY prime: a multiple of 4", with 12 ✓ and 22 ✗.
**sol1-rule**: L1 the two examples as products: `9 has two 3s → 2 × 11 = 22`, `10 has one 2, one 5 → 1 × 12 = 12`, then general `(copies in n) × (n + 2)`. L2 figure B, slots empty.
L3 three empty case cards: "n + 2 brings two or more / one / none".
**sol1-both**: L1 figure B case 1, `4 | n + 2` worded "n + 2 = 4, 8, 12, …". L2 number strip 1-100 with 2, 6, 10, …, 98 lit. L3 `100 ÷ 4 = 25`, tally 25.
**sol1-one**: L1 `n = 4, 8, 12, … → n + 2 = 6, 10, 14, …`. L2 figure B case 2: one slot purple, one empty, then green. L3 "copies of each prime: even" → `n = (…)^2`, tiny example `36 = 2 · 2 · 3 · 3 = 6^2`.
L4 chips 4, 16, 36, 64, 100 land one by one. L5 tally 25 + 5.
**sol1-none**: L1 `n odd → n + 2 odd`, left card empty. L2 both slots green from n: "copies of each prime: a multiple of 4" → n = x^4. L3 `1 = 1^4`, `16 = 2^4`, `81 = 3^4` (and a faint `4^4 = 256 > 100`).
L4 16 fades with the note "even, already counted in case 2"; 1 and 81 stay; small check `1^3 = 1 = 1^4`; tally 25 + 5 + 2. L5 `25 + 5 + 2 = 32`, choice A green, chime at line end.

**sol2-peel** (chapter): L1 `9^{11}` as eleven 9-tiles in a row (x = 360 + 120·i). L2 brackets around tiles 1-4 and 5-8, the last three stay out; `9^{11} = (9^2)^4 × 9^3`. L3 the two bracketed groups deal one 9 per box into the four boxes
(equal piles: that is why a full group never matters); the leftover `9^3` stays lit. Side note: "fourth power ÷ fourth power is still a fourth power". L4 `9^3 = 729`; on a small number line `5^4 = 625 < 729 < 6^4 = 1296`; red cross.
**sol2-rows**: L1 table C writes itself row by row, then the leftover labels (row 1: exponents 3, 7, 11 → leftover 3; row 2: 4, 8, 12 → 0; row 3: 5, 9, 13 → 1; row 4: 6, 10, 14 → 2). L2 row 2 all green, chip 25.
L3 row 4: `n^2 = x^4 → n = x^2`; ring 4, 16, 36, 64, 100, chip 5. L4 row 3: chips 1, 16, 81 fly to the row and bounce off, chip 0. L5 row 1: `n^3 × n = n^4`, so `n = n^4 ÷ n^3`, a fourth power divided by a fourth power.
L6 ring 1 and 81, chip 2; `2 + 25 + 0 + 5 = 32` + chime. L7 two mini cards: "Piles: shows why" / "Peeling: quick when the exponent keeps changing".

**traps** (chapter): red-header cards, sums shown. L1 E `100`: `9^{11}` ✗ (tray with two 3s). L2 D `25 + 25 + 2 = 52`: the middle 25 in red, the squares only 5. L3 on card D: `8^{10} = (2^3)^{10} = 2^{30}`, `30 = 4 × 7 + 2`, ✗.
L4 C `25 + 25 = 50`, a struck-out empty slot "odd n: + 2". L5 B `25 + 5 + 5 = 35`: 1, 9, 25, 49, 81 with 9, 25, 49 crossed out; `9^{11}` ✗ reminder.

**variant** (chapter): card "1 ≤ n ≤ 50, n^{n+1} a perfect fourth power: how many n?"; the changed parts (50, +1) highlighted. No answer.
**try2**: pause, countdown 5, variant card visible, three empty case boxes "two / one / none".
**variant-answer**: L1 3, 7, 11, …, 47 on a 1-50 strip, count 12. L2 `n = 1, 5, 9, … → n + 1 = 2, 6, 10, …`, figure B with one purple, one green. L3 chips 1, 9, 25, 49, count 4. L4 `n even → n + 1 odd`; 1, 16, 81 with only 16 left (1 is odd, 81 > 50), count 1.
L5 `12 + 4 + 1 = 17`, green + chime.
**recap**: L1 mini four piles. L2 figure B: "exponent brings" + "base brings" = two factors of 2. L3 `<SignOff text="Keep that pencil moving!" />`.

## Voice watch
"n plus two" next to "two" may blur; if `--check` flags it, reword to "the exponent". Keep "Eight to the tenth is two to the thirtieth" (never "thirty twos": heard as 32s).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook lines "Trust" / "The" / "Square?" ("Square?" in red, 96 px). Figure: two big stacked white cards, `10^{12}` (tag "10") and `9^{11}` (tag "9 = 3²"), each with a purple "?" in place of a verdict.
No check marks, no 32, no choice row.
