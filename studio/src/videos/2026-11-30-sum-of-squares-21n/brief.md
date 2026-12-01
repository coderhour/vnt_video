# Builder brief: 2026-11-30-sum-of-squares-21n

Question `amc_practice_amc10_number_theory_template:c2-066` (AMC 10, level 5). Answer **22 (choice D)**. Variant answer **16**.
58 narration lines, `caption_digits: true`. verify.py passes (`python3 studio/src/videos/2026-11-30-sum-of-squares-21n/verify.py`).
Hook pattern: which is bigger / guess first (hundreds or a few dozen?). Sign-off: "You have got this!" -> `<SignOff text="You have got this!" />`.
No geometry figure: this is number theory, so the recurring "figure" is the equation card `21n = x^2 + y^2` plus a remainder wheel / addition table.
Colours: primary #0cc281, secondary #7b61ff, error #ef4343, success #21c45d, text #333. All math >= 48 px.

## Title / thumb
- Title: "When Is 21n a Sum of Two Squares? | AMC 10 Number Theory" (56 chars).
- Thumb hook (96 px): **"Hundreds or Dozens?"** (no word shared with the title). Chip "AMC 10 Practice".
- Thumb figure: big KaTeX card `21n = x^2 + y^2` (x^2 in primary, y^2 in secondary) with a small `1 \le n \le 1000` under it,
  and on the right a 7x7 faded grid of numbers 1..47 (no crossings, no highlight; must not reveal 22). No answer, no choices.
- Runner-up was "Can 21n Be Two Squares?" (shorter, but "sum of two squares" is the phrase a parent/kid types).

## Scenes

**intro** (chapter "The question", 2 lines). Frame 0: the equation card `21n = x^2 + y^2` big in the centre.
L0: "21" pulses, then x^2 and y^2 fill in colour. L1: two pill buttons appear side by side, "hundreds?" and "a few dozen?",
with a small "guess now" tag. Do NOT pick one (no reveal).

**question** (4 lines). Full question card by ~8 s: `For how many integers n with 1 \le n \le 1000 can 21n be written as x^2 + y^2 for integers x, y?`
L3: choice row (A) 2 (B) 18 (C) 21 (D) 22 (E) 47 (`Choices`). Keep this card compact top-of-stage for later scenes.

**asked** (2 lines). L0: highlight "integers" with Mark; small side note `x, y \in \{\dots,-1,0,1,\dots\}`, `(-3)^2 = 3^2`.
L1: highlight "21n" and show `21 = 3 \times 7` with 3 in primary and 7 in secondary (these two colours carry through sol1).

**try1** pause, hold 5, `<Countdown seconds={5}>`, question card still visible.

**sol1-mod3** (chapter "Solution 1: remainders", 6 lines). Left: a 3-slot remainder table.
- L1: column "remainder r": 0, 1, 2.
- L2: column "r^2": 0, 1, 4 and "remainder of r^2": 0, 1, 1 (4 -> 1 with a small "4 = 3 + 1").
- L3: big result chip: "square remainders: 0, 1" and a red struck "2".
- L4: right side, three addition rows: `0 + 0 = 0`, `0 + 1 = 1`, `1 + 1 = 2`.
- L5: only `0 + 0 = 0` turns green (others grey); then a banner "3 | x and 3 | y" (write as "x, y multiples of 3").

**sol1-mod7** (5 lines). Same layout with 7 rows: r = 0..6, r^2 = 0,1,4,9,16,25,36, remainders 0,1,4,2,2,4,1.
- L1: the set {0, 1, 2, 4} boxed green; 3, 5, 6 shown red as "never".
- L2: "0 + nonzero = nonzero" note, then a target "sum = 7".
- L3: three pairs `1 + 6`, `2 + 5`, `3 + 4`; in each the forbidden member (6, 5, 3) turns red and gets a cross.
- L4: banner "x, y multiples of 7".

