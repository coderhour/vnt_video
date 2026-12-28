# Review

Re-solved by brute force: 32 (B); verify.py also gives variant 336. All numbers, choices and seatings on screen match.

1. MUST: sol2-cases, all lines: a leftover helper div printed a tiny "8" in the top-left corner. Fix: delete it.
2. MUST: sol1-end L2: the choice row ran to x 1904 once B got its tick. Fix: start it at x 920.
3. MUST: variant: the second row of names touched the caption, the card grew to 6 lines, the "side by side" chip covered chairs. Fix: table to centre x 450, wider card, names higher, chip "✗ touching".
4. MUST: try1: the countdown ring was cut by the caption. Fix: both rings 24 px higher.
5. NICE: sol1-total: "no more spins" sat on the card's border. Fix: move it inside.
6. NICE: sol1-two, sol1-three, variant-answer: flip arrows touched the caption or the card. Fix: closer to the table.
7. NICE: sol2-cases L1-L3: the pair bands were violet and orange, the colours of two couples. Fix: both blue, like the row of three.
8. NICE: kid test: no reason shown for "one person from each couple", "partner in the lone chair" and the -1/+1 tally. Fix: labels "partners here would touch", "middle touches both ends", "once per couple", "once per 2 couples".
9. NICE: "Hazel" filled her token to the edge, "1 block" sat on the band, the question's small table touched the caption, "still counts" ran past the card, "= 32" was tight to the card's bottom. Fix: spacing.

## Fixed
1. Deleted (and a dead div in the intro).
2. Row now ends at x 1864.
3. Card stays at 5 lines; names end at y 800; chips clear of the chairs.
4. Ring clear of the caption on both pauses.
5. Inside the card.
6. Arrows clear of caption and card.
7. Both bands blue.
8. Four labels added, no narration change.
9. All spaced out.
