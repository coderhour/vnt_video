# Review: 2026-12-24-ant-box-6-5-3
Math: blind answer 10 (B), variant 15; verify.py passes and brute-forces the surface. No parent numbers, letters or stories left over.
1. MUST sol2:0: the screen is empty for almost 6 s, until "three" is spoken. Fix: show the box, its labels pulsing with 3, 5, 6.
2. MUST try1: the flag touches choice chip E and the "6" label touches the caption box. Fix: move the box right and up.
3. MUST sol1-others: the choice row touches the chapter pill. Fix: move it right.
4. MUST sol2:5: +36 and +60 appear with no "where from". Fix: 2 × 18 = 36, 2 × 30 = 60.
5. MUST thumb: the "5" sits on the box edge and "A" on the ant. Fix: move large labels outwards.
6. NICE sol2:6-7: half-empty screen; "one calculation" is never shown. Fix: (3 + 5)² + 6² = 100.
7. NICE variant-answer:0: tiles "2 7 = 9" have no plus, the rest of the screen is empty. Fix: a plus sign; show the box until it unfolds.
8. NICE recap: "a + b, and c alone" uses letters never introduced. Fix: "3 + 5 = 8, and 6 alone".
9. NICE sol2:2: "70+ 2×" is badly spaced. Fix: binary operator spacing.
10. NICE sol1-others: spoken "9 long and 5 wide", shown the other way round. Fix: swap.

## Fixed
1. Box shown from the first frame of Solution 2; labels pulse with 3, 5, 6.
2. Pause-card box moved right and up: clear of the chips and the caption.
3. Choice row moved clear of the chapter pill.
4. 2 × 18 = 36 and 2 × 30 = 60 shown.
5. Thumb labels 5 and A moved off the box and the ant.
6. (3 + 5)² + 6² = 100 shown; the total appears on "one calculation".
7. Plus sign added; the 2 × 7 × 12 box is shown until it unfolds.
8. Recap note is now "3 + 5 = 8, and 6 alone".
9. Operator spacing fixed.
10. Labels swapped to the spoken order.
Stills re-rendered (line ends and midpoints) and read; verify.py and meta.json pass. No narration changes.
