# 2026-12-24-maya-turns-three-coins (amc_practice_amc8_number_theory_template:c1-860)
**Answer:** 4, choice B (index 1). **Variant** (14 coins, still 3 per move): 6.

**Prompt (verbatim):** Ten coins lie heads up. In each move, Maya turns over exactly \(3\) different coins. What is the fewest moves she needs to make all \(10\) coins tails up?
**Choices:** A 3, B 4, C 5, D 6, E 10

**Nearest video:** 2026-12-01-tails-get-do-over (NEAR: coin probability). Its coin drawing can be borrowed; all else is new.
Heads coins gold with "H", tails coins violet #7b61ff with "T"; the 3 coins being turned get a green #0cc281 ring; traps red #ef4343. Line numbers start at 0.
Each move turns exactly 3 coins at once, on screen too. Coins are numbered 1 to 10 under each coin from sol1-build only.

## Not on screen before
- The count 4 (except the choices row), a "move 4" label, or choice B lit: sol1-build:5. Label the moves "move 1", then "next", "next", "last".
- In sol1-turns:2 write "one more move: 12 turns", not "4 × 3". Before the pause show no three-coin plan and no turn counts.
- Variant 6: variant-answer:4. Don't number the arrows in the head-count chain there.

## Scenes
- intro:0 a row of ten H coins, three wobble, "all tails?".
- question:0–1 name line, prompt card, ten H coins, choices row; :2 three coins ringed; :3 "all T, fewest moves"; :4 choices pulse.
- asked:0 "exactly 3" with "2" and "1" struck; :1 one coin H → T → H; :2 two check boxes: "a plan that works", "nothing shorter".
- try1:0 pause card, 5 s, prompt + choices.
- sol1-turns:0 ten empty tally boxes under the coins; :1 9 tallies fill nine boxes, the tenth stays empty, red; :2 "one more move: 12 turns", 12 − 10 = 2 extra; :3 one coin: 1 turn T, 2 turns H, 3 turns T;
  :4 "odd number of turns", both extra tallies land on one box (3 and nine 1s).
- sol1-build:0 numbers 1–10 appear, target tallies 3, 1, 1, …; :1 turn 1, 2, 3; :2 turn 1, 4, 5 (coin 1 back to H), then 1, 6, 7 (coin 1 T); :3 history strip for coin 1: T, H, T; :4 turn 8, 9, 10, all T, "fewest = ?"; :5 reveal 4, badge B (strong beat).
- sol2:0 coins shrink into a counter "heads: 10"; :1 chain … → 3 → 0, 3 slot lit; :2 10 → 7 → 4; :3 4 − 2 + 1 = 3 with coins; :4 full chain 10 → 7 → 4 → 3 → 0; :5 tip card.
- traps:0–1 card A, three groups of 3, one H coin left; :2 card D, chain 10 → 7 → 4 → 1; :3 it goes on → 2 → 3 → 0; :4 card C, "changes by 1 or 3";
  :5 chain labels after moves 0 to 5: even, odd, even, odd, even, odd, and "0 = even"; :6 card E, one coin per move struck.
- variant:0–1 fourteen H coins, "3 per move". No choices. try2:0 pause card, 5 s.
- variant-answer:0 4 moves = 12 turns, too few; :1 5 moves = 15 turns, 1 extra, struck; :2 "18 turns, 4 extra"; :3 chain 14 → 11 → 8 → 5 → 4 → 3 → 0; :4 reveal 6.
- recap:0 tally 1, 3, 5 ticked, 2 and 4 struck; :1 "count turns, then a real plan"; :2 SignOff "Keep turning puzzles over!".

## Traps
- A 3: 10 ÷ 3, remainder dropped (bank). C 5: impossible, the head count is odd after 5 moves. D 6: greedy 10, 7, 4, 1, then 2, 3, 0. E 10: one move per coin (bank).

**Thumb:** chip "AMC 8 Practice", hook "All Tails?" (last word red). Figure: ten H coins, three with a turn arrow. No T coins, no move count.

## As built
Coins numbered 1–10 with target tallies 3,1,1…; sol1-turns has a tally box under each coin (three moves of three flip coins 1–9 to T and give them "1"; the tenth stays H, empty/red; line 4 swaps in ten T coins, the tenth box gets 1, then box 1 becomes 3). sol2 keeps the coin row (ringed three turn each move) over the 10 → 7 → 4 → 3 → 0 chain. Traps C: 1/3 "odd" chips, then even/odd pills for moves 0–5 and "0 is even ✗". Variant answer: one window per line (4×3, 5×3, 18 turns), then the chain 14 → … → 0 and badge 6.
