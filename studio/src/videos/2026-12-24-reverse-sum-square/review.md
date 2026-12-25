# Review: 2026-12-24-reverse-sum-square
Blind solve: 484 -> 3, 625 -> 4, 1089 -> 8, total 15 (D). Variant (cubes): 343 only, 122 and 221, so 2. On-screen maths all correct; no parent leftovers.
1. MUST variant-answer L6-L7: "2 numbers" and both pairs vanish after about 1.4 s. Keep them up through the last line.
2. MUST sol2 L5: "15 again" is up about 1.5 s. Hold the list 22 frames longer.
3. MUST question: the card re-wraps from 3 to 4 lines when the first phrase is marked. Constant-weight highlight.
4. MUST try1: the countdown ring runs behind the caption. Move it up. asked: "not a square" chip touches the caption.
5. MUST sol1-count, variant-answer: "no zeros", "8 pairs", "too big" chips past x = 1880. Shift left.
6. NICE sol1-twenty L1-L2: nearly empty, and "same remainder" is not explained. Show sum = (a multiple of 20) + outer total.
7. NICE sol1-count L3: "middle digit 4 / 6 / 9" has no "where from". Show 484 = 404 + 20 x 4 etc.
8. NICE sol2 L3: totals crossed out with no evidence. List the squares in reach (asserted in verify.py).
9. NICE sol1-test L1: nearly empty. Show the four totals to test.
10. NICE variant-answer L4: 1728 < 1818 (outer total 18) was in brief.md but not on screen.
11. NICE sol1-form L1: "+ 1" shown before it is spoken. Uneven spacing around + and =.

## Fixed
1. Pairs and "2 numbers" stay beside the 122 + 221 board to the end of the scene.
2. The list and "15 again" leave 22 frames later (about 2.2 s on screen); "When to use it" follows.
3. Local constant-weight highlight, card 1360 wide at 54 px: always 3 lines.
4. Countdown moved up 35 px; "not a square" chip is smaller and higher.
5. All three chips now end inside x = 1880.
6. Formula line plus "= (a multiple of 20) + outer total" added.
7. The three chips show 484 = 404 + 20 x 4, 625 = 505 + 20 x 6, 1089 = 909 + 20 x 9.
8. Squares in reach listed for totals 10, 11, 15, 16; assert added to verify.py.
9. Total 4, 5, 9, 16 shown as outlines, filled in turn.
10. "1728 < 1818" added.
11. "+ 1" appears on "once more"; equation parts use KaTeX spacing.
No narration change. Duration 5:42.
