# 2026-12-24-plus-reverse-palindrome (amc_practice_amc8_number_theory_template:c1-784)
**Answer:** 53, choice C (index 2): 45 with no carry + 8 with digit total 11. **Variant** (even numbers only): 29 = 25 + 4.

**Prompt (verbatim):** For how many two-digit numbers is the number plus its reverse a palindrome? (The reverse of \(30\) is \(3\).)
**Choices:** A 45, B 46, C 53, D 54, E 90

**Parent:** 2026-11-30-carry-or-no-carry (TWIN). Reuse its addition board (swapping tiles, red carry "1"), case boxes, dot staircase, mirror arcs and trap cards.
**Differences:** AMC 8 on every badge and chip (parent says AMC 10); TWO digits, so no middle tile and no case with only a tens carry; a last digit 0 IS
allowed (45 no-carry numbers, not the parent variant's 36); the formula is 11 × digit total, not 101 and 20.

Colours: tens digit #0cc281, ones digit #7b61ff, carry and traps red #ef4343, correct #21c45d. No letters for digits. Line numbers start at 0.

## Not on screen before
- 53 (except the choices row), or choice C lit: sol1-carry:6. On sol1-carry:5 the sum reads "45 + 8 = ?".
- Before the pause: no carry marks, no case split, no "11 ×", no digit totals. 121 not before sol1-carry:3.
- Variant 29: variant-answer:4 (29 is also a starting number in sol1-carry:3: keep that board off the variant scenes); 25 not before variant-answer:2.
- No counter that ticks through 45, 46, 53 or 54, except landing on 45 at sol1-nocarry:5.

## Scenes
- intro:0 board 30 + 03 = 33, the leading 0 faint, mirror arc on 33.
- question:0 full prompt card + choices row at once, name line; :1 mark "two-digit", "plus its reverse"; :2 mark "palindrome"; :3 choices pulse.
- asked:0 tiles 3 0 swap to 0 3, the 0 fades, "3"; :1 board 19 + 91 = 110, "0 1 1" under it, red cross.
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-setup (parent, 2 columns):0 blank board; :1 tiles swap, both columns labelled "same pair"; :2 ghost red "1" over the tens column, "Carry?".
- sol1-nocarry:0 case box "No carry", "pair ≤ 9"; :1 24 + 42 = 66, mirror arc; :2 table "tens | ones | how many", row 1 | 0 to 8 | 9 (nine dots);
  :3 row 2 | 0 to 7 | 8; :4 rows 3 to 9 fill as a dot staircase, last row 9 | 0 | 1; :5 9 + 8 + 7 + … + 1 = 45, in the box.
- sol1-carry:0 case box "Carry", "pair ≥ 10", dashed hundreds slot turns solid; :1 "sum < 200", hundreds tile 1, ones tile 1 in a mirror arc;
  :2 totals 10 to 18 in a row, last digits 0 to 8 marked, only 11 lit; :3 29 + 92 = 121, mirror arc; :4 pair list 2 & 9, 3 & 8, … 9 & 2;
  :5 "8 numbers, all 121", 45 + 8 = ?; :6 reveal 53, badge C (strong beat).
- sol2:0 tens tile under "10" in the number and "1" in the reverse, 10 + 1 = 11; :1 ones tile the same, 1 + 10 = 11; :2 "sum = 11 × digit total";
  :3 row 11, 22, 33, … 99 green; :4 row 110, 121, 132, 143, 154, 165, 176, 187, 198 grey; :5 first digits 1 marked, 121 lit, "total 11"; :6 dot staircase
  total 4: 13, 22, 31, 40, then rows 1 to 9 with 1 to 9 dots; :7 1 + 2 + … + 9 = 45, 45 + 8 = 53, tick; :8 tip card.
- traps:0 card A, only the no-carry box lit; :1 card B, 45 + 1 = 46; :2 the eight numbers 29, 38, 47, 56, 65, 74, 83, 92 all with arrows to 121;
  :3 card D, 45 + 9 = 54, a ninth pair "1 & 10" struck; :4 card E, "90 numbers", "multiple of 11 → palindrome?" ; :5 39 + 93 = 132 = 12 × 11, red cross.
- variant:0 blank board, ones tile tagged "even"; :1 "How many?". No choices. try2:0 pause card, 5 s.
- variant-answer:0 case boxes No carry / Carry (empty), ones chips 0, 2, 4, 6, 8; :1 "pair total ≤ 9", row 0 | tens 1 to 9 | 9; :2 rows 2 | 7, 4 | 5, 6 | 3, 8 | 1, total 25; :3 tiles 92, 74, 56, 38, "+ 4";
  :4 reveal 29.
- recap:0 "sum = 11 × digit total"; :1 the two case boxes; :2 SignOff "Flip, add, and look!".

**As built:** question, asked and pause cards all keep the prompt, choices and a blank board (or its one-row form) on screen. sol1-setup:1 links the
swapped digits with crossing lines, then lists "ones: ▢ + ▢" and "tens: ▢ + ▢" as "same pair". The eight numbers of traps:2 sit inside card B. sol2 keeps
53 on screen until the tip card (sol2:8, second "when").

## Traps
- A 45: only the no-carry sums, up to 99 (bank note).
- B 46: adds 1 for the sum 121 instead of its 8 starting numbers.
- D 54: nine pairs for total 11, including a digit of 10 (bank note).
- E 90: every two-digit number, as if every multiple of 11 were a palindrome.

**Thumb:** chip "AMC 8 Practice", hook "Same Both Ways?" (last word red), addition board "? ?" over the swapped "? ?" with a mirror arc over an empty sum. No carry mark, no 121, no 53.
