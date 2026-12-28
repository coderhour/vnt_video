# Review

Own answer 42 (C), variant 30; `verify.py` OK. All numbers, mixes, sets and the bump cycle on screen are right for this question except item 1. No AMC 8 / parent leftovers, no leaks.

1. MUST sol1-count L3: the row reads "3 6 9 + all of 1 4 7", which is six digits, not five. Fix: "2 of" before the tiles, "3 ways" stays above "+ all of 1 4 7 = 3 sets" (it was gone after 1.2 s).
2. MUST sol1-count: the counts column sits right beside the 2-group column with no header, so rows read "2 2 27". Fix: "sets" header, moved right.
3. MUST sol1-count L5: "3 x 3 x 3 = 27" runs to x = 1878. Fix: smaller, further left.
4. MUST traps: "= 36", "= 39", "= 45" stay under 2 s; the next card's chip pops up over the old one (B at 215 vs 224, D at 384 vs 392). Fix: cards change on the chip's word, results come earlier.
5. MUST traps E: the strike stops short of the pill and runs over the top of the letters. Fix: centred, full width.
6. MUST sol1-groups L0: the "126 sets" chip overlaps the 9 tile. Fix: tighter row, centred.
7. MUST sol1-sets L2: 126 has no "where from". Fix: the choose fraction under it.
8. MUST variant-answer: no reason why two of each works or why the others fail. Fix: "adds to 6", "other mixes add to 4, 5, 7 or 8" (asserted in verify.py).
9. NICE question: "AMC 10-style" chip cut off by the card; choice row off centre; highlighted words thin before they are lit.
10. NICE asked L0: "<" signs partly hidden by the tiles. Smaller tiles.
11. NICE sol2 L2: "a full lap" is confusing on a ring of nine. Now "and 3 changes nothing".
12. NICE sol2: remainder labels touch tiles 2 and 9; "126" sits lower than "/ 3 = 42".
13. NICE split equations have uneven gaps ("3= 39", "+3"). `{}` before the operator.
14. NICE sol1-mixes: text low in the row pills. variant: strip off centre. recap: chip touches the text. Last ring label says what is unchanged.

## Fixed

1. "2 of" before the 3 6 9 tiles; "3 ways" stays on its own line above "+ all of 1 4 7 = 3 sets".
2. "sets" header added, counts column moved to x = 795.
3. "3 x 3 x 3 = 27" now ends at about x = 1848; the final sum is 72 px with the answer box clear of "=".
4. Trap cards change on "thirty-nine", "forty-five", "other", "one hundred"; the three results stay about 2 s or more.
5. Strike centred on "test for 3" and as wide as the pill.
6. Digit row 385-1535, clear of the "126 sets" chip.
7. Fraction (9x8x7x6x5)/(5x4x3x2x1) = 126 added.
8. "2 of each group: adds to 6, 3 ways each" and "other mixes add to 4, 5, 7 or 8: fail"; assert added to verify.py.
9. Chip moved up, choices centred, highlighted words bold from the start.
10. Tiles 96 px, "<" fully visible.
11. "5 = 3 + 2, and 3 changes nothing", shown with "two".
12. Labels moved out; 126 / 3 = 42 on one baseline, closer together.
13. Even spacing in the split equations.
14. Row text centred, strip centred, recap text lower, "remainder + 6 -> no change".

Narration unchanged. Left as is: the trap cards have free space on the right.
