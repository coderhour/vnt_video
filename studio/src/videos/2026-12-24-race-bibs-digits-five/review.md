# Review: 2026-12-24-race-bibs-digits-five
Maths, choices, chapters, leaks, captions: no fault found. No number, name or limit of `digits-add-five-under-500` or `digits-add-ten` on screen.

1. **MUST** variant-answer L4: confetti flies over the "45" in the equation. Fix: equation further left (and no jump when `?` becomes 45), confetti fades out before it reaches the equation.
2. **MUST** sol1-total: the choice row starts at x 24 (outside 40–1880), and its confetti crosses the bar labels. Fix: row at x 40 with a smaller gap; confetti behind the choice cards, faded out before the chart.
3. **MUST** empty stage while the voice talks: sol1-small L1 (2.3 s), sol2 L8 (2.8 s), variant-answer L1 (1.8 s), recap L1 (3 s). Fix: question card until "sorted"; keep `7 × 6 / 2 = 21` until the jar; variant card stays up; digit boxes from "big idea".
4. **MUST** asked: `1 + 0 + 4 = 5` stays 1 s and the struck-out 1000 stays 0.7 s before the stage goes blank. Fix: each stays until the next picture arrives.
5. **NICE** traps L5: the "Choice D: 35" chip almost touches the first jar. Fix: jars, dividers and label 24 px lower.
6. **NICE** traps L6: the fraction sits on the card's bottom edge, and 56 (and B's 20) isn't red like 15 and 35. Fix: 10 px higher, red.
7. **NICE** all split equations: "3+ 2 =5" is unevenly spaced, and the sum in sol1-total jumps between L1 and L2. Fix: same operator spacing on both sides.
8. **NICE** sol1-small: the "hundreds digit →" label is far from its axis. Fix: just above the axis.
9. **NICE** the red strikes over bib 1000 sit 13–20 px low. Fix: centre them on the card.
10. **NICE** sol2 L5: `5 + 2 = 7` stays 1.9 s. Fix: 1 s longer, until the "7 choices" chip.
11. **NICE** unused parent code (`Overflow`, `Triple`, `cu`, `vc`, `rc`) and a chart comment from the sibling. Fix: delete.

## Fixed
1. equation left-aligned at x 392, `Burst` masks the confetti off it; mid-burst frame checked.
2. row at x 40, gap 10; confetti behind the cards and masked before the chart.
3. question card, `= 21`, variant card and digit boxes now fill the four gaps.
4. both pictures stay until the next one arrives (104 sum 1.9 s, struck 1000 2.2 s).
5. jars, dividers and label 24 px lower.
6. fraction at y 605; 56 and 20 red.
7. `EqSplit` keeps operator spacing; the sum no longer jumps.
8. label at y 660.
9. strikes at y 521 and 375.
10. stays 30 frames longer.
11. deleted.
