# Review

Re-solved first: n = 2^k x odd prime, 5 + 4 + 3 + 3 + 8 + 6 = 29 (D); variant 51 to 70 = 9. `verify.py` passes. No parent leftovers, no early answer.

1. MUST, variant-answer: "52 → 13", "58 → 29", "70 → 35" ran past their cards. Fix: size 64 → 56.
2. MUST, variant-answer: "4 + 5 = ?" touched the two-line caption. Fix: up 35 px.
3. MUST, sol1-parity: "rows + row length = even − 1" gave no reason for "even". Fix: show 2 × (first + rows) − 1 and 3 + 10 = 2 × (4 + 3) − 1 = 13.
4. MUST, sol2-middle line 7: empty stage while "This time, count by doublings" is spoken. Fix: keep the rule card until "fourteen".
5. NICE, question: bold highlights made "consecutive" jump a line. Fix: keep "consecutive positive integers?" together.
6. NICE, asked: the three rows touched each other. Fix: respaced.
7. NICE, sol2-middle line 5: "no middle" was not centred under 7 and 8. Fix: centred.
8. NICE, sol1-count: "×2" stuck to the left tile. Fix: centred in the gap.
9. NICE, variant-answer: green badge almost touched the chapter pill. Fix: down 12 px.
10. MUST, question: choices only complete at frame 280 (limit 240). Fix: start them with the scene.

## Fixed

1. Card maths at 56 px, inside every card.
2. "4 + 5 = ?" raised, clear of the caption.
3. Parity lines show where the even number comes from; "odd!" badge moved right.
4. Rule card stays until "fourteen".
5. Question card no longer reflows.
6. Rows in `asked` respaced.
7. "no middle" centred under 7 and 8.
8. "×2" centred between tiles.
9. Variant badge moved down.
10. Choices all visible by frame 239.
