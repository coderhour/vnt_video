# 2026-12-24-three-gaps-multiplied (amc_practice_amc8_number_theory_template:c1-870)
**Answer:** 30, choice E (index 4), for example a = 0, b = 3, c = 5. **Variant answer:** 56 (from 35, 45, 56, 63, 75; for example 0, 1, 8)

**Prompt (verbatim):** Three whole numbers \(a\), \(b\), \(c\) are chosen. Which of these could be the value of \((a-b)(b-c)(c-a)\)?
**Choices:** A \(9\), B \(15\), C \(21\), D \(27\), E \(30\)

**Parent:** none (NEAR). All scenes are new. Lines are scene:line, counted from 0.

## Figure
Three round tokens a, b, c in a triangle; an arrow a to b, b to c, c to a carries each difference. Odd = violet #7b61ff, even = green #0cc281. Letters are lowercase.

## Not on screen before
- "even product": sol1-types:4. The numbers 0, 3, 5: sol1-check:0. 30 as the answer: sol1-check:3 (as a choice chip it is fine).
- Before the pause the tokens hold letters only, no example numbers and no odd/even colors.
- Variant: 0, 1, 8 at variant-answer:3; 56 marked at variant-answer:4.

## Scenes
- intro:0 three blank tokens, three arrows, "x x = ?".
- question:1 letters a, b, c; :2 the three brackets build one by one; :3 choice chips.
- asked:0 the arrows light around the loop; :1 "could be?" over the chips. try1 pause card.
- sol1-types:0 two bins, odd and even; :1 three tokens fall, two share a bin (show 2 + 1, then 3 + 0); :2 odd - odd = even, even - even = even; :3 one arrow turns green;
  :4 "even x anything whole = even"; :5 chips 9, 15, 21, 27 crossed out.
- sol1-check:0 tokens 0, 3, 5; :1 differences -3, -2, 5; :2 (-3)(-2) = 6, 6 x 5 = ?; :3 reveal 30, badge E.
- sol2:0 number line, three dots, gap arcs (no numbers); :1 small gap + small gap = whole gap; :2 odd + odd = even; :3 one arc green; :4 30 = 2 x 3 x 5, 2 + 3 = 5;
  :5 dots at 0, 3, 5; :6 tip card.
- traps (all, A, B, C, D, D), three gap bars that never close: :0 "odd: no gaps fit", one try each; :1 1, 3 against 3; :2 1, 3 against 5; :3 1, 3 against 7; :4 3 x 3 x 3; :5 3 + 3 = 6.
- variant:0 the loop again; :1 chips 35, 45, 56, 63, 75. try2 pause.
- variant-answer:0 "even" test runs over the chips without marking one; :1 bars small + small = big; :2 1 + 7 = 8; :3 dots 0, 1, 8, "(-1)(-7)(8) = ?"; :4 reveal 56.
- recap:0 "3 numbers, 2 types"; :1 SignOff "See you at the next one!".

## Traps
- D 27 (bank note): a difference of 3 used three times. A 9, B 15, C 21: no slip claimed; odd factors whose gaps don't add up (every other split is odd too).

**Thumb:** chip "AMC 8 Practice", hook "Pick 3 numbers" (last word red); the loop a, b, c with minus signs. No odd/even colors, no 0, 3, 5.
