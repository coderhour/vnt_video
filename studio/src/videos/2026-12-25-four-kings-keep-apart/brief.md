# Builder brief: 2026-12-25-four-kings-keep-apart

Question `amc_practice_amc10_mock_test_template:c4-059` (AMC 10, level 4, no figure in the bank). Exact on-screen text:
"In how many ways can 4 identical kings be placed on different squares of a 4×4 board so that no two of the kings are on squares that touch, even at a corner?"
Choices A 63, B 72, C 77, **D 79** (correct_index 3), E 81. Answer **79 (D)**. Variant (2×6 board, 3 kings): **32**.
Core trick: one king per 2×2 quarter; 3×3 column plans × 3×3 row plans = 81, minus the 2 placements that clash at the center.
`verify.py` asserts every number and example placement below. 59 lines (limit 60: don't add any). `caption_digits` + `captions` map: when rewording a line, update its map key too.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the chapter lines from tts.py.
Hook pattern: **surprise**, as assigned (true and checked: 5 kings never fit). Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="Keep that pencil moving!" />`.
Duplicate check: none. Relatives: `2026-12-22-rooks-dodge-the-x`, `2026-12-25-three-squares-one-color` (rows/columns, not touching).

Title: "Can You Keep 4 Kings From Touching? | AMC 10 Counting" (53). Thumb hook: **"Room for Five?"** ("Five?" in red).
Pairs considered: (1) chosen; (2) "4 Kings, 16 Squares, None Touching | AMC 10 Counting" / "Room for Five?" (reads flatter, asks nothing);
(3) "79 or 81? Four Kings on a Tiny Board | AMC 10 Counting" / "Any Clash?" (narrows the choices to two); (4) "It Looks Easy: 4 Kings on a 4×4 Board | AMC 10 Counting" / "No Touching!" (vague promise);
(5) "Count the Kings One Quarter at a Time | AMC 10 Counting" / "Split It?" (gives away the method).
(1) beat (2): it is a challenge that states the rule in plain words, and the thumb adds a second question instead of repeating it.

## Global rules
- Never show 79 as a result, or mark D, before `sol1-total` L1 (exception: the plain choices row in `question` / `try1`). Never show 32 before `var-sol` L5.
- Never show the quarter lines, or a king-per-quarter hint, before `sol1-quarters` L0; the plain board has only its normal grid lines. No block lines on the variant board before `var-sol` L0.
- Don't show 81 (outside the choices row) before `sol2-rows` L2. In `sol1-mixed`, no 17 before L4; no hint of the center clash before L3.
- Kings are identical: all the same purple `#7b61ff` round token with a white crown drawn as an SVG path (not a font glyph). Never number or colour them differently.
- A clash = both tokens get a red `#ef4343` ring and a red dot where the squares meet. A clashing pair appears only while the voice talks about it; everywhere else the board shows a legal placement.
- Kings move square to square with a pop or hop, never sliding through or resting on an illegal spot. Undecided kings = dashed grey ring in the quarter, never a token.
- Row and column labels (1..4) from `sol1-columns` L0 through the end of Solution 1; Solution 2 uses inside/outside tints instead.
- Maths >= 48 px, main rows >= 60 px, stage above y = 860, rows end before x = 1880. Lines are 0-based, as in `at()`.
- Colours: squares `#f3ecdc` / `#dfe6ee`; middle lines thick `#333333`; allowed glow green `#0cc281` 30%; blocked red 15%.

## The board
4×4, cell 150, left 170, top 190: x 170..770, y 190..790. Row 1 is the TOP row, column 1 the LEFT column.
Square (r, c): centre (170 + 150(c − 0.5), 190 + 150(r − 0.5)). Middle lines x = 470 and y = 490; center point (470, 490). Column labels at y = 160, row labels at x = 135.
Quarters: top left = rows 1–2, columns 1–2; top right = rows 1–2, columns 3–4; bottom left = rows 3–4, columns 1–2; bottom right = rows 3–4, columns 3–4.
Right panel for maths: x 880..1860.

## Scenes
**intro** (from frame 0): plain board with kings on (1, 2), (2, 4), (3, 1), (4, 3), a legal placement. L0: a dashed fifth king hovers over an empty square, (2, 2), gets a red ring because it touches (1, 2) and (3, 1), then leaves. L1: "4 kings: how many ways?" on the right.

**question**: the whole question card is on the right panel from L0 (both halves of the sentence at once). L0 pulse the 4 kings and the 4×4 outline. L1 highlight "touch, even at a corner"; a small inset of two squares meeting at a corner with a red dot. L2 choices row 63, 72, 77, 79, 81, all neutral. L3 name line: no change.

**asked**: L0 one king alone on (2, 2); its 8 neighbors shade red, sides first, then the 4 diagonal ones. L1 back to the intro placement; two kings trade places, tag "same way".

**try1**: board (empty) + question + choices + `<Countdown seconds={5}>`.

**sol1-quarters** (chapter): empty board. L0 the two middle lines draw in. L1 the top left quarter zooms gently; its six square pairs flash one after another, each with a touch mark (4 along a side, 2 at a corner); tag "at most 1". L2 a dashed ring in each quarter, `4 kings, 4 quarters → 1 each`; then a dashed fifth ring with "?" outside the board, fading out.

**sol1-columns**: labels on. The bottom half dims. L0 two dashed rings in the top half. L1 columns 2 and 3 of the top half tint red, touching sides marked. L2 a list of three small 2×4 strips on the right with the two columns shaded over both rows: `1 & 3`, `1 & 4`, `2 & 4`, each on its words. L3 the same list gets the tag "top or bottom"; then an empty case table: `case | top rows | top ways × bottom ways | total`, four rows.

**sol1-high** (case 1): L0 top kings on (1, 1), (1, 3); they step through the three column pairs; `3` in the table. L1 row 2 tints as an empty gap between the halves. L2 bottom rings; both bottom rows glow; `3 column pairs`, `2 rows`, `2 rows`. L3 `3 × 2 × 2 = 12`, then `3 × 12 = 36`; show the example (1, 1), (1, 3), (3, 2), (4, 4).

**sol1-low** (case 2): L0 top kings on (2, 1), (2, 3); `3`. L1 row 3 tints red, with touch marks up to both top kings; row 4 glows. L2 bottom kings on (4, 2), (4, 4); `3 × 3 = 9`.

**sol1-mixed** (case 3): L0 top kings on (1, 1) and (2, 4), stepping through the three column pairs; `3`. L1 bottom right quarter: row 3 red, row 4 green; bottom left quarter: both rows green. L2 `3 × 2 = 6`, `3 × 6 = 18`; board example (1, 1), (2, 4), (3, 2), (4, 4).
L3 (strong beat) the top right king hops to (2, 3), next to (3, 2): red rings and a red dot at the center point (470, 490). L4 show why the others are forced: from (2, 3), column 2 is red in the top left quarter and row 2 is red too (it touches (3, 2)), so only (1, 1) is left; the same way only (4, 4) is left; `18 − 1 = 17`.

**sol1-total**: L0 the board flips left to right (mirror axis x = 470): example (1, 4), (2, 1), (3, 3), (4, 1); case 4 row `17`. L1 the totals add term by term, `36 + 9 + 17 + 17 = 79`; `= 79` lands on the word; Answer badge "79 (D)", chime at the END of the line.

**sol2-idea** (chapter): clean board, middle lines on, labels off. L0 one king in the top left quarter; arrows "column?" and "row?". L1 columns 2, 3 and then rows 2, 3 tint purple as INSIDE; columns 1, 4 and rows 1, 4 grey as OUTSIDE. L2 only the top half: columns 2 and 3 red, two dashed rings, tag "both inside = touch".

**sol2-columns**: L0 four mini strips out/out, out/in, in/out, in/in; in/in struck; `2 × 2 − 1 = 3`. L1 the bottom half, the same `3`; `3 × 3 = 9`, tag "column plans".

**sol2-rows**: L0 the whole idea turns a quarter turn: left half only, rows 2 and 3 red. L1 `3` for the left pair, `3` for the right pair, `3 × 3 = 9`, tag "row plans". L2 one column plan card and one row plan card combine into a king placement (columns 1, 3 on top and 2, 4 below + rows 1, 1 on top and 3, 4 below gives (1, 1), (1, 3), (3, 2), (4, 4)); `9 × 9 = 81`.

**sol2-center**: L0 check list: "side by side ✓", "up and down ✓", "diagonal ?". L1 the center point pulses; the two diagonal quarter pairs outline in turn. L2 clash (2, 3), (3, 2) with the others at (1, 1), (4, 4); label "bad placement 1". L3 clash (2, 2), (3, 3) with the others at (1, 4), (4, 1); label "bad placement 2"; `81 − 2 = 79`, green check, chime at the END of the line. L4 two tags: "one piece per block" and "check the corners".

**traps** (chapter): one red card at a time beside the board.
L0 E: `9 × 9 = 81`, the two bad placements as mini boards with red dots. L1 C: `81 − 2 × 2 = 77`; each mini board tagged "counted twice". L2 B: `(9 − 1) × 9 = 8 × 9 = 72`. L3 A: `(9 − 2) × 9 = 7 × 9 = 63`. L4 a 9 × 9 block of 81 small dots (column plans × row plans), exactly 2 dots red; no row of dots is struck.
B and A stories are ours, not the bank's: keep the wording "you'd get it by…".

**variant** (chapter): 2×6 board, cell 120, left 150, top 330 (x 150..870, y 330..570), empty. L0 mark "2 rows × 6 columns". L1 three king tokens wait above the board; rule chip "no touching, even at a corner". **try2**: same card + Countdown 5.

**var-sol**: L0 block lines at x = 390 and x = 630, a dashed ring in each block. L1 left/right columns tagged L and R; blocks 1 and 2 with R then L (columns 2 and 3) flash red. L2 an arrow R → R → R. L3 four plan rows, one per word: `L L L`, `L L R`, `L R R`, `R R R`; `4`. L4 a king hops between row 1 and row 2 of its own column; `2 × 2 × 2 = 8`. Legal examples: (1, 1), (2, 4), (1, 6) and (2, 1), (1, 3), (2, 6). L5 `4 × 8 = 32`, chime at the END of the line.

**recap** (chapter): L0 three icons on their words: a board cut into quarters, "columns × rows", the center point ringed. L1 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Room for Five?" at 96 px, "Five?" in red. Figure: the 4×4 board, big, with four purple kings on (1, 2), (2, 4), (3, 1), (4, 3) and one dashed grey king with "?" beside the board. No quarter lines, no red marks, no numbers, no choices.
