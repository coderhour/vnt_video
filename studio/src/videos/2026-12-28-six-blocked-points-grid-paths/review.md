# Review: 2026-12-28-six-blocked-points-grid-paths

Solved again before opening the scenes: C(10,5) - C(10,2) = 252 - 45 = 207 (C); variant 252 - 120 = 132. `verify.py` passes. All table numbers, flips and trap numbers on screen are right.

1. MUST traps L1 (choice B): the dashed diagonal y = x of trap A stayed on screen, but the 45 bad paths are about the real wall. Fix: hide it, draw a real bad path.
2. MUST sol2-flip L5: a second ring at (4, 1) next to the flip point (3, 0), and the first part of the "bad path" stayed purple. Fix: ring (3, 0) only, whole path red.
3. MUST sol1-fill, sol2, variant-answer: two sums printed over each other during every crossfade. Fix: hard swap in `FillSeq`; `FB` / `Chip` / `BoxRow` finish fading at `end`.
4. MUST asked L1: the label said "1 across, then 1 up", the drawn stairs go up first. Fix: "then 1 up for each 1 across".
5. MUST variant-answer L2: "(7, 3)" was on screen before it was spoken. Fix: "corner: 2 right, 2 down" on its words, the point label on "seven, three".
6. MUST traps L2 (choice D): the red path ran through the label y = x - 2. Fix: the label shows for trap A only.
7. MUST sol2-count, variant-answer: the box row ended at x = 1880. Fix: moved 15-20 px left.
8. NICE variant-answer: "(7, 3)" stood right against the equations. Fix: label under the point.
9. NICE try2: the card did not say from where to where. Fix: "From (0, 0) to (5, 5)" added.
10. NICE sol1-fill L0: the caption broke "2 + 1 = 3" over two lines. Fix: caption shortened to one line (voice unchanged).
11. NICE sol1-rule title, sol2-count line: one-word second lines. Fix: shorter text.
12. NICE sol2-flip L4 "starts above" touched the caption; traps L4 tick touched the card, "flip here" the tick. Fix: moved.
13. NICE thumb: capital "Line!" in the middle of the sentence. Fix: "line!".

## Fixed

1-13: all fixed as written; stills at both timings, the last frames of the answer scenes and the thumb re-rendered and read.
