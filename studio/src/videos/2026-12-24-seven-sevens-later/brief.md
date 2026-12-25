# 2026-12-24-seven-sevens-later (amc_practice_amc8_number_theory_template:c1-542)
**Answer:** 12, choice E (index 4). **Variant** (hand at 10, 5^7 hours): 3.

**Prompt (verbatim):** A clock's hour hand points at \(5\). Where does it point \(7^{7}\) hours later?
**Choices:** A 1, B 5, C 7, D 11, E 12

**Nearest video:** 2026-10-31-clock-hand-moves (NEAR: adds 1 + 2 + 3 + … hours, a different problem). Its clock face can be borrowed; all else is new.
Hour hand violet #7b61ff, no minute hand anywhere. "Leftover" hours green #0cc281, full turns grey, traps red #ef4343. Line numbers start at 0. Never write "mod" or "remainder r".

## Not on screen before
- Hand at 12, the 12 on the dial lit, or choice E lit: sol1-answer:1. The plain dial with its number 12 and "12 hours = 1 full turn" are fine (12 is the clock size).
- No 49, no leftover 7, no pattern before sol1-turns. Before the pause the hand stays at 5.
- 5 + 7 as a sum: never before sol1-answer:1. In sol1-answer:0 the last hop is drawn as "?".
- Variant 3 lit on the dial: variant-answer:3.

## Scenes
- intro:0 dial, hand spinning fast, chip "7^7 hours", hand blurs, "stops at ?". Start from the 5; don't let it stop on any number.
- question:0–1 name line, prompt card + dial with the hand at 5 + choices row; :2 highlight 7^7; :3 choices pulse.
- asked:0 7^7 = 7 × 7 × 7 × 7 × 7 × 7 × 7, brace "seven 7s"; :1 hand sweeps round and round; :2 "stops where?".
- try1:0 pause card, 5 s, prompt + choices visible, hand at 5.
- sol1-turns:0 one full sweep, "12 hours = 1 full turn"; :1 "full turns" greyed, "leftover hours" green; :2 empty strip of seven slots, title "7s used: 1 2 3 4 5 6 7";
  :3 slot 1 leftover 7; :4 7 × 7 = 49 = 48 + 1, four turn icons, slot 2 leftover 1.
- sol1-pattern:0 "7 × (full turns) = full turns"; :1 7 × 1 = 7, slot 3 = 7; :2 7 × 7 = 49, slot 4 = 1; :3 odd slots 7, even slots 1, ringed in two shades;
  :4 slots 5, 6, 7 fill 7, 1, 7; slot 7 glows, "7 hours left over".
- sol1-answer:0 hand hops 5 → 6, 7, 8, 9, 10, 11, one hop per spoken number, hop counter up to 6, then waits; :1 seventh hop, 12 lit, badge E (strong beat).
- sol2:0 seven 7 tiles; :1 three pairs ringed + one alone; :2 49 = 48 + 1, each pair becomes a "1" tile; :3 1 × 1 × 1 × 7 = 7, tick;
  :4 7^7 = 823,543; :5 823,543 = 68,628 × 12 + 7; :6 tip card.
- traps:0–1 card A, 49 → leftover 1, five of the seven 7 tiles still unused; :2 card B, hand still at 5, "leftover 0?" struck, 7 beside it; :3 card C, hand hopping 7 from the top (red) against 7 from 5;
  :4 card D, count labels 1 on 5, 2 on 6, … 7 on 11 (red), correct labels 1 on 6.
- variant:0–1 dial with hand at 10, chip 5^7. No choices. try2:0 pause card, 5 s.
- variant-answer:0 5 × 5 = 25 = 24 + 1; :1 three pairs of 5s + one 5, "5 hours left over"; :2 hops 11, 12, 1, 2 and wait; :3 last hop, 3 lit.
- recap:0 full turns greyed, leftover green; :1 7 × 7 → 1, 5 × 5 → 1; :2 SignOff "Keep those hands turning!".

## Traps
- A 1: stopped at the leftover of 49 (two 7s only). B 5: leftover taken as 0 (bank). C 7: leftover not added to 5 (bank). D 11: counted the 5 as hour one.

**Thumb:** chip "AMC 8 Practice", hook "Where It Stops?" (last word red). Figure: dial with the violet hand at 5 and a curved motion arrow, "7^7 h". No 49, no 12 lit.
