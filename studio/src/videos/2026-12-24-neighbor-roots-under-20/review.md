# Review
Blind solve: √99 + √100 < 20 < √100 + √101, so 99 values, choice B; variant 48. Bank, script and verify.py agree. No parent leftovers.

1. MUST sol2:5: the "works ✓" chip covers the "400" of "area < 399 < 400". Fix: working in the row, "399 < 400: works ✓" on its own row.
2. MUST sol2:2-7: the two amber rectangles have no label, so a kid can't tell what they are. Fix: a stacked "√n × √(n+1)" label that fits, in dark amber.
3. MUST sol2:3-4: "between n and n + 1", "4n + 1" and "4n + 3" come from nowhere. Fix: show √n√n < √n√(n+1) < √(n+1)√(n+1), and the sum of the pieces.
4. MUST try1: "not drawn to scale" is hidden under the caption. Fix: move the bars up.
5. MUST asked:1-2: "n = 9" covers the bottom edge of choice C; the goal chip touches the caption. Fix: chip left of the bars, goal chip up.
6. MUST variant-answer:2: the limit line is gone while the voice says it works; no "gap stretched" note; the chip touches the caption. Fix: keep the line, add the note, chip up.
7. MUST variant-answer:1: "n = 49 fails" shows for 1 s. Fix: chip from "over fourteen", held into the next line.
8. MUST traps:2: "√99 < 10 ✓" shows for under 1 s. Fix: cue on "other one", hold into line 3.
9. MUST intro / question: the "limit 20" label ends at x 1884. Fix: shorter bars.
10. NICE sol2:7 "limit 15 : 15 ÷ 2 = 7.5" (never spoken): true, and the method does settle 15 (last n = 55, 4n + 3 = 223 < 225). Shows for about 2.3 s. Kept, reworded to match the voice: "limit 15: half is 7.5".
11. NICE sol1-aim:2: 100 shows before it is spoken. Fix: split the row.
12. NICE traps:4, :6: no "where from" for 199, and an empty stage before 400 ÷ 2. Fix: "so n ≤ 199"; the slip shown again above 400 ÷ 2.
13. NICE traps:5: the ≠ row comes before the 5. Fix: cue on "only five".
14. NICE question:1: empty stage. Fix: the bars stay until the rule is read.
15. NICE everywhere: no space before = and < in rows built from parts. Fix in EqSplit.
16. NICE sol1-aim:0: the limit line has no label. Fix: label from the start.

## Fixed
1. Working in the row, "399 < 400: works ✓" on its own row.
2. Both rectangles labelled "√n × √(n+1)".
3. Product chain added; the area rows show the sums of the pieces (asserted in verify.py).
4. Bars moved up, the note is visible.
5. "n = 9" sits left of the bars, the grid leaves first; goal chip moved up.
6. Limit line stays, note added, chip moved up.
7. Chip starts at "over fourteen" and is held into line 2 (about 3.9 s).
8. Cue on "other one", held 2 s into line 3.
9. Bars shortened, the label ends at x 1844.
10. Kept as "limit 15: half is 7.5".
11. Row split, "= 100" on its word.
12. "so n ≤ 199" added; the slip shown above 400 ÷ 2.
13. ≠ row on "only five", "= 5" on its word.
14. Bars stay through line 1.
15. Spacing fixed in EqSplit.
16. Label from the start.
