# Build brief: 2026-12-28-three-ways-up-to-200

Question `amc_practice_amc10_mock_test_template:c2-069` (AMC 10, level 5). Answer **C = 59** (index 2). Variant (exactly 5 ways, 1 to 150) answer **9**.
Parent: `2026-12-15-four-consecutive-ways` (n to 100, exactly 4 ways, a single number counts, answer 25). App-only repeat.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A positive integer \(n\) can be written as a sum of two or more consecutive positive integers in several ways; for example
\(15=7+8=4+5+6=1+2+3+4+5\). How many integers \(n\) from \(1\) to \(200\) can be written in exactly three ways?"
Choices: A \(53\), B \(57\), C \(59\), D \(61\), E \(66\).

## What differs from the parent
- **A number alone does NOT count.** 15 has 3 ways (parent: 4), 16 has 0 (parent: 1). Rule: ways = odd divisors - 1. The odd part still needs 4 divisors.
- Range 200, not 100: four doubling levels (x1, x2, x4, x8), and two cubes, 27 and 125. No 1-100 board: use the ladder table below.
- The intro, all traps, the variant and the recap are new. Never copy the parent's badges "4 ways" / "1 way", its rule card, 17 + 6 + 2 or 25.
- New hook (parent: a guess duel). `sol1-stair`, `sol1-parity` are the parent's scenes unchanged; `sol2-middle` L0-L3 too.

## Not on screen too early
- 59, or a tick on C, not before sol1-count L5. No running total anywhere: it would pass through 57 (choice B). Show `34 + 17 + 6 + 2` as terms.
- The rule card not before sol1-pairs L5. In sol1-shape, sol1-count: no 53, 57, 61, 66.
- sol2-tally: `8 + 12 + 22 + 17` as terms, `= 59` on L3.
- Variant: 9 (as the total) not before variant-answer L3; try2 shows only the variant card.

## Scenes
Colours: odd side / odd part green `#0cc281`, even side purple `#7b61ff`, traps red `#ef4343`, correct `#21c45d`.
- **intro**: from frame 0 two big cards, 15 and 16. Under 15 the three sums `7 + 8`, `4 + 5 + 6`, `1 + 2 + 3 + 4 + 5`; under 16 an empty dashed slot, "0 ways" on "Not even one".
- **question**: L0 cards shrink. L1 question card, full prompt, with the example marked. L2 marks "1 to 200" and "exactly three ways". L3 choices as read.
- **asked**: `7 + 8` tagged "run"; `15` alone crossed, "one number: not a run". Goal pill "exactly 3 runs".
- **try1**: question card, choices, countdown.
- **sol1-list**: columns 15 and 16. L0 heading "15". L1 the three sums, badge "3 ways". L2 number line 14 to 18: `7 + 8 = 15`, `8 + 9 = 17`, an arrow hops over 16. L3 badge "0 ways" under 16.
- **sol1-stair**: unit square 60 px, green left-aligned rows of 4, 5, 6 with top-left at (300, 300). L1 a purple copy turned 180 degrees gives rows of 6, 5, 4, flush on the right:
  every row is 10 wide (4+6, 5+5, 6+4), so the rectangle is x 300 to 900, y 300 to 480. L2 outline, "3 rows", "10". L3 `10 = 4 + 6`, then `2 x 15 = 3 x 10`.
- **sol1-parity**: rectangle small at top left, rows on the right. L0 `2n = rows x row length`. L1 `row length = 2 x first + (rows - 1)`. L2 `rows + row length = 2 x first + 2 x rows - 1`, tag "odd".
  L3 chips "odd" / "even" on the sides. L4 `row length = rows + (2 x first - 1)`, "rows = short side".
- **sol1-pairs**: L0 table for 30: `1 x 30`, `2 x 15`, `3 x 10`, `5 x 6`. L1 arrows to `15`, `7 + 8`, `4 + 5 + 6`, `1 + 2 + 3 + 4 + 5`; the row `1 x 30` greys out, "alone".
  L2 table for 32: `1 x 32`, `2 x 16`, `4 x 8`. L3 the last two crossed "even x even"; `1 x 32` greys out, "16 alone".
  L4 green odd sides fly to "odd divisors of 15: 1, 3, 5, 15" (1 from 1 x 30, 15 from 2 x 15, 3 from 3 x 10, 5 from 5 x 6).
  L5 rule card, the strong motion beat: **"ways = odd divisors - 1"**, under it `15: 4 - 1 = 3`.
