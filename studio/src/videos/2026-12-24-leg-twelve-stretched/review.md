# Review: 2026-12-24-leg-twelve-stretched
Blind solve: 37 (E), variant 41. Agrees.

1. MUST asked: only the figure is shown, no question card and no choices; "b" is on screen before it is named. Fix: card + chips + figure, drop "b".
2. MUST sol2 L5: tag says "same gap, same area", but the second gap is drawn 45,100 px² against 32,256. Fix: compute the small square so both areas match; tag "both gaps are still 144".
3. MUST sol2 L7: tip card "step of k: 2bk + k² = 144" is never explained by the voice. Fix: replace by "step of 1 ✗, step of 2 ✓".
4. MUST traps L2 caption breaks inside "9-12-15". Fix: non-breaking hyphens (also "whole-number" in the variant).
5. NICE sol2 L2: the gap keeps the label 144 while the voice says it can't be 144. Fix: label leaves at L2.
6. NICE sol2 L4: 4b + 4 = 144 jumps to b = 35. Fix: row 4b = 140.
7. NICE answer L4 / variant-answer L4: 72 − 37 and 81 − 41 have no "where from". Fix: rows c + b = 72 and c + b = 81.
8. NICE traps L4: side 35 turns red and 37 green, their labels don't. Fix: labels follow.
9. NICE question / try1: figure almost touches the caption; "Pause & try it!" almost touches the card; lit chips touch. Fix: move / wider gap.
10. NICE sol1-setup L6: "= 144" is violet by accident (\color leaks); uneven baselines and "+" spacing in split rows. Fix: \textcolor, baseline alignment.
11. NICE captions mix "One times 144" with "2 times 72". Fix: digits.
12. NICE sol2 L7: about 2 s of empty screen before the card. Fix: card at "pick".

## Fixed
1. asked shows card, chips and figure (same spot as in question); "b" removed.
2. Second gap has exactly the first gap's area (assert added to verify.py); tag "both gaps are still 144".
3. Tip card reads "step of 1 ✗, step of 2 ✓".
4. Captions with non-breaking hyphens.
5. Label 144 leaves when step 1 starts.
6. Row 4b = 140 added.
7. Rows c + b = 72 and c + b = 81 added.
8. Labels 35 and 37 take the colour of their side.
9. Figures raised, countdown moved right, chip gap 32 px; intro figure centred.
10. \textcolor, baseline alignment, "+" spacing.
11. Captions use digits.
12. Card enters at "pick".
