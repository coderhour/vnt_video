# Review: 2026-12-24-pencils-four-students
Own brute force: 84 (C), variant 36. Zero is allowed, and the video says so (question, sol1-row, trap A).
Every sharing drawn checked: 6+0+0+0, 0+0+0+6, 2+2+1+1, 2+1+0+3 (3 dividers); erasers 3+3+1 (2 dividers).

1. MUST traps L6: "each sharing gets counted many times" is false (all six to one student is counted once). Say "most sharings".
2. MUST sol2-add: mirrored rows read front 4, back 2 as 3 × 5, against the "front × back" rule. Use 5 × 3, 6 × 2, 7 × 1.
3. MUST traps: cards say "5 choose 3 = 10", notation never taught. Use plain words.
4. MUST question: blank screen under "Hi, I'm Vantee", card and choices only after frame 240. Show them from the scene start.
5. MUST sol1-count: "6 pencils + 3 dividers" ran into the chapter pill; the "same row!" chip covered 504.
6. MUST traps D: dividers floated without their nine spots for part of the line. Boxes first.
7. MUST traps E: the 2nd and 3rd chips overlapped.
8. MUST sol2-add: sums sat on their cells' bottom border, the header touched the chapter pill.
9. NICE sol1-row: tinted bands were drawn over the pencils.
10. NICE asked L1: the four students were missing from the figure.
11. NICE variant-answer: desks stayed empty beside the 3 | 3 | 1 row, and the 1st desk still read 0 while the table went to 7.
12. NICE variant-answer: uneven gaps in 8 + 7 + … + 1, tick far from it.

## Fixed
- 1. reworded and re-voiced; verify.py asserts 4 sharings counted once, 80 at least six times
- 2. products swapped; asserted in verify.py
- 3. "everyone gets at least 1", "picks 3 of only 8 spots", "picks 4 of 9 spots"
- 4. card, choices and figure up by frame 240
- 5. equation moved under the spots, chip moved right
- 6. boxes appear 1 s before the dividers
- 7. chips spaced wider, arrows follow
- 8. table moved down, sums centred
- 9. bands now behind the pencils
- 10. four "?" desks added
- 11. desks read 3, 3, 1; the 0 clears when the table goes on
- 12. even spacing, tick next to 36
- meta.json chapters match the new timeline (Recap 4:52), length 309.4 s
