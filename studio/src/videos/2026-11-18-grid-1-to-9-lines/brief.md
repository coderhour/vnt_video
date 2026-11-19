# Builder brief: 2026-11-18-grid-1-to-9-lines

Question: `amc_practice_amc8_number_theory_template:c1-866` (no bank figure). Answer **6 = choice E** (index 4).
Choices on screen: A 2, B 3, C 4, D 5, E 6. Check with `python3 verify.py`.

## The figure (used in every scene)
One reusable `Grid3` component: a 3x3 board of squares (cells about 130 px, rounded, thin border).
Cells are indexed (row, col) with row 0 at the top, col 0 at the left. Props: the 9 numbers (or blanks),
which cells are highlighted, and optional sum labels: row sums to the right of each row, column sums
under each column. Sum labels are colored: **odd = orange/warm**, **even = blue/cool**, with a check mark
or a cross when the scene is about odd lines. "Odd cell" highlight = filled warm tint (the "odd map").
Use the same colors in every scene. US spelling (color).

Hint grids: never show a finished all-six-odd grid before the `sol1-build` reveal line.

## Scenes (line numbers are 1-based within the scene)

### intro (1 line, chapter "The question")
Empty 3x3 grid from frame 0, with six sum slots (3 at the right, 3 below) shown as "?".
On "five": big "5?" in red, then struck through on "impossible" (strike the "5?" itself; no answer shown).
Screen numbers: 5.

### question (3 lines)
1. Prompt text: "The numbers 1 to 9 are placed in a 3 × 3 grid, one in each square." Show 1 2 … 9 tiles beside the empty grid.
2. "What is the largest possible number of rows and columns, out of the 6, that have an odd sum?" + choice row A 2 / B 3 / C 4 / D 5 / E 6. Highlight the 3 rows and 3 columns (screen: 3, 3, 6).
3. "Hi, I'm Vantee." — nothing new.

### asked (2 lines)
1. Brackets/arrows on the 3 row sums and 3 column sums, label "6 sums". (Screen: 6.)
2. Goal card: "Make as many of the 6 sums odd as possible."

### try1 (pause, hold 5): `<Countdown seconds={5}>`, grid + choices stay.

### sol1-rule (5 lines, chapter "Solution 1: follow the odd numbers")
1. Card: "When is a + b + c odd?" (three numbers).
2. "even + anything: odd/even stays the same". (no numbers)
3. "odd + odd = even" → table: 1 odd → odd ✓, 3 odds → odd ✓ (0 or 2 odds → even). Screen: 1, 3 (and 2, 0 in the even rows of the table is fine only if visually secondary; better: show just "1 odd → odd", "3 odds → odd").
4. Example equation: 1 + 2 + 4 = 7, with the 1 tinted as odd. "1 odd → odd sum". Screen: 1, 2, 4, 7.
5. Tiles 1–9: tint 1, 3, 5, 7, 9 warm, 2, 4, 6, 8 grey. Label "5 odds". Screen: 1,3,5,7,9 and 5.

### sol1-build (8 lines)
1. Goal "all 6 odd": each row needs 1 or 3 odds; "total = 5". Screen: 6, 1, 3, 5.
2. Equation "1 + 1 + 3 = 5". Then tiles 1, 3, 5 fly into the top row (0,0),(0,1),(0,2). Screen: 1,1,3,5 then 1,3,5.
3. Top row label: "3 odds → odd ✓". Each column gets a small "1 odd" tag. Screen: 3, 1.
4. 7 → (1,0), 9 → (2,0). Column 0 tag becomes "3 odds". Screen: 7, 9, 3.
5. Highlight middle row (only 7) and bottom row (only 9): "1 odd" tags. Screen: 7, 9, 1.
6. 2 → (1,1), 4 → (1,2), 6 → (2,1), 8 → (2,2). Final grid:
   ```
   1 3 5
   7 2 4
   9 6 8
   ```
   Screen: 2, 4, 6, 8.
7. Row sums appear 9, 13, 23 (right side), column sums 17, 11, 17 (bottom), each with an orange ✓. "6 / 6 odd".
8. "6 out of 6" → choice E highlighted, "Answer: 6".

