# Build brief: 2026-12-14-bug-nine-steps

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-858` (difficulty 5). Answer **12** (choice B,
index 1). Variant (6×6 grid, exactly 8 steps) answer **17**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-29-knight-five-hops`** (knight, 8×8, same color-parity method). Keep visuals DIFFERENT: no chessboard
look (no knight, no wood/black-white chess styling, no "fewest-moves map" spreading by flood fill). Here the grid is a
soft green/white tile floor, the bug is a small round ladybug-style token (violet `#7b61ff` body), solution 2 uses
row+column stripe numbers, not shading move by move.

Bank prompt (verbatim on the question card): "A bug starts on a corner square of a \(5 \times 5\) grid. Each step it moves
to a square that shares a side with the one it is on. After exactly \(9\) steps, how many different squares could it be on?"
Choices (in this order): A 9, B 12, C 13, D 24, E 25.

Hook pattern: **surprise claim**, name **Zora** (the bank prompt names nobody): "Zora's bug crawls nine steps, yet it might
end right next to its start!" True (verify.py: (0,1) and (1,0) are reachable in 9). No size claim, rules out no choice,
names no method.

## Global rules
- Full question card AND the choice row (A–E) on screen by ~8 s (question scene L2 at the latest; the card enters on
  question L1 "Hi, I'm Vantee.", choices row visible from then, values highlighted as L5 reads them).
- Never show 12 (as an answer), a ✓ on choice B, "12 light", or the checkerboard coloring before sol1-reach L7. Before the
  reveal the colored count shown is only "13 dark". "25 − 13" appears on sol1-reach L6, "= 12" only on L7.
- Pre-pause scenes (intro, question, asked, try1): the grid is plain (all tiles the same color), no colors, no step
  numbers, no "odd/even". Nothing is to scale-sensitive here (no lengths), so no off-scale concern; just a plain 5×5 grid.
