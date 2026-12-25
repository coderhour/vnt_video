# 2026-12-24-strip-two-gray-catch (amc_practice_amc8_counting_template:c1-503)
**Answer:** 16, choice C (index 2). **Variant:** 8 squares, third and sixth shaded: 27
**Parent:** none reused as a whole (NEAR). Closest looks: 2026-12-24-two-by-five-unshaded-boxes (runs), 2026-11-29-cover-middle-squares (take away the misses).

**Prompt (verbatim):** The strip shown has \(6\) unit squares, two of them shaded. How many rectangles of any size contain at least one shaded square? (Squares count as rectangles.)
**Choices:** A \(5\), B \(10\), C \(16\), D \(20\), E \(21\)

Lines are counted from 0 (scene:line). Digits at least 48 px; captions carry fractions as a/b, on screen use \dfrac.
Colours: main shapes purple #7b61ff, key highlight amber, correct green #21c45d, traps red #ef4343.
Unit grid, no labelled lengths, so no off-scale concern. Main figure: 6 squares in a row, side 150, x = 180 + 150i, y = 300 to 450, squares 2 and 5 gray (#cccccc).
Rectangles are drawn as brackets/outlines sliding along the strip; never pop all in at once. Small position numbers 1 to 6 under the squares appear only in sol2.

## Scenes
- intro:0 the strip from frame 0; one outline (squares 3 and 4) then another (squares 4 to 6) slides in, each tagged "?". No counts.
- question: :1 strip, squares 2 and 5 fill gray; :2 each gray square pulses; :3 prompt card; :4 the five choice chips.
- asked: :0 outlines: 1 square, 2 squares, all 6. :1 one outline over square 2 only, then one over 2 to 5; both get a tick.
- try1: pause card, 5 s, strip and choices visible.
- sol1-all: table "length: places". :0 header "all − misses"; :1 length 1 slides through 6 places, length 2 through 5; :2 rows 3: 4, 4: 3, 5: 2, 6: 1; :3 sum 21.
- sol1-miss: :0 an outline tries to jump over square 2 and bounces (red); :1 gray squares act as walls, white runs light up with labels 1, 2, 1;
  :2 one outline in run 1 (count 1; the last run counts the same); :3 run 3-4: two singles, one pair, count 3; :4 1 + 3 + 1 = 5.
- sol1-answer: :0 21 − 5, no result; :1 REVEAL 16, chip C green, chime at line end.
- sol2: :0 square 2 glows; :1 left-end arrows on 1 and 2; :2 right-end arrows on 2 to 6, 2 × 5 = 10; :3 mirror flip of the strip, 10 for square 5;
  :4 two overlapping circles "holds square 2", "holds square 5", the overlap flashes; :5 outlines 1-5, 1-6, 2-5, 2-6 in turn, 2 × 2 = 4; :6 10 + 10 − 4 = 16; :7 "when to use" pill.
- traps: one card per choice in the order spoken: :0 A, :1 E, :2 B, :3 and :4 D (overlap counted twice).
- variant: strip of 8, squares 3 and 6 gray (side 120). try2: pause 5 s.
- variant-answer: :0 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 36; :1 three white runs of 2; :2 3 + 3 + 3 = 9; :3 36 − 9; :4 REVEAL 27, chime.
- recap: :0 "at least one = all − none" card; :1 same card with 21 − 5 = 16; :2 SignOff text "Happy counting!".

## Traps
- A 5: only the rectangles with no gray (bank note).
- B 10: only the rectangles around one gray square.
- D 20: 10 + 10, the four that hold both counted twice.
- E 21: every rectangle (bank note).

## Not on screen early
- 21 before sol1-all:3, 5 before sol1-miss:4, 16 outside the choice row before sol1-answer:1; walls and runs before sol1-miss.
- 36, 9 before variant-answer:0, :2; 27 before variant-answer:4.

## Thumb
Hook "Catch the Gray!"; chip "AMC 8 Practice"; the plain strip of 6 with squares 2 and 5 gray and one purple outline over squares 4 and 5, tagged "?". No numbers, no run labels.
