# Review: 2026-12-24-most-numbers-make-100
Re-solved blind: 100 = runs of 5 (18-22) and 8 (9-16), so 8 = C; variant 63 -> 9 (3-11). verify.py passes.

1. MUST middle L4-6: "the count must divide 100" is false for even counts (8 doesn't). Fix: "an odd count must divide 100".
2. MUST stairs L2: column 14 pops up on the "one" of "ninety-one", 2 s early, beside "1 + ... + 13 = 91". Fix: cue on "One more step".
3. MUST results gone in under 2 s: "5 works!", the red tiles of 25, "same sum", "105 > 100", "not the longest", both B / D crosses, "63 / 5 not whole", "? x 7 = 63", the variant's 9. Fix: hold each into the next line.
4. MUST asked: goal card ends 6 px above the caption, question card close to the pill. Fix: definitions beside the tiles, goal card higher.
5. MUST try1, try2: countdown ring almost touches the caption. Fix: 45 px higher.
6. MUST pairs L1-3: "even count" tag touches the outer arc; "even" fills its tile edge to edge. Fix: tag higher, wider tiles.
7. MUST variant-answer L2: "5 pairs" tag touches the arc. Fix: moved.
8. MUST middle L6: "middle 4" tag touches chip 5 and 4 has no "where from". Fix: 100 / 25 = 4.
9. MUST intro, thumb: tile row is cut off at the right edge. Fix: fewer tiles and "...".
10. MUST stairs L3-4: labels stay 1-13 on a lifted staircase, and the lift is still up while "13 steps leave 9" is said. Fix: labels follow the blocks, lift comes down first.
11. NICE pairs L6-7, stairs L4-5, traps E: 4 and 20 pairs, the leftovers and pair sum 20 have no "where from". Fix: working / a "hold" column.
12. NICE pairs L8-9: the answer badge is drawn twice and dips in the cross-fade. Fix: one badge.
13. NICE middle L1, stairs L1, traps L1: stage nearly empty for 2-4 s. Fix: tiles / goal line earlier.
14. NICE stairs: two-digit labels almost touch. Fix: wider columns.
15. NICE captions: "12 and 13. 3 more" reads as 13.3, "22. 11 leave" as 22.11. Fix: caption overrides.
16. NICE parts.tsx: unused parts and props of the parent (Ledger, PairBr, Chime, rings, tags). Fix: removed.
17. NICE recap: the even card drops "odd" from the spoken "odd pair sum"; "≥" is not kid wording. Fix: words.

## Fixed
1. Title says "an odd count must divide 100".
2. Column 14 comes with "One more step" and leaves with "So try thirteen".
3. All held about 2 s or more; traps switch inside the next line; "? x 7 = 63" stays and becomes "9 x 7 = 63" on "Nine".
4. Card at y 145, definitions beside the tiles, goal card ends near y 772.
5. Ring centre at y 555 instead of 600.
6. Tag at y 135, tiles 136 px wide.
7. Tag moved up and left, clear of the arc.
8. 100 / 25 = 4 replaces the tag.
9. 14 tiles + "..." in the intro, 4 + "..." on the thumb.
10. Labels count the real blocks; the lift comes down before "13 steps leave 9".
11. 100 / 25 = 4, 100 / 5 = 20 and the "hold" column added (asserted in verify.py).
12. One badge, outside both windows.
13. Blank tiles from the start, "goal: exactly 100 blocks", trap A tiles on "first".
14. Columns 72 px wide.
15. Two caption overrides; no audio or timing changed.
16. Unused parts and props removed.
17. "odd pair sum", "at least 1".
