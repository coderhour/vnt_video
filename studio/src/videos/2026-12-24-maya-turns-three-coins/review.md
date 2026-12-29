# Review: 2026-12-24-maya-turns-three-coins
Blind solve: 4 (B), variant 6. verify.py passes.

1. MUST sol1-turns:4: tally boxes read 3 + eight 1s + an empty red box (11 turns) next to "9 × 1 + 3 = 12". Fix: the tenth box gets its 1 before the extras land.
2. MUST sol1-turns:1-4: nine coins are tallied as turned but all ten still show H. Fix: three moves of three ringed coins flip to T, coin 10 stays H; line 4 shows the ten-tails goal.
3. MUST sol2:3: the move "two heads and one tail" flips two coins, then the third later (2 heads on screen in between). Fix: all three flip together.
4. MUST asked: question card touches the chapter pill, "a plan that works" touches the choices, choices touch the caption. Fix: new row spacing.
5. MUST traps:5 (C): "0 moves … 5 moves" run into the even/odd pills; last chip sits on the card border. Fix: new row spacing.
6. MUST sol2:5: "count the turns" touches the card border. Fix: taller card.
7. MUST sol1-build: "move 1 / next / last" chips touch the coins and their rings. Fix: chips go below the tally boxes.
8. MUST variant: "Your turn!" touches the chapter pill, "3 per move" nearly runs off the right limit. Fix: move both.
9. NICE traps:0 (A): third coin of each group touches its box; the three moves flip almost at once. Fix: wider boxes, one group after the other.
10. NICE intro: the three coins spin out of step and stop with a jump. Fix: same start, whole number of half turns.
11. NICE variant:1: "exactly 3 different coins" lights up on the word "fewest". Fix: mark "fewest moves".
12. NICE sol2: "last move" isn't centred under its arrow. Fix: x 1260.
13. NICE variant-answer:4: confetti covers the chain's arrows. Fix: lower it.

## Fixed
1. Tenth box gets 1 on "each coin"; boxes now total 12.
2. Coins 1–9 flip in three ringed threes, coin 10 stays H; a fresh ten-tails row on line 4.
3. All three coins flip together (heads 4 → 3); the drawn moves are asserted in verify.py.
4. Rows respaced; the "turned again" label sits beside the coins and appears on "back".
5. Rows respaced inside the card.
6. Card 545 px tall.
7. Move chips at y 560, under the boxes.
8. "Your turn!" lower, coins and "3 per move" moved clear (right edge about 1858).
9. Wider boxes; the groups flip one after the other from "by three".
10. Same start, three full spins.
11. "fewest moves" is marked.
12. Centred at x 1260.
13. Confetti at y 690.
