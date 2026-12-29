# 2026-12-24-leaves-five-leaves-seven (amc_practice_amc8_number_theory_template:c1-580)
**Answer:** 17, choice C (index 2): 17, 47, ..., 497. **Variant** (1 to 300, remainder 3 by 8 and 1 by 6): 12 (19, 43, ..., 283).
**Parent:** none; nearest are 2026-11-18-same-remainder-5-7-9 and 2026-11-16-remainder-7-vs-6 (NEAR). All scenes are new.
Watch out: 17 is both the first number and the count. As a number it is a pile card; as the count only the reveal badge.

**Prompt (verbatim):** How many whole numbers from \(1\) to \(500\) leave a remainder of \(5\) when divided by \(6\) and a remainder of \(7\) when divided by \(10\)?
**Choices:** A 8, B 16, C 17, D 33, E 34

Colours: works green #0cc281, cards / variant violet #7b61ff, fails / traps red #ef4343. Fractions, roots and powers as real maths; no "!" right after a number.
No bank figure. Lines are written scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.

## Not on screen early
- Before the pause: a cookie pile with a "?" size; packs of 6 with 5 over and packs of 10 with 7 over, pack counts hidden.
- 17 as a number: sol1-first:1; as the count or lit C: sol1-count:4 (on :3 "1 + 16 = ?").
- Variant: 19 at variant-answer:0, 24 at :1, 283 at :2, "1 + 11 = ?" at :3, 12 at :4.

## Scenes
- intro:0 packs of 6 with 5 loose cookies, packs of 10 with 7 loose.
- question: :0 name; :1 "1 to 500"; :2 prompt card, both remainders marked; :3 choices.
- asked: :0 pile -> sixes, 5 over; :1 same pile -> tens, 7 over, "both"; :2 goal pill "how many sizes?".
- sol1-first: :0 "ends in 7"; :1 cards 7, 17, 27, 37, 47; :2 7 by 6 leaves 1, red; :3 17 = 2 x 6 + 5, green; :4 27 leaves 3, 37 leaves 1, red; 47 leaves 5, green.
- sol1-step: :0 hop 17 -> 47, "+30"; :1 30 = 5 x 6 = 3 x 10; :2 27 and 37 shift by 30, still red.
- sol1-count: :0 17, 47, 77, ...; :1 16 x 30 = 480, 480 + 17 = 497, green; :2 527 red, past 500; :3 "start + 16 steps = ?"; :4 REVEAL 17, badge C, chime.
- sol2: :0 a strip 1 to 500 cut in blocks of 30; :1 block 1 to 30 with 7, 17, 27, only 17 green; :2 one green dot per block; :3 16 blocks = 480, 20 left; :4 481 to 500 like 1 to 20, 16 + 1 = 17; :5 "When?" card.
- traps: :0 B, 497 greyed; :1 16 hops, start dot greyed; :2 A, blocks of 60, 6 x 10 = 60; :3 500 -> 8 blocks, "30 is enough"; :4 D, hops of 15 from 17 to 497, 33; :5 17 + 15 = 32, "ends in 2"; :6 E, the same list from 2, 34; 2 leaves 2 and 2.
- variant: :0 "1 to 300"; :1 both remainders. No choices.
- variant-answer: :0 3, 11, 19 leave 3, 5, 1 by 6; 19 green; :1 24 = 3 x 8 = 4 x 6; :2 11 x 24 = 264, + 19 = 283; :3 307 red, "1 + 11 = ?"; :4 REVEAL 12, chime.
- recap: :0 card "first number, then the step"; :1 card "count the start"; :2 SignOff "See you next time!".

## Traps
- A 8: blocks of 60 (6 x 10) in 500. B 16: leaves out the last number (bank note), or counts the hops without the start. D 33: hops of 15 from 17 to 497. E 34: the same hops from 2.

**Thumb (built):** chip "AMC 8 Practice", hook "Two tests, one pile?" (not the title's words), figure: a "?" pile with two arrows, "by 6" and "by 10". No 17, no 30.

**As built:** asked draws the "?" pile as packs of 6, "…", 5 loose and packs of 10, "…", 7 loose (the size can't be counted); traps show a strike-through chip, dots, a 60-block bar, +15 hops and 2 ÷ 6 / 2 ÷ 10 cards.
