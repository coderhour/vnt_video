# 2026-12-24-lily-three-steps-fifty (amc_practice_amc8_arithmetic_template:c1-976)
**Answer:** 4, choice D (index 3): starts 13, 41/3, 47/3, 49/3. **Variant answer:** 3 (add 6, subtract 6, double, end 40: starts 20, 17, 23)

**Prompt (verbatim):** Lily starts with a number. She adds 4, multiplies by 3, and subtracts 1, doing each step once in some order she chooses. She ends with 50. The starting number does not have to be a whole number. How many different starting numbers are possible?
**Choices:** A \(1\), B \(2\), C \(3\), D \(4\), E \(6\)

**Parent:** none (NEAR; 2026-12-01-add-three-or-double also works backward, but there keys repeat). All scenes are new.
Lines are scene:line, counted from 0. No figure to scale. Fractions are written as stacked fractions, never as decimals.
Step cards: "+4" green #0cc281, "x3" violet #7b61ff, "-1" amber #f5a524. A chain runs start -> card -> card -> card -> 50; undoing runs right to left with the opposite cards.

## Not on screen before
- "6 orders": sol1-undo:0. 47/3: sol1-ends:1. 41/3: :3. 13: sol1-middle:1. 49/3: :2. The count 4: sol1-middle:5 (the step "+4" and the choice row are fine).
- Variant: 20 variant-answer:0, 17 :1, 23 :2 (23 and 17 also appear as middle values: see the lines), the count 3 only :4.

## Scenes
- intro:0 "? -> [ ] -> [ ] -> [ ] -> 50" with blank cards.
- question:1 Lily with "?"; :2 the three cards, then they shuffle; :3 end box 50, chip "fractions are OK"; :4 choice row.
- asked:0 end box solid, card order "?", start box "?". try1 pause card.
- sol1-undo:0 "3 x 2 x 1 = 6 orders", six empty rows in three pairs; :1 arrows turn right to left; :2 each card with its opposite: +1, -4, divide by 3.
- sol1-ends:0 pair 1 (x3 first): 50 + 1 - 4 = 47; :1 47/3, the +4 and -1 cards swap, both rows share one start; :2 pair 2 (x3 last): 50/3; :3 50/3 - 9/3 = 41/3, both rows share one start.
- sol1-middle:0 pair 3 lights; :1 +4, x3, -1: 51, 17, 13; :2 -1, x3, +4: 46, 46/3, 49/3; :3 the x3 card stands like a wall between the others; :4 39/3, 41/3, 47/3, 49/3 in a row, no counter; :5 reveal 4 starting numbers, badge D.
- sol2:0 a card before x3 gets three copies; :1 "+4: 12 or 4"; :2 "-1: 3 or 1"; :3 "3 x start + extra = 50"; :4 2 by 2 grid, top row 12 - 3 = 9, 12 - 1 = 11; :5 bottom row 4 - 3 = 1, 4 - 1 = 3, all four differ; :6 tip card.
- traps, one red card per line (E, C, B, A): :0 six rows, two pairs joined; :1 three slots for x3, the middle slot splits in two; :2 the middle pair missing; :3 only 13 kept.
- variant:0 cards "+6", "-6", "x2"; :1 end box 40. No choices. try2 pause.
- variant-answer:0 +6 and -6 cancel, 40 / 2 = 20; :1 +6, x2, -6: 46, 23, 17; :2 -6, x2, +6: 34, 17, 23; :3 the starts 20, 17, 23; :4 reveal 3 starting numbers.
- recap:0 "undo every order, then look for repeats"; :1 +4 and -1 swap when neighbors, x3 between them blocks it; :2 SignOff "Happy undoing!".

## Traps
- E 6 (bank note): counted all 6 orders; two starts come up twice.
- C 3: what you'd get if you gave each place for the x3 (first, middle, last) one start. B 2: x3 first and last only, the middle forgotten. A 1: only the whole number 13 kept.

**Thumb:** chip "AMC 8 Practice", hook "Where did she START" (last word red, with a ?); "? -> +4, x3, -1 (shuffled) -> 50". No fractions, no 13, no 6.

## As built (Composition.tsx)
- All scenes new (no parent code). One `Row` chain component (start, card, card, card, end; arrows turn right to left when undoing); sizes BIG / TIGHT (sol1-undo, six rows) / MINI (pause cards).
- sol1-undo: formula "3 x 2 x 1 = 6 orders" top right, six rows left, undo chips right. sol1-ends: pair 1 and pair 2 as two rows each (pair 1 dims at :2), equations at the right.
- sol1-middle: both rows lit, x3 card ringed (:3), then a row of 39/3, 41/3, 47/3, 49/3 and the "4 starts" badge + "Choice D" at :5.
- traps: top chip row, active chip struck; E six order chips (2 pairs marked "same start"), C three place headers, B middle forgotten, A 13 kept and the fractions shown as allowed.
- variant-answer: three rows (x2 first, +6 x2 -6, -6 x2 +6) with the +6/-6 pair boxed as "cancel", then the starts 20, 17, 23.
- Voice reworded (bank of three lines): "Suppose the multiply...", "just one starting number", "put the multiply first and last".
- After review: chains are 140 px high with tighter stacked fractions (`Val`); sol1-undo opens on the three step cards; the variant has no "start = ?" chip; variant-answer adds the note "x2 last: also 20".
