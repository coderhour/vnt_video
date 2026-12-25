# Build brief: 2026-12-24-three-cards-bet-on-even
Question `amc_practice_amc8_counting_template:c1-991`, AMC 8-style, level 4. Relation NEAR; nearest 2026-11-19-cards-sum-multiple-3 (same nine cards, but a multiple of three: its card row and the 504 ÷ 6 = 84 scene can be reused, its remainder groups cannot).
Answer **11/21 (choice E, index 4): 44 of 84**. Variant answer **19/35** (cards 1 to 7).
Prompt (verbatim): Nine cards are numbered \(1\) to \(9\). Three cards are drawn at random without replacement. What is the probability that the sum of the three numbers is even?
Choices A to E: 1/21, 3/7, 10/21, 1/2, 11/21.
The numbers in `narration.json` are checked by `verify.py`. Numbers appear when spoken, not earlier.
## Look
Nine white cards 1 to 9 in a row. From sol1-flip on: odd cards violet, even cards green. A switch with the two labels EVEN and ODD shows the state of the sum.
## Scenes (line numbers are 1-based)
- intro: three face-down cards with plus signs, "even?" pill.
- question: the prompt card is up from L1. L2 the row 1 to 9. L3 three cards leave the row. L4 `? + ? + ?` "even". L5 the choices.
- asked: L1 `2 + 4 + 9 = 15` odd, `2 + 3 + 9 = 14` even. L2 `good sets / all sets` in words.
- try1: PauseCard, Countdown 5.
- sol1-total: as in the parent: slots 9, 8, 7, `9 × 8 × 7 = 504`, `3 × 2 × 1 = 6`, `504 ÷ 6 = 84 sets`.
- sol1-flip: L1 the switch at EVEN with sum 0; a violet card flips it. L2 a green card leaves it; then 1, 2, 3 flips: odd, even, odd. L3 pills "0 odd cards" and "2 odd cards".
- sol1-count: L1 the row splits into 1, 3, 5, 7, 9 (5 cards) and 2, 4, 6, 8 (4 cards). L2 the four even cards, one left out in turn: 4 sets. L3 `5 × 4 ÷ 2 = 10 pairs`. L4 `10 × 4 = 40`. L5 `4 + 40 = 44`, `44/84`, both ÷ 4, empty slot. L6 big 11/21, chime at line end. L7 tick on E.
- sol2: L1 a bar "all 84" with a part "odd sums". L2 pills "1 odd card", "3 odd cards". L3 5 odd choices, `4 × 3 ÷ 2 = 6`, `5 × 6 = 30`. L4 `5 × 4 × 3 = 60`, `60 ÷ 6 = 10`. L5 `30 + 10 = 40`, `84 − 40 = 44`. L6 pill.
- traps: one red card per choice, see below.
- variant: seven cards 1 to 7.
- try2: PauseCard, Countdown 5.
- variant-answer: L1 `7 × 6 × 5 = 210`, `210 ÷ 6 = 35`. L2 groups 1, 3, 5, 7 and 2, 4, 6. L3 2, 4, 6 as one set. L4 `4 × 3 ÷ 2 = 6`, `6 × 3 = 18`. L5 `1 + 18` over 35, sum not worked out. L6 big 19/35.
- recap: L1 the switch and violet cards; L2 two case boxes; L3 SignOff "See you soon!".
## Traps
A 1/21 = 4/84: only the all-even sets. B 3/7 = 36/84: no natural slip; the two-odd case alone has 40. C 10/21 = 40/84: only sets with two odd cards (bank note). D 1/2: treats even and odd sums as equally likely (bank note); two bars 44 and 40.
## Not before
No odd or even colours before sol1-flip. No 84 before sol1-total, no 44 before sol1-count L5. 11/21 as the result and the tick on E only from sol1-count L6 and L7. 19 and 19/35 only on variant-answer L6.
## Thumb
Chip "AMC 8 Practice". Hook "Odd or Even?" (last word red). Figure: a fan of three face-down cards joined by plus signs. No colours for odd and even, no count.
