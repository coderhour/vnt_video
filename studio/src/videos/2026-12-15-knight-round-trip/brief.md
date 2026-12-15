# Build brief: 2026-12-15-knight-round-trip

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c1-991` (difficulty 5, app-first). Answer **24**
(choice D, index 3). Variant (3×7 board, same rules) answer **20**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-29-knight-five-hops`** (AMC 8, knight on 8×8, color flips after 5 moves; its variant is a 7×7 board
with 25/24 colors). Different problem, same coloring idea: keep visuals different. That video used a dark/light chessboard;
here the board is **green `#0cc281` / purple `#7b61ff` tint** (pale fills, e.g. green 22 % / purple 22 % on white), a
knight chess-piece glyph (♞ or a simple SVG) in text color `#333333`, and loops drawn as polylines through cell centers.

Bank prompt (verbatim on the question card): "A knight moves on a \(5\times 5\) board. It starts on some square, never
lands on a square twice, and finally returns to its starting square. What is the largest number of different squares it
can visit?" Choices (in this order): (A) 12, (B) 16, (C) 20, (D) 24, (E) 25. The bank has no figure: draw the board.

Hook pattern: **surprise claim** (assigned). Line 1 states a TRUE fact (an open knight's tour of all 25 squares exists,
verify.py finds it). It doesn't rule out a choice or name the method; it actually sets up the 25 lure, which the question
then breaks with "returns to its starting square".

## Board geometry
Squares are named (r, c): r = row from the TOP (0–4), c = column from the LEFT (0–4). Green = r + c even (all corners
green, center green): 13 green, 12 purple.
- **Big board** (intro, question, asked, try1): cell 120 px, top-left (700, 140) → cell center
  x = 760 + 120c, y = 200 + 120r. (In question/asked, shrink to cell 96 px, top-left (120, 200), so the card fits right.)
- **Solution board** (sol1, sol2, traps): cell 110 px, top-left (140, 150) → center x = 195 + 110c, y = 205 + 110r.
  Text/equations in the right panel x ≥ 760.
- Plain grid: thin `#333333` 3 px lines, white cells, until sol1-paint L1 paints the colors. Keep the colors after that.
- A loop/tour is a polyline through cell centers, 8 px, round joins, drawn hop by hop (each hop ~0.25 s, a small dot at
  each visited center). Never draw a hop that isn't a knight move (all listed paths below are verified).

## Global rules
- Full question card AND the choice row (12, 16, 20, 24, 25) on screen by ~8 s: put the whole card with the choice row
  in at the start of `question` (L1 "Hi, I'm Vantee."); then highlight as read.
- Never show 24 as an answer (no ✓ on the 24 chip, no "24" counter, no "12 + 12 = 24", no hop numbers past 23 on the
  loop) before sol1-build L6. The bound line sol1-pairs L3 shows only "≤ 12 purple", "≤ 12 green".
- The loop in sol1-build is drawn WITHOUT a running count. The `12 + 12` row appears on L5, `= 24` only on L6.
- Never show the variant's answer 20, "10 + 10", or the 11/10 color counts before variant-answer. The variant and try2
  cards show only the 3×7 board and the question (no choices).
- Pre-pause scenes (intro → try1): no colors on the board, no "odd/even", no 12/13 counts.
- Shown == said: numbers listed per line are the new numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px; use `1/2`-style or `\dfrac`, never
  `\tfrac`. No chained equations (one `=` per row unless all sides are true together).
- Answer reveals (sol1-build L6, variant-answer L4): chime at the END of the line, the one strong motion beat.
- Trap cards error red `#ef4343`; correct answer success `#21c45d`.
- Not to scale concern: it's a square grid, no lengths, so there is no off-scale issue.

## Paths (all checked in verify.py)
- **Hook tour** (open, 25 squares, starts bottom-left):
  (4,0) (3,2) (4,4) (2,3) (0,4) (1,2) (0,0) (2,1) (3,3) (1,4) (0,2) (1,0) (3,1) (4,3) (2,4) (0,3) (1,1) (3,0) (4,2) (3,4)
  (1,3) (0,1) (2,2) (4,1) (2,0). Ends at (2,0), which is NOT a knight hop from (4,0).
