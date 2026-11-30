# Build brief: 2026-11-29-knight-five-hops

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-874` (difficulty 5). Answer **32** (third
choice, index 2, "Choice C"). Variant (7 × 7 board, knight from a corner, exactly 7 moves) answer **24**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A chess knight starts on a corner square of an \(8 \times 8\) board. After
exactly \(5\) moves, how many different squares could it be on?"
Choices (in this order): A 16, B 31, C 32, D 63, E 64.

Hook pattern: **real-world setup** (a person + the question: "Nia's knight makes five hops from the corner. Which squares
could it end on?"). No size claim, no method, no color talk before the pause.

## The board (shared figure)
A normal chessboard, 8 × 8, drawn with plain squares (no pieces except the knight). Square (x, y): x = column 0..7 left
to right, y = row 0..7 **bottom to top**. Start = (0, 0), the **bottom-left** corner, which is **dark** (dark = x + y even,
like a real board). Far corner = (7, 7) top-right, also dark. Colors: light squares `#f3efe6`, dark squares a muted
`#b9a98f` (or a soft brand-tinted pair), so numbers written on either stay readable (≥ 48 px digits at the main board
size; main board ≈ 640 px square, 80 px cells). Knight: a simple ♞ glyph or knight silhouette in `#333333`.
No coordinates/notation (a1, h8) anywhere: the narration never uses them. Nothing is measured, so no off-scale issue.

Knight moves are drawn as L-shaped paths (two cells straight, then one to the side), stepping cell to cell, never a
diagonal glide (no invalid in-between states).

## Global rules
- Never show 32 as the answer, a ✓ on the 32 chip, "half of 64 = 32", or a "32" badge before sol1-wiggle L5. The color
  idea (dark/light flip, "light squares only") must not appear before sol1-colour (pre-pause scenes show the board in its
  normal colors only, with no highlight on light squares).
- sol1-colour L6 and sol1-wiggle L4 must not show 32 (the lead-in line never contains the answer): L4 may show "64" and
  "half are light", the number 32 appears only on L5.
- Never show the variant answer 24, "49 − 25 = 24" or "24 squares" before variant-answer L6. The variant / try2 cards show
  only the variant question (no choices). L3 shows 25 but NOT "the rest = 24"; L5 shows "49 − 25 =" with a blank.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
