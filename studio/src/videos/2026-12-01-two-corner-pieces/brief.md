# Build brief: 2026-12-01-two-corner-pieces

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-272` (difficulty 5). Answer **77** (choice D,
index 3). Variant (top left area 8 / perimeter 12, bottom right area 15 / perimeter 16) answer **49**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A rectangle is cut into four smaller rectangles by one vertical line and one
horizontal line. The top left piece has area \(6\) and perimeter \(10\). The bottom right piece has area \(36\) and
perimeter \(26\). All lengths are whole numbers. What is the largest possible area of the whole rectangle?"
Choices (in order, lettered A–E): 42, 60, 72, 77, 84.

Hook pattern: **guess-first** ("Omar knows just two corner pieces. Guess first: how big can his rectangle be?").
No size claim, no choice ruled out, no method named. Omar appears only in the hook (the bank prompt names nobody).

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (the intro is one line, ~5 s; the card + choices come in
  at the start of `question`, before they are read).
- Never show 77, a ✓ on choice D, "11 × 7", or the sides 2, 3, 4, 9 anywhere before `sol1-sides`. Never show 77 / ✓ /
  "11" / "7" as a width or height before sol1-build L8; 77 itself appears only on sol1-build L9 ("Seventy-seven!"),
  chime at the END of that line, choice D turns green with ✓ (the one strong motion beat).
- Never show the variant's sides (2×4, 3×5), 45 or 49 before `variant-answer`. The variant and try2 cards show only the
  variant question (no choices). 49 appears only on variant-answer L5 (chime at line end).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained
  (write `2 + 4 = 6` and `6 × 12 = 72` as separate rows). Fractions: none needed.
- Trap visuals in error red `#ef4343`, the winning layout in success `#21c45d`. Known pieces: TL tinted primary
  `#0cc281`, BR tinted secondary `#7b61ff`; the two mystery pieces (TR, BL) pale grey with a "?".
- Captions: "top left" / "bottom right" are the piece names; keep them as words on screen too.

## Figures

### A. The question figure (OFF-SCALE: use exactly these proportions)
Whole rectangle 900 × 540 px, e.g. x 510→1410, y 170→710 (when beside the card, scale to fit; keep the proportions).
Vertical cut at 55 % of the width (x = 1005), horizontal cut at 35 % of the height (y = 359).
So TL = 495 × 189 px, TR = 405 × 189, BL = 495 × 351, BR = 405 × 351.
Labels: inside TL "area 6" / "perimeter 10" (two short lines, ~44–48 px, fits 189 px height); inside BR "area 36" /
"perimeter 26". TR and BL: a soft "?" only. **No side lengths, no tick marks, no grid** before the pause.
verify.py checks these proportions: using TL, BR or TL+BR as an area ruler gives ~31, ~123, ~87 (nearest 42 / 84 / 84,
never 77). Don't redraw the bank SVG to scale, and don't make TL look 2:3 or BR 4:9.

### B. To-scale layouts (after the pause only), unit u = 40 px
- Layout 1 (TL 2 wide × 3 tall, BR 4 wide × 9 tall): whole 6u × 12u = 240 × 480. Columns 2u | 4u, rows 3u | 9u.
  Pieces: TL 2×3, TR 4×3 (=12), BL 2×9 (=18), BR 4×9.
- Layout 2 (TL 2 × 3, BR 9 wide × 4 tall): whole 11u × 7u = 440 × 280. Columns 2u | 9u, rows 3u | 4u.
  Pieces: TL 2×3, TR 9×3 (=27), BL 2×4 (=8), BR 9×4.
- Side labels outside the edges (widths above, heights left), ≥ 48 px.
- Place layout 1 left (x ≈ 300→540, y ≈ 200→680), layout 2 right (x ≈ 1100→1540, y ≈ 300→580). Same unit so the kid can
  compare them; the equation rows go under/next to each.

### C. Trap 84 figure (traps L4–L6), unit 36 px
TL 2 wide × 3 tall, BR 12 wide × 3 tall (red outline, label "3 × 12"): whole 14 × 6 → 504 × 216 px. Columns 2 | 12,
rows 3 | 3.

