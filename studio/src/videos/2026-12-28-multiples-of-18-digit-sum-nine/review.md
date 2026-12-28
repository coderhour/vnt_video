# Review (fresh check, 2026-12-28)

Maths re-solved blind: 715 + 330 + 126 + 35 + 5 = 1211 (E); variant 220 + 35 = 255; 2002 / 2 = 1001; 2002 - 1211 = 791. verify.py passes.

1. MUST sol1-rule L0: label "2 and 9 share no factor" is false as written (they share 1). Fix: "no factor bigger than 1".
2. MUST sol1-rule L2: the "divisible by 9" chip vanishes at the line start and only returns when said. Fix: keep it until the green one replaces it.
3. MUST sol1-table L2-L3: helper digits sat in the "3 digits" / "4 digits" rows, labels crossed by gridlines, so they read as table entries. Fix: own panel, "each pair adds to 3".
4. MUST sol2-dots L2: "empty group = 0" touches the dividers. Fix: move up.
5. MUST traps L3-L4: 2002 runs edge to edge in its cell. Fix: no enlarging for 4-digit numbers.
6. MUST variant-answer L3-L5: "0 -> 9: 220" is unexplained notation; the sum touches the table header; no row head. Fix: "last digit 0: 220 ways", sum higher, "4 digits" row head.
7. MUST recap L1: six dots float without their card, empty first 3 s, a divider falls through the title. Fix: gate on the words, keep the boxes until then, shorter drop, dividers centred in the gaps.
8. NICE question / variant card: text re-wraps when a phrase lights up. Fix: constant font weight.
9. NICE asked: choice row touches the card. Fix: gap.
10. NICE sol1-split: "last digit" tag at x 1875. Fix: strip 15 px left.
11. NICE sol1-table L4: the arrow under the bracket is a stub off the 4. Fix: light the 4 instead.
12. NICE sol1-rule L3: "even" shown before said; digit chips off centre. Fix: cue, centre.
13. NICE sol2-dots L0: empty for 3 s. Fix: chip earlier.
14. NICE traps: strikes invisible (last 12 frames), "last digit" label jammed under the A pill, bar digits on the card edge, bars unlabelled, red count before its word. Fix: each.
15. MUST thumb: "a" wraps alone on its own line. Fix: "All Below / a Million".

## Fixed
1. Label now "2 and 9 share no factor bigger than 1".
2. The "divisible by 9" chip stays until the green one replaces it.
3. New / old digits on their own panel with "each pair adds to 3".
4. "empty group = 0" clears the dividers.
5. 2002 fits its cell.
6. Variant answer in words, sum clear of the table, "4 digits" row head.
7. Recap: boxes stay until "running totals"; dots come with their card; dividers centred, short drop.
8. Question card no longer re-wraps.
9. Gap between the card and the choices.
10. Box strip moved left, tag ends near x 1860.
11. The 4 lights up on "column"; arrow removed.
12. "even" cued to its word; digit chips centred.
13. "last digit 0" chip comes in on "each case".
14. Strikes last over 1 s and stay inside the pill; label, bars and red counts fixed; bars labelled "ways for each last digit".
15. Thumb wraps "All Below / a Million".
