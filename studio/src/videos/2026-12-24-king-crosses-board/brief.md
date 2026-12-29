# Build brief: 2026-12-24-king-crosses-board
AMC 8-style (Level 4), app-first. Question `amc_practice_amc8_mock_test_template:c2-567`. Answer **63** (fourth choice, index 3).
Variant (board 5 wide, 3 tall) answer **41**. NEAR: no parent; every scene is new. The bank has no figure. `narration.json` + `verify.py` are the contract.
Lines are 1-based within a scene. Stage above y = 860. Numbers at least 48 px.

Prompt (verbatim): "A king starts in the bottom-left square of a \(4\) by \(4\) board. Each move takes it one square right, one square up, or one square diagonally up and to the right. In how many ways can it reach the top-right square?"
Choices in order: 20, 27, 48, 63, 64.

## Figure
4 by 4 board, squares 150 px, light checkerboard (bottom-left dark), a simple king piece in the bottom-left SQUARE (it moves square to square, not along grid lines), a star in the top-right square.
Moves: right green #0cc281, up purple #7b61ff, diagonal amber #f5a524. No measuring is involved, so there is no off-scale concern.
Counts (rows from the bottom): 1 1 1 1 / 1 3 5 7 / 1 5 13 25 / 1 7 25 63.

## Must not appear early
- Before the pause: no numbers in squares, no full trip counter.
- 63 or a tick before sol1-fill L8 (L7 shows "25 + 25 + 13" with no result). 41 only at variant-answer L6 (L5 shows "25 + 9 + 7" with no result).

## Scenes
- intro: king on the board, one trip hops square by square (right, diagonal, up, diagonal = 4 moves), then fades.
- question: prompt card left, board right. L2 king's square pulses. L3 three arrows from the king, one per move as said. L4 star pulses. L5 choices light in turn.
- asked: two trips as move chips: "right, up, diagonal, diagonal" and "up, right, diagonal, diagonal"; both end on the star; tag "different trips".
- try1: pause card, 5 s countdown, question still visible.
- sol1-edges: L2 a 1 in the start square. L3 1s along the bottom row, one hop each. L4 1s up the left column.
- sol1-fill: L1 the square at column 2, row 2 glows with three arrows coming in: left, below, diagonal (below left). L2 tag "add the three". L3 row 2: 3, 5, 7, each with its three neighbors glowing. L4 row 3: 5, then 13. L5 25.
  L6 long diagonal drawn, the right column's 1, 7, 25 copied onto the top row. L7 last square's three neighbors glow, row "25 + 25 + 13". L8 63 lands on the star square, tick; chime at line end.
- sol2: board small at left, table at right (diagonal moves: 0, 1, 2, 3). L2 six chips, 3 right and 3 up. L3 six spots, three filled with "right"; row "6 × 5 × 4 ÷ 6 = 20", tag "same 3 spots, 6 orders" on the ÷ 6. L4 chips: diagonal, right, right, up, up. L5 row "4 × 3 ÷ 2 = 6" and the six orders of 2 rights and 2 ups listed. L6 the diagonal chip slides through the five spots around the four moves, row "5 × 6 = 30". L7 row "4 × 3 = 12". L8 row "1", the straight diagonal trip on the board. L9 "20 + 30 + 12 + 1 = 63". L10 "When to use it" pill.
- traps, one red card each: L1 (20) diagonal arrow crossed out. L2-3 (27) "3 × 3 × 3 = 27"; a 3-move trip and a 6-move trip side by side, then the king on the right edge with only "up" left. L4 (64) "4 × 4 × 4 = 64". L5 "odd + odd + odd = odd". L6 the filled board with every number tagged odd; 48 crossed out, then 64.
- variant / try2: board 5 wide, 3 tall, king and star, no numbers in squares.
- variant-answer: rows from the bottom 1 1 1 1 1 / 1 3 5 7 9 / 1 5 13 25 41, filled as said. L5 row "25 + 9 + 7". L6 big 41.
- recap: L1 one square with its three arrows; SignOff "See you next time!".

## Traps, one line each
20 = right and up only; 27 = three choices, three times; 64 = 4 × 4 × 4 guessed from the board; 48 = no natural slip, ruled out because every count is odd.

## Thumb
Chip "AMC 8 Practice", hook "Count the Trips" (last word red). Figure: the board, king bottom-left with its three arrows, "?" in the top-right square (no star: the two blurred together at phone size). No numbers in squares.

## As built (where it differs from the plan above)
- Once numbers go on the board, king and star shrink into the corners of their squares, so 1 and 63 can sit in the middle.
- intro: the trail stays; "How many different trips?" lands on its words. question: the three moves also get a legend (tile + word).
- asked: trip tiles under the choices, the king walks trip 1, then trip 2, on the board.
- sol1-fill: each sum is one row on the right (left + below + diagonal, in the arrow colors); L6 mirror line is broken around the numbers, the right column's numbers slide onto the top row.
- sol2 L5-L6: "4 × 3 ÷ 2 = 6 orders" stays up until "5 × 6 = 30" replaces it. The diagonal steps through the five spots at fixed offsets 13, 37, 55, 73, 91 (at least 18 frames each): spot 1 is up for "before", spot 3 lands on "between", spot 5 about 11 frames after "after".
- sol2: "= 20", "= 30", "= 12" stay 70 frames, into the next line. The five tiles of L4 stay until "six orders".
- asked: the question card keeps its marks, so the text breaks exactly as in the question scene.
- traps: one card and one highlighted choice at a time; "odd + odd + odd = odd" stays up through the last line, where 48 then 64 are struck out.
- recap L2: an 8 by 8 chessboard until "See you", then the SignOff.
- Captions use no-break spaces and word joiners in maths phrases and "bottom-left" / "top-right".
