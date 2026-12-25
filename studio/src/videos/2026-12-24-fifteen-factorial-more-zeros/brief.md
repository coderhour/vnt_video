# 2026-12-24-fifteen-factorial-more-zeros (amc_practice_amc8_number_theory_template:c1-623)
**Answer:** 25, choice C (index 2): 15! = 5^3 x 2^11 x ..., two fives missing. **Variant** (20!, exactly 7 zeros): 125.
**Parent:** none (NEAR; 2026-12-14-grow-to-sixty-factors lends only its two "test in order" lines). Sibling 2026-12-24-ten-zeros-from-25-factorial asks the same of 25!: space them apart.

**Prompt (verbatim):** The number \(15!\) is \(1 \cdot 2 \cdot 3 \cdots 15\). What is the smallest positive integer \(k\) such that \(k \times 15!\) ends in exactly \(5\) zeros?
**Choices:** A 4, B 10, C 25, D 50, E 100

Colours: works green #0cc281, cards / variant violet #7b61ff, fails / traps red #ef4343. Fractions, roots and powers as real maths; no "!" right after an answer number.
No bank figure and nothing drawn to scale. Lines are written scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.
"5" coins violet, "2" coins green. A pair 2 + 5 snaps together and drops one 0 into the "zeros at the end" tray (3 slots filled now, 5 wanted).

## Not on screen early
- Before the pause: no zero count of 15!, no coins, no mark on which choices work.
- 5 x 5: sol1-need:2 (as "5 x 5 = ?"). 25 as the answer and lit C: sol1-need:3.
- Variant: 4 fives at variant-answer:0, "5 x 5 x 5 = ?" at :3, 125 at :4.

## Scenes
- intro:0 "15!" with an empty multiplier box "x ?" and a tray of zeros fading off to the right (no count).
- question: :0 name; :1 15! = 1 x 2 x 3 x ... x 15; :2, :3 prompt card, "smallest" then "exactly 5 zeros" marked; :4 choices.
- asked: :0 a sample number 40700, its last two zeros marked, the inner zero grey; :1 "smallest k" pill.
- sol1-now: :0 0 <- 10 = 2 x 5; :1 tiles 1 to 15; :2 tiles 5, 10, 15 each drop a 5 coin, "3 fives"; :3 2, 6, 10, 14 drop one 2 coin, 4 and 12 drop two, 8 drops three; :4 4 + 4 + 3 = 11; :5 three pairs snap, tray shows 3 zeros, 8 twos left over.
- sol1-need: :0 five slots, 2-side all filled; :1 two empty 5-slots glow; :2 5 x 5 = ?; :3 REVEAL 25, badge C, chime; :4 five pairs, tray 00000, "5 fives, 11 twos".
- sol2: :0 choices in a row, pointer on A; :1 "first one that works wins"; :2 4 = 2 x 2, zeros 3; :3 10 = 2 x 5, zeros 4; :4 25 = 5 x 5, zeros 5, stop; :5 "When?" card.
- traps: :0 A, two extra 2 coins; :1 they stay unpaired; :2 B, tray 4 of 5; :3 E, 10 x 10; :4 tray 5, two unneeded 2 coins, "works, not smallest"; :5 D, 50 = 2 x 25, "works, not smallest"; :6 card "only what's missing".
- variant: :0 20! = 1 x 2 x ... x 20; :1 question card. No choices.
- variant-answer: :0 5, 10, 15, 20 drop coins, "4 fives"; :1 ten even tiles, "at least 10 twos"; :2 7 - 4 = 3; :3 5 x 5 x 5 = ?; :4 REVEAL 125, chime.
- recap: :0 pair card; :1 "have / missing" card; :2 SignOff "Until next time!".

## Traps (no bank notes)
- A 4: two twos instead of two fives. B 10: one five, one more zero only (no slip claimed). D 50: works, not smallest. E 100: a ten per missing zero, works, not smallest.

**Thumb:** chip "AMC 8 Practice", hook "What's missing?", figure: "15! x ?" over a tray of five 0 slots, all outlined. No 25, no filled count.
