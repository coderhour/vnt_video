# Build brief: 2026-12-14-three-of-nine-perimeters

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-213` (difficulty 5). Answer **34** (choice C,
index 2). Variant (perimeter 40; top-left 10, center 14; bottom-right = ?) answer **16**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (same topic, different problem): `2026-11-18-twelve-small-rectangles` (12 pieces, sum of all perimeters → area,
"every cut counted twice"). Keep visuals different: no "cut counted twice" walls, no L/W algebra rows; here the visuals are
colored height/width bars and edges sliding to the border.

Bank prompt (verbatim on the question card): "A rectangle is cut into nine smaller rectangles by two horizontal and two
vertical lines. The numbers are the perimeters of three of them. What is the perimeter of the large rectangle?"
Choices (in this order): (A) 17, (B) 24, (C) 34, (D) 40, (E) 68.

Hook pattern: **guess-first** ("Vida knows only three of nine perimeters. Guess first: is that enough?"). The assigned
"which is bigger" form was dropped: "three small perimeters added up vs the big one" names the method and points straight
at 14+12+8. The hook makes no size claim and rules out no choice.

## TTS notes
- "Choice C" is said once (sol1-add L5). No line starts with a bare letter.
- "nine-piece" (variant L1) is the only hyphenated compound besides number words; if `--check` stumbles, use "nine piece".

## Global rules
- Never show 34, 17, a ✓ on the 34 chip, "14 + 12 + 8", or "= 7 / 6 / 4" before the pause. 17 first appears in sol1-add L1;
  34 first appears in sol1-add L5 (the reveal line, alone). sol1-add L4 ends "which is…": show `2 × 17 = ?`, no 34 yet.
- Never show the variant answer 16 or "40 − 10 − 14" before variant-answer L3; the result 16 only on variant-answer L4.
  The variant and try2 cards show the variant figure with "?" on the bottom-right piece, no choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Never chain equations (`7+6+4=17` and `2×17=34`
  are two separate rows). Use `\dfrac` if any fraction (none planned).
- Reveals (sol1-add L5, variant-answer L4): chime at the END of the line; the one strong motion beat of the video.
- Trap cards use error red `#ef4343`; the correct value success `#21c45d`.
- Piece colors, used everywhere (fills at ~25% opacity, its height/width bars full color):
  14 piece = green `#0cc281`, 12 piece = violet `#7b61ff`, 8 piece = orange `#f59e0b`. Other six cells white, grey lines.

## The figure (OFF-scale on purpose)
The bank SVG is exactly to scale (25 px per unit, outer = 34 units): do NOT use it. Redraw with these proportions
(verify.py checks them: using any labelled piece as a ruler gives 41, 40 or 22, never nearest 34):
- Column widths, left → right: **224, 211, 125**. Row heights, top → bottom: **95, 145, 100** (units = px at scale 1;
  whole figure 560 × 340). Scale 1.4 for the big figure (784 × 476).
- Column x edges (scale 1): 0, 224, 435, 560. Row y edges: 0, 95, 240, 340.
- Labels (centered in their cell, ≥ 56 px, bold, the piece color darkened): **14** in row 1 / column 2 (center 329.5, 47.5),
  **12** in row 2 / column 3 (center 497.5, 167.5), **8** in row 3 / column 1 (center 112, 290).
- Example placement at scale 1.4: top-left corner (568, 190) when centered alone; (1040, 200) when the question card is on
  the left.
- No side lengths are ever labelled with numbers in this figure. No square cells (checked).

Variant figure (same 3×3 layout, OFF-scale; verify.py: every ruler estimate of the bottom-right is ≈ 6–10, not 16):
- Column widths 230, 205, 125; row heights 130, 110, 100 (560 × 340). Labels: **10** in top-left, **14** in the center,
  **?** in bottom-right (pieces colored green / violet / orange as above). A chip "perimeter 40" on the outer border
  (outer outline drawn thicker, dark).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the big figure centered (scale 1.4), the three colored pieces with 14, 12, 8; the six other cells blank.
