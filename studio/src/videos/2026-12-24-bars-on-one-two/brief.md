# 2026-12-24-bars-on-one-two (amc_practice_amc8_arithmetic_template:c1-189)
**Answer:** d, choice D (index 3). Order c < e < d < a < b. **Variant answer:** a (order c < e < a < d < b)

**Prompt (verbatim):** Let \(a = 0.\overline{12}\), \(b = 0.1\overline{2}\), \(c = 0.12\), \(d = 0.\overline{121}\) and \(e = 0.12\overline{1}\). The five numbers are put in order from least to greatest. Which is in the middle?
**Choices:** A \(a\), B \(b\), C \(c\), D \(d\), E \(e\)

**Parent:** none (NEAR). All scenes are new. Lines are scene:line, counted from 0.

## Figure
Five rows, one per number: a lowercase letter tag, then "0." and digit tiles. Each repeating block has a violet #7b61ff bar over it. Letters are always lowercase
for the numbers and uppercase only on choice chips. Rows stay in the order a, b, c, d, e until sol1-compare.

## Not on screen before
- Written-out digits (past the bar notation): sol1-write:1. The sorted order: sol1-compare:5, d in the middle slot: sol1-compare:6.
- Before the pause no number line and no dots showing where the numbers sit; the rows are in letter order.
- Variant digits: variant-answer:0. Middle slot filled: variant-answer:4.

## Scenes
- intro:0 five cards that show only "0.12" with an empty bar slot, five empty places in a row, the third one with "?".
- question:1 a sample bar pulses; :2 rows a, b; :3 row c; :4 rows d, e; :5 five empty slots, least to greatest, middle slot "?", choice chips A to E.
- asked:0 the middle slot, "2 smaller" on the left and "2 bigger" on the right. try1 pause card with the five rows.
- sol1-write:1 to 4 each row unrolls to six places as it is named: a 121212, b 122222, c 120000 (zeros grey), d 121121, e 121111.
- sol1-compare:0 columns 1 and 2 turn grey; :1 column 3 lit, c drops to the smallest slot, b goes to the biggest; :2 column 4 lit on a, d, e;
  :3 a goes to the fourth slot; :4 column 5 lit on d and e; :5 e goes to the second slot; :6 reveal: d lands in the middle, badge D.
- sol2:0 the front "12" is cut from all rows; :1 the tails slide left, c = 0; :2 e = 0.111... = 1/9 = 11/99; :3 b = 2/9 = 22/99; :4 a = 0.1212... = 12/99, "+1/99" above e;
  :5 d = 0.112112... = 112/999; :6 e = 111/999, "+1/999"; :7 a zoomed strip e, d, a with steps 1/999 and 1/99 (not to scale); :8 tip card.
- traps:0 "121 > 12 ?" on red; :1 fourth column of a and d; :2 b in the last slot; :3 bars removed: 0.12, 0.12, 0.12, 0.121, 0.121; :4 d and e, fifth column lit.
- variant:0 rows a = 0.(37), b = 0.3(7), c = 0.37; :1 rows d = 0.(377), e = 0.37(3); :2 five slots, middle "?". try2 pause.
- variant-answer:0 rows 373737, 377777, 370000, 377377, 373333, column 3 lit; :1 c to the first slot, b and d wait together on the right; :2 column 4; :3 e placed; :4 reveal a.
- recap:0 three steps: write out, line up, compare; :1 SignOff "See you soon!".

## Traps (no bank notes)
- A: d put above a, because 121 > 12. B: no slip, b is the biggest. C: bars ignored, the middle reads 0.12. E: d and e mixed up (tie for four digits).

**Thumb:** chip "AMC 8 Practice", hook "Mind the bars" (last word red); the prompt's five numbers in bar notation, letter order (c has no bar). No written-out digits, no order, nothing marks d.
