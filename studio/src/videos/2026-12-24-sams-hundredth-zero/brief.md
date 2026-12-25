# 2026-12-24-sams-hundredth-zero (amc_practice_amc8_counting_template:c1-174)
**Answer:** 509, choice C (index 2). **Variant** (65 zeros): 350.
**Nearest:** 2026-11-15-multiples-2-or-3 (NEAR, only stock lines reused). For a zero-counting table see 2026-11-19-pages-sevens-vs-zeros.

**Prompt (verbatim):** Sam writes the whole numbers \(1, 2, 3, \ldots\) in order. What is the first number he writes that brings his total count of the digit \(0\) to \(100\)?
**Choices:** A 500, B 505, C 509, D 510, E 550

Colors: zeros in the units place green, zeros in the tens place violet. Counter "zeros: N" at the right (from sol1-blocks on), goal line at 100.
No lengths in any figure; before the pause the counter shows "?".

## Scenes (scene:line, lines from 0)
- intro:0 a paper strip 1, 2, 3, … being written, "100th zero?".
- question: :0 card + choices; :1 mark "1, 2, 3, … in order"; :2 mark "first number" and "digit 0 to 100"; :3 chips pulse.
- asked: :0 tiles 70 (one 0 lit) and 200 (two lit); :1 a "0" tile before 1, struck. try1:0 pause, countdown 5.
- sol1-blocks (block cards 1–99, 100–199, 200–299, 300–399, 400–499): :1 10, 20, …, 90 → 9; :2 100, 110, …, 190 → 10 green;
  :3 100–109 → 10 violet, block 20; :4 tile 100 with one green and one violet zero; :5 20 on the other three cards; :6 4 × 20 = 80, 80 + 9 = 89.
- sol1-finish: :0 "11 to go", tile 500 → 91; :1 "9 to go", tiles 501, 502, +1 each; :2 nine blank tiles (no labels), counter runs to 100; :3 REVEAL 509, C, chime.
- sol2 (two-column table units / tens, header 1–509): :1 10, 20, …, 500 → 50; :2 runs 100–109, 200–209, …, 500–509; :3 5 × 10 = 50, "hundreds digit: never 0";
  :4 50 + 50 = 100, the zero of 509 lit last; :5 when to use.
- traps: :0 A "100 ÷ 20 = 5 hundreds → 500"; :1 first card corrected to 9, count at 500 = 91; :2 B 501 with two zeros counted; :3 501 has one, count at 505 = 96; :4 D 500 with one 0 counted;
  :5 E count at 550 = 105.
- variant:0–1 goal 65. try2:0 pause.
- variant-answer: :0 9 + 20 + 20 = 49; :1 300 → 51, 301–309 → 60; :2 "5 to go", only …0; :3 310, 320, 330, 340 → 64, next tile blank; :4 REVEAL 350.
- recap:0 blocks, then one at a time; :1 odd ones out; :2 sign-off.

## Traps
- A 500: 20 zeros for every 100 numbers, so 100 ÷ 20 = 5 hundreds; but 1–99 has only 9, and the count at 500 is 91.
- B 505: two zeros counted in every number after 500 (91 + 2 × 5 passes 100).
- D 510: 500 counted as one zero (bank note).
- E 550: no natural slip; the count there is already 105.

## Not on screen early
- 509 as answer before sol1-finish:3 (the nine tiles stay blank); 350 before variant-answer:4.

## Thumb
Chip "AMC 8 Practice", hook "Count the Zeros", a strip of numbers 1, 2, 3, …, 10, … running off the frame with zeros lit, "?" at the end. No 500s.
