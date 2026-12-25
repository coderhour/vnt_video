# Builder brief: 2026-12-25-hikers-split-eleven

Question `amc_practice_amc10_algebra_template:c1-564` (AMC 10-style, level 4):
Real numbers \(x\), \(y\) and \(z\) have \(x + y + z = 11\). What is the smallest possible value of \(x^2 + 2y^2 + 3z^2\)?
Choices A 33 | B 40 | C 55 | D 66 | E 121. Answer **D, 66**, at (6, 3, 2).
Core trick: a weighted sum of squares with a fixed total is smallest when weight × number matches (x = 2y = 3z).
Variant: x + y + z = 14, smallest x² + 2y² + 4z² → **112**, at (8, 4, 2).
`verify.py` asserts every number below. L0 = first line of a scene.
Hook pattern: real-world setup (three hikers sharing gear); "equal shares" is paid off in `traps` L2.
Title: "3 Hikers Split 11 kg: Least Effort? | AMC 10 Algebra". **Thumb hook: "Equal Shares?"** It beat the runner-up because it names the natural wrong instinct while the title gives the puzzle.
Other pairs considered: "Split 11 to Get the Smallest Total | AMC 10 Algebra" + "Not Equally!" (runner-up; abstract, and it gives away part of the idea); "x + y + z = 11: How Low Can It Go? | AMC 10 Algebra" + "Smallest Score?"; "Three Squares, One Budget of 11 | AMC 10 Algebra" + "Which Split?"; "Who Carries the Most? 11 kg, 3 Hikers | AMC 10 Algebra" + "Share Fairly?".
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Never show the split 6, 3, 2 before `sol1-pick` L2, or 66 as a total (or highlight choice D) before `sol1-pick` L4; D itself is highlighted only on `sol1-nudge` L7. The plain choices row on the question card is fine.
- Don't show x = 2y = 3z before `sol1-balance`. Variant: no 8, 4, 2 or 112 before `variant-answer`.
- No live score readout while a load changes; show only the numbers named below.
- "kg" and "tired score" are the story; equations stay unit-free. Label the story "our story" once, in `asked`.
- Colours: x / hiker 1 = purple `#7b61ff`, y / hiker 2 = green `#0cc281`, z / hiker 3 = orange `#f59e0b`. Traps red `#ef4343`. These hold in every scene, equations included.
- All maths ≥ 48 px, `\dfrac` for fractions. Stage above y = 860. Rows end before x = 1880.

## Reused figures
**Hikers**: three simple figures of the SAME size at X = 400, 960, 1520, feet at y = 700, each with a backpack; letters x, y, z on the packs. Sweat chips `×1`, `×2`, `×3` over their heads. Packs are equal in size and hold "?" until loads are known (no size hint).
**Price stacks**: three towers of kilo blocks on a ground line y = 770, centres X = 230, 470, 710, block 190 × 78 with an 84 pitch, so block n spans y = 770 − 84n to 848 − 84n. Prices inside, bottom to top: x `1 3 5 7 9 11 13` (top at y = 182), y `2 6 10 14`, z `3 9 15`. All blocks are the same size (each is one kilo); the number is its price. Letters under the ground line at y = 815. Right panel for equations: x 900–1860, y 140–780.
**Part bars** (Solution 2): 90 px per unit, left edge x = 160, height 90, rows at y = 260, 420, 580. Start from an uneven example: x bar 432 px (six 72 px parts), y bar 324 px (three 108 px parts), z bar 234 px (two 117 px parts). The bars total 990 px = 11 units. Each part carries its letter u / v / w. In `sol2-finish` they become eleven parts of 90 px each.

## Scenes
**intro**: hikers and one pile marked `11 kg` from frame 0. L1 three equal thirds of the pile hover with a "?"; no numbers.
**question**: full card by ~8 s: "Real numbers x, y and z have `x + y + z = 11`. What is the smallest possible value of `x^2 + 2y^2 + 3z^2`?" plus the choices row, hikers small below or hidden. L0 Mark `x + y + z = 11`; L1 Mark "smallest possible value", terms pulse as read. L2 name line, no wordmark.
**asked**: L0 a pack doubles 1 kg → 2 kg while a score chip goes `1^2 = 1 → 2^2 = 4`, tag "2× load, 4× score" (hiker 1, example only). L1 the 2 and 3 in the expression ring, tag "weights", and fly to hikers 2 and 3 as sweat chips. L2 goal chips `x + y + z = 11` and "lowest tired score: `x^2 + 2y^2 + 3z^2`".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-costs** (chapter "Solution 1: One kilo at a time"):
 L0 empty stacks, one block lands on each ground spot without a price. L1 right panel `1^2 = 1`, `2^2 = 4`, `3^2 = 9`. L2 differences between the rows, `+1, +3, +5, +7` (add the row `4^2 = 16`), and each drops into the x tower as its price; dots after 7. L3 y tower prices 2, 6, 10, 14, panel `2 × (1, 3, 5, 7)`. L4 z tower 3, 9, 15, panel `3 × (1, 3, 5)`. L5 up arrows beside each tower; the bottom blocks glow: "a cheap kilo is never stuck under a dearer one". The x tower now shows all of 1–13.
