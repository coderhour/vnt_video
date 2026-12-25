# 2026-12-24-trio-with-even-sum (amc_practice_amc8_mock_test_template:c3-181, level 4)
**Answer:** 44, choice E (index 4). **Variant** (1 to 11): 85.

**Prompt (verbatim):** How many ways can \(3\) different numbers be chosen from \(1, 2, 3, \ldots, 9\) so that their sum is even?
**Choices:** A 4, B 20, C 40, D 42, E 44

**Nearest:** 2026-11-16-three-numbers-sum-mult-3 (NEAR: groups by remainder; borrow its number tiles, group boxes and trap cards). Sibling 2026-12-24-three-cards-bet-on-even
asks the probability for the same nine numbers: space the two apart; here everything is a count.
Odds violet #7b61ff, evens green #0cc281 (only from the parity scene on), traps red #ef4343. Line numbers are 1-based. Numbers >= 48 px. No bank figure, nothing to scale.

## Not on screen before
- 44, or choice E lit: count L6 (L5 "4 + 40 = ?"). 84 only from sol2 L3. No odd / even colours before parity L2.
- Variant 85: variant-answer L5 (L4 "10 + 75 = ?").

## Scenes
- intro L1: three "?" tiles joined by plus signs, a pill flipping EVEN / ODD without settling. question L1 name line, prompt card from L2 with tiles 1 to 9; L3 choices pulse as read.
- asked: L1 1 + 2 + 3 = 6 tick, 1 + 2 + 4 = 7 cross; L2 chips 3, 2, 1 and 1, 2, 3, "same choice". try1: pause card, 5 s.
- parity: L1 a sum "? + ? + ?" with "even?"; L2 dot patterns: an even number is all pairs, two odds' spare dots join to a pair; L3 two cards "0 odds" and "2 odds"
  (cards "1 odd", "3 odds" greyed).
- groups: L1 box ODD 1, 3, 5, 7, 9, "5"; L2 box EVEN 2, 4, 6, 8, "4".
- count: L1 the four evens, each left out in turn, "4 ways"; L2 card "2 odds + 1 even"; L3 5 × 4 = 20, ÷ 2 = 10 pairs; L4 10 × 4 = 40; L5 4 + 40 = ?;
  L6 reveal 44, badge E (strong beat).
- sol2: L1 a bar "all" with a red part "odd sum"; L2 9 × 8 × 7 = 504; L3 504 / 6 = 84; L4 cards "1 odd", "3 odds"; L5 5 choices, 4 × 3 / 2 = 6; L6 5 × 6 = 30; L7 the five odds
  with a pair left out, "10 ways"; L8 30 + 10 = 40, 84 − 40 = 44, tick; L9 tip card.
- traps (below): L1 and L2 C with 2, 4, 6 dropping in; L3 A; L4 D, 84 / 2; L5 two bars 44 and 40; L6 B, 5 × 4; L7 two tiles and an empty third slot.
- variant L1: tiles 1 to 11; L2 "sum even". No choices. try2: pause card, 5 s.
- variant-answer: L1 boxes "6 odds", "5 evens"; L2 5 × 4 / 2 = 10; L3 6 × 5 / 2 = 15, 15 × 5 = 75; L4 10 + 75 = ?; L5 reveal 85.
- recap: L1 "even sum = even number of odds"; L2 the two kind cards added; L3 `<SignOff start={at(scene, 2, 0.1)} text="Pair up those odds!" />`.

## Traps (the bank gives no notes)
- A 4: only the all-even trios. C 40: only the trios with two odds. (40 is also the number of odd sums.)
- B 20: 5 odds × 4 evens, which picks only two numbers. D 42: half of all 84 trios; the real split is 44 to 40.

**Thumb:** chip "AMC 8 Practice", hook "Odd Total? Toss It!" (last two words red), three "?" tiles with plus signs. No 44, no odd / even colours.
