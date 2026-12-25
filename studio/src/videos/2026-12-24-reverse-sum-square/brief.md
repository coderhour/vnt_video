# Brief: 2026-12-24-reverse-sum-square
Question `amc_practice_amc8_number_theory_template:c1-743` (Level 5). Answer **15** (choice D, index 3). Variant (perfect cube) answer **2**.
Prompt (verbatim): "How many three-digit numbers with ones digit not \(0\) give a perfect square when added to the number formed by reversing their digits?"
Choices: A 7, B 8, C 11, D 15, E 16. No figure in the bank. `narration.json` = 50 lines; `verify.py` checks every number.
Lines are 1-based per scene. Colours: outer digits green #0cc281, middle digit violet #7b61ff. Text ≥ 48 px, KaTeX ≥ 56 px, y < 860.

## Never shown before it is spoken
15 as the answer, ✓ on D, "3 + 4 + 8", 484 / 625 / 1089, 101 or 20, remainders. No running totals (3, 7, 15) and don't write 225 = 15².
Variant: never 2, 122, 221 or 343 before variant-answer; don't write a bare "total 2" or "20 × 2" (show 512 − 202 = 310 and "40 = a multiple of 20").

## Scenes
- **intro** L1: addition board, 3 blank "?" tiles + reversed row, sum row "perfect square?".
- **question** L1: full card + choice row appear (frame ≤ 240). L2 mark "three-digit", "ones digit not 0". L3 mark "reversing", "perfect square". L4 pulse each choice.
- **asked** L1: tiles 1 2 5 flip to 5 2 1. L2: 125 + 521 = 646, "not a square" ✗ (25² = 625 must NOT be shown).
- **try1**: card, choices, blank board, countdown 5.
- **sol1-form** L1: first tile "× 100" on top, "× 1" below. L2: last tile the same → 101 × outer total. L3: middle tile 10 + 10 → + 20 × middle digit.
- **sol1-twenty** L1: 101 = 5 × 20 + 1. L2: sum = (a multiple of 20) + outer total, so same remainder. L3: strip 1²…10² with remainders 1 4 9 16 5 16 9 4 1 0 (the voice skips
  the second 16 9 4 1: "then back down to zero", so light the cells one by one).
  L4: (k + 10)² = k² + 20k + 100, strip repeats. L5: number line 2…18, keep 4, 5, 9, 16 (all under 20, so each total is its own remainder).
- **sol1-test** L1: the four totals in outline, "+ 0 to 180". L2–L5: one row per total: range, squares inside with remainder, verdict.
  "In reach" (L2) = inside the range: 1024 is also r4 but belongs to total 9, so draw the range first.
  4: 404–584, 441 r1, **484 r4**, 529 r9, 576 r16 (middle 4). 5: 505–685, 529 r9, 576 r16, **625 r5**, 676 r16 (middle 6).
  9: 909–1089, 961 r1, 1024 r4, **1089 r9** (middle 9). 16: 1616–1796, 1681 r1, 1764 r4, ✗.
- **sol1-count** L1: 1+3, 2+2, 3+1. L2: "3 pairs"; lists 1+4…4+1 (4) and 1+8…8+1 (8). L3: one middle digit each (484 = 404 + 20 × 4, 625 = 505 + 20 × 6, 1089 = 909 + 20 × 9), then 3 + 4 + 8 =. L4: 15, D ✓, chime at line end.
- **sol2** L1: 20 × anything ends in 0, so last digit of square = last digit of outer total. L2: 0 1 4 5 6 9 → totals 4 5 6 9 10 11 14 15 16.
  L3: cross out 10, 11, 15, 16, with the squares in reach of each (10: 1024, 1089, 1156; 11: 1156, 1225; 15: 1521, 1600, 1681; 16: 1681, 1764). L4: 676 − 606 = 70 ✗. L5: 1444 − 1414 = 30 ✗; 4, 5, 9 stay, 15 again. L6: "when to use it" card.
- **traps** (strike the wrong idea, never a true equation)
  - A 7 (L1–2): 1089 case missed, 3 + 4; but 198 + 891 = 1089. ("what you'd get if")
  - B 8 (L3): only the 1089 case counted. (bank note)
  - C 11 (L4): 625 left out, 3 + 8; but 164 + 461 = 625. (bank note)
  - E 16 (L5–6): 9 + 0 as a ninth pair, 3 + 4 + 9; but 990 ends in 0. ("what you'd get if")
- **variant** L1: blank board, "ones digit ≠ 0". L2: "sum = perfect cube", 5 × 5 × 5. **try2**: same, countdown 5.
- **variant-answer** L1: 216, 343, 512, 729, 1000, 1331, 1728 (sums run 202–1998). L2: 343 → total 3; 13 → 1313 too big. L3: 343 − 303 = 40 ✓.
  L4: misses: 216 < 606, 512 − 202 = 310, 729 < 909, 1000 < 1010, 1331 − 1111 = 220, 1728 − 808 = 920 and 1728 < 1818.
  L5: outer pairs adding to 3 (empty slots). L6: 2, chime. L7: 122 + 221 = 343, with the pairs and "2 numbers" still shown.
- **recap** L1: 101 × outer total + 20 × middle. L2: "count pairs for each square → add the cases". L3: SignOff "Keep exploring!".

## Parent: 2026-11-29-reverse-sum-8778 (NEAR). What differs
- Parent: 4 digits, one fixed sum, pair counts MULTIPLIED. Here: 3 digits, sum = any square, cases ADDED. All traps, numbers and the variant are new.
- Its helpers, pair lists and choice row are reused; the addition board is rebuilt for 3 columns.
- Solution order is deliberate: the nine-totals list contains 15, so it comes after the reveal.

## Thumb
Hook "Flip, Add, Perfect?" + 3 "?" tiles over their reverse, sum "?²". Never 484, 625, 1089 or 15.
