# Builder brief: 2026-12-25-three-squares-one-color

Question `amc_practice_amc10_counting_template:c5-074` (AMC 10, level 4): Three squares of an 8×8 chessboard are chosen so that no two are in the same row or the same column, and all three are the same color. How many such choices are there?
Choices A 1248, B 2496, **C 4992** (correct_index 2), D 9408, E 18816. Answer **4992 (C)**. Variant (6×6 board): **672**.
Core trick: one color = two parity teams (odd row & odd column, even row & even column) that never share a row or column; shuffled, a color is two 4×4 blocks.
`verify.py` asserts every number and every example square below. 58 lines, about 6:30; `caption_digits` + `captions` map (leave both when rewording, and update the map key).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the chapter lines from tts.py.
Hook pattern: **trap-first**, as assigned. Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="Try it without me!" />`.
Duplicate check: none. Relatives: `2026-12-15-three-rooks-off-diagonal` (5×5, no color rule), `2026-12-24-chessboard-color-tie` (rectangles).

Title: "3 Chessboard Squares, All One Color | AMC 10 Counting" (53). Thumb hook: **"Half the Picks?"** ("Picks?" in red `#ef4343`; a plain question, so it doesn't rule out the trap).
Pairs considered: (1) chosen; (2) "3 Squares, One Color, No Shared Row | AMC 10 Counting" / "Not 9408!" (no "chessboard", the main search word, and 9408 means nothing yet);
(3) "Shuffle a Chessboard to Count It | AMC 10 Counting" / "4992?" (gives away method and answer); (4) "Half the Picks Match? Nope! | AMC 10 Counting" / "Same Color?" (match what?);
(5) "Odd Rows vs Even Rows on a Chessboard | AMC 10 Counting" / "Two Teams" (gives away the idea).
(1) beat (2): it says the puzzle in searchable words, and the thumb asks its own question without repeating any of them.

