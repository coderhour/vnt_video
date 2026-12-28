# Brief: 2026-12-24-odd-parts-of-eight
Question `amc_practice_amc8_counting_template:c1-826`. Answer **21, choice D (index 3)**. Variant (total 11) answer **89**.
Listed parent `2026-12-24-positive-square-differences` is a different problem: use it for card / chip layout only. The maths matches Example 3 (`ex3`, `ex3-solve`, total 10)
of `2026-11-12-recursion` (`s3.tsx`), an AMC 10 video: change every badge to "AMC 8", and write no `a_n` notation. Lines are 1-based within each scene.
Prompt (verbatim): "In how many ways can \(8\) be written as a sum of odd positive whole numbers, where order matters? For example, \(1 + 7\) and \(7 + 1\) are different."
Choices A–E: 8, 13, 16, 21, 34. No bank figure.

## The numbers
Counts for totals 1…11: 1, 1, 2, 3, 5, 8, 13, **21**, 34, 55, 89. By how many numbers (total 8): 8 → 1, 6 → 6, 4 → 10, 2 → 4.
Each sum is a strip of unit squares cut into odd pieces (as in the recursion video): 1 green #0cc281, 3 violet, 5 orange, 7 blue.

## Not on screen too early
- 21 as a count, ✓ on D: sol1-run L3 (L2 may show `8 + 13` with no result). The count table shows only the totals already spoken.
- No strip cut into pieces and no small totals before the pause; the prompt's own 1 + 7 and 7 + 1 are fine.
- Variant: 34 and 55 as counts only in variant-answer L1–L2, 89 at L4.

## Scenes
- **intro**: an uncut strip of 8 squares; loose tiles 1, 3, 5, 7; "?".
- **question**: card + chips A 8 · B 13 · C 16 · D 21 · E 34 up by frame 240, with an uncut strip of 8 until "one plus seven". L3 1 + 7 and 7 + 1 with "≠". L4 chips pulse as said.
- **asked**: L1 tiles 1, 3, 5, 7. L2 3 + 5 ✓, 2 + 6 ✗. L3 "new order = new way".
- **try1**: pause card, 5 s countdown.
- **sol1-small**: a table "total → ways" builds down the right. L1 title "start small". L2 1: strip `1`; 2: `1 + 1`; ways 1, 1. L3 3: `3`, `1 + 1 + 1`; ways 2. L4 the lone 3 strip gets a dotted
  extension. L5 4: `1 + 3`, `3 + 1`, `1 + 1 + 1 + 1`; ways 3.
- **sol1-last**: a long strip whose last piece is lit. L1 two columns "last = 1", "last ≥ 3". L2 last 1 slides off, "total − 1". L3 the last piece loses 2 squares, "total − 2" (e.g. 5 → 3).
  L4 both moves run backwards. The 5 becomes a 3 plus a loose 2, never a 4. L5 both moves run again, rule card "ways = the 2 counts before, added" with "from total 3 on". L6 table rows 2 → 1 and 3 → 2 lit, `1 + 2 = 3` ✓ at 4.
- **sol1-run**: L1 table 5: `2 + 3 = 5`, 6: `3 + 5 = 8`. L2 7: `5 + 8 = 13`, 8: `8 + 13`. L3 "21 ways", ✓ on chip D, chime at line end.
- **sol2-how-many**: L1 odd + odd = even. L2 four cards "2", "4", "6", "8 numbers", in spoken order. L3 a row of 1s and loose blocks of 2; one drops onto a 1 → 3 "still odd".
- **sol2-cases**: a tally of the four cases (8, 6, 4, 2 numbers) builds down the right. L1 eight 1s, "1 way". L2 six 1s + one block of 2 visiting each spot, "6 ways". L3 four 1s + two blocks. L4 both on one spot ×4 (5, 1, 1, 1), "4". L5 on two different spots
  (3, 3, 1, 1): pairs of spots counted 3 + 2 + 1 = 6, then "4 + 6 = 10 ways". L6 1 + 7, 3 + 5, 5 + 3, 7 + 1, "4 ways". L7 `1 + 6 + 10 + 4 = 21`. L8 "when to use" note.
- **traps**: the count table reused. A, B and E also show a strip of 6, 7 or 9 squares against the 8 needed. L1 A: row 6 lit, 8. L2 B: row 7 lit, 13. L3 C: cards "4 numbers: 10" + "6 numbers: 6" = 16. L4 the other two cards (1 and 4) marked missing. L5 E: row 9 lit, 34.
- **variant**: card "In how many ways can 11 be written as a sum of odd positive whole numbers, where order matters? (11 by itself counts as one way.)". **try2**: pause card, 5 s.
- **variant-answer**: L1 9: `13 + 21 = 34`. L2 10: `21 + 34 = 55`. L3 11: `34 + 55`. L4 "89 ways", chime.
- **recap**: L1 last piece slides off / shrinks. L2 table rows light up from total 1 to total 8. L3 SignOff "Have fun!" with a small "6 = ?".

## Traps
A 8: stopped at total 6 · B 13: the count for total 7 (bank note) · C 16: only four- and six-number sums, 10 + 6 · E 34: the count for total 9 (bank note).

## Off-scale
The strips are exact counts and are shown cut only after the pause.

## Thumb
Hook "1 + 7 or 7 + 1?". An uncut strip of 8 squares with "?" above, loose tiles 1, 3, 5, 7. No count, no table, no choices.
