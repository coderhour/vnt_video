# 2026-12-24-odd-count-of-odd-factors (amc_practice_amc8_number_theory_template:c1-149)
**Answer:** 17, choice D (index 3). **Variant** (n from 1 to 200): 24 = 14 squares + 10 doubles.
**Parent:** 2026-11-30-odd-divisor-sums (TWIN, an AMC 10 video about the divisor SUM up to 2024). Here only the COUNT of odd factors matters:
no sigma sign, no sums of divisors, no 2024, say "factors". Every label, badge and chip says AMC 8.

**Prompt (verbatim):** For how many whole numbers \(n\) from \(1\) to \(100\) is the number of odd positive factors of \(n\) an odd number?
**Choices:** A 5, B 10, C 14, D 17, E 20

Colours: odd factors and squares green #0cc281, twos and doubles violet #7b61ff, even factors grey, traps red #ef4343.
No bank figure and nothing measurable on screen, so there is nothing to draw off-scale.

## Not on screen early
- "odd part", pairing arcs or any square: not before sol1-oddpart:0. 36 and its chips: sol1-oddpart:0. "Perfect square" as the rule: sol1-pairs:3.
- The chain counts 7, 4, 3, 2, 1 appear with their own line; no running total. 17 or lit choice D: sol1-count:8.
- Variant: 14 at variant-answer:1, 10 at :2, 24 only at :4.

## Scenes (scene:line, lines from 0)
- intro:0 (parent's divisor-chip card, one card only) 60 with chips 1 2 3 4 5 6 10 12 15 20 30 60; 1 3 5 15 light green, badge "4 odd" (4 is even: no verdict).
- question: full prompt card and choice row; :0 name; :1 mark "1 to 100"; :2 marks on "number of odd positive factors" and "odd number"; :3 chips pulse.
- asked: :0 6 with chips 1 2 3 6; :1 1 and 3 green, "2 odd factors: even count", 6 greyed; :2 goal chip "count of odd factors = 1, 3, 5, ...".
- try1:0 PauseCard, countdown 5, prompt and choices visible.
- sol1-oddpart (parent sol1-parity, lines 2-3): :0 36 with chips 1 2 3 4 6 9 12 18 36, even ones fade, 1 3 9 green, "3 odd factors" tick;
  :1 36 = 4 x 9, the 4 slides away, 9 stays; :2 label "odd part = 9"; :3 boxed "odd factors of n = factors of its odd part".
- sol1-pairs (parent's arcs): :0 chips 1 3 9; :1 arc 1-9 labelled 9, loop on 3 "3 x 3", badge 3 "odd"; :2 chips 1 3 5 15, arcs 1-15 and 3-5, "even";
  :3 card "own partner: only in a perfect square"; :4 boxed "n counts when its odd part is a perfect square".
- sol1-count (new): five rows, one per odd square. :0 row heads 1, 9, 25, 49, 81; :1 "11 squared = 121 > 100" with a red cross; :2 "x 2" arrows after each head;
  :3 1 2 4 8 16 32 64, badge 7; :4 9 18 36 72, badge 4; :5 25 50 100, badge 3; :6 49 98, badge 2, then 81 alone (162 struck), badge 1;
  :7 7 + 4 + 3 + 2 + 1 = ?; :8 REVEAL 17, badge D, chime at the end of the line.
- sol2 (parent sol1-shape, then its two counting columns): :0 n = odd square x twos; :1 4 x 9 = 6 squared (green); :2 8 x 9 = 2 x 6 squared (violet);
  :3 arrow back "take out the twos -> an odd square is left" (boxed; ticks on both kinds); :4 left column 1 squared ... 10 squared, badge 10; :5 right column 2k squared <= 100, k squared <= 50;
  :6 7 squared = 49 tick, 8 squared = 64 red, k = 1 to 7, badge 7; :7 "no overlap" between the columns; :8 10 + 7 = 17, small tick, pill "big range".
- traps (red cards): :0 A, the five heads lit, "18 has 1, 3, 9, same as 9"; :1 B, "all factors" struck, "odd factors" ticked; :2 B, 2 with chips 1 2,
  only 1 green, header "only the squares"; :3 C, both columns end at 7, 7 + 7 = 14, "10 squared fits"; :4 E, both end at 10, 10 + 10 = 20 red, 2 x 10 squared = 200 > 100.
- variant:0 card "n from 1 to 200: how many have an odd number of odd factors?" No choices. try2:0 PauseCard, countdown 5.
- variant-answer: :0 boxed rule; :1 14 squared = 196 tick, 15 squared red, badge 14; :2 k squared <= 100, badge 10; :3 14 + 10 = ?; :4 REVEAL 24, chime.
- recap: :0 1 3 9 with the arc and the loop, boxed rule; :1 "Your front door number: does it count?", then SignOff at "Keep exploring!".

## Traps
- A 5: only the odd squares 1, 9, 25, 49, 81 (bank note).
- B 10: counts all the factors, which gives the 10 perfect squares.
- C 14: stops both lists at 7 squared (7 + 7). The squares run to 10 squared.
- E 20: runs both lists to 10 squared (10 + 10). 2 x 10 squared = 200 is out of range.

**Thumb:** chip "AMC 8 Practice", hook "Who makes the list?" (last word red), figure: 60 with its twelve factor chips, the four odd ones green.
No square, no arcs, no 17.
