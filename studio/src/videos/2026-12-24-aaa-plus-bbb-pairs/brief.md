# 2026-12-24-aaa-plus-bbb-pairs (amc_practice_amc8_number_theory_template:c1-756)
**Answer:** 6, choice B (index 1): (2,8), (3,7), (4,6), (6,4), (7,3), (8,2), with C = 1. **Variant answer:** 4 (AAA + BBB = 1CC2, C = 3: (4,8), (5,7), (7,5), (8,4))

**Prompt (verbatim):** In \(\overline{AAA} + \overline{BBB} = \overline{1CC0}\), each letter stands for a digit. Different letters stand for different digits, and no number starts with \(0\). How many ordered pairs \((A, B)\) are possible?
**Choices:** A \(4\), B \(6\), C \(7\), D \(8\), E \(9\)

**Parent:** none (NEAR; 2026-11-29-repdigit-product is a multiplication puzzle). All scenes are new.
Lines are scene:line, counted from 0. No figure to scale.
Column addition of tiles: A green #0cc281, B violet #7b61ff, C amber #f5a524, printed digits grey. Tiles of one letter always change together.

## Not on screen before
- A + B = 10: sol1-ones:2. C = 1 and the carry: :3. 1110: :4. The list of nine pairs: sol1-pairs:0. The count 6: sol1-pairs:4. 111: sol2:0.
- Before the pause no digits stand in for A, B or C in the sum (asked:0 may show 222 on its own, away from the sum).
- Variant: A + B = 12 variant-answer:0, 1332 and C = 3 :1, the count 4 only :5.

## Scenes
- intro:0 the letter sum as tiles, face down, the printed 1 and 0 face up.
- question:1 AAA + BBB = 1CC0; :2 rule chips "different letters, different digits" and "no number starts with 0"; :3 "ordered pairs (A, B)?", choice row.
- asked:0 AAA -> 222; :1 (A, B) and (B, A), "two pairs". try1 pause card.
- sol1-ones:0 ones column glows, "A + B ends in 0"; :1 "not 0", range 2 to 18; :2 "A + B = 10"; :3 write 0, carry 1, tens 10 + 1 = 11, C = 1; :4 hundreds 11, 1110; :5 the grey printed 1 beside the amber C tile, "both may be 1".
- sol1-pairs:0 nine rows (1,9) to (9,1); :1 rows 1 and 9 crossed out; :2 row (5,5) crossed out; :3 the kept rows light with their flips, no counter; :4 reveal 6 pairs, badge B.
- sol2:0 "AAA = A x 111"; :1 "(A + B) x 111"; :2 9 x 111 = 999, "at least 10"; :3 "at most 9 + 8 = 17"; :4 10 -> 1110 ticked, 11 to 17 -> last digits 1 to 7 crossed out;
  :5 digits 0 to 9, with 0, 1, 5, 9 crossed out, six left; :6 each A tied to one B; :7 tip card.
- traps, one red card per line (E, D, C, A): :0 nine rows, none crossed out; :1 only (5,5) crossed out; :2 only the rows with a 1 crossed out; :3 (4,6) and (6,4) missing, they pop back.
- variant:0 the sum with 1CC2; :1 "how many pairs?". No choices. try2 pause.
- variant-answer:0 "2 or 12", 222 is too small; :1 12 x 111 = 1332, C = 3; :2 rows A = 3 to 9; :3 (3,9), (9,3), (6,6) crossed out; :4 "7 - 3"; :5 reveal 4 pairs.
- recap:0 "last digit -> A + B -> C"; :1 "list, then cross out"; :2 SignOff "Happy decoding!".

## Traps
- E 9 (bank note): every pair that adds to 10. D 8 (bank note): (5,5) skipped, but the used digit 1 forgotten.
- C 7: what you'd get if you kept (5,5). A 4: what you'd get if you missed a pair and its flip.

**Thumb:** chip "AMC 8 Practice", hook "Crack the CODE" (last word red); the letter tiles AAA + BBB = 1CC0. No 10, 111 or 1110.
