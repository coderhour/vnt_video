# Builder brief: 2026-12-24-chessboard-color-tie

Question `amc_practice_amc10_counting_template:c5-065` (AMC 10, level 4). Answer **D = 896** (brute force over all 1296 rectangles). Variant: 6 across × 5 tall → **207**. `verify.py` checks every number and figure below.
Hook pattern: **real-world setup** (a picture frame landing on a chessboard). 55 lines.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Related, judged not a duplicate: `2026-11-29-even-area-rectangles` (AMC 8, even-area rectangles on 4×4). It ends in the same kind of count (all minus odd×odd), but has no colours; the idea here is WHY the colours tie (dominoes vs one leftover square). Give the "Which rectangles tie?" chapter the best visuals.

Packaging: title "How Many Chessboard Rectangles Balance? | AMC 10 Counting" (57 chars); **thumb hook "Just Half? Nope!"**.
Pairs considered: (1) chosen; (2) "Black = White: How Many Rectangles? | AMC 10 Counting" / "Do They Tie?" (no "chessboard", the main search word); (3) "Think Half the Rectangles Tie? | AMC 10 Counting" / "Not 648!" (648 means nothing before the solution); (4) "Frame a Chessboard: Do the Colors Tie? | AMC 10 Counting" / "Count Them All" (asks yes/no, not the real question); (5) "The Domino Trick for Chessboard Rectangles | AMC 10" / "Black vs White" (gives the method away).
(1) beat (3): the title carries the full search words, and the thumb still delivers the "half" trap in words anyone understands.

## Global visual language
- **Board**: 8×8, cell 84, top-left (160, 130) → x 160–832, y 130–802. Rows 1–8 top→bottom, columns 1–8 left→right. Cell is **black when r + c is odd** (top-left is white, as on a real board). Black = dark slate `#4b5563`, white = `#ffffff`, thin `#9ca3af` grid lines + border. Always keep the two colours strongly distinct; never tint cells so much that black/white is unclear.
- Rectangles = thick (8 px) outline exactly ON grid lines, no fill. Tie = green `#21c45d`; no tie = red `#ef4343`; neutral = purple `#7b61ff`. Dominoes = purple rounded outlines inset ~8 px, one per pair.
- Right panel x ≥ 900 for maths, ≥ 48 px, rows end before x ≈ 1880, everything above y ≈ 860.
- Colour tally = two chips "■ black n" / "□ white n".
- **Frame T**: rows 2–4, columns 3–6 → x 328, y 214, w 336, h 252. 6 black, 6 white (tie).
- **Frame N**: rows 5–7, columns 2–4 → x 244, y 466, w 252, h 252. 5 black, 4 white (no tie).
- **Never** show 896, or highlight D, before `sol1-odd` L4 ("Eight hundred ninety-six!"); L3 ends on "1296 − 400 = ?". The choices row appears only in question / asked / try1 / traps, with no hint on any choice.
- Never show 1296 before `sol1-all` L4 or 400 before `sol1-odd` L2 (except in the choices row). Never show 207 before `variant-answer` L4.
- Never show the "even side" rule before `rule-odd` L3; no dominoes before `rule-even` L1.
- Moving frames: jump/step from grid line to grid line; never rest off the grid.
- No statistic claims.

## Scenes (L0 = first line)
**intro**: board from frame 0, with a wooden picture-frame style border (brown `#b45309`, 14 px) already on it at T. L0: on "Do the colors inside tie?" the inside cells pulse, tally "6 and 6 ✓". L1: "Some frames tie" T goes green; "some don't" frame N appears red with tally "5 and 4 ✗"; "How many tie?" big "How many?" on the right. ≤ 8 s total.
**question**: the FULL question card is up from L0 (right panel): "A rectangle is drawn along the grid lines of an 8×8 chessboard, so it is made of whole squares. For how many such rectangles is the number of black squares inside equal to the number of white squares inside?" L1: outline T draws itself along the grid lines; "8" brackets on the top and left. L2: tally for T. L3–L4: choices A 400 · B 648 · C 784 · D 896 · E 1296 pop in as read, all in the same colour.
**asked**: L0: chip "counts when ■ = □". L1: outline steps 1×1 (row 1, col 1) → frame T → the whole board.
**try1**: pause card, `<Countdown seconds={5}>`, board + short question + choices visible.
**rule-even** (chapter): close-ups, cell ~130, centred, board hidden or small.
 L0: one black square, "1 and 0 ✗". L1: a black + a white square, "1 and 1 ✓", then the purple domino outline and the label "domino" on that word.
 L2: rectangle T enlarged (3 rows × 4 columns, top-left cell black since 2+3 is odd); side labels "3" and "4 (even)"; six horizontal dominoes draw row by row. L3: tally counts 1–1, 2–2 … 6–6 as each domino pulses, then "6 = 6 ✓" green.
 L4: same picture, the even side "4" pulses; small second example beside it: 4 rows × 3 columns with vertical dominoes (even side upright), showing that the even side may be either one.
