# 2026-12-24-four-points-three-gaps (amc_practice_amc8_arithmetic_template:c1-823)
**Answer:** 8, choice D (index 3): ±2, ±6, ±8, ±16. **Variant answer:** 6 (AB = 2, BC = 9, CD = 7: ±4, ±14, ±18; D = 0 is taken by A)

**Prompt (verbatim):** Four different points \(A\), \(B\), \(C\), \(D\) lie on a number line, not necessarily in that order. \(A\) is at \(0\), \(AB = 5\), \(BC = 7\), and \(CD = 4\). How many different numbers could be at \(D\)?
**Choices:** A \(4\), B \(6\), C \(7\), D \(8\), E \(16\)

**Parent:** none (NEAR). All scenes are new. Lines are scene:line, counted from 0.

## Figure
Number line from -18 to 18, tick at every whole number, grey labels at multiples of 4; a place gets its own coloured label when it is said (odd and far ones one row lower).
A dark, B violet #7b61ff, C orange #f07f13, D green #0cc281 (mirrored D dark green). Jumps are arcs above the line with their length on top.

## Not on screen before
- Any place for B, C or D: sol1-tree:1. Before the pause show A at 0 on an unmarked line, and the three distances as loose bars beside it (not to scale, no ticks).
- The eight dots of D: sol1-list:0 to 3. The count 8: sol1-list:7. Variant spots: variant-answer:0. Count 6: variant-answer:5.

## Scenes (as built)
- intro:0 an empty line, four letter dots floating above, D with "?".
- question: the card and the choices from its first frame; :1 A, B, C, D float over an unmarked line; :2 A drops on 0; :3 three bars of EQUAL length with 5, 7, 4; :4 choices pulse, D pulses.
- asked: card, choices and figure stay; :0 two dots with a plain bar, "how far apart"; :1 "How many places for D?". try1 pause card.
- sol1-tree:0 true-scale line, arrows left and right from A; :1 arcs to 5 and -5; :2 arcs to 12 and -2; :3 arcs to 2 and -12, "C: 4 possible places".
- sol1-list: tree above the line (left jump on the left). :0 to :3 the pairs of D; :4 the eight leaves and dots pulse left to right; :5 path 0, 5, 12, 8 with its four letters, then the other seven;
  :6 "places for D: ?"; :7 badge 8, "choice D".
- sol2:0 one path flips around 0, same distances; :1 only B = 5; :2 dots 16, 8, 2, -6; :3 distances from 0; :4 mirror dots, 4 x 2 = 8; :5 when to use it.
- traps (A, B, C, E): header chips get a cross. :0 left half of the tree greyed, then back; :1 label "2 ways each: B, C, D", "2 + 2 + 2" struck, tree grows, 2 x 2 x 2 = 8; :2 four mirror pairs joined by arcs; :3 A with two ghost places, crossed.
  Chip and picture switch together, on the spoken number of the next choice.
- variant: the card fills in as it is read; bars 2, 9, 7. No choices. try2 pause.
- variant-answer:0 arcs 0 to 2, 2 to 11, 2 to -7; :1 D at 18, 4, 0 (sits on top of A), -14, listed on top; :2 cross, 0 struck; :3 mirror places -18, -4, 14; :4 the six pulse; :5 badge 6.
- recap:0 three gaps "left / right", 2 x 2 x 2, "then check every spot"; :1 SignOff "See you next time!".

## Traps (no bank notes)
- A 4: B only on the right. B 6: 2 + 2 + 2. C 7: no slip, spots come in mirror pairs so the count is even. E 16: A given two places too.

**Thumb:** chip "AMC 8 Practice", hook "How many spots?" (last word red); A at 0 on a line, D floating above it with "?". No arrows, no dots for D, no 2 x 2 x 2.
