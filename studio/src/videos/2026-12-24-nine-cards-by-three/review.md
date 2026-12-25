# Scene review: 2026-12-24-nine-cards-by-three
Blind solve: 30 of 84 = 5/14, choice B; variant 42/120 = 7/20. verify.py recomputes both and every trap. No parent leftovers in numbers, letters or labels.
1. MUST traps:3 the red crosses on the drawn cards 4 and 5 lie under the greyed cards (z-order), almost invisible. Fix: draw them on top.
2. MUST traps:3 the "2/8" label runs into the thick path line, and the line is amber (= remainder 2). Fix: move the label off the line, make the path violet.
3. MUST traps:3 the strike on 3/8 crosses only the numerator. Fix: strike the whole fraction.
4. MUST traps choice cards and the three 1/3 blocks: fractions touch the border. Fix: taller boxes.
5. MUST sol1-groups:1 cards still in the row cover the first panel and its "remainder 0" label while the others slide. Fix: row below the panels.
6. MUST variant-answer:0 "6 orders" floats under the gap, not at the 6. Fix: put it beside the 6.
7. MUST variant-answer:2-3 heading and counts are jammed under the "remainder" pills. Fix: more vertical room.
8. NICE question "3 different cards" is not centred under 2, 4, 9; the choice row is left of centre.
9. NICE sol1-count, variant-answer: the two "÷ 6" tags sit at the fraction bar. Fix: one beside the top number, one beside the bottom.
10. NICE sol1-groups:3 0, 3 and 6 are green before "zero, three and six work". Fix: colour with the circles.
11. NICE sol2 3/7 floats between the two branches. Fix: down to its own edge.
12. NICE try2 has no figure. Fix: the ten cards.
13. NICE traps:5 caption breaks as "0 / + 0 + 0"; similar breaks in traps:7, sol1-total:2, sol1-groups:1. Fix: no-break spaces.
14. NICE asked:0 the tick sits against "15".

## Fixed
1. Crosses drawn on top, at the lower edge of cards 4 and 5, so the numbers stay readable.
2. 2/8 moved off the line; the path is violet.
3. The strike runs through the whole 3/8.
4. Choice cards and 1/3 blocks taller, gap under "choice X".
5. The nine cards start below the panels.
6. "6 orders" sits beside the 6.
7. Variant counts moved down, pills off the panel border.
8. Label and choice rows centred.
9. "÷ 6" tags beside top and bottom numbers.
10. 0, 3, 6 turn green with their circles.
11. 3/7 sits on its own edge.
12. Ten cards added to try2.
13. Four captions changed in narration.json and timeline.json (spoken text and audio unchanged).
14. Tick moved right.
