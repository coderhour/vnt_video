# Review: 2026-12-28-eight-red-eight-blue-four-boxes

Own answer 85 (B), variant 68; verify.py passes.

1. MUST sol2 L4: the 6-spot row read 1, 2, 0, 0 while the balls landed 1, 1, 0, 1. Fix: row `r|r||r`.
2. MUST sol1-join L1: the 4 x 4 grid of ways was drawn with blue and red balls (reads as balls). Fix: real splits, `0 + 3`... against `1 + 4`..., in the pair colors.
3. MUST choice row cut by two-line captions (question, sol2, traps). Fix: row moved up.
4. MUST question cards and the pair bracket ran under the chapter pill. Fix: moved down.
5. MUST traps L1: "still bad" chips almost touching, crosses lost on red balls. Fix: wider box row, bigger crosses.
6. MUST sol2 L5: the fourth "20 bad" chip came after the line was over. Fix: chips start on "twenty bad".
7. NICE sol2 L5 and variant L1: "choose" shown without its arithmetic. Fix: `6 x 5 x 4 / 6`, `9 x 8 x 7 / 6` added.
8. NICE variant-answer L2: the last red hovered above the boxes. Fix: it lands in each box in turn.
9. NICE sol2 L6: the cross came with the last word. Fix: on "only".
10. NICE sol1-join L2: mirror line ran through the digits. Fix: below them.
11. NICE cramped operators, "different" tag touching the boxes, chips on the 35 card touching, "ways x ways" touching its bracket, confetti over 16. Fix: spacing.

## Fixed
All of 1 to 11 applied in Composition.tsx; narration unchanged. Stills re-rendered and read.
