# 2026-12-24-ten-zeros-from-25-factorial (amc_practice_amc8_number_theory_template:c1-632)
**Answer:** 625, choice D (index 3): 25! has six 5s (and twenty-two 2s), four 5s missing. **Variant** (30!, exactly 12 zeros): 3125.
**Parent:** none (NEAR). Sibling 2026-12-24-fifteen-factorial-more-zeros asks the same of 15!: space them apart. Its coin scenes can be reused with these numbers.

**Prompt (verbatim):** The number \(25!\) is \(1 \cdot 2 \cdot 3 \cdots 25\). What is the smallest positive integer \(m\) such that \(m \times 25!\) ends in exactly \(10\) zeros?
**Choices:** A 16, B 125, C 400, D 625, E 10000

Colours: works green #0cc281, cards / variant violet #7b61ff, fails / traps red #ef4343. Fractions, roots and powers as real maths; no "!" right after an answer number.
No bank figure and nothing drawn to scale. Lines are written scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.
"5" coins violet, "2" coins green. A pair 2 + 5 snaps together and drops one 0 into a tray with 10 slots.

## Not on screen early
- Before the pause: no zero count of 25!, no coins, no mark on which choices work.
- 6 zeros: sol1-fives:5. 5 x 5 x 5 x 5: sol1-need:2; "25 x 25 = ?" at :3. 625 as the answer and lit D: sol1-need:4.
- Variant: 7 fives at variant-answer:0, "5 x 5 x 5 x 5 x 5 = ?" at :3, 3125 at :4.

## Scenes
- intro:0 "25!" as a giant grey block number running off the frame, with a tray of 10 outlined slots (how many are filled stays hidden behind "?").
- question: :0 name; :1 25! = 1 x 2 x 3 x ... x 25; :2, :3 prompt card, "smallest" then "exactly 10 zeros" marked; :4 choices.
- asked: :0 a sample number 30800, its last two zeros marked, the inner zero grey; :1 goal pill "smallest m, exactly 10".
- sol1-fives: :0 0 <- 10 = 2 x 5; :1 tiles 5, 10, 15, 20 drop one 5 coin each, "4"; :2 25 = 5 x 5 drops TWO, 4 + 2 = 6; :3 even tiles 2 to 24, "12 even numbers"; :4 "at least 12 twos"; :5 six pairs, tray 6 of 10.
- sol1-need: :0 2-side of the ten slots full; :1 four empty 5-slots glow, 10 - 6 = 4; :2 5 x 5 x 5 x 5; :3 grouped as 25 x 25 = ?; :4 REVEAL 625, badge D, chime; :5 ten pairs, tray full.
- sol2: table "choice / fives": :0 header, "need 4"; :1 16 = 2 x 2 x 2 x 2, 0; :2 125 = 5 x 5 x 5, 3; :3 400 = 16 x 25, 2; :4 625 and 10000, 4 and 4, 625 lit; :5 "When?" card.
- traps: :0 A, four 2 coins; :1 unpaired, tray 6; :2 B, tray 9; :3 C, tray 8; :4 E, 10 x 10 x 10 x 10; :5 tray 10, four unneeded 2 coins, "works, not smallest"; :6 25 = 5 x 5, two coins.
- variant: :0 30! = 1 x 2 x ... x 30; :1 question card. No choices.
- variant-answer: :0 5, 10, 15, 20, 30 one coin, 25 two coins, "7 fives"; :1 fifteen even tiles, "at least 15 twos"; :2 12 - 7 = 5; :3 5 x 5 x 5 x 5 x 5 = ?; :4 REVEAL 3125, chime.
- recap: :0 "have / missing" card; :1 "enough twos: fives alone"; :2 SignOff "Keep hunting for hidden fives!".

## Traps
- A 16: four twos (bank note). B 125: one five short (bank note). C 400: only two fives, 8 zeros (no natural slip claimed). E 10000: a ten per missing zero (bank note), works, not smallest.

**Thumb:** chip "AMC 8 Practice", hook "Not there yet", figure: "25! x ?" over a tray of ten 0 slots, all outlined. No 625, no 6, no 5 x 5.
