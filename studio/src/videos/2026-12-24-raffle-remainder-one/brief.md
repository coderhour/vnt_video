# Build brief: 2026-12-24-raffle-remainder-one

Question `amc_practice_amc8_mock_test_template:c2-047` (AMC 8, Level 4). **Answer: 57 (index 1, choice B).** Variant answer: 21 (1 to 300, remainder 2 when divided by 9, not a multiple of 4 or 5).
Parent: NEAR 2026-11-18-same-remainder-5-7-9 (remainders only; new scenes).

Prompt (verbatim): "Raffle tickets are numbered from 1 to 1000. A ticket wins if its number leaves a remainder of 1 when divided by 12, is not a multiple of 5, and is not a multiple of 7. How many tickets win?"
Choices A-E, in order: 55, 57, 67, 72, 84.

## Global rules
- Card with the full question and the A-E choice row on screen from `question`; chip "AMC 8-style". Line numbers are 1-based in each scene (`at()` is 0-indexed).
- Numbers at least 48 px, KaTeX rows at least 56 px. Teal #0cc281 main, violet #7b61ff second, red #ef4343 traps, green #21c45d correct.
- New numbers appear with the line that says them. Pause cards: `<Countdown seconds={5}>`. Trap scene: one red card per line. Sign-off: `<SignOff>` on the last recap line.
- No measured figure, so nothing can be used as a ruler.

## Scenes
- intro: a roll of raffle tickets, "1 to 1000", three blank rule cards.
- question: card; the three rules light up as read. asked: ticket 13 = 12 + 1 (check), ticket 25 = 2 × 12 + 1 with a "÷ 5" stamp (cross).
- sol1-list: L1-L2 row of tickets 1, 13, 25, 37, ... with +12 arrows. L3 last ticket 997, "83 jumps". L4 "83 + 1 = 84".
- sol1-remove: L1 ticket 25 marked teal. L2 "jump = multiple of 12 and of 5: 60". L3 row 25, 85, ..., 985, "17". L4 ticket 49 violet, "12 × 7 = 84". L5 row 49, 133, ..., 973, "12".
- sol1-repair: L1 two-circle Venn "multiples of 5" / "multiples of 7", middle highlighted. L2 385 = 5 × 7 × 11. L3 "+ 420", 805 (1225 is past 1000). L4 "84 - 17 - 12 + 2 =" empty box. L5 the box fills 57, choice B gets the check.
- sol2-block: L1 "60 = 5 × 12", "84 = 7 × 12" (5 steps, 7 steps). L2 one row of 35 ticket squares (places 1-35): teal every 5th from place 3, violet every 7th from place 5, both at place 33 (ticket 385). L3 counts 7, 5, 1. L4 "35 - 7 - 5 + 1 = 24".
- sol2-rest: two blocks of 35 and a strip of 14 (tickets 841 to 997). L1 "2 × 24 = 48". L2 strip places 3, 8, 13 (865, 925, 985) teal. L3 places 5, 12 (889, 973) violet; "14 - 3 - 2 = 9". L4 "48 + 9 = 57".
- traps: A "84 - 17 - 12 = 55" (nothing put back); C "84 - 17 = 67" (only fives); D "84 - 12 = 72" (only sevens); E 84 (the twelve test alone).
- variant / try2: card with the variant only. variant-answer: list 2, 11, 20, ..., 299 (34); fours 20, 56, ..., 272 (8); fives 20, 65, ..., 290 (7); both 20, 200; "34 - 8 - 7 + 2 =" empty box, 21 only on L6.
- recap: key-idea card "List, remove, put back the overlap."

## Not on screen before
84 as a count before sol1-list L4 (choice row aside); 17 before sol1-remove L3; 12 tickets before L5; 385 before sol1-repair L2; 57 before sol1-repair L5; 34 before variant-answer L1; 21 before variant-answer L6.

## Thumb
Chip "AMC 8 Practice"; hook "Check Your Ticket" with one big raffle ticket numbered 121 (not in any line; it does win, so show no verdict) and three rule stamps with question marks. No answer, no choice row.
Title: 1,000 Raffle Tickets: How Many Win? | AMC 8 Number Theory
