# Build brief: 2026-12-28-n-squared-minus-n-thousand

Question `amc_practice_amc10_mixed_template:c1-043` (AMC 10, level 4). Answer **C = 1001** (index 2; n = 376 and 625). Variant answer **199** (n = 24 and 175).
Parent: `2026-12-25-squares-keep-their-tail` (c4-114). `narration.json` and `verify.py` are the contract. App-only, no mp4.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y = 860, maths >= 48 px, KaTeX rows end before x = 1880.
Badge "AMC 10-style · Level 4". Both pauses `Countdown seconds={5}` with the question card visible. Chime at the END of the reveal lines (sol1-check L4, variant-answer L3). The bank has no figure.

Prompt (verbatim): "What is the sum of all integers \(n\) with \(2 \le n \le 999\) for which \(n^2 - n\) is divisible by \(1000\)?"
Choices: A \(625\), B \(1000\), C \(1001\), D \(1376\), E \(2001\).

## What differs from the parent
- Condition is `n² − n divisible by 1000` for 2 to 999, not "self-ending". Never write "self-ending". The one- and two-digit numbers 1, 5, 6, 25, 76 do NOT count here: they are only endings on the way. So **no list tray, no "7 numbers", no 1114**, and no green "found" chips for them.
- Order swapped: neighbors is Solution 1, digit by digit is Solution 2.
- The parent's green nodes 1, 5, 6, 25, 76 become purple "ending so far"; only 376 and 625 go green.
- All choices, traps and the variant are new (the parent's variant was 9376).

## Not on screen too early
- The plain choice row may show the choices. Otherwise: no 375, 376, 624 or 625 marked, circled or coloured as special before sol1-check L2. The plain list of multiples (sol1-check L0) and plain neighbor rows (L1) are fine.
- "n = 376" and "n = 625" not before sol1-check L3. 1001 as a result, or C green, not before sol1-check L4. No count of how many n work before sol1-check L2.
- sol2: `?` stands for a digit until its line: 2 at sol2-five L2, 7 at sol2-six L4, 6 at sol2-three L1, 3 at sol2-three L3.
- Variant: 24 and 176 unmarked before variant-answer L2; 175 as an n and 199 not before L3. In variant and try2 do not say how many n there are.

## Colours
Matching last digits and end zeros purple #7b61ff; tag for the 5s (`×125`, `×25`) amber; tag for the 2s (`×8`) green; unknown digits d, h amber; red only for wrong or crossed-out things.

## Figure A: neighbor tiles (sol1, variant, recap)
Two touching tiles 260 x 140, a `×` between them, product row below. Left tile x 690-950, right tile x 970-1230, y 300-440; tag above its tile at y 230; product centred at (960, 540).
Main question: left `n − 1`, right `n`. Variant: left `n`, right `n + 1`. The smaller number is ALWAYS on the left.

## Figure B: ending tree (sol2, as the parent's figure A)
Node = box 170 x 90, digits 60 px. Column x centres 230 / 560 / 890; row y centres 270, 410, 550, 690:
`…0 → …00 → …000` / `…1 → …01 → …001` / `…5 → …25 → …625` / `…6 → …76 → …376`.
A node shows `?` in front until its digit is found. Rows 1 and 2 grey. Working on the right panel, x 1030-1860. Always write endings with their zeros and a leading "…".

## Scenes
- **intro** (<= 8 s): frame 0 shows `25² − 25 = 600`, huge, centred. L0 the two end zeros turn purple. L1 below it `n² − n = …000` with "THREE zeros?".
- **question**: full card. L0 mark `2 ≤ n ≤ 999`. L1 mark "sum of all", then "divisible by 1000". L2 hold. L3 choices A, B, C as read; L4 D, E.
- **asked**: L0 `10² − 10 = 100 − 10 = 90`, red cross. L1 `…000` with purple zeros ("a multiple of 1000 ends in at least three zeros"), then "find every n, then add".
- **try1**: pause card.
- **sol1-idea**: L0 a strip "2 to 999: 998 numbers" fades. L1 `n² − n = n · n − n · 1 = n(n − 1)`, then figure A. L2 tiles 24 and 25, `24 × 25 = 600`, small `25² − 25`. L3 `1000 = 8 × 125`, with `8 = 2·2·2`, `125 = 5·5·5`.
- **sol1-split**: L0 number line 0-10, multiples of 2 as dots above, multiples of 5 as dots below: no two marks of one kind are next to each other. L1 figure A: tag `×125` on one tile, `×8` on the other, then swap them ("either way round"). L2 both tags on one tile → "multiple of 1000", red cross; note "n − 1 and n are both from 1 to 999".
- **sol1-check**: L0 chips 125, 250, 375, 500, 625, 750, 875; 250, 500, 750 fade ("neighbors are odd, so 8 can't divide them"). L1 plain rows `124 125 126`, `374 375 376`, `624 625 626`, `874 875 876`.
  L2 376 = 8 × 47 and 624 = 8 × 78 green, the other six neighbors crossed; bracket the pairs `375, 376` and `624, 625`, the bigger one ringed. L3 `376 × 375 = 141000 → n = 376`; `625 × 624 = 390000 → n = 625`. L4 `376 + 625 = 1001`, C green.
- **sol2-ones**: L0 column subtraction `n² − n = …000`, with `…abc` on both upper rows (small letters, purple). L1 slots `□ □ □`, the right one lights first. L2 `…3 × …3 = …9`. L3 grid of ten: `0→0, 1→1, 2→4, 3→9, 4→16, 5→25, 6→36, 7→49, 8→64, 9→81`; 0, 1, 5, 6 stay lit and become column 1 of figure B.
- **sol2-five**: L0 column 2 opens `…?0, …?1, …?5, …?6`. L1 `(10d + 5)² = 100d² + 100d + 25`, middle from `2 · 10d · 5`. L2 brace "whole hundreds" under the first two terms, 25 purple, node `…25`.
- **sol2-six**: L0 `(10d + 6)² = 100d² + 120d + 36`, dim `100d²`. L1 `120d = 12d tens`, `36 = 3 tens + 6`, split `12d = 10d + 2d`, dim the 10d tens. L2 "tens digit = last digit of 2d + 3". L3 `2d + 3 = d + (d + 3)`, box `d + 3`, "must end in 0". L4 `d + 3 = 10 → d = 7`, `76² = 5776`, node `…76`.
- **sol2-two-left**: L0 `(10d + 1)² = 100d² + 20d + 1`, `2d = d + d`, extra d ends in 0 → `d = 0`, node `…01`. L1 `(10d)² = 100d²` ends in 00, node `…00`. L2 the column: 00, 01, 25, 76.
- **sol2-three**: L0 column 3 opens with `?`. L1 `(100h + 25)² = 10000h² + 5000h + 625`, brace "whole thousands", `h = 6`, node `…625` green. L2 `(100h + 76)² = 10000h² + 15200h + 5776`; `15200h = 152h hundreds`, 5776 has a 7 there: "hundreds digit = last digit of 2h + 7". L3 `2h + 7 = h + (h + 7)`, `h + 7 = 10 → h = 3`, node `…376` green, small `376² = 141376`.
  L4 `(100h)²` ends in 000; `(100h + 1)² = 10000h² + 200h + 1` → `h = 0`; nodes `…000` = 0 and `…001` = 1, crossed, "n starts at 2".
- **sol2-sum**: L0 `625 + 376 = 1001`, small check. L1 cards "Digit by digit: no tricks" / "Neighbors: less algebra".
- **traps**: four cards, red headers. L0 A `n = 625` with a missing slot `376`. L1 B `375 + 625 = 1000`, 375 struck, "n is the bigger neighbor: 376". L2 D `376 + 1000 = 1376`, 1000 struck "past 999", small "and 625 is missing". L3 E `376 + 625 + 1000 = 2001`, 1000 struck; small "1000 × 999 does divide, but n stops at 999".
- **variant**: L0 card "n² + n is divisible by 200", the plus sign lit. L1 adds "1 ≤ n ≤ 198, sum of all n = ?" and an empty neighbor tile with `?`. **try2**: pause, card visible.
- **variant-answer**: L0 `n² + n = n(n + 1)`, figure A with `n` left, `n + 1` right. L1 `200 = 8 × 25`, tags; small "both are from 1 to 199, so neither holds all of 200". L2 chips 25, 50, …, 175 with the even ones faded ("odd neighbors"), then rows `24 25 26`, `74 75 76`, `124 125 126`, `174 175 176`; `24 = 8 × 3` and `176 = 8 × 22` green, other neighbors crossed. L3 `24 × 25 = 600 → n = 24`; `175 × 176 = 30800 → n = 175`; `24 + 175 = 199`.
- **recap**: L0 figure A with tags `×8` and `×125`, then swapped. L1 both pairs `375 × 376`, `624 × 625`, the n in each ringed. L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 625: one number found, 376 missed · B 1000: 375 taken instead of 376 · D 1376: 376 + 1000, out of range and 625 missed · E 2001: 1000 counted as a third n.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook **"Hunt the Thousands"** ("Thousands" red). Figure: `□² − □ = …000` at about 150 px, both boxes purple and empty with a `?` inside, zeros purple. No 375, 376, 624, 625, 1001, no neighbors, no choice row.
Pairs considered: "When Does n² − n End in Three Zeros?"/"Hunt the Thousands" (chosen); "n² − n: Which n Hit 1000?"/"Find Them All"; "998 Numbers. Which Ones Work?"/"Three Zeros?"; "Can You Find Every n?"/"Square, Then Subtract"; "Square It, Subtract It"/"Three Zeros?". It beats "998 Numbers. Which Ones Work?" because it holds the expression a student would search for.

## As built
Scenes: `scenes1.tsx` (intro to sol1-check), `scenes2.tsx` (sol2-* to recap), figures in `parts.tsx`, every reveal keyed to `words.json` (`WF` throws on a missing phrase). Choice row shows from the start of `question`. Sol1-check rows are fixed-cell numbers (`NbRow`) with pair brackets and a ring on n. Traps cards are custom (no list of seven). Thumb: `□² − □ = …000` in two rows.

Review: result rows now run a little into the next line (sol1-split, sol1-check, sol2-three); see review.md.