- **The 24-loop** (`LOOP`, starts bottom-left, skips the top-right corner (0,4)):
  (4,0) (2,1) (0,0) (1,2) (2,4) (4,3) (3,1) (1,0) (2,2) (0,3) (1,1) (3,0) (4,2) (3,4) (1,3) (0,1) (2,0) (4,1) (3,3)
  (1,4) (0,2) (2,3) (4,4) (3,2) → back to (4,0).
- **Variant loop** on 3×7 (r 0–2 top→bottom, c 0–6), skips (1,1):
  (0,0) (1,2) (2,0) (0,1) (1,3) (2,5) (0,6) (1,4) (2,6) (0,5) (2,4) (1,6) (0,4) (2,3) (1,5) (0,3) (2,2) (1,0) (0,2)
  (2,1) → back to (0,0). 3×7 board: cell 110 px, top-left (575, 300).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: big plain board with the knight on (4,0) and a name tag "Greta's knight". During the line the knight runs the
**hook tour** fast (all 25 hops in ~4 s), leaving the path and a small hop number in each cell (1–25; these are tour
order, not the answer; 25 is spoken). A "25 squares, no repeats" pill at the end. Numbers: 25.

### question, 5 lines
Board shrinks left (cell 96). Question card at right (x ≥ 700) with the verbatim prompt + choice chips row (A–E) in from L1.
Clear the hook tour's path/numbers on L1 (board plain again, knight on a square).
- L2: highlight "5 × 5 board". L3: highlight "never lands on a square twice" and "returns to its starting square"
  (a small curved "home" arrow icon on the board, no path). L4: highlight "largest number of different squares".
- L5: choice chips pulse one by one as read: 12, 16, 20, 24, 25.

### asked, 2 lines
- L1: on the board, the knight at center (2,2) shows ONE L hop as an arrow: 2 cells right, then 1 down → (3,4), with
  tick labels "2" and "1". Numbers: 2, 1.
- L2: a dashed closed loop icon in the right panel, with "loop: count its squares" (no number). No new numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the question card + choices still visible, calm.

### sol1-paint (chapter "Solution 1: paint two colors"), 5 lines
Solution board.
- L1: paint the checkerboard, cell by cell in a quick wave from (0,0): green where r + c even, purple otherwise.
- L2: the four corners pulse; count badges "13 green" and "12 purple" in the right panel. Numbers: 4, 13, 12.
- L3: knight on (2,2); its 8 hop arrows fan out to (0,1) (0,3) (1,0) (1,4) (3,0) (3,4) (4,1) (4,3), each target purple,
  ring-highlighted; "8 hops → all purple". Numbers: 8.
- L4: zoom a corner of the board: from (2,2) to (3,4) split into three unit steps (right, right, down), the color under
  the token switching each step: green → purple → green → purple. Label "3 steps". Numbers: 3.
- L5: row "3 switches: odd → every hop flips the color". Numbers: 3.

### sol1-pairs, 3 lines
- L1: a small sample loop strip in the right panel: chips G P G P G P… with arrows, each G bracketed with the P after it.
- L2: row "green = purple" inside the loop.
- L3: rows "purple ≤ 12" and "green ≤ 12" (NOT their sum). Numbers: 12, 12.

### sol1-build, 6 lines
- L1: question pill "All 12 purple?". Numbers: 12.
- L2: knight on (4,0); draw the **24-loop** hop by hop through (3,2) (last before home), no counter. Hop speed so the
  drawing ends near the end of L2 (23 hops).
- L3: the closing hop (3,2) → (4,0) in green `#21c45d`, a small "home!" pop.
- L4: the skipped cell (0,4) gets a dashed outline and tag "skipped: a green corner".
- L5: row `12 + 12` (purple 12 in purple, green 12 in green). Numbers: 12, 12.
- L6: `= 24` appears; the 24 chip gets a green ✓ (strong beat, chime at end). Numbers: 24.

