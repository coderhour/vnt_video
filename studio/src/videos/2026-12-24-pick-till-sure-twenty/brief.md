# 2026-12-24-pick-till-sure-twenty (amc_practice_amc8_counting_template:c1-874)
**Answer:** 15, choice D (index 3). **Variant** (numbers 1 to 24): 17.
**Parent:** 2026-11-29-dodge-three-in-a-row (TWIN; dodger story and tile strip). **Same problem:** Example 3 of 2026-11-19-pigeonhole-principle (boxes, solution 2). Chain board: 2026-12-01-no-doubles-chains.

**Prompt (verbatim):** Different whole numbers are chosen from \(1\) to \(20\). What is the fewest numbers that must be chosen to be sure that one of them is exactly twice another?
**Choices:** A \(11\), B \(13\), C \(14\), D \(15\), E \(16\)

Off-scale rule: N/A (number tiles, no lengths). Tile states as in the parent: idle grey, picked green #0cc281, skipped dashed white, clash red.
Strip: 20 tiles, 76 px, gap 10, left = 105 + 86(n - 1).
Chain board (sol1): one row per chain, "×2" arrows between neighbours: 1, 2, 4, 8, 16 / 3, 6, 12 / 5, 10, 20 / 7, 14 / 9, 18 / last row the loners 11, 13, 15, 17, 19 with no arrows.
Box board (sol2, formula video ex3-solve): 6 violet pair boxes {1, 2} {3, 6} {4, 8} {5, 10} {7, 14} {9, 18}, then 8 single boxes 11, 12, 13, 15, 16, 17, 19, 20.

## Scenes (scene:line, lines from 0)
- intro:0 the strip, idle; tiles 5, 13, 18 lift one by one (no doubles); "?" pill. No other numbers.
- question: prompt card and choices from :0. :1 "1 to 20"; :2 highlight "fewest", "be sure", "exactly twice"; :3 chips sweep in order, none singled out.
- asked:0 tiles 6 and 12, "12 = 2 × 6" tick; tiles 3 and 12, "12 = 4 × 3" cross. :1 "must happen, whatever you pick".
- try1:0 pause, 5 s, prompt, choices and idle strip.
- sol1-chains: :0 dodger label "pick all you can"; :1 the strip lifts off to make the board; :2 row 1, ghost 32 struck out; :3 rows 2 and 3; :4 rows 4 and 5;
  :5 the loners; :6 example 12 to 6 to 3 (halving, stops at odd 3); :7 one arrow pulses, 6 to 12, "side by side".
- sol1-count (picked tiles turn green): :0 1, 4, 16 picked, "3 at most"; a quick ghost with four of the five picked shows two touching in red; :1 3, 12 and 5, 20, "2 each";
  :2 7 and 9, "1 each", then the 5 loners; :3 3 + 2 + 2 + 1 + 1 + 5 = 14; :4 "14: still a dodge", a blue 15th pick token waits;
  :5 14 + 1 = , no result; :6 REVEAL 15, chip D green, chime at line end.
- sol2: :0 header "2 in one box = a number and its double"; :1 the first 3 pair boxes; :2 the other 3, "6 pairs"; :3 "20 - 12 = 8 left", the 8 leftovers into single boxes;
  :4 6 + 8 = 14 boxes, 15 pick tokens drop, one box gets a second; :5 it is a pair box: 3 and 6 light, 6 = 2 × 3; :6 the 14 dodge picks 1, 4, 16, 3, 12, 5, 20, 7, 9, 11, 13, 15, 17, 19 green
  on the box board (exactly one per box); :7 "when to use" pill.
- As built: tiles leave the strip (slid to the bottom) for the chain board and the boxes; "→ means × 2" is a legend, not a label on each arrow; the ghost adds 8 to 1, 4, 16; traps show one at a time
  on the numbered strip, with the choice row struck off below.
- traps: :0 and :1 C 14, the green dodge, "one more to be sure"; :2 and :3 A 11, tiles 11 to 20 green, 10 + 1 = 11, then "14 safe" beside it;
  :4 and :5 B 13, odd tiles plus 4, 12, 20 green, 10 + 3 = 13, then 16 turns green too (8 is skipped); :6 E 16, "15 already works, 16 is not the fewest".
- variant: :0 idle strip of 24 tiles (64 px, gap 10); :1 question card. try2:0 pause, 5 s.
- variant-answer (chain board): :0 1, 2, 4, 8, 16 gives 3; :1 3, 6, 12, 24 gives 2 (pick 3 and 12); :2 5, 10, 20 gives 2; 7, 14 / 9, 18 / 11, 22 give 1 each;
  :3 loners 13, 15, 17, 19, 21, 23, "6"; :4 3 + 2 + 2 + 3 + 6 = 16, 16 + 1 = , no result; :5 REVEAL 17, chime at line end.
- recap: :0 card "chains: each number is double the one before"; :1 card "most with no neighbours, then add one"; :2 SignOff text "Have fun!".

## Traps
- C 14: the most you can pick with no doubles, one short (bank note).
- A 11: takes the ten numbers 11 to 20 as the best dodge and adds one.
- B 13: the ten odd numbers plus 4, 12, 20, missing 16, and no extra pick.
- E 16: surely enough, but 15 already is.

## Not on screen early
- Chains, arrows, any count of a safe set before sol1-chains; 14 (outside the choice row) before sol1-count:3; 15 as a result, or a tick on D, before sol1-count:6.
- 16 as a sum before variant-answer:4; 17 as a result before variant-answer:5.

## Thumb
Hook "Dodge the Pair?"; chip "AMC 8 Practice"; the 20 idle tiles in a 5 × 4 grid, a few scattered picks (5, 13, 18) lifted, one "× 2 ?" bubble. No chains, no boxes, no 14, 15 or safe set.