### D. Variant figure (OFF-SCALE, before try2)
Same style as A but proportions: whole 900 × 540, vertical cut at 30 % (x offset 270), horizontal cut at 30 %
(y offset 162). TL 270 × 162 ("area 8" / "perimeter 12", ~40–44 px, fits), BR 630 × 378 ("area 15" / "perimeter 16").
verify.py checks: rulers give ~89 / ~31 / ~40, all far from 45 and 49. After the pause the answer can use to-scale
layouts with u = 50: 5 × 9 (250 × 450) and 7 × 7 (350 × 350).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: figure A big, centered. A small "Omar" name tag near the top left of the figure is optional (no avatar). The TL
and BR labels are visible from frame 0; TR/BL show "?" and pulse gently. A "Guess first!" pill fades in on "Guess first".
Numbers: 2 (caption "2 corner pieces" — show the two known pieces highlighted, no digit needed on screen beyond the
caption), 6, 10, 36, 26 are labels already on the figure.

### question, 5 lines
At line start: figure A slides to the right half (scaled ~0.65); the full prompt card (verbatim, left) and the choice
row (A 42, B 60, C 72, D 77, E 84) along the bottom of the stage appear together, so both are on screen by ~8 s.
- L1 "Hi, I'm Vantee.": nothing new.
- L2: highlight "one vertical line and one horizontal line" in the card; the two cut lines in the figure flash.
- L3: highlight TL's sentence; TL glows green. Numbers 6, 10.
- L4: highlight BR's sentence and "All lengths are whole numbers"; BR glows purple. Numbers 36, 26.
- L5: highlight "largest possible area"; the five choice chips pulse one by one as said. Numbers 42, 60, 72, 77, 84.

### asked, 2 lines
"What we know" panel, left; figure A right.
- L1: row "2 known pieces · whole-number sides". Numbers 2.
- L2: TR and BL "?" pieces pulse; row "Goal: the biggest whole area". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the card, figure A and choice row still visible, calm.

### sol1-sides (chapter "Solution 1: find the sides"), 5 lines
Two columns: "Top left" (green) and "Bottom right" (purple).
- L1: row `perimeter 10 → width + height = 5` (write as two rows: `perimeter = 10` and `width + height = 5`).
  Numbers 10, 5.
- L2: rows `1 + 4 = 5 → 1 × 4 = 4` (grey, small red ✗ next to "4 ≠ 6") and `2 + 3 = 5 → 2 × 3 = 6` (green ✓); then
  a small green 2 × 3 rectangle (u = 40) with side labels 2 and 3. Write each pair as two separate rows/cells, not a chain.
  Numbers 1, 4, 2, 3, 6 (+5 already shown).
- L3: rows `perimeter = 26`, `sides add to 13`, `sides multiply to 36`. Numbers 26, 13, 36.
- L4: a 4-row table `1 × 12 = 12`, `2 × 11 = 22`, `3 × 10 = 30`, `4 × 9 = 36` (each row appears as said; first three
  grey, the last green ✓). Numbers 1, 12, 2, 11, 22, 3, 10, 30, 4, 9, 36.
- L5: a purple 4 × 9 rectangle (u = 40) with labels 4 and 9. Numbers 4, 9.

### sol1-build, 9 lines
- L1: figure A morphs to an unlabeled schematic; a bracket across the top shows "TL width + BR width = whole width",
  a bracket on the left "TL height + BR height = whole height". No numbers.
- L2: the green 2×3 tile rotates 90° and back; the purple 4×9 tile rotates and back. Numbers 2 ("two ways").
- L3: build layout 1 (B, left): TL 2 wide 3 tall in the top-left corner, BR 4 wide 9 tall in the bottom-right corner;
  TR/BL fill in grey. Numbers 2, 3, 4, 9.
- L4: rows `2 + 4 = 6`, `3 + 9 = 12`, `6 × 12 = 72` under layout 1. Numbers 2, 4, 6, 3, 9, 12, 72.
- L5: the purple BR tile rotates 90° to 9 wide × 4 tall, and layout 2 builds on the right. Numbers 9, 4.
- L6: rows `2 + 9 = 11`, `3 + 4 = 7` under layout 2. Numbers 2, 9, 11, 3, 4, 7. (No product yet.)
- L7: the green TL tile does a quick quarter-turn; small ghost copies of both layouts turned sideways (7 × 11, 12 × 6)
  flash beside them with a "= same two" tag. No new numbers on screen beyond the ghosts' outlines (no labels).
- L8: row `11 × 7 =` with an empty box. Numbers 11, 7.
- L9: the box fills with **77**, layout 2 outlined green, choice D turns green ✓ (strong beat, chime at line end).
  Numbers 77.

### sol2 (chapter "Solution 2: big times big"), 6 lines
Both to-scale layouts side by side again, pieces filled with their areas.
- L1: TL "6" and BR "36" labels; TR/BL show "?"; row `6 + 36 + ? + ?`. Numbers 6, 36.
- L2: in layout 1, arrows: TR takes TL's height (3) and BR's width; BL takes TL's width and BR's height. No new digits
  (the side labels are already on the figure).
