# Review: 2026-12-24-ali-bea-five-coins
Math: verify.py passes (193/512 = D, variant 93/256); on-screen numbers, chips and letters match the question; no parent leftovers.
1. MUST traps:3: the struck card says "tie ≈ one quarter", which is true (252/1024 is about 1/4). Fix: strike "tie = one quarter".
2. MUST variant-answer:3: "Ali gets half" is in Bea's violet. Fix: green.
3. MUST flip:0-2: B is used but never labelled (only "Ali (A heads)"). Fix: "Bea (B heads)" until the coins turn over.
4. NICE ties:4: "same count k", k is never said. Fix: "same number of heads: Ali's ways × Bea's ways", from "multiply" to the end of ties:5.
5. NICE variant-answer:4: 186 ÷ 2 = 93 is never shown. Fix: put it under the fraction.
6. NICE recap:0: "as often" is incomplete. Fix: "equally often".
7. NICE fair:0: the lower half is empty. Fix: the coin rows are there from the start.
8. NICE flip: the gold rings overlap each other and the next coin. Fix: smaller rings.
9. NICE answer, piles, traps B / C: fractions tight against the row above or below. Fix: more space.

## Fixed
1. The struck card reads "tie = one quarter".
2. "Ali gets half: ÷ 2" is green.
3. "Bea (B heads)" until the coins turn over, then "Bea".
4. New wording without k, on screen from "multiply" through ties:5.
5. "186 ÷ 2 = 93" shows under 93/256 at the reveal.
6. "equally often" in both boxes.
7. Names and coin rows show from the start of `fair`.
8. Rings drawn close to the coin, no overlap.
9. Rows moved apart in answer, piles and the B and C traps.
Narration and voice unchanged. All stills (`--lines` and `--at 0.5`) checked again after the edits.
