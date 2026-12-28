# Review: 2026-12-24-runs-that-sum-105
Maths, traps and variant are right: verify.py passes; every number on screen matches. The greyed tile is correctly divisor 1 (1 × 210 = one number, 105 alone; variant 1 × 252 = 126 alone); tile 105 is a real run (2 × 105 → 52 + 53). No leftovers, no leaks; chapters match the timeline.

1. MUST, sol1-rows L4, rule card: "count 3 (odd) → ends 10" is unexplained and reads as "ends in 10". Fix: "first + last = 10", same for 15.
2. MUST, sol1-count L5 and variant-answer L4: confetti is drawn over the answer and the run chips. Fix: draw it behind the text.
3. MUST, empty openings: sol1-splits L1 (about 3 s), sol1-build L1 (2.5 s), sol2-share L1 (3.4 s), variant-answer L1 (only a red label for 4 s). Fix: "every run of 15", "does every split build a run?", "test each length", and "126 =" from the start.
4. NICE, sol1-splits L5: in "odd divisors of 30" the 15 came in before the 5. Fix: earlier cues for 1, 3, 5.
5. NICE, question card: "two or more" and "positive" were lighter than the rest until marked. Fix: one weight.
6. NICE, equations built in parts: no space beside "=" ("=30"). Fix: normal KaTeX spacing.
7. NICE, sol1-rows: the "SMALLER factor" pill touched the card's bottom edge. Fix: moved up.

## Fixed
1. Rule card now says "first + last = 10 (even)" and "first + last = 15 (odd)".
2. Confetti is drawn first, behind all text, in both answer scenes.
3. All four openings show their line's text from the first second.
4. 1, 3, 5, 15 appear in order.
5. Question card uses the same weight as the unmarked words.
6. Split equations have normal space around "=".
7. Pill moved up 12 px, clear of the card's edge.