- L3: layout 1 TR fills `3 × 4 = 12`, BL fills `2 × 9 = 18`, then row `12 + 18 = 30`. Numbers 3, 4, 12, 2, 9, 18, 30.
- L4: layout 2 TR fills `3 × 9 = 27`, BL fills `2 × 4 = 8`, then row `27 + 8 = 35`. Numbers 3, 9, 27, 2, 4, 8, 35.
- L5: a "big × big" tag joins 9 and 3 (both highlighted); row `42 + 35 = 77` in green. Numbers 9, 3, 42, 35, 77.
- L6: tag card "Pick it when: you want to see WHY a layout wins". No numbers.

### traps (chapter "Common traps"), 6 lines
Choice row on screen; each trap chip turns red as its line starts.
- L1: chip C (72) red; layout 1 (to scale) with "2 with 4, 3 with 9" tag and a "real, but not the largest" note.
  Numbers 72, 2, 4, 3, 9.
- L2: chip A (42): only TL (6) and BR (36) shaded, TR/BL empty with a red outline; row `6 + 36 = 42`. Numbers 42, 6, 36.
- L3: chip B (60): layout 1 with TL 6, BR 36, BL 18 shaded and the TR 12 piece blank/red; row `6 + 36 + 18 = 60`.
  Numbers 60, 6, 36, 18, 12.
- L4: chip E (84): a red 3 × 12 rectangle with "area 36". Numbers 84, 3, 12, 36.
- L5: figure C (14 × 6); rows `2 + 12 = 14`, `3 + 3 = 6`, `14 × 6 = 84`. Numbers 2, 12, 14, 3, 6, 84.
- L6: on the 3 × 12 rectangle: `perimeter = 30` with a red "≠ 26"; then a "use BOTH clues" stamp. Numbers 3, 12, 30, 26.

### variant (chapter "Your turn: two new corners"), 3 lines
Figure D (off-scale) and a variant card (no choices).
- L1: TL label "area 8 / perimeter 12" appears. Numbers 8, 12.
- L2: BR label "area 15 / perimeter 16". Numbers 15, 16.
- L3: card line "Whole-number sides. Largest possible area?". No numbers.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with figure D and the variant card.

### variant-answer (chapter "Two new corners: the answer"), 5 lines
- L1: rows `sides add to 6`, `multiply to 8`, then a green 2 × 4 tile (u = 50). Numbers 2, 6, 8, 4.
- L2: rows `sides add to 8`, `multiply to 15`, purple 3 × 5 tile. Numbers 8, 15, 3, 5.
- L3: layout 5 × 9 (u = 50): rows `2 + 3 = 5`, `4 + 5 = 9`, `5 × 9 = 45`. Numbers 2, 3, 4, 5, 9, 45.
- L4: layout 7 × 7 builds beside it: rows `2 + 5 = 7`, `4 + 3 = 7`, `7 × 7 =` (empty box). Numbers 2, 5, 7, 4, 3.
- L5: box fills with **49**, the 7 × 7 layout outlined green (chime at line end). Numbers 49.

### recap (chapter "Recap"), 3 lines
- L1: card "Area + perimeter → each piece's sides". No numbers.
- L2: card "Try every way the pieces stand → keep the biggest". No numbers.
- L3: `<SignOff start={at("recap", 2, 0.1)} text="Picture the panes turning. Happy building!" />`. Spoken sign-off:
  "Next time you see a window with crossing bars, picture the panes turning. Happy building!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook **"Fill In the Rest?"** (96 px); figure A big (off-scale proportions, TL "area 6 · P 10",
BR "area 36 · P 26", TR/BL "?"). No answer, no choices, no captions.

## Title + thumb pairs (picked: 1)
1. "4 Pieces, 2 Known: Largest Area? | AMC 8 Area and Perimeter" (59) + "Fill In the Rest?" — picked: numbers from the
   problem first, and "Area and Perimeter" matches what parents search ("AMC 8 area and perimeter problem").
2. "Area 6, Area 36: How Big Is the Rectangle? | AMC 8 Geometry" (59) + "Two Pieces Known" — runner-up: the search end
   "Geometry" is vaguer than "Area and Perimeter".
3. "Area 6, Perimeter 10: Biggest Rectangle? | AMC 8 Geometry" (57) + "Two Clues Each"
4. "Cut Rectangle, 2 Pieces Known: Max Area? | AMC 8 Geometry" (58) + "Fill the Gaps?"
5. "Two Corners Known: How Big Can It Get? | AMC 8 Area Problem" (59) + "Missing Pieces?"
