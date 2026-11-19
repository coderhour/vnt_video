# Builder brief: 2026-11-18-twelve-small-rectangles

Question `amc_practice_amc8_geometry_template:c1-222` (no bank figure: draw it). Answer **D = 150** (L = 15, W = 10).
Variant (perimeter 38, 6 pieces, sum 92) answer **88** (L = 11, W = 8).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: surprise (coordinator changed it: the old long-vs-short guess hook paid off as a tie 2L = 3W, which gives away the key equation)
("Twelve little rectangles, one big one. Their perimeters secretly give away its area!"; `sol1-solve` L4 is now a check line: 15 + 10 = 25 = half of 50).

Choices (letters fixed): A `100`, B `125`, C `144`, D `150`, E `156`.
Prompt on screen (bank text): "A rectangle has perimeter 50. Two lines parallel to its long sides and three lines parallel to
its short sides cut it into 12 smaller rectangles. The perimeters of the 12 small rectangles add up to 170. What is the area
of the large rectangle?"

## Global rules
- Never show 150, "D" as the answer, 15 or 10 as side lengths before `sol1-solve` L1 (W = 10) / L2 (L = 15) / L3 (150).
  Never show 88 as the variant's area, or 11 / 8 as its sides, before `variant-answer`. No sliders or tweens that pass
  through choice values or side lengths.
- **The big rectangle** (central object): long side horizontal = **L**, short side vertical = **W**. Outer border `#333333`.
  The 2 cuts parallel to the long sides are HORIZONTAL lines, colored primary green `#0cc281` ("long cuts").
  The 3 cuts parallel to the short sides are VERTICAL lines, colored purple `#7b61ff` ("short cuts"). Keep these two colors
  for L-things and W-things everywhere (L terms green, W terms purple in the equation rows). Red `#ef4343` only for trap
  cards and strikes, success `#21c45d` for the answer badge.
- **OFF-SCALE before the pause and until the answer:** the true shape is 15 by 10 (3 : 2). Draw it 900 × 360 (2.5 : 1) so
  nobody can measure it. Coordinates (stage px, y down): outer rect x 160..1060, y 200..560; horizontal (green) cuts at
  y = 320 and y = 440; vertical (purple) cuts at x = 385, 610, 835. Pieces are then 225 × 120 each. The problem never
  says the cuts are evenly spaced and no line claims it (Solution 2 works for any spacing), so never label a piece `L/4`
  or `W/3`.
  Small "not to scale" tag under it. Only in `sol1-solve` L3 (area revealed) may it morph to scale: 750 × 500,
  x 200..950, y 180..680, cuts at y = 346.7, 513.3 and x = 387.5, 575, 762.5, labels `15` (bottom) and `10` (left).
- The variant rectangle before its pause is OFF-scale too: true 11 by 8 (1.375 : 1); draw it 640 × 300 (2.13 : 1), 1 green
  horizontal cut (middle), 2 purple vertical cuts (thirds): 2 rows × 3 columns.
- Equation rows on a right panel (x ≳ 1120), KaTeX ≥ 48 px, `\dfrac` for fractions, one idea per row, end before x ≈ 1880.
  Stage above y ≈ 860. No "!" factorials, no Σ. Write `2L + 3W = 60` (not 2·L).
- Shown == said: the numbers listed per line are on screen during that line, nothing extra.

## intro (1 line, chapter "The question")
- L0 (frame 0): the off-scale rectangle with its 2 green horizontal cuts and 3 purple vertical cuts. The two green cuts
  glow together with a chip "2 long cuts"; then the three purple cuts glow with a chip "3 short cuts"; a "?" and a balance
  / NO "which is more?" scale icon, no 2 vs 3 cut comparison: show the 12-piece grid with a "?" on the big rectangle. Shown: nothing numeric.

## question (6 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card (bank text) at top; rectangle shrinks to the left. Outer border pulses, label `P = 50`. Shown: 50.
- L1: the 2 green cuts draw in (left to right), then the 3 purple cuts (top to bottom). Shown: 2, 3 (in the prompt).
- L2: pieces fill in faintly, counter chip `12 pieces`. Shown: 12.
- L3: all 12 piece outlines flash once each in quick sequence (seeded), chip `sum of 12 perimeters = 170`. Shown: 12, 170.
- L4: choices row A–E appears under the prompt. Poster fallback: ~1 s into L4.
- L5: name line (shared clip). Nothing new.

