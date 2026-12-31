# Build brief: 2026-12-24-pump-teams-one-tank
Question `amc_practice_amc8_arithmetic_template:c1-487`, AMC 8-style, level 4. Relation NEAR; nearest: 2026-12-15-disjoint-max-min (unrelated; nothing to reuse).
Answer **15 (choice B, index 1); a small pump alone takes 40**. Variant answer **14 hours (2 big + 1 small: 6 h; 1 big + 3 small: 7 h)**.
Prompt (verbatim): 3 large pumps and 2 small pumps empty a tank in 4 hours. 1 large pump and 4 small pumps empty it in 6 hours. How many hours would 1 large pump take alone?
Choices A to E: 10, 15, 20, 30, 40.
The numbers in `narration.json` are checked by `verify.py`. Numbers appear when spoken, not earlier.
## Look
Side view of one water tank. Large pump = big teal block "L", small pump = small amber block "S". Team 1 = L L L S S, team 2 = L S S S S, on two rows. Everything is drawn new.
Pump sizes are icons only: do not draw a large pump 8/3 the size of a small one, and write "not to scale" once by the tank. Any clock: minute hand #0cc281, hour hand #7b61ff.
## Scenes (line numbers are 1-based)
- intro: the tank with both teams beside it, one L in front with a "?" clock. No hours.
- question: L2 row 1 L L L S S and "4 hours". L3 row 2 L S S S S and "6 hours". L4 single L "? hours" and choices A 10, B 15, C 20, D 30, E 40; the prompt card is up from L1.
- asked: L1 all L pulse together, then all S. L2 rows get the labels "Team 1" and "Team 2", then the single L with "?".
- try1: PauseCard, Countdown 5.
- sol1-liters: L2 the tank gets "120 liters". L3 `120 ÷ 4 = 30` liters per hour on row 1. L4 `120 ÷ 6 = 20` on row 2.
- sol1-match: L1 row 1 is copied: L L L L L L S S S S. L2 its label "60 liters per hour". L3 row 2 slides under it; matching icons cancel; `60 − 20`. L4 five L left, "40 liters per hour", each L "8". L5 `120 ÷ 8 = ?`. L6 big 15 hours.
- sol1-check: L1 choice B tick. L2 row 1: `3 × 8 = 24`, `30 − 24 = 6`, each S "3". L3 row 2: `8 + 4 × 3 = 20` with a tick.
- sol2: pump-hour tiles (teal and amber squares, one tile = one pump for one hour), no liters on screen. L2 `3 × 4 = 12` teal, `2 × 4 = 8` amber. L3 `1 × 6 = 6` teal, `4 × 6 = 24` amber. L4 brackets "6 fewer", "16 more". L5 `16 small = 6 large`, then `8 small = 3 large`. L6 team 1's 8 amber tiles flip into 3 teal: `12 + 3 = 15`. L7 one L beside 15 teal tiles, "15 hours". L8 pill.
- traps: E 40 (one S, `120 ÷ 3 = 40`). A 10 (`4 + 6 = 10`), next line `120 ÷ 10 = 12`, `3 × 12 = 36 > 30`. C 20 and D 30 together: the two labels "20 liters per hour", "30 liters per hour" stamped "speed, not hours".
- variant: a kiddie pool; row 1 big big small "6 hours", row 2 big small small small "7 hours", single big "?".
- try2: PauseCard, Countdown 5.
- variant-answer: L1 "420 liters". L2 70 and 60 liters per hour. L3 row 1 three times: 6 big, 3 small, 210. L4 `210 − 60 = 150`, five big, each 30. L5 `420 ÷ 30 = ?`. L6 big 14 hours.
- recap: L1 matching S icons cancel; L2 an empty size tag on the tank; L3 SignOff "Now go try the variant again without me!".
## Traps
E 40: one small pump alone (bank note). A 10: adds the times. C 20 and D 30: liters per hour of team 2 and team 1 in our 120-liter tank.
## Not before
No liters before sol1-liters L2. No 8 or 3 liters per pump before sol1-match L4 and sol1-check L2. 15 and the tick on B only from sol1-match L6. 14 only on variant-answer L6.
## Thumb
Chip "AMC 8 Practice". Hook "One Pump, Alone?" (last word red). Figure: the tank and both teams with 4 h and 6 h, one L with "?". No liters, no answer.
## As built
Rows sit at y 200–450 with the equations below; sol2 uses 64-px tile grids (pump = row, hour = column; Team 1 x=130, Team 2 x=760); the trap scene shows E, then A (3 equations), then C+D side by side with a "speed, not hours" stamp; variant pump icons read B/S. Thumb: tank, both teams with 4 h / 6 h, one L and "?".
