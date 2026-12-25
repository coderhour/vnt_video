# Build brief: 2026-12-24-close-to-a-square

Question `amc_practice_amc8_arithmetic_template:c1-689` (AMC 8, Level 4). **Answer: 44 (index 1, choice B).** Variant answer: 64 (1 to 120, within 3 of a square).
Parent: NEAR 2026-12-21-two-power-plus-n (unrelated problem; new scenes).

Prompt (verbatim): "A whole number is near a square if it differs from some perfect square by 2 or less. How many whole numbers from 1 to 100 are near a square?"
Choices A-E, in order: 42, 44, 46, 48, 50.

## Global rules
- Card with the full question and the A-E choice row on screen from `question`; chip "AMC 8-style". Line numbers are 1-based in each scene (`at()` is 0-indexed).
- Numbers at least 48 px, KaTeX rows at least 56 px. Teal #0cc281 main, violet #7b61ff second, red #ef4343 traps, green #21c45d correct.
- New numbers appear with the line that says them. Pause cards: `<Countdown seconds={5}>`. Trap scene: one red card per line. Sign-off: `<SignOff>` on the last recap line.
- No measured figure, so nothing can be used as a ruler.

## Scenes
Main visual: a 1-100 number chart, ten rows of ten (1-10 on the top row). Squares are teal cells, near numbers light teal.
- intro: the chart, all cells plain. question: card. asked: short number line 16 to 25; L1 23 to 25 "2 away", 25 "0 away"; L2 22 with "3" to 25 and "6" to 16, cross.
- sol1-squares: L1-L2 the ten squares turn teal as spoken. L3 a cell 0 before the chart with arrows to 1 and 2. L4 a cell 121 past the end with its reach to 119.
- sol1-start: L1 bars 1-3, 2-6, 7-11 over the first cells. L2 2 and 3 flash, "11".
- sol1-middle: L1 bar 14-18, "5". L2 bars stay apart. L3 "6 × 5 = 30".
- sol1-end: L1 98, 99, 100, "3"; cells 101 and 102 shown greyed past the edge. L2 "11 + 30 + 3 =" empty box. L3 the box fills 44, choice B gets the check.
- sol2-gaps: same chart, the plain cells turn violet: 12-13 (2), 19-22 (4), 28-33 (6), then 39-46 (8), 52-61 (10), 67-78 (12) silently on L4, 84-97 (14) on L5.
- sol2-sum: "2 + 4 + 6 + 8 + 10 + 12 + 14 = 56", then "100 - 56 = 44".
- traps: E "10 × 5 = 50"; D "50 - 2 = 48" (2 and 3 fixed; -1, 0, 101, 102 still in); C "44 + 2 = 46" (101 and 102 kept); A "44 - 2 = 42" (2 and 3 dropped).
- variant / try2: card with the variant only. variant-answer: chart 1-120; L1 1-19 (19); L2 six bars of 7 (22-28, 33-39, 46-52, 61-67, 78-84, 97-103), "6 × 7 = 42"; L3 121 past the edge, 118-120; L4 "19 + 42 + 3 =" empty box; 64 only on L5.
- recap: key-idea card "Count around each square. Check overlaps and ends."

## Not on screen before
near cells coloured on the chart before sol1-start; 11, 30, 3 before their lines; 44 before sol1-end L3; 56 before sol2-sum L1; the 1-120 chart colours before variant-answer; 64 as a count before variant-answer L5.

## Thumb
Chip "AMC 8 Practice"; hook "Close Enough?" with a number line around 25: 22, 23, 24, 25, 26, 27, 28 with only 25 coloured (no count, no reach bars). No answer, no choice row.
Title: Near a Square: How Many Up to 100? | AMC 8 Number Theory