## asked (3 lines)
- L0: labels `L` under the bottom edge (green), `W` beside the left edge (purple); goal chip `area = L × W`. No numbers.
- L1: one green cut slides out to lie along the bottom edge: same length, tag `L`; one purple cut slides to the left edge:
  tag `W`. Then they snap back. No numbers.
- L2: row labels "row 1/2/3" on the left, column labels "1 2 3 4" on top; chip `3 × 4 = 12`. Shown: 2, 3 (cut counts as
  chips "2 cuts", "3 cuts"), 3, 4, 12.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices + off-scale rectangle visible.

## sol1, chapter "Solution 1: count every cut twice" (5 lines)
- L0: the outer border traces around once in dark grey, label `50` "outside: counted once". Shown: 12 (chip "12 pieces"), 50.
- L1: zoom on one green cut segment between two pieces: the piece above and the piece below each light up with an arrow
  pointing at the shared wall, tag "counted by both". No numbers.
- L2: right panel row `170 - 50 = 120` "cuts, counted twice". Shown: 170, 50, 120.
- L3: row `120 ÷ 2 = 60` "all 5 cuts". Shown: 120, 2 (the "half"), 60, 5.
- L4: the 2 green cuts slide off into a horizontal line `L + L`, the 3 purple cuts into `W + W + W`; row `2L + 3W = 60`
  (green 2L, purple 3W). Shown: 2, 3, 60.

## sol1-solve (5 lines)
- L0: second row under it: `2L + 2W = 50`, aligned term by term under `2L + 3W = 60`. Shown: 2, 2, 50.
- L1: the extra `W` in the top row highlights; the `60` and `50` highlight; side row `W = 60 - 50 = 10`. Shown: 60, 50, 10.
- L2: rows `2W = 20`, `2L = 50 - 20 = 30`, `L = 15`. Shown: 20, 50, 30, 15.
- L3: rectangle morphs to scale (15 × 10, coordinates above), labels `15` and `10`; row `15 × 10 = 150` with 150 after the
  short pause; answer badge **D · 150**, chime at the END of the line. Strong motion beat #1. Shown: 15, 10, 150.
- L4: hook payoff: the intro's two chips come back: "2 long cuts" `2 × 15 = 30` (green) and "3 short cuts" `3 × 10 = 30`
  (purple): check row 15 + 10 = 25 = 50 ÷ 2 (no tie / balance icon). Shown: 15, 10, 25, 50.

## sol2, chapter "Solution 2: add up the pieces" (5 lines). Rectangle back OFF-scale (900 × 360) is fine, or keep to scale.
   No `L/4` or `W/3` anywhere: the argument is "edges line up end to end", which needs no equal spacing.
- L0: all 12 pieces separate slightly (exploded grid, small gaps), each outlined: tops/bottoms green, left/right sides
  purple. No numbers.
- L1: highlight row 1: its four top edges slide together into one green bar under the grid, labelled `L` (same length as the
  bottom edge). No numbers (the "four" is the 4 edges you see).
- L2: row 1's four bottoms make a second `L` bar; then rows 2 and 3 do the same, building `L + L + L + L + L + L`; chip
  `3 × 2 = 6` and row `6L`. Shown: 3, 2, 6.
- L3: highlight column 1: its three left edges stack into one purple bar, labelled `W` (same as the left edge). No numbers.
- L4: right sides make another `W`; the 4 columns build eight `W` bars; chip `4 × 2 = 8`, row `8W`. Shown: 4, 2, 8.

## sol2-solve (5 lines)
- L0: row `6L + 8W = 170`. Shown: 6, 8, 170.
- L1: rows `L + W = 25` (with tag `50 ÷ 2`), then `6L + 6W = 150` (tag `6 × 25`), aligned under `6L + 8W = 170`.
  Shown: 50, 25, 6, 150.
- L2: row `2W = 170 - 150 = 20`, then `W = 10`. Shown: 2, 170, 150, 20, 10.
- L3: rows `L = 25 - 10 = 15` and `15 × 10 = 150`, small green check "same answer". Shown: 25, 10, 15, 150.
- L4: tag "count the pieces: no trick needed". No numbers.

## traps (8 lines). Red trap cards, one per wrong choice, choice chip at the card's left. A small `6L + 8W` "test" tag
   stays at the top of the panel; each card shows a mini (unlabelled-scale) rectangle with its side labels.