- Answer reveals (sol1-wiggle L5, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.

## The fewest-moves map (from verify.py; row y = 7 at the top)
```
y7: 5 4 5 4 5 4 5 6
y6: 4 3 4 3 4 5 4 5
y5: 3 4 3 4 3 4 5 4
y4: 2 3 2 3 4 3 4 5
y3: 3 2 3 2 3 4 3 4
y2: 2 1 4 3 2 3 4 5
y1: 3 4 1 2 3 4 3 4
y0: 0 3 2 3 2 3 4 5
```
(columns x = 0..7 left to right). Counts: one 0, two 1s, nine 2s, twenty 3s, twenty-one 4s, ten 5s, one 6 (far corner).
Light squares only ever hold 1, 3, 5.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the board, big, centered, knight on the bottom-left corner. On "five hops", the knight's 5-hop counter chip
"5 hops" appears; a few faint dotted L-paths fan out from the corner (2 first-move squares only, no deeper). On "Which
squares" a "?" pulses over the board. Numbers: 5.

### question, 4 lines
L1 ("Hi, I'm Vantee."): board slides left (≈ 560 px), the full prompt card appears on the right AND the five choice
chips (A 16 · B 31 · C 32 · D 63 · E 64) under it, all on screen by ~8 s.
- L2: highlight "corner square" and "8 × 8" in the prompt; the start corner glows. Numbers: 8.
- L3: highlight "exactly 5 moves" and "how many different squares". Numbers: 5.
- L4: each chip pulses as its value is read. Numbers: 16, 31, 32, 63, 64.

### asked, 2 lines
- L1: demo one L move on the board from the start: two cells up, one right (to (1, 2)), drawn as the L path. A small
  legend "2 one way + 1 to the side". Numbers: 2, 1.
- L2: a "move 1 … move 5" track of five dots; the fifth dot ringed: "count where it stands after move 5". Numbers: 5.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-colour (chapter "Solution 1: color the board"), 6 lines
- L1: the start corner gets a "dark" tag. No numbers.
- L2: zoom a 2 × 2 patch: an arrow steps right one cell (dark → light), then up one cell (light → dark). Tag "1 step =
  switch".
- L3: the L move from (0, 0) to (1, 2) split into three unit steps (up, up, right) with numbered dots 1, 2, 3 on the
  cells it passes. Numbers: 3, 2, 1.
- L4: the three cells color-chip under it: dark → light → dark → light. Row "3 switches = odd → color flips".
- L5: a five-hop track: D → L → D → L → D → L (chips), ending on a light chip with a green ring. Numbers: 5.
- L6: every dark square gets a faint grey wash (crossed out softly), the 32 light squares stay bright. No number.

### sol1-map, 4 lines
Main board (≈ 640 px), numbers written in the cells as the map fills (wave by wave, never all at once).
- L1: title "fewest moves" over the board; 0 on the start square.
- L2: the two 1s at (1, 2) and (2, 1) appear with short L arrows from the start; then the 2s, 3s, 4s, 5s, 6 fill in
  wave by wave (one wave per ~0.4 s, each wave a color step). Numbers: 2, 1, 2 (the other digits are on the board as
  digits in cells; that is the map itself).
- L3: dark squares' numbers dim; light squares' numbers stay bold: all 1, 3 or 5. Numbers: 1, 3, 5.
- L4: ring the light squares holding 5 (biggest), then ring the far corner's 6 (dark) with a small "dark" tag.
  Numbers: 5, 6.

### sol1-wiggle, 5 lines
- L1: pick the light square (1, 4), marked 3; show a 3-move path to it: (0,0)→(1,2)→(3,3)→(1,4) (each hop checked as a
  knight move). Counter "3 moves". Numbers: 3.
- L2: from (1, 4) hop to (3, 5) and straight back; counter goes 4, 5. Row "3 + 2 = 5". Numbers: 2, 3, 5.
- L3: a square marked 1 at (2, 1): "1 → 3 → 5" with two wiggles (hop (2,1)→(0,0)→(2,1), twice). Row "1 + 2 + 2 = 5".
  Then every light square on the map gets a green check, wave by wave. Numbers: 1, 3, 5.
- L4: chip "64 squares" and "half are light" (no 32 yet). Numbers: 64.
- L5: big "32" lands, the C 32 chip turns green with a ✓ (strong motion beat). Chime at line end. Numbers: 32.

### sol2 (chapter "Solution 2: spread move by move"), 7 lines
A fresh board; a move counter "after move k" and a squares count beside it. Shade the reachable set per move (it
alternates colors): sets from verify.py `after(k, 8)`.
- L2: after 1 → 2 squares ((1,2),(2,1)); after 2 → 10; after 3 → 22. Show each count as it's said. Numbers: 1, 2, 10, 3, 22.
- L3: after 4 → 31 dark squares shaded; the far corner (7, 7) flashes unshaded with tag "far corner". Numbers: 4, 31.
- L4: "move 5"; on a corner show its 2 knight moves. Numbers: 5, 2.
- L5: pick a light square next to the far corner, e.g. (6, 7) (its knight moves: (4,6), (5,5), (7,5)): arrows to those dark
  squares. Numbers: 2.
- L6: for (5, 6): knight moves include (7, 7) (unshaded) and others shaded; show "at most one is the far corner". Then
  every light square fills in green. No new numbers.
- L7: pill "When to use it: few moves, some squares may be out of reach".

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, each headed "Choice E: 64" etc. Voiced card full opacity, others dimmed.
- L1 (E, 64): whole board highlighted, then the dark half greys out with "wrong color after 5 moves". Numbers: 64, 5.
- L2 (D, 63): all but the start corner; the dark ones still grey out. Numbers: 63.
- L3–L4 (B, 31): the after-4 board (31 dark squares shaded); "4 moves → 31". L4: one more hop arrow from a dark square to
  a light one, "move 5 → light squares". Numbers L3: 31, 4. L4: 5.
- L5–L6 (A, 16): a dashed line across the middle of the board, the bottom 4 rows' light squares outlined (16).
  L6: the top-row light squares show their map 5s. Numbers L5: 16, 5. L6: 4, 16, 5.

### variant (chapter "Your turn: a seven by seven board"), 2 lines
A 7 × 7 board, knight in the bottom-left corner (dark). L1: "7 × 7"; L2: "exactly 7 moves", "How many squares?".
Numbers: 7. No choices, no hints, no colors highlighted.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Seven by seven: the answer"), 6 lines
- L1: "7 moves = odd → other color" (light). Numbers: 7.
- L2: "49 squares"; the four corners ring, all dark. Numbers: 49, 4.
- L3: dark count "25" chip; light chip shows "?" only. Numbers: 25.
- L4: 7 × 7 fewest-moves map on light squares only (values 1, 3, 5; compute with verify.py `fewest(7)`), then a
  "+2, +2" wiggle tag "→ 7". Numbers: 1, 3, 5, 7.
- L5: row "49 − 25 =" with a blank box. Numbers: 49, 25.
- L6: blank fills "24", green "24 squares" badge (chime at line end). Numbers: 24.

### recap (chapter "Recap"), 3 lines
- L1: card "Every knight move flips the color → the number of moves decides the color." No numbers.
- L2: card "Check every square of that color is in reach. Back-and-forth hops fill in extra moves." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy hopping!" />`. Sign-off line (spoken): "Set up a chessboard and
  send a knight on a five-hop trip of your own. Happy hopping!" (SignOff card only; caption shows the 5).

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Where Can It Land?"**. Figure: the chessboard big, knight on the corner, a
"5 moves" tag and faint dotted L arrows out of the corner. No numbers on squares, no color highlighting, no 32, no choices.

## Title + thumb pairs (picked #1)
1. "Chess Knight, 5 Moves: How Many Squares? | AMC 8 Parity" (55) + "Where Can It Land?"  ← picked
2. "Where Can a Knight Be After 5 Moves? | AMC 8 Parity" (51) + "Corner Start!"
3. "Knight in the Corner, 5 Hops: Where Now? | AMC 8 Parity" (55) + "How Many Squares?"
4. "A Knight Hops 5 Times: Count Its Landing Spots | AMC 8 Parity" (61, too long) + "Which Squares?"
5. "5 Knight Moves From a Corner: How Many Squares? | AMC 8 Parity" (62, too long) + "Land Where?"
#1 beat #2: it carries "chess knight", "moves" and "squares", the words a parent types (query test: "AMC 8 chess knight
problem", "knight 5 moves how many squares", "AMC 8 parity"), and the thumb hook shares no word with it.