The outer border pulses once with a "?" chip at its top-right corner. "Guess first!" pill fades in on "Guess first".
A small counter chip "3 of 9 known" is fine. Numbers on screen: 14, 12, 8, 3, 9.

### question, 5 lines — full question card AND choice row on screen by ~8 s
Figure slides right (top-left at (1040, 200), scale 1.1); the full prompt card appears on the left on L1 ("Hi, I'm Vantee.")
together with the choice row (A 17, B 24, C 34, D 40, E 68) under the card, so both are up by ~5–8 s.
- L2: highlight "two horizontal and two vertical lines"; the 4 inner lines of the figure flash in turn.
- L3: highlight "nine smaller rectangles" and "perimeters of three of them".
- L4: highlight "perimeter of the large rectangle"; the outer outline glows.
- L5: choice chips pulse one by one as each value is said.

### asked, 2 lines
Figure center-right, prompt card shrinks to a top strip.
- L1: a "?" tag on a few edges then crossed out ("no side lengths"); the three labels 14, 12, 8 pop.
- L2: faint row bands (3) and column bands (3) sweep across; each colored piece gets a small tick in its row band and its
  column band: 3 rows × 3 columns, each hit once. No numbers beyond the existing labels.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure + choice row visible, calm.

### sol1 (chapter "Solution 1: heights and widths"), 6 lines
Figure left (top-left (120, 220), scale 1.2). Bars: along the LEFT border three vertical bars (one per row), along the TOP
border three horizontal bars (one per column), all grey at first. Equation rows on the right (x ≈ 1050).
- L1: grey height bars and width bars draw in, word chips "top / middle / bottom" heights and "left / middle / right" widths.
- L2: the 14 piece highlights; the top-row height bar and middle-column width bar turn green.
- L3: the 14 piece's outline traces around: height, width, height, width (each side flashes in order). Row:
  "perimeter = 2 heights + 2 widths". No numbers.
- L4: two separate rows (never one chained row): `14 ÷ 2 = 7` then `top height + middle width = 7` (green).
  Numbers: 14, 2, 7.
- L5: 12 piece: middle-row height bar and right-column width bar turn violet. Rows `12 ÷ 2 = 6`,
  `middle height + right width = 6`. Numbers: 12, 2, 6.
- L6: 8 piece: bottom-row height bar and left-column width bar turn orange. Rows `8 ÷ 2 = 4`,
  `bottom height + left width = 4`. Numbers: 8, 2, 4.

### sol1-add, 5 lines
- L1: the three "= 7 / = 6 / = 4" rows stack; a sum row `7 + 6 + 4 = 17`. Numbers: 7, 6, 4, 17.
- L2: every bar is now colored, each exactly once: three height bars (green, violet, orange) on the left, three width bars
  on top. A "each once ✓" tick.
- L3: the three height bars slide together into one long bar = the big height (left border); the width bars into the big
  width (top border).
- L4: row `big height + big width = 17`, then row `perimeter = 2 × 17 = ?`. Numbers: 17, 2.
- L5 (reveal, alone): `?` becomes **34** in success green; the C chip of the choice row (small, bottom) gets ✓.
  Chime at end. Numbers: 34.

### sol1-check, 3 lines (after the reveal, so these figures CAN be to scale)
- L1: a new to-scale grid (60 px per unit): heights 2, 3, 1 (top → bottom) labelled on the left; widths 3, 5, 3 (left →
  right) labelled on top; pieces 14, 12, 8 in their cells (check: 2(2+5)=14, 2(3+3)=12, 2(1+3)=8). Numbers: 2, 3, 1, 5.
- L2: brace "6 tall", brace "11 wide"; row `6 + 11 = 17`, row `2 × 17 = 34`. Numbers: 6, 11, 17, 34.
- L3: morph to heights 1, 1, 1 and widths 3, 6, 5 (50 px per unit: 700 × 150); braces "3 tall", "14 wide"; rows
  `3 + 14 = 17`, `2 × 17 = 34`. Numbers: 1, 3, 14, 17, 34. (Widths 6, 5 also appear: allow them as labels.)

