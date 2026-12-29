# Review: 2026-12-24-net-fourteen-wide-and-tall

Blind solve: 2w + 6 = 14, w = 4; 2w + 2h = 14, h = 3; 6 x 4 x 3 = 72 (C). Variant: w = 5, h = 3, 150. Both agree. All three drawn nets fold (rows w, h, w, h; flaps w by h on an h row).

1. MUST - sol2:5: the caption says "With 72, h 3." while the voice says "h is three"; the reworded line also lost "then the column is". Fix: "Choice C, seventy-two, makes h three. Then the column is four, three, four, three: ..." with a caption that matches.
2. MUST - asked:0: "volume = length x width x height" ends at x = 1890, off the safe area. Fix: smaller row.
3. MUST - question, asked:0: the off-scale net shows 14, 14 and 6 for 25 s with no "not drawn to scale" note. Fix: the note comes with the 6.
4. MUST - traps:0: "= 16" stays 1.3 s and "taller than 14" 1 s. Fix: hold E until "eighty-four"; same for A.
5. MUST - variant-answer:1: h = 3 stays about 1 s; the 2 of 16/2 touches the 8 of 5 + h = 8. Fix: keep w = 5 and h = 3 as chips above the box; space the rows.
6. MUST - traps: the card's bottom border touches the two-line caption. Fix: shorter card.
7. MUST - all labelled nets: w and h sit in the middle of the column's rectangles, so they read as names of the faces, not lengths (in sol1-across an "h" sits in the band that stands for 6). Fix: put them beside the right edge they measure.
8. NICE - intro, question:3: the net folds into a cube, which this net can't make. Fix: a box with the drawn net's own proportions.
9. NICE - sol2: the check mark sticks out of the green row; "choice" and "h" headers nearly touch.
10. NICE - variant-answer:3: "150" touches the rim of its badge; the 10 is tight against the note.
11. NICE - traps, variant-answer: "6 x14", "5 +2", "w +10": uneven operator spacing.
12. NICE - asked:1: the caption reads "the other 2". Fix: "the other two".
13. NICE - verify.py never looks at the drawn nets. Fix: asserts that all three fold, the variant's labels included.

## Fixed
1. Done: line reworded, re-voiced (check passes), caption matches; chapter times updated in meta.json.
2. Done: row at 56 px, ends at x = 1820.
3. Done: note appears with the 6 and stays.
4. Done: E holds until "eighty-four", A until "sixty".
5. Done: w = 5 and h = 3 chips stay until "layer"; rows moved up and spaced.
6. Done: card 35 px shorter.
7. Done: w and h sit beside the right edge, in the variant too.
8. Done: both boxes use the drawn net's proportions.
9. Done: row wider, header moved.
10. Done: smaller number in the badge, note moved right.
11. Done: even spacing.
12. Done: caption override.
13. Done: fold, scale, ruler and label asserts added; no old assert changed.