## Global rules
- Never show 4992 as a result before `sol1-answer` L1, nor mark C as correct (exceptions: the plain choices row in `question` / `try1`).
- Never show teams, odd/even marks or tints before `sol1-teams`. Never show the shuffled board before `sol2-shuffle` L0.
- Never show 468 before `sol1-other` L2; 1248 / 2496 (outside the choices row) before `sol2-total`; 672, 40, 72, 112 as variant results before their `var-sol` lines. (72 also appears in `sol2-two`: a different count, so don't link them.)
- Chosen squares are round tokens, not rooks; the question is about squares. A chosen square closes its row and column.
- Colors: light squares `#f3ecdc`, dark squares `#8a9bb0`. Team Odd = purple `#7b61ff`, Team Even = green `#0cc281` (tint about 45% on the square itself, so its light/dark base still shows, plus a small dot; dark teams use the same two hues with a hatch). Closed squares: grey at 25%, thin red line through the row and column. Wrong `#ef4343`, correct `#21c45d`.
- Maths >= 48 px, main rows >= 60 px, stage above y = 860, rows end before x = 1880. Lines below are 0-based, as in `at()`.
- Open squares glow as a set with ONE counter; don't pop them in one by one.

## The board
8×8, cell 80, left 150, top 180, so x 150..790, y 180..820. Row 1 is the TOP row, column 1 the LEFT column, and (1, 1) top-left is LIGHT.
Square (r, c): centre (150 + 80(c − 0.5), 180 + 80(r − 0.5)); light when r + c is even. Column numbers at y = 155, row numbers at x = 122 (32 px labels; odd ones purple, even ones green, from `sol1-teams` L1).
Right panel for maths: x 880..1860. All example triples are checked in verify.py.

## Scenes
**intro** (from frame 0): full board, no row/column numbers, tokens already on (3, 5), (8, 2), (5, 7), all light, no shared row or column. Right: big `½ ?` on L0; L1 red cross on it. No 9408 yet.

**question**: question text in the right panel from L0; on "same row or the same column" thin lines run through the three tokens' rows and columns. L1 the tokens pulse on "same color". L2 choices row (1248, 2496, 4992, 9408, 18816) under the text, all neutral. L3 name line: no change.

**asked**: L0 chip "3 different rows, 3 different columns". L1 chip "all light OR all dark"; one token slides from (5, 7) onto a dark neighbor (5, 6) with a small red cross and steps back. L2 chip "order doesn't matter"; the tokens swap places among the same three squares.

**try1**: board + question + choices + `<Countdown seconds={5}>`.

**sol1-teams** (chapter): clean board. L0 numbers 1..8 appear along the top and the left. L1 a token starts on (1, 1), steps right to (1, 2), "flip", then down to (2, 2), "flip"; tags "odd, odd" on (1, 1) and "even, even" on (2, 2), both light.
L2 the 16 Team Odd squares tint purple; row `4 × 4 = 16`, label "Team Odd: odd row, odd column". L3 the 16 Team Even squares tint green, `16`, "Team Even: even row, even column".
L4 (key beat) rows 1, 3, 5, 7 sweep purple and rows 2, 4, 6, 8 sweep green, then the columns; badge "never share a row or a column".

**sol1-first**: running row in the panel: `1st pick: 64`. L0 token on (3, 5). L1 row 3 and column 5 close; the nine open Team Odd squares glow: rows 1, 5, 7 × columns 1, 3, 7; `3 × 3 = 9`. L2 the 16 Team Even squares glow, `16`; the red lines cross no green square.

**sol1-same**: branch card "2nd pick: same team". L0 `9 ways`; token on (7, 1); row 7 and column 1 close; the four left are rows 1, 5 × columns 3, 7; `2 × 2 = 4`. L1 green 16 glow, `4 + 16 = 20`. L2 `9 × 20 = 180`.

**sol1-other**: the second token lifts off (7, 1), its lines clear. Branch card "2nd pick: other team". L0 `16 ways`; token on (6, 2); row 6 and column 2 close. L1 nine purple (rows 1, 5, 7 × columns 1, 3, 7) and nine green (rows 2, 4, 8 × columns 4, 6, 8) glow; `9 + 9 = 18`; then `16 × 18 = 288`. L2 `180 + 288 = 468`, boxed.

**sol1-every**: L0 the first token moves to (4, 6), Team Even; the same 9 / 16 counts with colors swapped, tag "468 again". L1 tints clear, then the dark teams tint: odd row with even column (hatched purple), even row with odd column (hatched green); tags "odd, even" and "even, odd".
L2 `16` and `16`; token on (2, 3), dark; tag "468 again". L3 `64 × 468 = 29952`, tag "picks in order".

**sol1-answer**: L0 the three squares (3, 5), (7, 1), (6, 2) with labels 1, 2, 3 running through all six orders in six small cards; `3 × 2 × 1 = 6`. L1 `29952 ÷ 6 = 4992`, Answer badge "4992 (C)", chime at the END of the line.

**sol2-shuffle** (chapter, the aha beat): fresh board, light and dark only, numbers on, tokens on (3, 5), (8, 2), (5, 7). L0 whole rows slide until the order from the top is 1, 3, 5, 7, 2, 4, 6, 8; then whole columns to the same order from the left. Move rows first, then columns; row and column numbers and the tokens travel along (tokens end at position rows 2, 8, 3 and columns 3, 5, 4). Slide rows as solid strips, never mixing cells.
L1 lines through the tokens' rows and columns: still three rows, three columns. L2 the two light 4×4 blocks outline: top-left purple, bottom-right green. They meet only at the centre point (470, 500). Dark blocks top-right and bottom-left stay quiet. The shuffled board stays for all of solution 2.

**sol2-three**: labels "top block" (rows 1, 3, 5, 7) and "bottom block" (rows 2, 4, 6, 8). L0 rows 1, 3, 7 glow inside the top block, row 5 is skipped; `rows: 4`. L1 columns 1, 3, 7 glow; `columns: 4`; tokens on original (1, 3), (3, 7), (7, 1), i.e. block positions (1, 2), (2, 4), (4, 1); ghost lines step through the pairings: `3 × 2 × 1 = 6` (3 columns for the first row, 2 for the next, 1 for the last). L2 `4 × 4 × 6 = 96`.

**sol2-two**: L0 two rows and two columns of the top block glow (rows 1, 5, columns 3, 5); `(4 × 3) ÷ 2 = 6` twice. L1 tokens on original (1, 5), (5, 3), block positions (1, 3), (3, 2), then the other pairing (1, 3), (5, 5); `6 × 6 × 2 = 72`. L2 the whole bottom block glows, `16`; third token on original (4, 6), position (6, 7); `72 × 16 = 1152`.

**sol2-total**: L0 `96 + 1152 = 1248`, tag "top block has more". L1 the tokens mirror into 1 top + 2 bottom; `1248 × 2 = 2496`, tag "all light". L2 the dark blocks light up; `2496 × 2 = 4992`, check, chime at the END of the line. L3 two tags: "one pick at a time: quick", "shuffle: see every case".

**traps** (chapter): one card at a time beside a small board.
L0 E: `64 × 49 × 36 ÷ 6 = 18816` with "each pick closes a row and a column: 8 × 8, 7 × 7, 6 × 6"; board shows a mixed pick (3, 5), (8, 2), (5, 6), tag "mixed colors".
L1 D: `18816 ÷ 2 = 9408`, red cross on the ÷ 2. L2 eight coin rows HHH … TTT, only HHH and TTT green, `2 of 8`; then `4992 of 18816, about 0.27` (just over ¼). The coins are an analogy, so write "about the same idea", never "= ¼".
L3 B: `2496`, "light only", the dark half greyed. L4 A: `96 + 1152 = 1248`, two missing pieces dashed: "bottom block has more" and "dark".

**variant** (chapter): 6×6 board, cell 100, left 150, top 180 (x 150..750, y 180..780), (1, 1) light, no tints and no numbers. L0 mark "6 × 6" and "same color"; L1 mark the row/column rule. **try2**: same card + Countdown 5.

**var-sol**: numbers 1..6 and team tints appear. L0 `1st pick: 36`, teams `3 × 3 = 9`; token on (1, 3). L1 token on (5, 1), `4 ways` (open Team Odd: rows 3, 5 × columns 1, 5); left: (3, 5) alone plus the 9 green; `1 + 9 = 10`, `4 × 10 = 40`.
L2 the token moves to (4, 2), `9 ways`; left: rows 3, 5 × columns 1, 5 and rows 2, 6 × columns 4, 6; `4 + 4 = 8`, `9 × 8 = 72`. L3 `40 + 72 = 112`, `36 × 112 = 4032`. L4 `4032 ÷ 6 = 672`, chime at the END of the line.

**recap** (chapter): L0 left the normal board with the light teams tinted, right the shuffled one with its two blocks; "one color = two teams". L1 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Half the Picks?" at 96 px, "Picks?" in red. Figure: the 8×8 board, big, plain light/dark, with three bold purple tokens on (3, 5), (8, 2), (5, 7) and thin row and column lines through them. No numbers, no team tints, no blocks, no choices.
