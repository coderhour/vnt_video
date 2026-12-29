# Review: 2026-12-24-one-to-ten-square-pair

Re-solved blind: good pairs {1,4}, {1,9}, {4,9}, {2,8} of 45 = 4/45 (C); 1 to 12 adds {3,12}: 5 of 66. verify.py OK. No number, board size or pair of the twin is left.

1. MUST traps L6: `6 - 4 = 2 too many` on screen under 1 s, then an empty red card for 3 s. Hold D/E into the next line, open the 3 × 3 card at "itself".
2. MUST sol2 L4: `8 × 8 = 64` gone after 1.4 s, and 64 shown before the second "eight". Keep it, split the row, move the "4 pairs" chip below it.
3. MUST sol1-rule L1: `leftover × leftover` / "only these matter" gone after about 1 s. Hold to "repeated".
4. MUST sol1-rule L2: the conclusion "equal leftovers" shows 2.7 s before it is said, above its reason. Reason first, conclusion at "they're".
5. MUST asked L1: `5 × 5` complete for under 1 s. Hold it into line 2.
6. MUST sol1-leftover L3: the label "square" shows before the 9 it belongs to. Cue on "nine".
7. MUST sol1-leftover L1: the arrow runs into the "a number" chip; the rule is gone 1 s after "keep what's left". Move the arrow, keep the header all scene.
8. MUST traps: fractions touch the card's top border and the row below, D/E sums touch the bottom border, cards nearly touch the caption. New card and row positions.
9. MUST variant L1: "1 to 12" is on the card 4 s before it is said while the board is missing. Start from tiles 1 to 10; 11, 12 and the card come with "twelve".
10. NICE variant-answer: "leftover 1" and its counter are off the triangle's centre; 5/66 reaches y 870. Centre them, move the answer up and right.
11. NICE split rows: `10 ×9= 90` has no space before the operator. Fix in `EqSplit`.
12. NICE recap L1: the rule shows before "exactly when". Cue on "exactly".
13. NICE captions: "Leftover / 1: 1, 4 and 9" breaks between the word and its number (sol1-groups, variant-answer). No-break space.
14. NICE small: intro × off centre, "first pick second pick" nearly touching, "left out" before its tiles, {3, 5} before "five", sol2 column far right, unused helpers.

## Fixed

1. D and E stay about 4 s into line 7; the 3 × 3 card opens at "itself".
2. `8 × 8 = 64` builds with the words and stays to the end of sol2; "4 pairs" and the two chips moved below it.
3. Line 1's row stays until "repeated".
4. Reason at "two", conclusion below it at "they're".
5. `25 = 5 × 5` stays until "doesn't" (2.4 s).
6. Label cued on "nine".
7. Arrow and chips moved apart; the header stays all scene.
8. Cards at y 135 to 820 (D/E 135 to 525), rows re-spaced, nothing touches a border or the caption.
9. Tiles 1 to 10 first; 11, 12, the label and the card come with "twelve".
10. Label and counter centred on the triangle; 5/66 at the right, above y 810, confetti beside it.
11. `lead()` in Composition.tsx restores the space before a leading operator.
12. Cued on "exactly".
13. No-break space in both captions; voice check OK again, no clip or timing changed.
14. All done; `lo`, `Strike` and the `interpolate` import removed.