**rule-odd**: L0: rectangle rows 5–7, columns 2–6 enlarged (3×5, top-left cell black); labels "3 (odd)", "5 (odd)". L1: six horizontal dominoes on columns 2–3 and 4–5 of all three rows, then one vertical domino on column 6 rows 5–6; the last cell, row 7 column 6 (bottom-right, black), is left with a red ring. L2: tally "7 and 7, plus 1 → 8 and 7 ✗", "off by exactly 1". L3: rule card "■ = □ exactly when at least one side is even". The one strong "aha" beat. Hold 1.
**sol1-all** (chapter): board left, maths right.
 L0: plan row "ties = all − (odd × odd)". L1: a width bar above/below the board: width 8 (1 spot), then width 7 slides through its 2 spots. L2: table "width 8 7 6 5 4 3 2 1 / spots 1 2 3 4 5 6 7 8" fills. L3: "1 + 2 + … + 8 = 36 widths", then a vertical bar and "36 heights". L4: "36 × 36 = 1296".
**sol1-odd**: L0: keep the table; ring the columns width 1, 3, 5, 7 (spots 8, 6, 4, 2) as spoken, grey the even ones. L1: "8 + 6 + 4 + 2 = 20 odd widths", "20 odd heights". L2: "20 × 20 = 400", frame N in red as the example. L3: "1296 − 400 = ?". L4: "= 896", Answer badge D, chime at the line's end. Hold 1.5.
**sol2** (chapter): board with nine upright lines numbered 0–8 above it (label x = 160 + 84i, y ≈ 95, 48 px).
 L1: lines 2 and 6 light up; bracket "6 − 2 = 4" (T's own left and right lines). L2: even lines 0, 2, 4, 6, 8 blue `#3b82f6`; odd lines 1, 3, 5, 7 orange `#f59e0b`; "even − even = even", "odd − odd = even". L3: "5 × 4 ÷ 2 = 10". L4: "4 × 3 ÷ 2 = 6", then "10 + 6 = 16 even widths" (+ small "16 even heights too": the case-two 16). L5: "even width × any height: 16 × 36 = 576". L6: "odd width × even height: 20 × 16 = 320" (20 from Solution 1). L7: "576 + 320 = 896 ✓". L8: pill "a second count = a safety check". Clear the pair-counting rows before L5 so nothing crowds.
**traps** (chapter): one card at a time, the wrong choice in red.
 L0: A: "20 × 20 = 400" + frame N ✗. L1: B: "1296 ÷ 2 = 648". L2: "tie: 1 even side is enough" beside a 2×2 mini table (width even/odd × height even/odd): 3 green cells, 1 red. Do NOT write that the table means 3/4: the cells aren't equally big. L3: C: "28 × 28 = 784". L4: "8 lines: 8 × 7 ÷ 2 = 28" struck out, then the nine lines pulse: "9 lines: 9 × 8 ÷ 2 = 36". L5: E: "36 × 36 = 1296 = ALL rectangles". Hold 1.
**variant** (chapter): 6 across × 5 tall board, cell 100, top-left (160, 180) → x 160–760, y 180–680, same colouring rule; brackets "6" on top, "5" at the left; the question on the right.
**try2**: pause card 5 s, board + question visible.
**variant-answer**: L0: "1+2+…+6 = 21 widths", "1+2+…+5 = 15 heights". L1: "21 × 15 = 315". L2: "6 + 4 + 2 = 12", "5 + 3 + 1 = 9". L3: "12 × 9 = 108", then "315 − 108 = ?". L4: "= 207" green, chime at the line's end. Hold 1.5.
**recap** (chapter): L0: left, T with its dominoes, "even side → tie"; right, the 3×5 with its leftover square ringed, "odd × odd → 1 left over". L1: "ties = all − (odd × odd)". L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook **"Just Half? Nope!"** at 96 px ("Nope!" in red). Figure: the 8×8 board, big, on the right, with frame T in green and frame N in red, thick outlines, no tallies. No answer, no choices, no numbers.
