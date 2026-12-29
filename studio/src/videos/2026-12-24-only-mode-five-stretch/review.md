# Review: 2026-12-24-only-mode-five-stretch

Blind brute force: (5,5,8,9,13) and (5,5,8,10,12) are the only lists, answer 13 (B). Variant: six lists 7,7,11,12..17 + rest, answer 23. Every list shown as allowed fits mean, median and only mode; each trap list fails exactly the rule named.

1. MUST, sol2 L4-L5: the beam shows 5, 5, 8, 13 without the 9 (6 below, only 5 above), so it does not balance. Fix: put the 9 on the beam when the 4th takes its step.
2. MUST, sol2 L4-L5: the last number's five steps are drawn from 9 to 14, while 13 sits at 13. Fix: they drop to their own row and start at 8, ending at 13.
3. MUST, sol2 L5: 8 + 5 = 13 is on screen under 2 s. Fix: hold it 30 frames into L6.
4. MUST, sol2: "3 below each" and "6 below" chips touch. Fix: space them.
5. MUST, try1: the pause card has no figure. Fix: add the five tiles with the median 8.
6. MUST, traps L4: 40 - 23 = 17 shows for under 1 s. Fix: hold it through L5; the "middle is 5" label goes one row down.
7. MUST, traps L3: "two numbers split 22" is true but crossed, and flashes for under 1 s. Fix: "two numbers share 22, not one", from "two numbers".
8. NICE, sol1-fourth L1: "floor: 8" shows about 1 s. Fix: hold it until the 8 is tried.
9. NICE, sol1-fourth L5: the third check chip runs up to the 13 badge. Fix: move the chips left.
10. NICE, question: the card jumps from 2 to 3 lines when phrases light up. Fix: size 48.
11. NICE, split equations: "22- 9" has no space before the operator. Fix in EqSplit.
12. NICE, thumb: the spring stops short of both tiles. Fix: draw it to their edges.

## Fixed
1. The 9 lands on the beam at "one": 3 + 3 below = 1 + 5 above; verify.py asserts it.
2. The five blocks drop to a second row from 8 to 13; "4th" and "last: at most 5" sit left of their rows; the "6 above" chip moved clear of the blocks.
3. The tip card starts 30 frames into L6.
4. Chips spaced.
5. Tiles added to try1.
6. 40 - 23 = 17 stays through L5, label one row down.
7. Label reworded and starts at "two numbers".
8. Held until "then" in L2.
9. Chips moved left, clear of the badge.
10. Card at 48, always 2 lines.
11. Operators spaced.
12. Spring touches both tiles.
