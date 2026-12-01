# Build brief: 2026-11-30-five-turn-paths

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c3-001` (difficulty 5). Answer **105** (choice B,
index 1). Variant (same rules, (0,0) to (6,6), exactly 5 turns) answer **50**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860.

Bank prompt (verbatim on the question card): "A path on the coordinate grid goes from \((0,0)\) to \((7,7)\) in \(14\) steps of
length \(1\), each step going right or up, and never rises above the line \(y = x\). A turn is a point where a step right is
followed by a step up, or a step up is followed by a step right. How many such paths have exactly \(5\) turns?"
Choices (A–E): A 84, B 105, C 120, D 175, E 225.

Hook pattern: **surprise** (as assigned): "Under this line, paths with five turns and paths with nine turns come out exactly
tied." True (both 105, checked in verify.py) and it doesn't give the number away. Sign-off: "Happy solving!"

## Words and colours
- "top corner" = a point where an up run ends and a right run starts (U then R). Draw top corners as filled secondary
  `#7b61ff` dots (r ~ 13 px). "Middle corner" = the 2nd right-then-up corner (the inner bottom corner): primary `#0cc281`
  ring (r ~ 16 px). Other turns (bottom corners on the x-axis and x = 7): small grey dots.
- The line y = x: dark grey `#333` 4 px, labelled "y = x" at its top end. The half-plane above it inside the grid: faint
  red `#ef4343` at ~7 % ("off limits"); no label needed after the question scene.
- Paths: 7 px rounded strokes. Good path green `#21c45d`; the "line ignored" / flipped / mixed paths purple or red as noted.
- Never show 105, a check on B, or the sum total before sol1-sum L6. Never show 50 before variant-answer L4.
- Shown == said: numbers listed per line are the NEW numbers for that line. Math >= 48 px, KaTeX rows >= 56 px, end before x ~ 1880.

## Grid figure (true scale, y up; checked not to mislead)
Main grid G7: 7x7 unit squares, cell 90 px, origin (0,0) at px (260, 820); point (x, y) -> (260 + 90x, 820 - 90y).
Top-right (7,7) = (890, 190). Lattice dots at every integer point (grey, r 5). Axis ticks 0..7 under the x-axis and left of
the y-axis (40 px labels; only "0" and "7" bold). The diagonal is a true 45-degree line (square cells), so nothing misleads.
Right panel (x 980–1880) holds cards and rows.
For full-screen sol1 scenes the grid may scale up to cell 95 px, origin (330, 820) (top-right (995, 155)), panel x >= 1060.

Example paths (all checked in verify.py; give the corner points, draw straight segments):
- **P5** (five turns, the "our path"): (0,0)→(3,0)→(3,2)→(5,2)→(5,4)→(7,4)→(7,7). Top corners (3,2), (5,4);
  middle corner (5,2); bottom turns (3,0), (7,4).
- **P9** (nine turns, intro only): (0,0)→(2,0)→(2,1)→(3,1)→(3,3)→(4,3)→(4,4)→(6,4)→(6,5)→(7,5)→(7,7). Touches the line at (3,3), (4,4).
- **Flipped** (sol2): corners (2,3), (4,5): (0,0)→(2,0)→(2,3)→(4,3)→(4,5)→(7,5)→(7,7).
- **On the line** (sol2): corners (2,2), (5,5): (0,0)→(2,0)→(2,2)→(5,2)→(5,5)→(7,5)→(7,7).
- **Mixed** (sol2, traps): corners (1,3) above, (5,4) below: (0,0)→(1,0)→(1,3)→(5,3)→(5,4)→(7,4)→(7,7).

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: two small grids side by side (cell 52 px): left origin (200, 760), right origin (1100, 760), each with the line
y = x. Left draws P5 (green), right draws P9 (purple), both self-drawing in the first ~1.5 s. Chips under them: "5 turns"
(left) and "9 turns" (right); a big "=" between the grids pops on "exactly tied". Each turn point gets a tiny pop dot as
the path draws through it (5 on the left, 9 on the right).
- L1 numbers: 5, 9. L2: the "9 turns" grid fades; a "?" chip next to "5 turns". Numbers: 5. No choices yet, no counts.