### sol2 (chapter "Solution 2: add row and column"), 7 lines
Solution board in plain (uncolored, light grey) style, with row labels 1–5 bottom → top on the left and column labels
1–5 left → right underneath.
- L1: labels appear. Numbers: 1, 5.
- L2: the bottom-left cell shows `1 + 1 = 2`. Numbers: 1, 2.
- L3: knight at the center (2,2); 8 arrows, each target labelled with the change only: (0,1) +1, (0,3) +3, (1,0) −1,
  (1,4) +3, (3,0) −3, (3,4) +1, (4,1) −3, (4,3) −1 (verified). Then badge "odd" and a strip `even → odd → even → odd`.
  Numbers: 1, 3.
- L4: a home icon; row "back home: same sum → even number of hops".
- L5: row "loop: hops = squares → even number of squares".
- L6: row `25` with a red "odd" tag; then `24` with a green "even ✓" and a mini thumbnail of the 24-loop. Numbers: 25, 24.
- L7: "When to use it" pill: "fast ceiling: a knight loop never has an odd number of squares".

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; the voiced card at full opacity, the others dimmed.
- L1–L2 (25): replay the hook tour thumbnail; on L2 a red dashed arrow from (2,0) to (4,0) with a ✗ ("not a knight hop"),
  then "loop → even size". Numbers: 25.
- L3–L4 (12): colored board with only the 12 purple cells lit; L4 each purple gets a green partner (pair links), tag
  "twice as long" (no product shown). Numbers: 12.
- L5–L6 (16): outer ring of 16 cells outlined in red; L6 the corner (4,0)'s two hops to (2,1) and (3,2) highlighted,
  both landing inside the ring, ✗ on the ring. Numbers: 16.
- L7 (20): the verified 20-loop (r,c): (0,0) (1,2) (2,4) (3,2) (4,4) (2,3) (3,1) (4,3) (2,2) (0,3) (1,1) (3,0) (4,2)
  (3,4) (1,3) (0,1) (2,0) (4,1) (3,3) (2,1) drawn small, tag "20 squares"; beside it the 24-loop tag "24 squares",
  larger. Numbers: 20, 24.

### variant (chapter "Your turn: a three by seven board"), 2 lines
Plain 3×7 board (no colors), knight on (0,0). L1: "3 tall × 7 wide" labels. L2: "never land twice · end back home ·
most squares?" Numbers: 3, 7.

### try2 (pause, hold 5)
PauseCard over the variant board. Countdown 5.

### variant-answer (chapter "Three by seven: the answer"), 4 lines
- L1: paint the 3×7 board green/purple (corners green); badges "11" and "10". Numbers: 11, 10.
- L2: rows "purple ≤ 10", "green ≤ 10". Numbers: 10.
- L3: draw the variant loop hop by hop, no counter; skipped (1,1) dashed.
- L4: badge `10 + 10 = 20`, green, chime at end. Numbers: 20.

### recap (chapter "Recap"), 3 lines
- L1: card "Every hop flips the color → a loop is half one color, half the other." (no numbers)
- L2: card "The scarcer color caps the loop. Then build a loop that reaches the cap."
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy looping!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Close the Loop?"**. Figure: the green/purple 5×5 board big with the knight on
(4,0) and a partial loop (first ~8 hops of the 24-loop) ending in a dashed "?" arrow. Never 24, no choice row, no count.

## Title / thumb candidates
1. "5×5 Knight Round Trip: Most Squares? | AMC 10 Logic" / "Close the Loop?" ← picked (51 chars; "5×5" and "Knight"
   are the search words, the thumb promises the same puzzle in other words)
2. "Knight Loop on a 5×5 Board: Most Squares? | AMC 10 Logic" / "Round Trip Only?" (runner-up: "Loop" would clash with the best thumb)
3. "Greta's Knight Must Come Home: Longest Trip? | AMC 10 Logic" / "Every Square?"
4. "A Knight Must Hop Back Home: Most Squares? | AMC 10 Logic" / "Can It Close?"
5. "Knight on a 5×5 Board, Round Trip Only | AMC 10 Logic" / "How Far Around?"

## TTS notes
- "five by five", "three by seven": keep. "side-by-side": if the hyphens trip `--check`, write "side by side".
- "Hi, I'm Vantee." is the shared name line.
