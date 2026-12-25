# Review: 2026-12-24-three-dice-square
verify.py recomputes everything and passes; answer 19/108 = D and variant 5/18 agree with the bank and a brute force. No leaks, no leftovers. Narration unchanged.

1. MUST sol1-none L2-L3: 30, 60, 90 and above all "= 36" with its tick showed up to 1.8 s before the voice said them. Fix: result and mark on the spoken result.
2. MUST sol1-cases L6-L7: the three "3 spots" groups ran together as one strip of 9 boxes. Fix: tight groups, wide gaps.
3. MUST traps L3: card C cramped, its last row on the border, and the caption box covered the card's bottom edge. "8 pairs have 2, 6 have 0" also read as the numbers 2, 6. Fix: respace, shorter cards, "8 pairs: 2 ways; 6 pairs: 0".
4. MUST choice chips: fractions touched the chip edges in every choice row. Fix: more padding, rows moved.
5. MUST sol1-none L1: "spoiled" was on screen for only 1 s. Fix: hold it until "differ" in the next line.
6. MUST thumb: hook "Square or Miss?" shared "Square or" with the title. Fix: "Hit or Miss?".
7. NICE equations built from parts had uneven gaps ("3 x  2 x  4= 24"). Fix: KaTeX spacing.
8. NICE dice products had no multiplication sign (two dice "= 6"). Fix: x between the dice.
9. NICE sol2 L7: 3 and 6 -> 2 was never shown. Fix: show the example; "6 boxes, 1 way each".
10. NICE sol2: L1 example 5, 2 can never be finished (now 4, 3); boxes in the copy and zero groups tint when named; example box dark, not trap red.
11. NICE sol1-cases / sol2: "all 8 work", "= 25", "4 x 3 x 3 = 36", "same as before" stayed too short. Fix: earlier in the line.
12. NICE variant-answer: "22, 33, 66" reads as numbers, and pips mixed with numeral dice. Fix: numeral dice pairs; "in 6 orders".
13. NICE question card: marked phrases looked lighter than the rest before the highlight. Fix: one weight.

## Fixed
1. Results and marks now appear on "thirty", "sixty", "ninety", "thirty-six".
2. Spots drawn as three separate groups of 3.
3. Trap cards shortened and moved up, card C respaced and reworded.
4. Choice chips padded; question, asked, pause and reveal scenes moved to fit.
5. "Spoiled" stays until "differ" (about 2.3 s).
6. Thumb hook is "Hit or Miss?"; brief.md updated.
7. Equation spacing even everywhere.
8. Multiplication signs between the dice in sol1-faces and sol1-cases.
9. Example 3, 6 -> 2 shown with "6 boxes, 1 way each".
10. First example is 4, 3; groups tint when named; example box dark.
11. Four late results moved earlier.
12. Numeral dice in the variant answer.
13. Question card in one weight.
All stills (end of line, mid-line, thumb) re-rendered and read after the last change; narration and voice unchanged.
