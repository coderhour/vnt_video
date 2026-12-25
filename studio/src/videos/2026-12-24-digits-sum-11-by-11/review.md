# Review: 2026-12-24-digits-sum-11-by-11
Math re-solved: 8 (choice B), variant 30; verify.py brute-forces both and every trap number. No parent leftovers on screen.
1. MUST, traps L5: the pill "only three digits" sat on the card's bottom edge and touched "= 209". Move the column up, slightly smaller.
2. MUST, sol1-split L3: "difference = 11" was on screen under 1 s. Keep it through L4.
3. MUST, variant-answer L3: "6 x 3 = 18" vanished 1 s after "eighteen". Keep it through L4.
4. MUST, recap L1: the pill "sums split the total" says nothing useful. Use "find the splits that fit the rule".
5. NICE, sol1-split: "odd" / "even" sat off-centre beside invisible text. Write "odd sum" / "even sum", centred, value added when spoken.
6. NICE, strikes in sol1-split and trap E ran above the text. Lower them.
7. NICE, trap C: the wrong first digit 1 stayed lit green. Strike it red with the 10.
8. NICE, sol2 L7: 32 + 15 never showed its own total. Add "= 47" as spoken.
9. NICE, sol1-count L5 and sol2 L12: "4 x 2 = ?" and the blue pill crowded the row below. Move up, smaller.
10. NICE, try1: the key phrases of the question looked thinner than the rest. Highlight them as in try2.

## Fixed
1. Trap E column moved up, pill clear of the edge and of "= 209".
2. "difference = 11" stays through L4.
3. L4 keeps a grey "first split: 6 x 3 = 18".
4. Recap pill now "find the splits that fit the rule".
5. Boxes read "odd sum" / "even sum", centred.
6. Strikes lowered onto the text.
7. The 1 is struck red with the 10.
8. "32 + 15 = 47" shown when spoken.
9. "4 x 2 = ?" and the blue pill have room.
10. Key phrases highlighted in try1.
No narration change; stills re-rendered and read, verify.py and meta.json pass.