**sol1-shrink** (7 lines). Equation rows on the right panel, one idea per row:
- L0: `\text{multiple of } 3 \text{ and } 7 \Rightarrow \text{multiple of } 21`.
- L1: `x = 21u,\; y = 21v`.
- L2: `x^2 + y^2 = 441(u^2 + v^2)` (show `21^2 = 441` small).
- L3: `21n = 441(u^2+v^2)` then `n = 21(u^2+v^2)` (the 21 on the left travels and cancels into 441 -> 21).
- L4: `m = u^2 + v^2`, `n = 21m \le 1000`.
- L5: `21 \times 47 = 987 \le 1000` (green), `21 \times 48 = 1008 > 1000` (red).
- L6: shrunk question card: "Which m from 1 to 47 are sums of two squares?" (this card stays for sol1-list).

**sol1-list** (8 lines). Addition table: header row and column = squares 0, 1, 4, 9, 16, 25, 36 (49 shown greyed "too big").
Only fill cells with row <= column and sum <= 47; cells over 47 stay empty/grey.
- L0: draw headers. L1: row 0: 1, 4, 9, 16, 25, 36. L2: row 1: 2, 5, 10, 17, 26, 37.
- L3: row 4: 8, 13, 20, 29, 40. L4: row 9: 18, 25, 34, 45 (this 25 flashes; the row-0 25 flashes too).
- L5: row 16: 32, 41; cell 25+25 shows "50" in red, struck.
- L6: count badge "23 entries", second 25 crossed out -> "22 values of m". Under the table, the sorted list
  1 2 4 5 8 9 10 13 16 17 18 20 25 26 29 32 34 36 37 40 41 45 can slide in.
- L7: Answer reveal: (D) 22 in success green, chime at END of line, Confetti.
Do not show the count 22 before L5/L6 (no running counter that passes through 18 or 21 early is OK only if it stops at 23 then drops to 22; simplest: no running counter).

**sol2-rule** (chapter "Solution 2: the prime rule", 4 lines).
- L1: `3 = 4 \times 0 + 3`, `7 = 4 \times 1 + 3` with the remainder 3 highlighted; tag "picky primes".
- L2: rule card: "m is a sum of two squares exactly when every picky prime appears an even number of times."
- L3: chips 3, 7, 11, 19, 23, 31, 43, 47 (each picky prime in red outline).

**sol2-sieve** (4 lines). Number grid 1..47 (rows of 8 or a 7-wide grid; must fit above y 860).
- L0: cross out (red) 3, 6, 12, 15, 21, 24, 27, 30, 33, 39, 42 one by one; 9, 18, 36, 45 get a green ring with "3^2" tag.
- L1: counter "11 crossed"; then cross 7, 14, 28, 35, 11, 22, 44, 19, 38, 23, 46, 31, 43, 47 (14 more, colour-group by prime), counter "+14".
- L2: `47 - 25 = 22` row; survivors glow green; they are exactly the sol1 list (22 numbers).
- L3: small side-by-side "table: short lists" / "rule: long lists" note.

**traps** (chapter "Common traps", 7 lines). Trap cards, red header, one per choice:
- E 47: card "n = 21m for every m <= 47 -> 47". L1: example m = 3: `n = 63`, `21 \times 63 = 1323`, "3 is not x^2 + y^2" (red cross).
- A 2: card `n = 441, 882` -> 2. L3: counterexample `n = 21`: `21 \times 21 = 21^2 + 0^2` (green check).
- B 18: card: the addition table without the 36 column -> 18; L5: the four missing values 36, 37, 40, 45 glow.
- C 21: card "22 - 1 = 21": the 45 cell (36 + 9) blinks, as an example of one missed value.

**variant** (chapter "Your turn", 1 line). Card: `For how many n, 1 \le n \le 100, can 3n = x^2 + y^2?`
**try2** pause hold 5, `<Countdown seconds={5}>`, variant card visible.
**variant-sol** (3 lines). L0: `x = 3u, y = 3v`, `3n = 9(u^2+v^2)`, `n = 3m`. L1: `3 \times 33 = 99 \le 100`. L2: the sol1 sorted list with values <= 33
(1..32: 16 numbers) in green and 34..45 greyed; answer chip "16" with chime at END of line.

**recap** (chapter "Recap", 3 lines). L0: key card: `3 \mid x^2 + y^2 \Rightarrow 3 \mid x,\ 3 \mid y` (same for 7) in words: "x^2 + y^2 a multiple of 3 or 7 -> so are x and y".
L1: three-step strip "divide out -> shrink -> count". L2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.