### question, 7 lines
Main grid G7 at scale ~0.75 on the left (origin ~ (200, 760)), P5 drawn faintly; prompt card on the right by L1–L2 so the
full question is up by ~8 s. The A–E choice row under the card, visible by L6.
- L1 "Hi, I'm Vantee.": prompt card slides in. No numbers.
- L2: dot at (0,0) and (7,7) pulse, labels "(0, 0)", "(7, 7)"; highlight in card. Numbers: 10 (in "AMC 10"), 0, 7.
- L3: highlight "14 steps"; a step arrow "→ / ↑" icon pair. Numbers: 14, 1.
- L4: the line y = x draws across the grid, red tint above it; highlight "never rises above". No numbers.
- L5: zoom bubble on one turn of P5: at (3,0) the right step then up step, a small "turn" tag; highlight the turn sentence.
- L6: highlight "exactly 5 turns". Numbers: 5.
- L7: choices pulse one by one as said: 84, 105, 120, 175, 225.

### asked, 2 lines
Grid G7 left, "What we know" panel right.
- L1: row "7 right steps + 7 up steps". P5 draws again in green; its 5 turn points pop with counters 1..5 (small digits
  beside each corner). Numbers: 7, 5.
- L2: a green ✓ next to P5 ("stays on or below"). Row "Goal: count 5-turn paths that never go above y = x". Numbers: 5.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible.

### sol1-runs (chapter "Solution 1: the middle corner"), 5 lines
Grid G7 big (cell 95, origin (330, 820)). Panel right.
- L1: ghost: a single up step from (0,0) to (0,1) in red, with a red flash in the off-limits zone, then it's struck out; a
  green right step (0,0)→(1,0). Row "first step: →". Numbers: none new (avoid writing "1" labels).
- L2: ghost of arriving at (7,7) from (6,7) in red (that point is above the line), then the green up step (7,6)→(7,7).
  Row "last step: ↑". Numbers: 7.
- L3: P5 draws in coloured segments: right runs green, up runs teal/blue, with run labels "R U R U R U" along it; row
  "5 turns → 6 runs". Numbers: 5, 6.
- L4: P5's two top corners (3,2) and (5,4) become purple dots with pulsing halos; a thin dashed horizontal arrow from each
  to the line shows the gap. Numbers: 2 ("two top corners"). (Do not label coordinates yet.)
- L5: rule card: "Both top corners on or below y = x". No numbers.

### sol1-middle, 6 lines
Same grid, P5 shown.
- L1: the middle corner (5,2) gets the green ring, label "middle corner". No numbers.
- L2: label "(5, 2)"; a horizontal brace from the line point (2,2) to (5,2) marked "3 steps". Numbers: 5, 2, 3.
- L3: the row y = 2 spots (2,2), (3,2), (4,2) light up as purple hollow dots, numbered under them; card "first top corner:
  3 spots". (2,2) is ON the line: show it's allowed. Numbers: 3.
