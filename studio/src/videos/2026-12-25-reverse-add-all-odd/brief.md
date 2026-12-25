# Builder brief: 2026-12-25-reverse-add-all-odd

Question `amc_practice_amc10_number_theory_template:c1-746` (AMC 10, level 4)
Prompt: How many three-digit numbers \(N\) with a nonzero units digit have the property that every digit of \(N + R\) is odd, where \(R\) is \(N\) with its digits reversed?
Choices: A 20, B 50, C 80, D 100, E 120. Answer **D = 100**. Variant (every digit of N + R even) = **80**.
Core trick: the middle column doubles (even), so the ones column must carry: odd outer total ≥ 11 (20 ordered pairs); the hundreds column must receive no carry: middle digit 0–4 (5 ways).
Hook pattern: surprise (348 + 843 = 1191, where the 4 + 4 column shows a 9).
Not a duplicate of `2026-11-30-carry-or-no-carry` (same N + R setting, but palindrome sums: different condition, count and answer).

## Global rules
- Never show "100", "20 × 5 = 100" or a highlight on choice D before `sol1-total` line 2. The plain choice row in `question` / `try1` is fine.
- `sol1-total` line 1 shows "20 × 5 = ?". `variant-sol` shows "= 80" only near the end of line 5; line 1–4 must not show 80.
- The small carried 1s must NOT be drawn before `sol1-middle` line 2 (in the intro and `asked` the sums appear without carries: they are the mystery).
- Colours, everywhere: outer digits blue, middle digit violet (`C.violet`), carried 1 orange, odd digit of a sum green, even digit of a sum red (in the variant green = even, red = odd: put a small legend "want: even").
- "Outer total" (ones column, hundreds column before any carry) is a sum like 11; the digit written below is 1. Always show the 11 beside the column, never as one digit cell.
- Every total and pair is a real case checked in `verify.py`. Draw no other example numbers.

## Main figure: the column addition
One reusable `ColumnSum` helper (digits, carries, highlight). Cells 130×150, font 110, column pitch 150.
Column centres on the left stage: thousands x = 330, hundreds 480, tens 630, ones 780. Row tops: carries y = 130 (font 56), N y = 200, R y = 370, bar y = 535, sum y = 560.
"+" at x = 330 in row R. Sum digits need four columns (1191); N and R leave the thousands column empty.
Right panel for text and rows: x 960–1860. Keep everything above y = 860.

## Scenes
- **intro**: `ColumnSum` 348 + 843 = 1191 centred and bigger, complete from frame 0. L1: ring the tens column 4, 4, 9 and add a "4 + 4 → 9 ?" tag beside it. L2: the four sum digits 1 1 9 1 turn green one by one.
- **question**: full question card (KaTeX, N, R as in the prompt) up from the first frame of the scene, with the small 348 example underneath. L1: highlight "three-digit" and "nonzero units digit". L2: highlight "every digit of N + R is odd". L3: choice row A–E, each lighting as it is spoken. L4: name line, nothing new.
- **asked**: L1: 123, digits travel to make 321. L2: 123 + 321 = 444, digits red, pill "all even: fails". L3: next to it 348 + 843 = 1191, digits green, pill "all odd: works".
- **try1**: question card + choices + `<Countdown seconds={5}>`.
- **sol1-columns**: L1: `ColumnSum` with 348 / 843, sum row empty. L2: curved arrows 3 → right end of R and 8 → left end of R; the hundreds column (3, 8) and ones column (8, 3) glow blue together. L3: digits become blank colour tiles (blue, violet, blue); labels "outer digits" and, beside the ones column, "outer total = blue + blue".
- **sol1-middle**: L1: violet column glows; right panel "0+0, 1+1, 2+2, 3+3, 4+4, …" → "0, 2, 4, 6, 8, … always even". L2: orange 1 drops into the tens carry slot; "even + 1 = odd". L3: tiles become 348 / 843 again: "4 + 4 + 1 = 9" beside the column, 9 written in. L4: arrow from the ones column (3 + 8 = 11, write 1, carry 1) to the tens; row "outer total ≥ 10".
- **sol1-outer**: L1: the sum's ones digit glows green; row "outer total is odd". L2: number strip 10 … 18, evens fade, 11 13 15 17 remain. L3–L5: four rows of pair chips, each chip = first digit, last digit:
  11: 2 9, 3 8, 4 7, 5 6, 6 5, 7 4, 8 3, 9 2 → 8. 13: 4 9, 5 8, 6 7, 7 6, 8 5, 9 4 → 6. 15: 6 9, 7 8, 8 7, 9 6 → 4. 17: 8 9, 9 8 → 2.
  Reveal chips of a row left to right on its words, the row count at the right end. L6: "8 + 6 + 4 + 2 = 20 pairs".