- L0: chip "perimeter 50" and the test tag `6L + 8W \overset{?}{=} 170` (170 is the target, said in sol2). Shown: 50, 6, 8,
  170. Don't show the three wrong rectangles yet.
- L1: card A `100`: rectangle `20 × 5`; row `6 \times 20 + 8 \times 5 = 160`, red "≠ 170", "too small". Then strike the
  WHOLE card (equation and result). Shown: 100, 20, 5, 160. (Don't show 120 + 40: not said.)
- L2: card C `144`: `16 × 9`; `6 \times 16 + 8 \times 9 = 168`, "≠ 170", "so close". Strike whole card. Shown: 144, 16, 9, 168.
- L3: card E `156`: a nearly-square rectangle `13 × 12`. Shown: 156, 13, 12.
- L4: E's row `6 \times 13 + 8 \times 12 = 174`, "≠ 170", "too much"; strike whole card. Shown: 174.
- L5: card B `125`: rectangle with `W = 10` (correct, green check on it) and `L = 12.5` (red). `12.5 × 10 = 125`.
  Shown: 125, 10, 12.5 (write `12\tfrac12` or `12.5`).
- L6: tag `\dfrac{50}{4} = 12.5` "a square's side"; row `12.5 + 10 ≠ 25` in red; strike the whole card (incl. `= 125`).
  Shown: 12.5, 50, 4, 25.
- L7: habit card: "Perimeter alone can't pin down a rectangle. Let the second fact decide." No numbers.

## variant (3 lines, chapter "Your turn: six pieces")
- L0: new card "A rectangle has perimeter 38." Off-scale variant rectangle (640 × 300), label `P = 38`. Shown: 38.
- L1: 1 green horizontal cut draws in, then 2 purple vertical cuts; chip `6 pieces`. Card text adds "One line parallel to
  its long sides and two lines parallel to its short sides cut it into 6 smaller rectangles." Shown: 1, 2, 6.
- L2: card adds "The perimeters of the 6 small rectangles add up to 92. What is the area?" Shown: 6, 92.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card + rectangle visible.

## variant-answer (4 lines, chapter "Six pieces: the answer"). Same panel layout as Solution 1.
- L0: row `92 - 38 = 54` "cuts, counted twice". Shown: 92, 38, 54.
- L1: row `54 ÷ 2 = 27`; green cut slides to `L`, purple cuts to `W + W`; row `L + 2W = 27`. Shown: 54, 2, 27.
- L2: row `L + W = 19` (tag `38 ÷ 2`) under it; `W = 27 - 19 = 8`. Shown: 38, 19, 27, 8.
- L3: rows `L = 19 - 8 = 11`, `11 × 8 = 88` (88 after the short pause); rectangle morphs to scale (11 : 8), labels 11 and 8;
  green badge **88**, chime at END. Shown: 19, 8, 11, 88.

## recap (3 lines, chapter "Recap")
- L0: card "Every cut is a wall shared by two pieces: it's counted twice." The grid with one cut glowing, both
  neighbouring pieces lit. No numbers (the "two"/"twice" are words).
- L1: formula card: `\text{pieces' total} = \text{outside perimeter} + 2 \times \text{(all the cuts)}`. Shown: 2.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep cutting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"12 Pieces. Big Area?"**.
- Figure: the big OFF-scale rectangle (2.5 : 1) with 2 thick green horizontal cuts and 3 thick purple vertical cuts,
  a balance/scale icon or "?" between "2 long" and "3 short" tags. Optional small labels `P = 50` and `12 pieces`.
  Never 150, 15, 10, 30, "tie", any choice value or a caption.

## meta.json text (step 7 format)
- **title** (64 chars): `12 Little Rectangles Reveal the Big Area | AMC 8 Area & Perimeter`
- **description**:
  ```
  A rectangle with perimeter 50 is cut into 12 small rectangles whose perimeters add up to 170. What is the area of the big rectangle?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on area and perimeter of a rectangle cut into a grid, solved by counting every cut twice, then by adding up the pieces' edges. (Level 5 of 5)
  Vantee solves it two ways, tests every wrong choice, and gives you a six-piece variant to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `A rectangle has perimeter 50. Two lines parallel to its long sides and three lines parallel to its short sides cut it into 12 smaller rectangles. The perimeters of the 12 small rectangles add up to 170. What is the area of the large rectangle? Comment your answer before you watch the solution!`