### sol2 (chapter "Solution 2: slide the edges"), 7 lines
Back to the off-scale big figure, centered (scale 1.3). Each colored piece's outline is a separate stroke (4 edges).
- L1: the three colored outlines lift slightly (drop shadow). No numbers.
- L2: the 14 piece's top edge slides up to the outer top border; its bottom edge slides down to the outer bottom border
  (green segments land on the border, middle column span).
- L3: same for the 8 piece (orange, left column span) and the 12 piece (violet, right column span). Top border and bottom
  border are now green + orange + violet segments, end to end.
- L4: top and bottom borders flash once, "filled once ✓".
- L5: left/right edges slide out horizontally to the outer left and right borders: green (top row span), violet (middle),
  orange (bottom). Both side borders filled.
- L6: the whole outer border is now the three colors; row `14 + 12 + 8 = 34`. Numbers: 14, 12, 8, 34.
- L7: small card "own row + own column → add them". No numbers.

### traps (chapter "Common traps"), 6 lines
Trap cards in red, one per choice; choice row at the bottom with the current chip highlighted.
- L1: card A 17: row `34 ÷ 2 = 17`; the big outline with only its top and left edges highlighted ("half the trip").
  Numbers: 17 (34 and 2 already known; allowed).
- L2: card E 68: row `2 × 34 = 68`; outline traced twice, crossed out. Numbers: 68.
- L3: card B 24: the grid redrawn as nine equal orange copies of the 8 piece. Numbers: 24, 8.
- L4: row `3 × 8 = 24`; then the real (off-scale) figure fades back over it showing unequal cells. Numbers: 3.
- L5: card D 40: rows `40 ÷ 2 = 20` and `height + width = 17` with "17 ≠ 20". Numbers: 40, 20, 17.
- L6: rule card: "one piece in every row and every column". Show the 3×3 grid with three dots on a diagonal pattern (✓)
  and a bad pattern with two dots in one row (✗). No numbers.

### variant (chapter "Your turn: a missing piece"), 3 lines
- L1: the variant figure (scale 1.3, centered) draws in; chip "perimeter 40" on the outer border. Numbers: 9, 40.
- L2: 10 in top-left (green), 14 in center (violet). Numbers: 10, 14.
- L3: bottom-right (orange) shows "?". No new numbers.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, variant figure visible, no answer.

### variant-answer (chapter "A missing piece: the answer"), 4 lines
- L1: row and column bands sweep; each piece ticked once in its row and its column.
- L2: row `10 + 14 + ? = 40`. Numbers: 10, 14, 40.
- L3: row `40 − 10 − 14 = ?`. No answer yet.
- L4 (reveal, alone): `?` → **16** in green, also in the bottom-right cell. Chime at end. Numbers: 16.

### recap (chapter "Recap"), 3 lines
- L1: the main figure, small, with colored bars sliding into the border once more; card "one per row, one per column →
  each height and width once".
- L2: card "their perimeters add up to the big perimeter" with `14 + 12 + 8 = 34`.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Try it on a waffle tonight: one square per row and column. Happy cutting!" />`

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Enough to Solve?"**. Figure: the off-scale grid, big, three colored pieces with 14,
12, 8, the outer outline thick with a "?" chip. No answer, no choices, no captions.

## Title options (title + thumb hook)
1. "14, 12, 8: The Big Rectangle's Perimeter? | AMC 8 Geometry" + "Enough to Solve?"  ← picked
2. "3 of 9 Perimeters Known: Find the Big One | AMC 8 Geometry" + "Only 3 Clues?"
3. "Nine Pieces, Three Clues: Perimeter? | AMC 8 Area and Perimeter" + "No Side Lengths!"
4. "No Side Lengths Given: Find the Perimeter | AMC 8 Geometry" + "Just 14, 12, 8?"
5. "Cut Into 9, Only 3 Known: Big Perimeter? | AMC 8 Geometry" + "What's Around It?"
Picked 1: the problem's own numbers lead (a number beats an adjective) and "Rectangle's Perimeter" carries the search words;
runner-up 2 reads well but "3 of 9" repeats the spoken hook word for word.
