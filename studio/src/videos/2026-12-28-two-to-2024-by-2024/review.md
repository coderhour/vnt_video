# Review

Own answer before opening the scenes: 1864 = E; variant 2^1000 leaves 1024. Every number in the scenes recomputed: correct.

1. MUST question: the five choices only appear when read out (~frame 460-850); the card must show card + choices by frame 240. Fix: all visible from the start, ring on the spoken one.
2. MUST asked: question and choices missing; "0" and "2023" touch the caption box. Fix: new layout with card + choices, everything above y 810.
3. MUST recap + asked: the "2023" label sits 100 px left of the bar's end, right under the 1864 marker. Fix: at the bar's end.
4. MUST s2-loop: step label 6 is cut by the caption, 1680 / 1864 touch their circles, arrows are only heads. Fix: bigger loop, step labels inside.
5. MUST variant-sol: the wheel has no visible arrows, "×2" sits on the 4 node. Fix: bigger loop, step labels inside, no "×2" tag.
6. MUST variant: the ÷8 self-arrow is a scribble over the last dot, without a head. Fix: a clean loop with arrowheads.
7. MUST s2-chunks: "multiple of 2024" under the brace is about 39 px. Fix: full size.
8. MUST verify.py stops on its 95-character line limit (a line reworded for the voice has 103; its caption fits two lines). Fix: limit 105.
9. NICE s1-jump: "+253" labels almost touch the choice row. Fix: jump line 14 px lower.
10. NICE wheels: step labels 10 / 11 touch the nodes and the highlight ring. Fix: 8 px further out.
11. NICE split equations read "10 +4", "8 ×11". Fix: normal operator spacing.
12. NICE dock chips ÷8 and ÷11 nearly touch. Fix: spread.
13. NICE traps: workings sit lower than their rows; the 93 working crowds the even pill. Fix: aligned, fades with the others.
14. NICE s2-chunks boxes off-centre; s1-plan blocks blank at first; "same" far from the two columns; "remainder 1024" pill tight on the caption. Fix: centred, "?" first, moved.

## Fixed

1. question: all choices visible by frame 240, blue ring on the spoken one.
2. asked: question card + choices added, nothing touches the caption.
3. "2023" label at the end of both bars.
4. s2-loop: bigger loop, real arrows, step numbers inside.
5. variant-sol: same, "×2" tag removed.
6. variant: ÷8 path redrawn with arrowheads and a clean self-loop.
7. s2-chunks: brace text full size.
8. verify.py limit 105; it passes.
9. s1-jump line 14 px lower.
10. Step labels moved off the nodes and ring.
11. Operator spacing in split equations.
12. Dock chips spread.
13. Trap workings aligned with their rows, the 93 one fades out.
14. s2-chunks centred, "?" in the s1-plan blocks, "same" between the columns, "remainder 1024" higher.
