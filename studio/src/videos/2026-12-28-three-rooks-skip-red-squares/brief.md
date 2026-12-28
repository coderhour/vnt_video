# Builder brief: 2026-12-28-three-rooks-skip-red-squares

Question `amc_practice_amc10_counting_template:c5-039` (AMC 10, level 4). Answer **B = 320** (index 1). Variant (2 rooks, 6×6 board) answer **315**.
Parent (TWIN): `2026-12-15-three-rooks-off-diagonal`. Solutions 1 and 2 use the same board, numbers and lines.
**Different from the parent:** choices (A 240, B 320, C 330, D 360, E 600; there is no 280), answer letter **B** (parent: C),
hook (trap-first; no "dodge or touch" guess, pills or resolution anywhere), traps C and D, the whole variant, recap line, sign-off, Thumb.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed per scene (L0 = first line). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each
reveal line. The bank has no figure. App-first (`"mp4": "pending"`): do not render video.mp4. Replace the `CHAPTERS` line in meta.json after tts.py.

Prompt (verbatim): "On a \(5\times5\) board, three rooks are placed on three different squares so that no two are in the same row or column, and no rook is on the main diagonal (from the top left corner to the bottom right corner). How many such placements are there?"
Choices: A \(240\), B \(320\), C \(330\), D \(360\), E \(600\).

## Not on screen too early
- 320 only as plain choice B before sol1-answer L1 (L0 shows the sum with `= ?`). No tick on B before that.
- 240 may show in the intro as a "tempting" tag with "?", never with its sum before sol1-one L4.
- 315 not before variant-answer L3. Never show 300 (450 − 150) as an answer.
- Case totals 2, 18, 12 and 32 only on the lines that say them.

## Board
Main 5×5: cell 120 px, top-left (160, 150); square (r, c) spans x = 160+120(c−1), y = 150+120(r−1), 120 px each way. Board x 160-760, y 150-750.
Row r counts top to bottom, column c left to right. Diagonal squares (r, r) red-tinted `#ef4343` ~25%. Light checker, thin grid lines.
Right panel x 860-1880. Rooks: one glyph, one colour, no numbers. They pop or fade square to square, never slide across cells.
Every placement named below is checked in verify.py.

## Scenes
- **intro**: L0 board from frame 0, rooks (1,3), (2,5), (4,1); diagonal pulses on "diagonal"; tag `240?` pops on the right on its words, shakes on "trap".
- **question**: board stays left. L0 name line, card starts to draw in. L1 full question card up, `5×5` marked. L2 rook (1,3)'s row and column in soft purple, no other rook there.
  L3 diagonal pulses from top left to bottom right, "How many placements?" marked. L4 choice row A 240 · B 320 · C 330 · D 360 · E 600.
- **asked**: L0 a red ✕ on each of the five diagonal squares. L1 the three used squares get an outline; two rooks swap by fade, note "same 3 squares = same placement".
- **try1**: pause card, 5 s, question and board visible.
- **sol1-total**: L0 diagonal tint fades to 10%, label "no diagonal rule". L1 rows 1, 3, 4 light up, `\binom{5}{3} = 10`. L2 columns 2, 3, 5 light up, `\binom{5}{3} = 10`.
  L3 row 1 has 3 candidates (columns 2, 3, 5), pick (1,2); row 3 has 2 (columns 3, 5), pick (3,5); row 4 has 1, (4,3). `3 × 2 × 1`.
  L4 `= 6`, then `10 × 10 × 6 = 600`. L5 tint back to full.
- **sol1-one**: L0 each diagonal square flashes in turn, counter to 5, rook lands on (2,2). L1 row 2 and column 2 struck grey, the other 16 squares outlined purple (they form a 4×4; a small inset shows them pushed together).
  L2 `\binom{4}{2} = 6`, `\binom{4}{2} = 6`, `2`; example other rooks (1,4), (5,3). L3 `6 × 6 × 2 = 72`, `5 × 72 = 360`. L4 `600 − 360 = 240`, stamp "Done?" then "Not yet!".
