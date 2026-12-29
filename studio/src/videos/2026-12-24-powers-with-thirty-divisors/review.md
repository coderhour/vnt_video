# Review: 2026-12-24-powers-with-thirty-divisors

Blind brute force: 6 numbers (720, 1200, 1620, 4050, 7500, 11250), choice C; variant 3 (180, 300, 450). All have the stated divisor count.

1. MUST, variant-answer L3-L4: the power 1 moved to base 3 and base 5, but the boxes still said a+1 = 2, b+1 = 3, c+1 = 3 (false). Boxes follow the powers.
2. MUST, sol2: the "prime ✗" pills and green 2s touched each other, the last ✗ touched the caption, the `a+1 ≥ 2` pill sat on the `rest =` row. Plain coloured text, tighter rows, pill moved up.
3. MUST, sol1-split: `30 = 2 × 3 × 5`, the prime tiles and "one example order" touched the caption. Rows moved up.
4. MUST, results on screen under 2 s: "≥ 2" (sol1-split), "2 options" (sol1-recipe), "the other five" (sol2), "each choice: 2 numbers" and `= 8` (traps). Shown earlier or held longer.
5. MUST, traps B/E: orders written "1 · 2 · 4" read as products, right after 1 × 2 × 4 = 8. Commas and a "powers on 2, 3, 5" label.
6. MUST, traps E: "doubled the six" was spoken over a list still showing 4 orders and two "?", and `×2` only appeared already struck. List full and `6 ×2` at "doubled", struck at "already".
7. MUST, thumb: the slots covered the top right of 2, 3 and 5. Digits smaller, slots moved right.
8. NICE, variant-answer L3: the 1 stayed on base 2 for only 8 frames; same rush in trap A. Cues spread out.
9. NICE, variant-answer L4: bare "= 3" had no left side. "3 numbers".
10. NICE, intro: the two pills nearly touched. Moved apart.
11. MUST, sol1-orders L4: the C ✓ badge touched "one example order". Badge moved down.
12. MUST, asked L0: the last divisor, 10, was on screen for well under 2 s. The row stays into the next line.
13. Checked, no change: traps line 4 (was "doubled for swaps", now "doubled the six to count swaps"): 2 × 6 = 12, and the reason is clear. Hook "Fill the Powers" shares no word with the meta.json title. No superscripts in captions; smallest on-screen exponent about 53 px.

## Fixed
- 1: the boxes are computed from the powers on screen.
- 2: table marks are plain text, nothing touches.
- 3: rows moved up, clear of the caption.
- 4: every listed result now stays about 2 s or more.
- 5: commas and the "powers on 2, 3, 5" label.
- 6: list completes and `6 ×2` shows at "doubled", struck at "already".
- 7: thumb digits and slots no longer overlap; looked at again.
- 8: cues spread out in both scenes.
- 9: "3 numbers".
- 10: pills moved apart.
- 11: badge moved down.
- 12: the divisors of 10 stay until "one" in the next line.
- 13: nothing to fix. verify.py also asserts the six and the three numbers shown.
