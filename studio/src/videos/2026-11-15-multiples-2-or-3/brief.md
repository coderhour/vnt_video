# Build brief: 2026-11-15-multiples-2-or-3

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-819` (difficulty 5). Answer **151, choice D**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on and a few captions are overridden in `narration.json` `captions` (fractions as 1/2, "1 to 6"). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above
y ≈ 860 (captions). No figure in the bank, so the key visual is the **block table** below.

Choices (letters fixed): A 148, B 149, C 150, D 151, E 152.

## Colours (one meaning each, whole video, tiles AND KaTeX)
- **multiple of 2** = blue `C.blue` #3c83f6 (tile fill tint + blue border).
- **multiple of 3** = violet `C.violet` #7b61ff.
- **multiple of 6 (both)** = tile split diagonally blue/violet (or blue top half, violet bottom half), with a small "both" tag the first time.
- **skipped** (neither) = white tile, grey `C.muted` border, grey digit.
- **count / tally** (100, 4 per block, 25 blocks) = primary green #0cc281.
- Traps red #ef4343; the correct answer success green #21c45d.
- Variant (2 or 5): 2 stays blue, **5 = amber** `C.amber` #f59f0a, both (10, 20, …) split blue/amber.

## Figure B: the block table (THE key visual: intro, asked, blocks, peek, traps, Thumb)
Rows of 6 tiles = one block per row. Column = spot in the block (1st…6th).
Tile 104×84, rounded 14, number 52 px bold (every label on the figure ≥ 48 px), gap 14 → row width 6·104 + 5·14 = 694. Left edge x = 150, so columns at
x = 150, 268, 386, 504, 622, 740. Rows 100 px apart. A spot header above row 1 (48 px muted): `1st … 6th` only in
blocks L1–L2 and peek L2/L4 (where "spot" is said).
Rows used: row 1 = 1–6 (y 170), row 2 = 7–12 (y 270), then a "⋮" row (y 370), then row 25 = 145–150 (y 470) with a
row label `block 25` on its left in green (48 px; move the table right to x = 280 so it fits), then
row 26 = 151–156 (y 570), where only 151 and 152 are drawn solid and 153–156 are faint dashed placeholders with no digits.
A **tally chip** right of each row (x ≈ 880): `4` in green per row; for row 25 `= 100`. A running **count badge**
top-right of the table area (x ≈ 880, y ≈ 90): `count: 100` (green, 56 px) once it is earned.
Right panel x ≈ 1020–1860 for KaTeX rows (≥ 56 px, check the longest fits by x ≈ 1880).

## Scenes

**intro** (frame 0: the full question card is on screen: prompt text in KaTeX/Text ≥ 48 px across the top, the 5 choice
chips in a row under it; on the right a small block table row 1 (1–6, coloured) as the figure.)
- L1 "150" choice chip (C) pulses red, a red tag "tempting" above it. Don't mark D.
- L2 the word **largest** in the prompt gets a `Mark` highlight sweep (amber/red).
Full question must be readable from frame 0 (it is by 8 s anyway).

**question** (question card stays; no motion beyond highlights)
- L1 name line: nothing new (optional small wave of the logo is NOT allowed: static watermark only).
- L2 highlight "from 1 to N". L3 highlight "multiples of 2 or 3" (2 blue, 3 violet) and "Exactly 100" (green).
- L4 highlight "largest possible value of N" again.  L5–L6 choice chips light up one by one as each is read (A, B, C on L5; D, E on L6). No chip coloured green.

**asked** (question card shrinks to the top; two number lines below, x 150–1750)
- L1 row "multiples of 2: 2, 4, 6, 8, …" (blue chips) and below "multiples of 3: 3, 6, 9, 12, …" (violet chips).
- L2 the two 6 chips slide together and merge into one split blue/violet chip, tag "count once".
- L3 card: `\text{largest } N \text{ with exactly } 100` (100 green, "largest" amber-marked).

**try1** pause card: `<Countdown seconds={5}>`, question + choices still visible (dimmed is fine).

**blocks** (Figure B builds)
- L1 row 1 tiles 1–6 pop in left to right, all white (uncoloured) with the spot header.
- L2 tiles 2, 4, 6 tint blue and 3, 6 violet (6 ends split) as "two, three, four and six" are said; 1 and 5 get grey strike-free
  "skip" look. Tags under 1 and 5: `skip`.
- L3 tally chip `4` appears right of row 1, text `in 6` (or `4 of 6`).
- L4 row 2 (7–12) appears, colouring 8, 9, 10, 12 as said, its tally `4`.
- L5 the KEY "why" visual: an arrow `+6` from each tile in row 1 down to the tile under it (all 6 arrows, 1→7, 2→8, …),
  and the colours copy down; right panel row `n \to n + 6 \text{: same colour}`. Spot header stays.
- L6 the "⋮" row appears and a bracket "every block: 4" (green) along the tally column.
- L7 right panel: `100 \div 4 = 25 \text{ blocks}` (100 and 25 green).
- L8 row 25 (145–150, coloured: 146, 148, 150 blue, 147, 150 violet; 150 split) with label `block 25`; right panel
  `25 \times 6 = 150`. Tile 150 gets a thick green ring.
- L9 count badge `count: 100` appears. On "Not yet!" (after the short pause) the badge wobbles; no new numbers.

**peek** (table stays; right panel clears)
- L1 a dashed "peek" arrow past tile 150 to the right/down; row 26 placeholders fade in faint (no digits).
- L2 tile 151 appears in the 1st spot (white, grey "skip" look). Ghost arrow from tile 1 (row 1) down to 151 with `+150`
  label, both 1 and 151 glow grey together ("spot of 1").
- L3 count badge stays `count: 100`, small green ✓ beside "N = 151" chip under the badge.
- L4 tile 152 appears in the 2nd spot, tinted blue (glow with tile 2 above); badge ticks to `count: 101` in red.
- L5 right panel: `N = 151 \;✓` (green) and `N = 152 \;✗` (red), one row each.
- L6 answer reveal (the one strong motion beat): choice chip D `151` turns success green with `Answer` component + chime at the END of the line.
  Nothing green-marks 151 as "the answer" before this line.

**overlap** (new layout: table gone. Left: a Venn diagram, two overlapping circles, centres (450, 400) and (690, 400), r 230;
left circle blue labelled "multiples of 2", right violet "multiples of 3", overlap labelled "multiples of 6".
Right panel x 1020+: KaTeX rows, one per line, 64 px, `\dfrac` for fractions.)
- L1 title chip "add, then fix the overlap".
- L2 left circle fills blue with `\dfrac12` inside it, then right circle violet with `\dfrac13`.
- L3 the overlap lens flashes (both colours stacked = double counted), tag `counted twice`, then `-\dfrac16` red next to it.
- L4 row `\dfrac12 + \dfrac13 - \dfrac16 = \dfrac36 + \dfrac26 - \dfrac16 = \dfrac46 = \dfrac23` (the sixths are the
  in-between step the voice skips; keep them on screen, split over 2 rows if it passes x ≈ 1880).
- L5 row `\dfrac23 \times N = 100 \;\Rightarrow\; N \approx 150`.
- L6 `75` and `50` are WHOLE-circle totals: put them as labels on each circle's rim/title ("multiples of 2: 75"), not inside the blue-only region; rows `150 \div 2 = 75`, `150 \div 3 = 50`.
- L7 row `75 + 50 = 125`, then `150 \div 6 = 25` (where the 25 comes from), then `125 - 25 = 100`, with `25` placed in the overlap lens (red strike on the double count); count `100` green.
- L8 chip "works… but largest?" (amber).
- L9 rows: `151` odd → not ÷2; `1 + 5 + 1 = 7` → not ÷3; red-grey "not counted".
- L10 `152` even → counted (blue). Big `N = 151` success green (no chime needed; the reveal was already in peek).
- L11 chip "long block? use this one" (no extra numbers: nothing else is spoken).

**traps** (choice row across the top; each trap gets a red card, x 150–1770, y 260–760; mini block table rows 25–26 on the right as evidence, digits still ≥ 48 px)
- L1 chip C 150 red-outlined; card: `N = 150 \to 100 \;✓` and "smallest N, not largest" (red). Show `N = 151 \to 100` too so it's clear more than one N works.
- L2–L3 chip E 152: card `N = 152 \to 101 \;✗`, tile 152 blue in the mini table.
- L4–L5 chip B 149: card "stop one short of 150", `N = 149 \to 99 \;✗`; tile 150 in the mini table pulses: "the 100th".
  (show row 25 as 145–150 with 150 marked `100th`).
- L6–L7 chip A 148: card `N = 148 \to 99 \;✗`; tile 149 grey "skip", so dropping it from 149 changes nothing.
- L8 habit card (green outline): "Largest? Peek at the next few numbers." (≥ 56 px).

**variant** (new card, amber/blue theme)
- L1 card "multiples of 2 or 5" (2 blue, 5 amber). L2 `\text{exactly } 100 \text{ from } 1 \text{ to } N. \text{ Largest } N?`
  No answer chips (it's open-ended).
**try2** pause card `<Countdown seconds={5}>`, variant card still visible.
**variant-answer** (a block table of 10 tiles per row: tile 88×80, 48 px digits, gap 8 → width 952, left x = 150; right panel x ≥ 1100)
- L1 row 1–10 with 2, 4, 6, 8 blue, 5 amber, 10 split blue/amber; 1, 3, 7, 9 grey; tally `6`.
- L2 right panel `100 \div 6 = 16 \text{ R } 4`.
- L3 "⋮" then row 16 (151–160) with label `block 16`, tally; badge `count: 96`; `16 \times 10 = 160`.
- L4 row 17 (161–170) appears tile by tile: 161 grey, 162 blue (badge 97), 163 grey, 164 blue (98).
- L5 165 amber (99), 166 blue (100); badge turns green `count: 100`.
- L6 167 grey (skipped), 168 blue (badge 101 red, then back: show it as a red "→ 101" ghost). 169, 170 stay faint placeholders.
- L7 `N = 167` success green + chime at the end of the line.

**recap**
- L1 card row 1: "Find the repeating block. Full blocks get you close." (mini row-of-6 icon).
- L2 card row 2: "Count on to 100." L3 adds "Stop just before the next counted number = largest N." (mini tiles 151 grey, 152 blue with a stop line between).
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Keep counting!" />` (0-based line index 3).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Think it's 150?"** with 150 in red. Figure: the block table rows 1–2 and row 25
(145–150, coloured, tile 150 with a red ring), plus row 26's tiles as dashed "?" placeholders. Never show 151 or the
answer, no choice row, no captions.

## meta.json text (step 7)
- **title** (68 chars): `AMC 8 Practice: Counting Multiples of 2 or 3 — Is 150 the Biggest N?`
- **description**:
  ```
  AMC 8 practice problem on counting multiples of 2 or 3, solved with repeating blocks and inclusion-exclusion. (Level 5 of 5)
  Exactly 100 of the numbers from 1 to N are multiples of 2 or 3. What is the largest N? 150 works, but is it the biggest?
  Vantee shows two ways: blocks of six, and adding the lists then fixing the overlap. Then try a variant with multiples of 2 or 5.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `Exactly 100 of the whole numbers from 1 to N are multiples of 2 or 3. What is the largest possible N?\n(A) 148  (B) 149  (C) 150  (D) 151  (E) 152\n\nComment your answer before you watch the solution!`