- L4: column x = 5 spots (5,3), (5,4), (5,5) light up; card "second top corner: 3 spots". Numbers: 3.
- L5: step one purple marker through the 3 row spots and the 3 column spots (3x3 combos, ~0.3 s each, a short path redraw
  each time; don't pop all 9 at once), counter "×1 … ×9". Row `3 × 3 = 9`. Numbers: 3, 9.
- L6: rule card: "middle corner d steps from the line → d × d paths" with d = 3 highlighted → `3^2 = 9`. Numbers: 3, 9.

### sol1-spots, 3 lines
Grid G7, no path. Show where the middle corner can go.
- L1: a ghost ring on a line point (e.g. (4,4)) with a red ✗: "no room for the first top corner". No numbers.
- L2: bottom row y = 0 and column x = 7 fade out (grey hatched) with tags "row ≥ 1", "column ≤ 6". Numbers: 1, 6.
- L3: the 15 spots appear as green rings at (p, q), 1 ≤ q < p ≤ 6, and a counter "15". Then thin diagonal bands group
  them by distance d = p − q (parallel to y = x): d = 1 band nearest the line ... d = 5 = the single spot (6,1).
  Numbers: 15.

### sol1-sum, 6 lines
Grid stays left with the 15 spots; each band gets its d × d label written ON the spots as each line names it (48 px
digits; at cell 95 the labels fit). Right panel: a running sum table.
- L1: d = 1 band ((2,1),(3,2),(4,3),(5,4),(6,5)) labels "1" each; row `5 × 1 = 5`. Numbers: 1, 5.
- L2: d = 2 band ((3,1),(4,2),(5,3),(6,4)) labels "4"; row `4 × 4 = 16`. Numbers: 2, 4, 16.
- L3: d = 3 band ((4,1),(5,2),(6,3)) labels "9"; row `3 × 9 = 27`. Numbers: 3, 9, 27.
- L4: d = 4 ((5,1),(6,2)) labels "16"; row `2 × 16 = 32`; then d = 5 ((6,1)) label "25"; row `1 × 25 = 25`.
  Numbers: 4, 2, 16, 32, 5, 1, 25.
- L5: row `5 + 16 + 27 + 32 + 25 =` (no total yet). Numbers: 5, 16, 27, 32, 25.
- L6: `= 105` lands (strong motion beat), choice row returns, B turns green ✓. Chime at line END. Numbers: 105.

### sol2-all (chapter "Solution 2: flip the corners"), 3 lines
Grid G7 left; the line y = x shown dashed/faded ("ignored").
- L1: P5 drawn with its 2 top corners; text "ignore the line"; then everything but the 2 purple corners fades and a
  ghost redraw shows the staircase rebuilt from just those two dots. No numbers.
- L2: column ticks under the grid 1..6 and row ticks 1..6 highlighted; for P5 the columns {3, 5} and rows {2, 4} glow.
  Numbers: 1, 6 (3, 5, 2, 4 only as glowing tick labels).
- L3: rows `columns: \binom{6}{2} = 15` ("choose 2 of 6"), `rows: 15`, `15 × 15 = 225`. Numbers: 15, 225.

### sol2-flip, 9 lines
Grid G7 left (line solid again), panel right with three bins: "both on/below" (green), "both on/above" (purple),
"mixed" (red).
- L1: P5's corners (3,2),(5,4) fly across the line (mirror arcs) to (2,3),(4,5); the Flipped path redraws in purple.
  No numbers.
- L2: arrow "below ↔ above" between the green and purple bins with "same size". No numbers.
- L3: On-the-line path draws (corners (2,2),(5,5) on the line, gold); it goes into BOTH bins (a copy in each, overlap
  zone). Card `\binom{6}{2} = 15` "pick 2 points on the line". Numbers: 15.
- L4: Mixed path draws in red (corners (1,3) above, (5,4) below); it lands outside both bins. No numbers.
- L5: for the mixed path: chain `1 < 3 < 4 < 5` built from (column 1 < row 3) and (row 4 < column 5), with the four numbers
  in order. Numbers: 4 (and the chain digits as figure labels).
- L6: `\binom{6}{4} = 15`, `+ 15` (other way round), `= 30`. Numbers: 4, 6, 15, 30.
- L7: row `225 − 30 + 15 = 210`. Numbers: 225, 30, 15, 210.
- L8: row `210 ÷ 2 = 105` and "same answer!" tag. Numbers: 105.
- L9: pill "When flipping pairs up good and bad paths → count all, fix the overlap, halve". No numbers.

### traps (chapter "Common traps"), 5 lines
Red trap cards, voiced one full opacity, others dimmed.
- L1 (E, 225): `15 × 15 = 225` with "line ignored" tag; mini grid with the Mixed path in red poking above. Numbers: 225.
- L2 (C, 120): card C; Mixed path thumbnail with "forgot these 30". Numbers: 120, 30.
- L3: row `(225 + 15) ÷ 2 = 120` (red). Numbers: 225, 15, 120.
- L4 (D, 175): run strip "R U R U R U R U" (8 runs) with the 7 joints marked; tag "7 turns, not 5". Numbers: 175, 4, 8, 7.
- L5 (A, 84): `84 < 105` with "too few". Numbers: 84, 105.

### variant (chapter "Your turn: a six by six grid"), 2 lines
Grid G6 (6x6, cell 90, origin (330, 800), top-right (870, 260)) with the line y = x; a sample path (0,0)→(2,0)→(2,1)→
(4,1)→(4,3)→(6,3)→(6,6) faint. Card: "(0,0) to (6,6), never above y = x. Exactly 5 turns?" No choices.
- L1 numbers: 0, 6. L2: 5.

### try2 (pause, hold 5)
PauseCard over the variant card, countdown 5. Show nothing new.

### variant-answer (chapter "Six by six: the answer"), 5 lines
- L1: G6; 10 green spot rings at (p, q), 1 ≤ q < p ≤ 5, counter "10"; ticks 1..5 glow. Numbers: 1, 5, 10.
- L2: bands labelled 1, 4, 9, 16 on their spots (d = 1: 4 spots, d = 2: 3, d = 3: 2, d = 4: 1).
  Numbers: 4, 1, 3, 2.
- L3: row `4 + 3 × 4 + 2 × 9 + 16 =` (no total). Numbers: 4, 3, 2, 9, 16.
- L4: `= 50` badge, strong beat, chime at line end. Numbers: 50.
- L5: row `(100 − 10 + 10) ÷ 2 = 50` with small tags under 100 ("10 × 10"), "mixed", "on the line". Numbers: 100, 10, 50.

### recap (chapter "Recap"), 3 lines
- L1: card "Cut a path into runs at its turns → only top corners can poke above". Mini P5 with its two purple corners.
- L2: card "Find the corner that controls the rest → count around it (d × d)". Green middle-corner ring.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Think It's 225?"** with "225" in red `#ef4343`. Figure: grid G7 large, the
line y = x, red tint above, P5 in thick green with its 5 turn points as dots and the two top corners purple. A small
"5 turns" chip on the figure. Never 105, no choice row, no d × d labels.

## Title + thumb pairs (picked #1)
1. `5 Turns, Never Above the Diagonal | AMC 10 Counting` (51) / thumb "Think It's 225?"
2. `Grid Paths With Exactly 5 Turns | AMC 10 Counting` (49) / "Stay Under y = x?"
3. `Staircase Paths: Only 5 Turns Allowed | AMC 10 Counting` (55) / "How Many?"
4. `Count the Turns, Not the Steps | AMC 10 Counting` (48) / "Under the Line?"
5. `Exactly 5 Turns Under y = x: How Many Paths? | AMC 10 Counting` (62, too long) / "One Corner Rules"
#1 beats #2: it packs both constraints (5 turns + the diagonal) into the hook, and the thumb adds the trap (225) with no
shared words. Query test: "AMC 10 lattice path problem", "grid paths with 5 turns", "paths below the diagonal" → lattice
paths / grid path / turns / diagonal / AMC 10 appear in the title or description lines 1–3.

## meta.json
Written at `videos/2026-11-30-five-turn-paths/meta.json` (title, description with a "CHAPTERS" placeholder line,
pinned_comment, question_id, `"mp4": "pending"`). Replace "CHAPTERS" with the chapter lines from tts.py.