- **sol1-front**: `ColumnSum` with tiles. L1: hundreds column glows, "outer total: 11, 13, 15 or 17: odd". L2: ghost orange 1 above the hundreds column, "odd + 1 = even", then a red cross removes it. L3: "2 × middle + 1 ≤ 9". L4: five violet tiles 0 1 2 3 4, small results below (1, 3, 5, 7, 9); then "5 choices". L5: a 1 slides from the hundreds column to the thousands sum cell, green; all four sum cells tick.
- **sol1-total**: L1: "20 outer pairs × 5 middle digits = ?". L2: "= 100", choice D highlighted, chime at the END of the line, the scene's one strong beat.
- **sol2-formula**: L1: 348 / 843 with place labels; the 3 is ringed in the hundreds of N and the ones of R. L2: "100 + 1 = 101" in blue, "10 + 10 = 20" in violet. L3: "N + R = 101 × (outer total) + 20 × (middle digit)" as one big row; then small check "101 × 11 + 20 × 4 = 1191".
- **sol2-small**: L1: "101 × 7 = 707", ring the 0. L2: 707, 727, 747, 767, 787 as a column, tens digits red (0, 2, 4, 6, 8); then "outer total < 10: ✗". L3: the last digit of the outer total = last digit of the sum; chips 11, 13, 15, 17.
- **sol2-climb**: staircase going up to the right, "+20" on each riser. L1: bottom step 1111 ("101 × 11"). L2: 1111, 1131, 1151, 1171, 1191, tens digit green, step labels "middle 0" … "middle 4". L3: next step 1211, its hundreds digit 2 red, and a faded tail "1231, 1251, 1271, 1291" with the same red 2. L4: three mini staircases 1313→1393, 1515→1595, 1717→1797, "5 good steps" on each.
- **sol2-total**: L1: table rows "11: 8 × 5 = 40", "13: 6 × 5 = 30", "15: 4 × 5 = 20", "17: 2 × 5 = 10", one per spoken number. L2: "40 + 30 + 20 + 10 = 100" + check mark. L3: pill "Rather see the sums? Use this one."
- **traps** (one card per choice, one at a time):
  L1 A: "20 outer pairs × middle digit?" (the 5 is missing). L2 B: "10 pairs × 5 = 50", chips {2,9} {3,8} {4,7} {5,6} {4,9} {5,8} {6,7} {6,9} {7,8} {8,9}. L3: 348 ↔ 843, "2 different numbers". L4 C: "20 × 4 = 80", tiles 0 1 2 3, then the missing 4 pops in with "4 + 4 + 1 = 9". L5 E: "20 × 6 = 120", tiles 0–5 with the 5 red. L6: `ColumnSum` 358 + 853 = 1211 with carries (1 above tens, 1 above hundreds), the 2 red.
- **variant**: question card "Three-digit N, ones digit not 0. Every digit of N + R is EVEN. How many?" with blank-tile `ColumnSum`. No example sum here.
- **try2**: card + `<Countdown seconds={5}>`.
- **variant-sol**: L1: tens column "2 × middle: even"; the carry slot above it gets a red cross. L2: chips 2, 4, 6, 8. L3: pairs rows: 2: 1 1 → 1. 4: 1 3, 2 2, 3 1 → 3. 6: 1 5, 2 4, 3 3, 4 2, 5 1 → 5. 8: 1 7, 2 6, 3 5, 4 4, 5 3, 6 2, 7 1 → 7. "1 + 3 + 5 + 7 = 16". L4: carry slot above hundreds crossed; tiles 0 1 2 3 4 with doubles 0, 2, 4, 6, 8. L5: "16 × 5 = 80", chime at the end.
- **recap**: L1: tile `ColumnSum`, violet column with the orange 1 arriving. L2: "carries → outer digits", "middle digit on its own", "multiply". L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Packaging
Five pairs considered (title hook / thumb hook):
1. **"Flip It, Add It: All Odd Digits?" / "4 + 4 = 9?"** (chosen)
2. "348 + 843: Every Digit Is Odd!" / "How Many More?"
3. "A Number Meets Its Reverse" / "All Odd?"
4. "When Does a Flip Add Up Odd?" / "4 + 4 = 9?"
5. "The Carry That Makes It Odd" / "Even or Odd?"
1 beats 2: the title states the whole puzzle in words, and the numbers stay on the thumbnail, so neither repeats the other.

Thumb: `ThumbFrame` chip "AMC 10 Practice", lines "4 + 4" and "= 9?" (the "9?" in red). Figure: `ColumnSum` 348 + 843 = 1191 big, tens column ringed in violet, NO carried 1s. Never 100, no choice row.
Sign-off text: "Keep that pencil moving!"