- **sol1-overlap**: L0 placement (1,1), (3,3), (4,2), the first two glow red. L1 two "−1" tags land on it, one per diagonal rook, counter "1 placement". L2 "add back: 2 given diagonal squares".
  L3 pair (1,1), (3,3); strike rows 1, 3 and columns 1, 3; dots on the 9 squares left (rows 2, 4, 5 × columns 2, 4, 5; diagonal ones included, that is correct). `\binom{5}{2} = 10`, `9`.
  L4 `10 × 9 = 90`, `+90`. L5 placement (2,2), (3,3), (5,5) all red, tally `−1 −1 −1`. L6 tally `+1 +1 +1`, net 0, "still in!". L7 `\binom{5}{3} = 10`, `−10`.
- **sol1-answer**: L0 `600 − 360 + 90 − 10 = ?` term by term. L1 `= 320`, choice B green, chime. L2 table: 1 diagonal rook `−1`; 2: `−2 + 1 = −1`; 3: `−3 + 3 − 1 = −1`.
- **sol2-setup**: fresh board. L0 labels 1-5 left and on top (>= 48 px). L1 square (2,2) with both its "2" labels lit. L2 rows 1, 2, 3 lit, chip "then pick 3 columns". L3 column chips 1-5: 1, 2, 3 purple, 4, 5 grey, "only 4 and 5 are new".
- **sol2-cases**: three stacked case cards with 3×3 mini-grids (rows 1, 2, 3 × chosen columns, ✕ where column = row).
  L0 columns 1, 2, 3, three ✕. L1 the two ways, rows 1, 2, 3 to columns (2,3,1) and (3,1,2), `2`. L2 columns 1, 2, 4, ✕ at (1,1), (2,2) only; list (2,1,4), (2,4,1), (4,1,2), `3`.
  L3 chips {1,2,4} {1,3,4} {2,3,4} {1,2,5} {1,3,5} {2,3,5}, `6 × 3 = 18`. L4 columns 1, 4, 5, ✕ at (1,1) only. L5 the pairings (1,4,5) and (1,5,4) flash red and fade, `6 − 2 = 4`.
  L6 chips {1,4,5} {2,4,5} {3,4,5}, `3 × 4 = 12`.
- **sol2-answer**: L0 `2 + 18 + 12 = 32`. L1 `\binom{5}{3} = 10` row choices. L2 `10 × 32 = 320` green, "same answer", chime. L3 two pills: "track the overlaps" and "a few small cases".
- **traps**: one red card per line. L0 E: `600`, no diagonal rule. L1 A: `600 − 360 = 240`, placement (1,1), (3,3), (4,2) with two "−1" tags.
  L2 C: `600 − 360 + 90 = 330`, placement (2,2), (3,3), (5,5) "still in". L3 D: `5 × 72 = 360` with the label "subtracted, not left".
- **variant**: 6×6 board, cell 100 px, top-left (160, 150), so x 160-760, y 150-750; red diagonal (1,1) to (6,6), rooks (2,5), (4,1). Card "2 rooks · 6×6 · no shared row or column · off the main diagonal · how many ways?".
- **try2**: pause card, 5 s, variant card visible.
- **variant-answer**: L0 `\binom{6}{2} = 15` twice, `15 × 15 × 2 = 450`. L1 rook on (3,3), row 3 and column 3 struck, dots on the 25 squares left, second rook pops at (1,5); `6 × 25 = 150`, `−150`.
  L2 rooks (2,2), (5,5), two "−1" tags, `\binom{6}{2} = 15`, `+15`. L3 `450 − 150 + 15 = 315`, green, chime.
- **recap**: L0 card "count all → subtract the bad → fix the overlaps" beside a small board with the red diagonal. L1 `<SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 240: stops after the first subtraction · C 330: stops after adding back · D 360: the amount subtracted, `5 × 72` · E 600: ignores the diagonal.

## Thumb
Title "3 Rooks Skip the Diagonal: How Many Ways? | AMC 10 Counting". Chip "AMC 10 Practice", hook **"Don't Touch Red"** ("Red" red; shares no word with the title).
Picked over "Can You Keep 3 Rooks Off the Diagonal?" + "Avoid Red": the title asks for the count, which is the real question.
Figure: the 5×5 board, about 560 px, right half, red diagonal, rooks at (1,3) and (4,1), a third ghosted on red (2,2) with a red "?". No numbers, no choices.

## Changed in review
Choices are on screen from the start of **question**. **try1**: question card on top, small board (cell 86) lower left, choices in the middle, ring on the right. **sol2-answer** L3 pills side by side. **sol2-cases** shows one case at a time, finished cases collapse to a summary line. **traps**: text rows, no mini boards.
