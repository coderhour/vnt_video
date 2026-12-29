# Build brief: 2026-12-24-lawn-laps-half-mowed

Question `amc_practice_amc8_geometry_template:c1-264` (Level 4). Answer **4** (index 2, choice C). Variant (40 by 30) answer **5**.
Parent: 2026-11-29-confetti-strip-cuts (NEAR: only stock lines and layout ideas; all figures are new).

Prompt (verbatim): Sam mows a lawn that is \(30\) m by \(20\) m. He goes around the edge in laps, and each lap mows a strip \(1\) m wide all the way around what is left. What is the fewest laps he needs to mow at least half of the lawn?
Choices A-E: 2, 3, 4, 5, 6

## Global
- Badge "AMC 8-style · Level 4". Prompt card and all five choices visible from question L2 on. App-only; `caption_digits` on, plus the `captions` map.
- Numbers on screen as they are spoken, >= 48 px; one equation per row, never chained. Traps red #ef4343, correct green #21c45d, accent purple #7b61ff.
- Line numbers are 1-based inside each scene. try1 / try2: PauseCard with a 5 s countdown, question still visible, no hint.
- The answer tile turns green only on the reveal line; chime at the end of that line.

## Not before
- 4 as an answer, 264 or 336: not before sol1-laps (336 on L3, 264 on L4). No lap counter past 1 before sol1-laps.
- Variant: 5 not before variant-answer L6.
## Figure before the pause (OFF-scale, note "not to scale")
Lawn 1000 x 560 px, sides labelled 30 m and 20 m, one strip drawn 45 px wide, labelled 1 m. Counting strips by eye then gives 3, not the answer (asserted). Never show two or more finished laps before the pause.
## Scenes
- intro: mower drives round the outer strip of an unlabelled lawn; it stops after one lap.
- question: lawn left, prompt card right. L2 side labels; L3 first strip turns light green, "1 m"; L4 "at least half" underlined; L5 choices.
- asked: L1 the inner tall patch gets a purple outline. L2 half-filled bar, "half or more".
- sol1-left: from here to scale, 30 px per m (900 x 600). L2 `30 x 20 = 600`, `600 / 2 = 300`. L3 "left: 300 or less". L4 the left and right ends slide off, 1 m each. L5 `30 - 2`, `20 - 2`.
- sol1-laps: patch shrinks lap by lap, always centred. Table "lap / left": L1 `28 x 18 = 504`; L2 `26 x 16 = 416`; L3 `24 x 14 = 336` (red "> 300"); L4 `22 x 12 = 264` (green "< 300"). L6 big "4 laps", tile C green.
- sol2: L2 first ring in four pieces: long strips 30 (top, bottom), short strips 18 (left, right). L3 `60 + 36 = 96`. L4 each strip loses 2 m: `96 - 8 = 88`. L5 80, 72. L6 `96 + 88 + 80 = 264` "mowed". L7 `264 + 72 = 336` "mowed", past a line at 300.
  264 and 336 each appear twice (left, then mowed): always label them "left" or "mowed".
- traps (one card each; the letter = position in the choice row):
  - A 2 (L1): 416 of 600 still left.
  - B 3 (L2-L3): perimeter 100 m, so "100 per lap"; the four corner squares flash twice; real total 264 mowed.
  - D 5 (L4-L5): 10 laps finish the lawn, half of 10; bars 96, 88, 80 ... get shorter.
  - E 6 (L6): works, not the fewest; 2 laps too many.
- variant: plain field 40 m by 30 m, off-scale (900 x 520 px), one strip, no counts.
- variant-answer: L1 `40 x 30 = 1200`, "left: 600 or less". L2-L3 `32 x 22 = 704` red. L4 `30 x 20 = 600` green "exactly half". L6 "5 laps".
- recap: L1 nested rectangles, no numbers. L2 one side with 1 m cut off each end, "- 2". L3 SignOff "Mow neatly!".
## Thumb
Hook "How Many Laps?". Mower on the outer strip of a lawn, sides 30 and 20, ONE strip mowed. No nested laps, no 4, no 264.

## As built (differs from the plan above)
- question/asked/pause figures: 700x392 / 640x358 / 400x224 lawns (same 1.79 ratio, strip 31 / 29 / 18 px); the prompt card and choices are up from the scene start (frame 185, before 240).
- sol1-left: dashed ghost of the whole lawn, a dashed halving line with two "300" labels (L2), then the four 1 m strips slide off (L4 left/right, L5 top/bottom).
- sol2: the four rings are drawn on the 30 px/m lawn (long strips violet, short amber); a bar 0..600 with a line at 300 under the L6/L7 equations.
- traps: A = bar 416 left of 600; B = lawn with the 100 m edge dashed, corner flash x2, "3 laps: 264 mowed"; D = ten lap dots, `10 ÷ 2 = 5`, then bars 96/88/80; E = six lap dots (4 green, 5-6 red).
- reworded for the voice: sol2 L6 "Add the first three laps: ...", traps L4 "ten laps cover the whole lawn".
- after review: "not to scale" under the pre-pause figures; trap B adds a red "3 laps: 300?" chip; trap D keeps `10 ÷ 2 = 5` beside the bars; variant-answer adds "after 4 laps".