- Never show the variant answer 17, "18 − 1" or the struck far corner before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px. No `\tfrac`. No chained equations (`25 − 13 = 12` is one row; `2 + 4 + 4 + 2 = 12` is one row).
- Answer reveals (sol1-reach L7, sol2 L9, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct count success `#21c45d`.
- Grid orientation: the start corner is TOP-LEFT (so "steps right plus steps down" matches the screen). Rows numbered
  0–4 top to bottom, columns 0–4 left to right.
- Colors: "dark" tiles = Vantee green `#0cc281` (fill), "light" tiles = white/very pale grey `#f4f6f8`, with a thin grid
  line `#d0d5dc`. The bug token sits on the start tile (dark).

## Shared figure: the grid
5×5 square tiles, 120 px each (600 px square), left stage at x 160–760, y 170–770 (move/scale per scene as noted). The
bug token: violet circle Ø 70 px with two small dot eyes, on tile (0,0).
Step animation: the bug moves tile to tile (never a smooth diagonal tween; one tile per step, ~8 frames each).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the plain grid big, centered (scale 1.1), bug on the top-left tile. During the line the bug walks 9 steps
(right, left, right, left, right, left, right, left, right), so it ends on tile (0,1), next to the start; a small step
counter "steps: 1 … 9" ticks in the corner (numbers 1–9 shown in sequence; "nine" is spoken). On "right next to its
start" the start tile gets a dashed outline and the bug's tile pulses. Numbers: 9.

### question, 5 lines
Grid slides left (x 120–600, scale 0.8); prompt card on the right (x 700–1860).
- L1 ("Hi, I'm Vantee."): card + choice row appear (row: A 9 · B 12 · C 13 · D 24 · E 25, under the card).
- L2: highlight "corner square" and "5 × 5". Numbers: 5.
- L3: highlight "shares a side"; on the grid, four little arrows up/down/left/right from a middle tile. No numbers.
- L4: highlight "exactly 9 steps". Numbers: 9.
- L5: each choice chip pops as read. Numbers: 9, 12, 13, 24, 25.

### asked, 2 lines
Grid center-left, "What we know" panel right.
- L1: row "Moves: ↑ ↓ ← →, one square" with a red ✗ over a diagonal arrow. No numbers.
- L2: row "Turning back is allowed"; the bug hops right then back left (shows a revisit). Then row "Count every square
  where step 9 could end". Numbers: 9.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`; question card + choices visible, calm.

### sol1-color (chapter "Solution 1: color the grid"), 6 lines
- L1: the tiles fill checkerboard style, sweeping from the top-left (dark) corner diagonally. Numbers: none.
- L2: bug on a middle tile; its 4 neighbours flash, all the other color. No numbers.
- L3: the bug walks 4 steps; a strip of colored dots under the grid grows one per step: dark, light, dark, light, … (the
  row label "step 0, 1, 2, 3, 4"). Numbers: 0–4 as step labels are allowed only if small (or omit them; prefer dots only).
- L4: row "9 is odd → light square". Bug returns to start; all dark tiles dim to 30 %. Numbers: 9.
- L5: row "25 squares". Numbers: 25.
- L6: dark tiles get counted row by row: per-row tallies at the right edge "3, 2, 3, 2, 3", then "= 13 dark". Show it as
  one row `3 + 2 + 3 + 2 + 3 = 13`. Numbers: 3, 2, 13.

### sol1-reach, 7 lines
- L1: a "?" over the far light tiles (e.g. (3,4) and (4,3)). Numbers: 9.
- L2: each tile gets its fewest-steps number = row + column (small, 40–48 px, in the tile corner, filling in diagonal by
  diagonal). This is where the numbers 0–8 first appear (they are steps, spoken as "fewest steps"). Numbers: tile labels.
- L3: light tiles' numbers highlight: 1, 3, 5, 7; a badge "max 7". Numbers: 1, 3, 5, 7.
- L4: the bug hops to a neighbour and straight back (arrow out, arrow back). No numbers.
- L5: rows `7 + 2 = 9`, then under it small chips "1 → 3 → 5 → 7 → 9". Numbers: 7, 2, 9, 1, 3, 5.
- L6: all light tiles glow; row `25 − 13` (no result yet). Numbers: 25, 13.
- L7: `= 12` appended; choice B 12 turns green ✓ (the strong motion beat). Chime at line end. Numbers: 12.

### sol2 (chapter "Solution 2: step numbers"), 10 lines
New look: plain grid again (no colors) with row numbers 0–4 down the left and column numbers 0–4 across the top.
- L1: colors fade out; "row + column" chip. No numbers.
- L2: axis numbers 0–4 appear; one example tile, e.g. (2,3), gets "2 + 3 = 5". Numbers: 0, 4, 2, 3, 5.
  (Note: L2 says only "zero to four"; the example row is allowed because it shows how labels are made — if you want strict
  shown==said, show the label "5" only, no sum.)
- L3: labels fill every tile; diagonal stripes get pastel bands (one band per label 0..8). Highlight 0 at start and 8 at
  far corner. Numbers: 0, 8.
- L4: bug moves one step; its label changes 4 → 5 or 4 → 3 with a "±1" chip. Numbers: 1.
- L5: a number line 0…9 with a hopping marker: 9 hops of ±1 starting at 0 land on odd values (show one sample path);
  row "9 changes of 1 → odd". Numbers: 0, 9, 1.
- L6: odd stripes 1, 3, 5, 7 light up; count chips under each: 2, 4, 4, 2. Numbers: 1, 3, 5, 7, 2, 4.
- L7: chip "≤ 7 → hop back and forth → 9". Numbers: 7, 9.
- L8: row `2 + 4 + 4 + 2` (no result). Numbers: 2, 4.
- L9: `= 12` appended, green. Chime at line end. Numbers: 12.
- L10: "When to use it" pill: "Some squares may be too far → step numbers show it". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed. Small grid
thumbnail on each card.
- L1 (E 25): row `5 × 5 = 25`, whole grid lit; then dark tiles get a red ✗. Numbers: 25.
- L2 (C 13): dark tiles lit; note "even steps → dark". Numbers: 13.
- L3 (D 24): row `25 − 1 = 24`, start tile crossed out. Numbers: 24 (25, 1 shown in the row is fine: say only 24 → show
  just "all but the start = 24" to keep shown==said).
- L4: the remaining dark tiles flash red "wrong color". Numbers: 9.
- L5 (A 9): a single path of 9 steps traced; a "1 square per step" label. Numbers: 9.
- L6: many short path ends appear as dots on all 12 light tiles (no "12" label). No numbers.

### variant (chapter "Your turn: a six by six grid"), 2 lines
6×6 plain grid, bug top-left. L1: highlight "6 × 6". L2: "exactly 8 steps — how many squares?" card. Numbers: 6, 8.
No choices, no coloring.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Six by six: the answer"), 4 lines
- L1: checkerboard fill on the 6×6 (start dark); row "8 is even → dark"; row `36 ÷ 2 = 18`. Numbers: 8, 36, 18.
- L2: label only the far corner (bottom-right, dark) with "10" in red and a ✗; a few other dark tiles show their labels
  (≤ 8) in green. Numbers: 10, 8.
- L3: row `18 − 1` (no result). Numbers: 18.
- L4: `= 17` appended, green badge "17 squares". Chime at line end. Numbers: 17.

### recap (chapter "Recap"), 3 lines
- L1: card "Each step flips the color → the step count decides the color". No numbers.
- L2: card "Then check every square of that color is close enough". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun exploring!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Could It Land Here?"** (title words "Bug", "Grid", "Steps", "Squares" not
repeated). Figure: the plain 5×5 grid (NO checkerboard coloring), the violet bug on the top-left tile, a dotted wiggly path
of 9 steps, and a big "?" on one far tile. Never 12, no choice row, no colors.

## Title + thumb-hook candidates
1. `Bug on a 5×5 Grid, 9 Steps: Which Squares? | AMC 8 Parity` (57) + "Could It Land Here?"  ← picked
2. `A Bug Takes 9 Steps: How Many End Squares? | AMC 8 Parity` (57) + "Where Now?"
3. `5×5 Grid, Exactly 9 Steps: Where Can It Land? | AMC 8 Parity` (60) + "Which Tiles?"
4. `9 Steps From the Corner: Where Can the Bug Be? | AMC 8 Parity` (61, too long)
5. `Corner Bug, 9 Steps, 5×5 Grid | AMC 8 Parity Puzzle` (51) + "Count the Ends"
Pick 1 over 2: it puts both numbers from the problem (5×5, 9) up front, which is what "bug 5x5 grid 9 steps" searches type.
Query test: "AMC 8 parity grid problem", "bug on grid after 9 steps", "checkerboard coloring AMC 8" → title + description line 3.
