# 2026-12-24-four-points-three-gaps (amc_practice_amc8_arithmetic_template:c1-823)
**Answer:** 8, choice D (index 3): ±2, ±6, ±8, ±16. **Variant answer:** 6 (AB = 2, BC = 9, CD = 7: ±4, ±14, ±18; D = 0 is taken by A)

**Prompt (verbatim):** Four different points \(A\), \(B\), \(C\), \(D\) lie on a number line, not necessarily in that order. \(A\) is at \(0\), \(AB = 5\), \(BC = 7\), and \(CD = 4\). How many different numbers could be at \(D\)?
**Choices:** A \(4\), B \(6\), C \(7\), D \(8\), E \(16\)

**Parent:** none (NEAR). All scenes are new. Lines are scene:line, counted from 0.

## Figure
Number line from -18 to 18, tick at every whole number, labels at even numbers; a dot on an odd number gets its own label. A dark, B violet #7b61ff, C orange, D green #0cc281. Jumps are arcs above the line.

## Not on screen before
- Any place for B, C or D: sol1-tree:1. Before the pause show A at 0 on an unmarked line, and the three distances as loose bars beside it (not to scale, no ticks).
- The eight dots of D: sol1-list:0 to 3. The count 8: sol1-list:7. Variant spots: variant-answer:0. Count 6: variant-answer:5.

## Scenes
- intro:0 an empty line, four letter dots floating above, D with "?".
- question:1 A, B, C, D dots; :2 A drops on 0, the others stay floating; :3 bars "AB = 5", "BC = 7", "CD = 4"; :4 "places for D?" and the choice chips.
- asked:0 two dots with a plain bar between them, no numbers, no arrows; :1 D with "how many places?". try1 pause card.
- sol1-tree:0 real scale line appears, one arrow left and one right from A; :1 arcs 0 to 5 and 0 to -5; :2 arcs 5 to 12 and 5 to -2; :3 arcs -5 to 2 and -5 to -12, "C: 4 places".
- sol1-list: a tree beside the line (B, C, D columns). :0 to :3 the pairs 16 8 / 2 -6 / 6 -2 / -8 -16, green dots; :4 the eight dots pulse one by one, no counter;
  :5 one path 0, 5, 12, 8 lights up with four separate dots; other paths follow fast; :6 "D: ?"; :7 reveal 8, badge D.
- sol2:0 the line flips around 0 (mirror at 0); :1 only B = 5 stays; :2 dots 16, 8, 2, -6; :3 distances from 0: 16, 8, 2, 6; :4 mirror dots appear, "4 x 2 = 8"; :5 tip card.
- traps (A, B, C, E): :0 left half of the tree greyed; :1 "2 + 2 + 2" crossed, "2 x 2 x 2"; :2 four mirror pairs joined by arcs; :3 A with two ghost dots, crossed out.
- variant:0 A at 0; :1 bars AB = 2, BC = 9, CD = 7; :2 "places for D?". No choices. try2 pause.
- variant-answer:0 arcs 0 to 2, 2 to 11, 2 to -7; :1 dots 18, 4, 0, -14; :2 the dot on 0 bumps into A, red cross; :3 mirror dots -18, -4, 14; :4 the dots pulse; :5 reveal 6.
- recap:0 "2 x 2 x 2, then check"; :1 SignOff "See you next time!".

## Traps (no bank notes)
- A 4: B only on the right. B 6: 2 + 2 + 2. C 7: no slip, spots come in mirror pairs so the count is even. E 16: A given two places too.

**Thumb:** chip "AMC 8 Practice", hook "How many spots?" (last word red); A at 0 on a line, D floating above it with "?". No arrows, no dots for D, no 2 x 2 x 2.
