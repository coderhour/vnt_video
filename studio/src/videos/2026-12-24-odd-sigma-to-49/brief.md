# 2026-12-24-odd-sigma-to-49 (amc_practice_amc8_number_theory_template:c1-223)
**Answer:** 11, choice D (index 3): 7 squares + 4 doubles (2, 8, 18, 32). **Variant** (n from 1 to 300): 29 = 17 squares + 12 doubles.
**Parent:** 2026-11-30-odd-divisor-sums (TWIN: the same question up to 2024, an AMC 10 video). Every label, badge and chip here says AMC 8, there is
**no sigma sign** (write "divisor sum"), and none of 2024, 44, 31, 75, 62, 74, 76 may stay on screen.

**Prompt (verbatim):** For how many whole numbers \(n\) from \(1\) to \(49\) is the sum of all the positive divisors of \(n\) odd?
**Choices:** A 4, B 7, C 10, D 11, E 12

Colours as in the parent: odd divisors, odd sums and squares green #0cc281, twice-a-square "doubles" violet #7b61ff, even grey, traps red #ef4343.
No bank figure and nothing measurable on screen, so there is nothing to draw off-scale.

## Not on screen early
- Squares, doubles, pairing arcs, any number marked "odd sum": not before sol1-list:1. The words "odd part": sol1-parity:3.
- 7 as the number of squares: count:0. 4 doubles: count:2. 11 or lit choice D: count:5 (never an 11 on count:4).
- Variant: 17 at variant-answer:0, 12 at :2, 29 only at :3.

## Scenes (scene:line, lines from 0)
- intro:0 one parent card (not two): 6 with chips 1 2 3 6, "sum 12", grey EVEN tag; beside it an empty card "n = ?" with a green ODD tag.
- question: :0 name; :1 mark "sum of all the positive divisors"; :2 marks "1 to 49" and "odd"; :3 choice row chips pulse A to E.
- asked:0 6 with chips 1 2 3 6, then 1 + 2 + 3 + 6 = 12, greyed "even"; goal chip "count the odd sums". try1:0 PauseCard, countdown 5.
- sol1-list: parent scene as is: 4 x 5 grid 1 to 20; :1 lights 1 2 4 8 9 16 18, counter 7, two checks (4: 1 + 2 + 4 = 7, 9: 1 + 3 + 9 = 13); :2 regroups 1 4 9 16 (green) and 2 8 18 (violet).
- sol1-parity: parent scene without its "twelve" line. :0 "odd + even = odd, even + even = even"; :1 "divisor sum odd = odd number of ODD divisors";
  :2 36 chips, 1 3 9 stay green; :3 36 = 2 x 2 x 9, both 2s are struck; :4 arc 1-9, loop on 3; :5 "3 odd divisors", divisor sum of 36 = 91, ODD;
  :6 card "only a square has a middle divisor"; :7 boxed "the divisor sum of n is odd exactly when the odd part of n is a perfect square".
- sol1-shape: parent scene plus one new line (:4). :1 16 x 9 = 12 squared; :2 8 x 9 = 2 x 6 squared; :3 boxed "square or 2 x square"; :4 (new) "And back: take out the 2s -> an odd square is left" with a tick.
- count: parent's two columns with new numbers. :0 left 1 4 9 16 25 36 49, "7 squared = 49" tick, badge 7; :1 right 2k squared <= 49, k squared <= 24 (half of 49 is 24.5);
  :2 4 squared = 16 tick, 5 squared = 25 red, badge 4, chips 2 8 18 32; :3 "no overlap" note; :4 7 + 4 = ?; :5 REVEAL 11, badge D, chime at line end.
- sol2: parent scene, sigma replaced by words. :0 72 = 8 x 9; :1 "divisor sum of 8 x divisor sum of 9"; :2 (1 + 2 + 4 + 8)(1 + 3 + 9);
  :3 (new) 4 x 3 grid, rows 1 2 4 8, columns 1 3 9, the 12 products are the divisors of 72; :4 "odd x odd = odd, one even factor: even";
  :5 1 + 2 + 4 + ..., only the 1 green, "always odd"; :6 1 + 3 = 4 grey, 1 + 3 + 9 = 13 green; :7 p terms all odd, "odd number of terms = even exponent" (1 + 3 + 9: exponent 2, 3 terms);
  :8 n = (odd primes)^even x 2^any; :9 "square or 2 x square", 11 with a small tick, pill "pick this: splitting into primes".
- traps (red cards): :0 A, chips 2 8 18 32, "misses squares" 9 25; :1 B, the 7 square chips, "misses doubles" 2 8 18; :2 C, card n = 1, chip 1, "sum 1, odd",
  11 - 1 = 10; :3 E, 50 = 2 x 5 squared, chips 48 49 50 with 50 struck, "n stops at 49".
- variant:0 card "n from 1 to 300: how many divisor sums are odd?" No choices. try2:0 PauseCard, countdown 5.
- variant-answer: :0 17 squared = 289 tick, 18 squared red, badge 17; :1 2k squared <= 300 -> k squared <= 150, 12 squared = 144 tick; :2 13 squared = 169 red, badge 12,
  17 + 12 = ?; :3 REVEAL 29, chime.
- recap: :0 chips 1 3 9 with the arc and loop; :1 boxed "square or 2 x square", SignOff "You have got this!".

## Traps
- A 4: only twice a square: 2, 8, 18, 32 (bank note).
- B 7: only the perfect squares (bank note).
- C 10: skips n = 1, whose divisor sum is 1, odd.
- E 12: goes one past 49 and counts 50 (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Even or odd?" (last word red), figure: the 6 card (1 + 2 + 3 + 6 = 12, EVEN) beside a blank card with a "?" tag.
No square or double as an example, no 11.
