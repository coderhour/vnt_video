# Build brief: 2026-12-24-short-palindromes-by-three
AMC 8-style, question `amc_practice_amc8_number_theory_template:c1-789` (Level 4). Answer **36** (choice C, index 2). Variant answer **15**.
Nearest by wording `2026-11-18-palindromes-by-11` (NEAR: other divisor, other length). Same topic: `2026-12-24-palindromes-abba-by-three`.
Prompt (verbatim): "A palindrome reads the same forward and backward, like \(3553\). How many positive palindromes less than \(1000\) are multiples of \(3\)?"
Choices A-E: 30, 33, 36, 39, 45. The bank has no figure. Line numbers are 1-based inside each scene.
The prompt does not say "positive". 0 would make 37, which is no choice; asked L2 says we count positive numbers.

## Must not be on screen early
- Before sol1: no one-digit or two-digit palindrome, no "1 / 2 / 3 digits" sorting, no a b a, no digit sums.
- sol1-rows L6 shows "30 + 6" with no sum; 36 only at L7. Variant: no 6, 66 or 15 before variant-answer (15 at L6).

## Scenes
- intro: tiles 1 2 1 and 7 4 7 flip about a mirror line and look the same (neither is a multiple of 3); a "/ 3 ?" stamp.
- question: prompt card with 3553 mirrored; L4 choice row.
- asked: L1 111 = 3 x 37, tick. L2 0 struck out, "positive numbers".
- try1: countdown 5 s, question visible.
- sol1-short: three shelves "1 digit", "2 digits", "3 digits". L2 3, 6, 9. L3 33, 66, 99, counter 6.
- sol1-rule: tiles a b a, outside tiles one colour (green), middle violet. L2 test card. L3 a + b + a = 2a + b.
- sol1-rows: table a | 2a + b | b. L1 1: 1, 4, 7. L2 2: 2, 5, 8. L3 3: 0, 3, 6, 9. L4 rows 4-6 and 7-9 copy down, "+3 on a, +6 on the sum".
  L5 3 + 3 + 4 = 10, three brackets, 30. L6 30 + 6. L7 36, tick on C.
- sol2: L1 2a + b = 3a + (b - a). L2 3a fades. L4 three trays of digits {0,3,6,9}, {1,4,7}, {2,5,8}. L5 0 greyed for a, 3 x 4 = 12. L6 9 and 9. L7 30 + 6 = 36.
- traps: the three shelves. A shelves 1 and 2 dark. B shelf 1 dark. D (L3-L4) 030, 060, 090 lose the front 0 and become 30, 60, 90. E 9 x 4 + 6 = 42 < 45.
- variant / try2: "multiples of 6", "less than 1000", "positive".
- variant-answer: L1 "even" + "multiple of 3". L2 6, 66. L3 2: 2, 5, 8; 4: 1, 4, 7. L4 6: 0, 3, 6, 9; 8: 2, 5, 8. L5 13, "+ 2". L6 15.
- recap: the shelves fill from the short one. Sign-off text "See you next time!".

## Thumb
Hook "Same both ways?" (last word red). Figure: tiles 7 4 7 at a mirror line. No one- or two-digit palindromes, no shelves.
