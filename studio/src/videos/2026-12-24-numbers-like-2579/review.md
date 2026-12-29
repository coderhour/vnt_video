# Review: 2026-12-24-numbers-like-2579
Blind answer 126 = C, variant 36, traps 84 / 120 / 210 / 252 recomputed; `verify.py` OK. Reworded traps:1 "allows a zero, so it picks four digits out of ten" = 10·9·8·7 ÷ 24 = 210: same claim as HEAD's "lets zero in".
1. MUST variant, try2: the seven ? flags sit exactly on the labelled rungs 1 to 7, so they read as 1234567. Fix: no ruler, no rungs, uneven steps.
2. MUST traps:3: chip "3 digits and a zero" sounds like four digits (3 + a zero); the slip is three digits with zero allowed. Fix the text, cue it to "zero allowed".
3. MUST asked:1: the crossed-out 0 flag runs into the caption box. Fix: raise the trail.
4. MUST try1: the 9 flag touches the choice chips and the ground touches the caption. Fix: chips up, trail up.
5. MUST variant-answer:0, traps:3, traps:4, sets:0: empty stage (or empty card) for 3 to 5 s. Fix: slots, tiles and strip come in earlier (nothing unspoken is given away).
6. NICE sol2:3: slot "1,2" reads like one number, the later rows say "1–3". Fix: "1–2".
7. NICE sol2:3: nothing shows why 15 pairs become 30. Fix: row 2 × 15 = 30 on "pairs" / "thirty".
8. NICE traps:0: ÷ 6 has no "where from". Fix: note "3 digits: 3 × 2 × 1 = 6 orders".
9. NICE asked:0: "every step goes up" with no line or arrow from 5 to 7. Fix: full 2579 trail until 2559 is said.
10. NICE sol2-rest:4: the green box cuts through the "total" header. Fix: box the whole column.
11. NICE sol2-rest:3: strip greys out 1 to 7 while the first slot says 1–7. Fix: keep them green.
12. NICE all equations: uneven spacing ("9 ×8 ×7", "=?"). Fix: operators get normal KaTeX spacing.
13. NICE traps: red card ends 8 px above the caption. Fix: shorter card. Unused parent helpers removed.
## Fixed
1. Variant and try2: no ruler or rungs, seven uneven heights; `verify.py` asserts none sits on a digit's height.
2. Chip now "3 digits, zero allowed", on "zero allowed"; slots centred.
3. Asked trail raised 30 px, the crossed 0 clears the caption.
4. try1: chips moved up under the card, trail on the `SMALL` layout.
5. variant-answer slots and sets strip from frame 0; trap B slots and trap E's 3589 come in with the choice number.
6. Slot shows "1–2".
7. Row 2 × 15 = 30 added; the 30 carries on in the table.
8. Note "3 digits: 3 × 2 × 1 = 6 orders" added.
9. Full 2579 trail with three arrows until 2559 is said.
10. Green box now holds the whole total column, header included.
11. 1 to 7 stay green for second digit 8.
12. Operators have even spacing.
13. Red card 20 px shorter; unused helpers removed. `verify.py` also asserts each fixed flag's height = its digit.
