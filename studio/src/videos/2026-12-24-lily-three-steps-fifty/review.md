# Review: 2026-12-24-lily-three-steps-fifty
Own brute force over all six orders: starts 13, 41/3, 47/3, 49/3, so 4 (D); variant 20, 17, 23, so 3. verify.py passes. The three reworded lines keep the meaning and the maths.

1. MUST every scene with fraction boxes: the 3 of 47/3, 41/3, 46/3, 49/3 sat on the box border. Fix: tighter stacked fraction, 140 px boxes.
2. MUST asked: "order = ?" and "every start that works" touched the caption, choices touched the chain. Fix: move the choices, chain and chips up.
3. MUST sol1-ends: the first chain touched the chapter pill, rows almost touched, equation ran to x 1878. Fix: new row spacing, equation at 56.
4. MUST sol1-middle: 3.4 s of empty screen at the start; frames of the two rows overlapped; the four start boxes touched the caption. Fix: rows from frame 0, spacing.
5. MUST sol1-undo: about 5 s with only "3" on screen. Fix: the three step cards stand there until the six orders appear.
6. MUST variant-answer: "=20" faded in before "twenty"; the starts row reached y 876. Fix: "=20" on its word, rows moved up.
7. MUST variant, sol2, traps E: stacked chips touched each other. Fix: spacing; the extra "start = ?" chip in the variant dropped.
8. NICE sol2 grid: "-3" and "-1" showed before "minus"; "+extra" had no space; the tip card ran to x 1880. Fix: own cues, spacing, new widths.
9. NICE variant-answer: "first or last" but only the first case was shown. Fix: note "x2 last: also 20".
10. NICE traps B: the strike landed 0.4 s before the next trap. Fix: on "but". Traps A: "fractions are OK" off-center under its boxes.
11. NICE question card: lines reflowed when a phrase turned bold. Fix: fixed break before "doing".
12. NICE intro, variant, recap: chain and card groups off-center. Fix: centered.
13. NICE thumb: the hook is a question without "?". Fix: "START?".
14. NICE traps C: the middle slot was blank and "2 starts" stood under a second. Fix: it swaps in on "gives".

## Fixed
- 1: `Val` stacks fractions tighter, chain boxes 140 px high.
- 2: choices, chain and chips moved up, clear of the caption.
- 3: rows re-spaced, clear of the pill; the equation ends near x 1824.
- 4: both rows stand from frame 0; row frames and start boxes no longer touch anything.
- 5: the +4, x3, -1 cards fill the opening; the 6-orders formula ends near x 1862.
- 6: "=20" comes on "twenty"; the starts row ends near y 808.
- 7: chips spaced; "start = ?" dropped from the variant.
- 8: "-3" / "-1" on "minus", even spacing in all equations, tip card ends at x 1760.
- 9: note "x2 last: also 20" added.
- 10: strike on "but"; "fractions are OK" centered under the three fractions.
- 11: fixed break before "doing".
- 12: groups centered.
- 13: "START?".
- 14: swaps on "gives".