- **sol1-shape**: L0 `3 + 1 = 4` odd divisors. L1 `60 -> 30 -> 15`, "odd part". L2 `p x q`, `15 = 3 x 5`. L3 `p^3`, `27`: 1, 3, 9, 27. L4 `3 x 3 x 5 = 45`: 1, 3, 5, 9, 15, 45, crossed.
- **sol1-count**: L0-L2 fill four rows of odd parts:
  3 x: 15 21 33 39 51 57 69 87 93 111 123 129 141 159 177 183 (16) · 5 x: 35 55 65 85 95 115 145 155 185 (9) · 7 x: 77 91 119 133 161 (5) · 11 x: 143 187 (2).
  L0 shows only the 3 x row; L1 the other three. L2 `16 + 9 + 5 + 2 = 32`, chips 27 and 125, `34`.
  L3 bracket "at most 100": the 17 are 15 21 27 33 35 39 51 55 57 65 69 77 85 87 91 93 95; term `+ 17`. L4 "at most 50": 15 21 27 33 35 39, `+ 6`; then 15 and 21, `+ 2` (`15 x 8 = 120`, `21 x 8 = 168`).
  L5 `34 + 17 + 6 + 2 = 59`, C green.
- **sol2-middle**: L0 `4 + 5 + 6 = 3 x 5`, 5 circled. L1 tiles 5 5 5, the left gives 1 to the right: 4 5 6. L2 fifteen 1-tiles (64 px, centred) relabel to -6 ... 8, middle tile 1.
  L3 -6 to 6 pair off and fade with 0; 7 and 8 glow. L4 list "1, 3, 5, 15" with 1 crossed; 3 -> `4 + 5 + 6`, 5 -> `1 + 2 + 3 + 4 + 5`, 15 -> `7 + 8`.
- **sol2-tally**: ladder table, columns x1 x2 x4 x8; cells above 200 stay empty. L0 15 30 60 120. L1 21 42 84 168, `4 + 4 = 8`; then 27 54 108, 33 66 132, 35 70 140, 39 78 156, `4 x 3 = 12`.
  L2 the 11 are 51 55 57 65 69 77 85 87 91 93 95, `11 x 2 = 22`; the 17 are 111 115 119 123 125 129 133 141 143 145 155 159 161 177 183 185 187, `17`. L3 `8 + 12 + 22 + 17 = 59`.
- **traps**: one red card per line, sums below.
- **variant**: card "How many integers n from 1 to 150 can be written as a sum of two or more consecutive positive integers in exactly five ways?" **try2**: that card, countdown.
- **variant-answer**: L0 `5 + 1 = 6`, `45 = 3^2 x 5`. L1 `3^5 = 243 > 150`, crossed. L2 45 63 99 117 · 75 · 147, count "6". L3 90 126 150, `6 + 3 = 9` at the line's end.
- **recap**: L0 rule card with the 3 x 10 rectangle. L1 `<SignOff start={at('recap', 1, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
B 57: `59 - 2`, no 120, 168 · A 53: `57 - 4`, also no 27, 54, 108, 125 · D 61: `59 + 2`, adds 81, 162 (odd divisors 1, 3, 9, 27, 81: 4 ways)
· E 66: `61 + 5`, adds 105, 135, 165, 189, 195 on top of 81 and 162 (8 odd divisors: 7 ways; 105: 1, 3, 5, 7, 15, 21, 35, 105).
Do not add a "count numbers with four divisors" card: 1 to 200 happens to hold 59 numbers with exactly four divisors in all, so that wrong method also lands on 59.

## Packaging
Title `15 Has 3 Consecutive Sums. Who Else? | AMC 10 Number Theory` (59 characters). Replace the `CHAPTERS` line in meta.json with tts.py's chapter lines.
**Thumb**: chip "AMC 10 Practice", hook **"How Many Match?"** ("Match?" red). Figure: a big 15 tile with three block staircases (rows 7, 8 · 4, 5, 6 · 1 to 5), next to a grid of blank "?" tiles. No 59, no rule, no rectangle.

## As built (2026-12-28)
- Composition keys reveals to `words.json` (`wf`, throws when a phrase is missing). Question card + choices are up from the start of the question scene; choices pulse as read.
- sol1-count: chips of the odd parts in four rows (3x two lines), recoloured by stage (green, purple at most 100, gold at most 50, blue for 15 and 21); terms `34 + 17 + 6 + 2 = 59` with no running total; choice row appears only with the answer.
- sol1-pairs L5: the tables fade out so the rule card fits. sol2-tally: table x1 x2 x4 x8 (no cells over 200), then the 11 and 17 odd parts as chips, then `8 + 12 + 22 + 17 = 59`.
- Chips 57 (a 3x odd part) is on the board because the odd-part list needs it; it never shows as an answer.
- Thumb: 15 with three staircases + a grid of "?" tiles, hook "How Many Match?".
- Review: `asked` also shows the choices; sol1-count L2 reads `32 + 2 cubes = 34`; sol2-tally keeps `4 + 4 = 8` and `4 x 3 = 12` on screen after the table fades; recap hold 1.4 s (total under 7:00).