### sol2 (8 lines, chapter "Solution 2: work backwards")
Switch to an "odd map": grid with no numbers, odd cells tinted.
1. Banner "Suppose all 6 lines are odd". Screen: 6.
2. Row odd-counts 1 / 1 / 1 → "1 + 1 + 1 = 3 < 5 ✗ too few". (Strike the whole equation incl. result if you strike it.)
3. "3 + 3 = 6 > 5 ✗ too many" → then "rows: 3, 1, 1". Screen: 3, 3, 6, 5, 3, 1, 1.
4. Odd map: top row fully tinted + left column fully tinted (an L/T-shape). Label "one full row + one full column".
5. Shared corner cell pulses. "3 + 3 − 1 = 5" and "= our 5 odds". Screen: 3, 3, 1, 5.
6. Small multiples: all 9 odd maps (3 × 3 thumbnails, row r ∪ column c). Label "3 × 3 = 9 maps, all work ✓". Screen: 3, 3, 9.
7. Highlight the plus-sign map (middle row + middle column), optionally with numbers
   ```
   2 1 4
   3 5 7
   6 9 8
   ```
   (all six sums odd: rows 7, 15, 23; columns 11, 15, 19). If you show these sums they are not said aloud, so prefer the map without numbers.
8. Card: "Use it when you want every answer grid, not just one."

### parity (3 lines, chapter "Common traps")
1. Grid from sol1 with row sums 9, 13, 23 → "9 + 13 + 23 = 1 + 2 + … + 9 = 45". Screen: 45 (and the three row sums already on screen).
2. "45 is odd → odd count of odd rows → 1 or 3 odd rows". Screen: 45, 1, 3.
3. "columns: 1 or 3" ; "(1 or 3) + (1 or 3) = 2, 4 or 6 — always even". Screen: 1, 3, 2, 4, 6.

### traps (6 lines)
Choice row visible; strike each choice as it's explained.
1. D 5 struck with "never possible"; also put a small "3: never possible" note. Screen: 5, 3.
2. B 3: grid with only the 3 row sums ticked, columns greyed ("forgot the columns"). Screen: 3.
3. C 4: grid
   ```
   1 3 5
   7 2 4
   6 9 8
   ```
   (7 and 9 in different columns). Row sums 9, 13, 23 odd ✓; column sums 14, 14, 17 → first two blue (even) ✗. "3 + 1 = 4". Show the sums (they're not said aloud — keep them small; the said numbers are 4, 7, 9 and "two columns").
4. A 2: grid in order
   ```
   1 2 3
   4 5 6
   7 8 9
   ```
   row sums 6, 15, 24; column sums 12, 15, 18. Only middle row and middle column (15, 15) orange. Screen: 2, 1, 9, 15, 15.
5. A 2 again: "odd sum needs all 3 odd?" ✗ — one full row of odds + one full column (the L shape, 5 odds) = 2 all-odd lines. Screen: 3, 2.
6. Habit card: "Odd/even question? Forget the evens, follow the odds."

### variant (1 line, chapter "Your turn: even sums")
Empty grid + tiles 1–9; card "Most rows + columns with an EVEN sum?" No answer. Choices not needed.

### try2 (pause, hold 5): `<Countdown seconds={5}>`.

### variant-answer (4 lines, chapter "Even sums: the answer")
1. "even line ↔ 0 or 2 odds"; "0s and 2s never total 5 → some row is odd". Screen: 0, 2, 5.
2. "1 or 3 rows odd → at most 2 even rows, at most 2 even columns". Screen: 1, 3, 2, 2.
3. Build:
   ```
   1 3 2
   5 7 4
   6 8 9
   ```
   (1, 3 top; 5, 7 middle; 9 bottom right; evens fill). Screen: 1, 3, 5, 7, 9.
4. Row sums 6, 16, 23; column sums 12, 18, 15. Even ones (6, 16, 12, 18) blue with ✓. "2 + 2 = 4", "Answer: 4".

### recap (3 lines, chapter "Recap")
1. Key-idea card: "A line's sum is odd ⇔ it holds an odd number of odd numbers."
2. "Map the odds → count per line → check what the totals allow."
3. `<SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />`

## Off-scale / spoilers
No geometry, so nothing to draw off-scale. Before the sol1-build reveal (line 7), never show a grid where all six sums are odd (intro/question/try1 grids stay empty).

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Five odd sums?"** with "Five" in red. Figure: the big empty 3x3 grid with six "?" sum slots
(3 right, 3 below), tiles 1–9 to the side. Never the answer (no 6, no filled grid).

## meta.json text
- title: `Five Odd Sums? Impossible! | AMC 8 Odd and Even Puzzle` (54 chars)
- description:
  ```
  Put 1 to 9 in a 3×3 grid: how many of the 6 rows and columns can have an odd sum?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on odd and even sums in a number grid, solved by tracking the odd numbers and a parity check. (Level 5 of 5)
  ```
  (then 2–3 kid-friendly lines and the chapter lines from tts.py)
- pinned_comment: `1 to 9 in a 3×3 grid: what's the most rows and columns, out of 6, that can have an odd sum? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_number_theory_template:c1-866`