**sol1-pick**: a counter `kilos: n of 11` ticks per block. L0 blocks 1, 2, 3 (x), 3 (z) light up as named; counter 4. L1 5, 6, 7, then 9 (x), 9 (z), 10, 11; counter 11; 13, 14 and 15 fade to grey. L2 brackets `x = 6`, `y = 3`, `z = 2`. L3 panel `6^2 = 36`, `2 · 3^2 = 18`, `3 · 2^2 = 12`. L4 `36 + 18 + 12 = 66`, small tag "whole kilos". Don't light choice D yet.
**sol1-nudge**: full equation panel, rows added per line.
 L0 a short number line with marks between whole numbers and below 0, "not only whole!". L1 `x = 6 + p`, `y = 3 + q`, `z = 2 + r`. L2 `(6 + p) + (3 + q) + (2 + r) = 11`, then `p + q + r = 0`. L3 `(6 + p)^2 = 36 + 12p + p^2`. L4 `2(3 + q)^2 = 2(9 + 6q + q^2) = 18 + 12q + 2q^2` (show the middle form). L5 `3(2 + r)^2 = 3(4 + 4r + r^2) = 12 + 12r + 3r^2`. Align the three rows so 36/18/12, the twelves and the squares sit in columns. L6 the twelves column rings: `12p + 12q + 12r = 12(p + q + r) = 12 · 0 = 0`, column fades. L7 `66 + p^2 + 2q^2 + 3r^2 ≥ 66`, tag "= 66 when p = q = r = 0"; badge "D  66", chime at the END of the line.
**sol1-balance**: L0 `1 · 6 = 2 · 3 = 3 · 2 = 6` as three level scale pans. L1 card "Balance rule: weight × number matches", `x = 2y = 3z`.

**sol2-parts** (chapter "Solution 2: Eleven equal parts"): part bars.
 L0 three uncut bars x, y, z, tag "x + y + z = 11", "example lengths". L1 `6 ÷ 1 = 6`, `6 ÷ 2 = 3`, `6 ÷ 3 = 2`, weights ringed. L2 the cuts appear, counter `6 + 3 + 2 = 11 parts`; tag "equal inside each bar" (parts of different bars are not equal yet). L3 `x = 6u`, `x^2 = 36u^2`. L4 `y = 3v`, `y^2 = 9v^2`, `2y^2 = 18v^2`. L5 `z = 2w`, `z^2 = 4w^2`, `3z^2 = 12w^2`. L6 `36u^2 + 18v^2 + 12w^2 = 6(6u^2 + 3v^2 + 2w^2)`; then the bracket opens into `u²` ×6, `v²` ×3, `w²` ×2, one flying from each part.
**sol2-finish**: L0 eleven boxes, "sum = 11", goal "smallest sum of squares". L1 `1 + 1 = 2: 1^2 + 1^2 = 2` against `2 + 0 = 2: 2^2 + 0^2 = 4`. L2 `(1 + d)^2 = 1 + 2d + d^2`, tag "d = how far above or below 1". L3 "all eleven d's add to 0", so the `2d` terms fade; `squares add to 11 + (all the d²) ≥ 11`; the bars slide to 90 px parts, each marked 1. L4 `6 × 11 = 66`, soft chime at line end; under it `x = 6, y = 3, z = 2`, "same split". L5 card "weights 1, 2, 3 all go into 6 → cut into equal parts".
**traps** (chapter "Common traps"): choice list left, sums right, hikers small.
 L0 E: `(11, 0, 0): 11^2 = 121`. L1 B: `3 × \left(\dfrac{11}{3}\right)^2 = \dfrac{121}{3} = 40\dfrac13`, "no weights". L2 `(1 + 2 + 3) × \dfrac{121}{9} = 80\dfrac23`, three equal packs, hiker 3 red. L3 C: the stacks again with ten lit, `1 + 2 + 3 + 3 + 5 + 6 + 7 + 9 + 9 + 10 = 55`, then `55 + 11 = 66`. L4 A: `11 × 3 = 33`, floor line at 66 with 33 below it.
**variant** (chapter "Your turn"): card "`x + y + z = 14`, smallest value of `x^2 + 2y^2 + 4z^2`?" with the changed 14 and 4 marked on their lines. No choices.
**try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 `x = 2y = 4z`. L1 bars of equal parts: z 1, y 2, x 4, `4 + 2 + 1 = 7 parts`. L2 `14 ÷ 7 = 2` in each part, `x = 8, y = 4, z = 2`; small check `1·8 = 2·4 = 4·2 = 8`. L3 `8^2 = 64`, `2 · 4^2 = 2 · 16 = 32`, `4 · 2^2 = 4 · 4 = 16`. L4 `64 + 32 + 16 = 112`, chime at line end.
**recap** (chapter "Recap"): L0 hikers with packs 6, 3, 2 (heights in that ratio). L1 `1 · 6 = 2 · 3 = 3 · 2` on level pans, "weight × number matches". L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Equal" / "Shares?" at 96 px, "Shares?" in red. Figure (right, ~640 × 560): the three hikers with same-size packs marked "?", sweat drops 1, 2, 3 over their heads, and one `11 kg` tag above. No 6 / 3 / 2, no 66, no choices.
