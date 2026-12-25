# 2026-12-24-three-of-four-paints (amc_practice_amc8_counting_template:c1-747)
**Answer:** 48, choice E (index 4): 2 × 4 × 6
**Variant:** 120 (same grid, five colors, exactly three used): 2 × 5 × 4 × 3
**Parent:** 2026-10-30-grid-coloring (NEAR: only the topic; a 3×3 grid). Sibling with a like figure: 2026-12-24-four-squares-matching-neighbors (its two diagonal cases).

**Prompt (verbatim):** Each square of a \(2 \times 2\) grid is colored with one of \(4\) colors. Squares that share a side must be different colors. How many colorings use exactly \(3\) different colors?
**Choices:** A \(12\), B \(16\), C \(24\), D \(36\), E \(48\)

References are scene:line, lines counted from 0. Numbers on screen at 48 px or more.
Fractions: none. Colors on screen: red #ef4343, blue #3b82f6, green #0cc281, yellow #f5c542, each with its letter (R, B, G, Y).

## Figure
2×2 grid, cell 220 px, white squares, dark outline. Diagonal 1 = top left + bottom right; diagonal 2 = top right + bottom left.

## Scenes
- intro:0 empty grid and four paint pots, tag "use exactly 3".
- question: :1 card; :2 a shared side pulses; :3 "exactly 3" highlighted; :4 choices.
- asked: :0 the four shared sides flash; :1 the center point, a diagonal pair marked "may match" (outline, no color); :2 four pots with letters, one fades. try1:0 pause, countdown 5.
- sol1-pair: :0 four squares, three pots, one pot "×2"; :1 a side pair crossed out; :2 the two diagonals outlined in two small grids, chip "2".
- sol1-fill: :0 four pots, chip "4", red lands on diagonal 1; :1 red crossed out for the other squares; :2 same color twice crossed out; :3 chips 3 and 2, 3 × 2 = 6; the six small grids appear.
- sol1-total: :0 2 × 4 × 6 =; :1 REVEAL 48, E chip, chime; :2 one grid with its single matching pair outlined.
- sol2: :0 yellow pot fades, chip "4"; :1 R, B, G, one marked "×2", chip "3"; :2 chips 2 (diagonal) and 2 (orders); :3 3 × 2 × 2 = 12; :4 4 × 12 = 48; :5 text.
- traps: one card each (see below); :3 pots left after red: B, G, Y; :5 4 × 3 × 3 with a grid red, blue, blue, red; :6 the other diagonal outlined.
- variant:0 the same empty grid with five pots (add violet #7b61ff, V); :1 "exactly 3". try2:0 pause, countdown 5.
- variant-answer: :0 chip 2; :1 chips 5, 4, 3; :2 2 × 5 = 10, 4 × 3 = 12, 10 × 12 =; :3 REVEAL 120, chime.
- recap: :0 diagonal pair, then the rest fills in; :1 text; :2 SignOff "Have fun!".

## Traps
- C 24 = 4 × 6: just one diagonal (bank note). A 12 = 2 × 6: never picked the pair's color.
- B 16 = 2 × 4 × 2: two ways for the last two squares, where there are six.
- D 36 = 4 × 3 × 3: one diagonal matches and the others only avoid its color, so two-color grids slip in; the other diagonal is missing.

## Not on screen early
- Any colored grid before sol1-fill:0; the words "diagonal pair matches" before sol1-pair:2; 48 (outside the choices) before sol1-total:1; 120 before variant-answer:3.

## Thumb
Hook "One Stays Home?"; chip "AMC 8 Practice"; an empty 2×2 grid with four paint pots beside it. No colored squares, no numbers.
