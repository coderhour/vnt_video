# Build brief: 2026-12-15-backwards-same-product

AMC 10-style explainer (app-first, `"mp4": "pending"`), question `amc_practice_amc10_mock_test_template:c1-408` (difficulty 5).
Answer **209** (third choice, index 2). Variant (same puzzle, digits 1 through 6) answer **86**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; algebra lines have explicit `captions` (`10A plus B`, `100AC`, …).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates: px on 1920×1080 (y down). Stage above y ≈ 860.

**Near-twin (topic only): `2026-11-18-reversed-product`** (AMC 8: n × reverse(n) a palindrome; used 12 × 21, column
multiplication, carries). Keep visuals different: NO column multiplication, never show 12 × 21. Our visuals are the
place-value AREA MODEL and the 9×9 TIMES-TABLE HEAT GRID.

Bank prompt (verbatim on the question card): "Two two-digit numbers \(\underline{A}\,\underline{B}\) and
\(\underline{C}\,\underline{D}\) have all four digits nonzero (digits may repeat). For how many ordered pairs of such numbers is
\(\underline{A}\,\underline{B} \times \underline{C}\,\underline{D} = \underline{B}\,\underline{A} \times \underline{D}\,\underline{C}\)?"
Choices (in this order): 81, 161, 209, 217, 243.

Hook pattern: **real-world setup** (one story line: Juniper typed 12 × 63 backwards as 21 × 36 and got the same answer;
then the question). No size claim, no choice ruled out, no method named.

## LETTER COLLISION (most important rule)
The puzzle's digits are A, B, C, D and choices are normally lettered A–E. The narration NEVER says "choice A/B/C…".
Choice row = five value chips **without letters** anywhere. Reveal highlights the **209** chip by value. In all equations
the digit letters A, B, C, D are italic in secondary `#7b61ff`.

## TTS notes
- "A C", "A D", "B C", "B D" (products) may be heard as "AC"/"AD"; that is a normalisation match. If `--check` hears
  "ten AD" as "tenAD"/"10 AD" it's fine; if it hears words ("ad", "BC" as "be see" ok) or drops a letter, reword to
  "A times C" etc. and list it. No line starts with a bare letter.
- "Two hundred nine!" and "Eighty-six pairs!" are the reveal lines: keep them as their own lines.

## Global rules
- Never show 209, a ✓ on the 209 chip, the sum `5 + 88 + 36 + 80`'s result, or the count list totals before sol1-table L10.
  sol1-table L9 shows `5 + 88 + 36 + 80 =` with an EMPTY result box; 209 appears only on L10.
- Before the pause (intro, question, asked, try1): never show AC = BD, the times table, 99, or any count. The intro/asked
  example 12 × 63 / 21 × 36 is fine (no product value: never show 756).
- Never show the variant's answer 86, its group counts or "5 + 9 + 32 + 40" before variant-answer; variant/try2 show only
  the variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
  Use `\dfrac` if any fraction (none expected), never `\tfrac`. Never chain equations (`4 × 4 = 16` and `16 pairs`
  separately, not `4×4=16 pairs=…`).
- Answer reveals (sol1-table L10, variant-answer L5): one strong motion beat + soft chime at the END of the line.
- Trap cards red `#ef4343`; correct `#21c45d`. Product-group colours for the times table (use everywhere the groups appear):
  1 cell = grey `#b0b7c3`, 2 cells = teal `#0cc281` (light), 3 cells = amber `#f5a524`, 4 cells = purple `#7b61ff`.

## Shared visuals
1. **Flip tiles**: a two-digit number drawn as two square digit tiles (~110 px). "Flip" = the two tiles swap places with a
   short arc (not a mirror image of the glyphs).
2. **Area model** (sol1-expand): a 2×2 box grid, columns labelled `10C` | `D`, rows `10A` | `B`; cells `100AC`, `10AD`,
   `10BC`, `BD`. Flipped model: columns `10D` | `C`, rows `10B` | `A`; cells `100BD`, `10BC`, `10AD`, `AC`.
   Draw ON-SCALE is not needed (algebra); keep all four boxes equal size so no box looks "bigger".
3. **Times-table heat grid** (sol1-table, sol2, traps): 9×9 grid of cells (~64 px), row = A (1–9), column = C (1–9), each
   cell shows its product (font ≥ 28 px is OK inside the grid ONLY because the spoken numbers are repeated large in the
   side panel; any number the voice says must also appear ≥ 48 px in the side panel). Grid at left (x 80–660, y 150–730),
   side panel on the right (x 760–1880).
   Variant: 6×6 grid, same style.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: two big flip-tile rows: `12 × 63` (top). On "backwards", each number's tiles swap → second row `21 × 36`; a big
green "=" / "same product" check between the rows on "Same answer!". Small "Juniper" name tag. Numbers: 12, 63, 21, 36.

### question, 4 lines (full card + choice row on screen by ~8 s)
- L1 ("Hi, I'm Vantee."): the intro rows shrink to the top-right; the full prompt card (verbatim LaTeX) fades in at once,
  AND the five choice chips row (81, 161, 209, 217, 243, no letters) under it — both visible by ~8 s.
- L2: highlight "two-digit", "nonzero", "digits may repeat". L3: highlight the equation. L4: pulse each chip as it's said.

### asked, 2 lines
- L1: flip tiles `12` → `21` (tiles swap). Numbers: 2 (two digits), 12, 21.
- L2: two pair cards `(12, 63)` and `(63, 12)` with "2 pairs" tag. Numbers: 12, 63, 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + chips visible.

### sol1-expand (chapter "Solution 1: expand and cancel"), 8 lines
- L1: tiles `A B` → row `= 10A + B`. Numbers: 10.
- L2: flipped tiles `B A` → `10B + A`; `C D` → `10C + D`; `D C` → `10D + C`.
- L3: area model (left) labelled `(10A + B)(10C + D)`, boxes empty. Numbers: 4 (boxes) — show "4 boxes" tag.
- L4: fill the 4 boxes one per term: `100AC`, `10AD`, `10BC`, `BD`.
- L5: flipped area model (right) `(10B + A)(10D + C)`, fill `100BD`, `10BC`, `10AD`, `AC` in that order.
- L6: the `10AD` and `10BC` boxes of both models glow, then get a clean strike (both models, all four boxes).
- L7: row `100AC + BD = 100BD + AC`.
- L8: row `99AC = 99BD` (show it built: AC and BD terms slide across), then a separate big row `A × C = B × D` in a
  green frame (the aha). Numbers: 99. (Don't add a 12/63 example here: not spoken.)

### sol1-table, 10 lines
- L1: 9×9 grid draws in (row header A 1–9, column header C 1–9). One cell (A,C) lights, then every cell with the same
  product lights for (B,D). Use the product 8 for this demo (cells (1,8),(2,4),(4,2),(8,1)) — NO numbers spoken, so no side
  panel numbers; label only "A, C" and "B, D". Numbers: 9.
- L2: the four 6-cells ring purple; side panel: `1 × 6`, `2 × 3`, `3 × 2`, `6 × 1`. Numbers: 6, 4, 1, 2, 3.
- L3: side panel `4 × 4 = 16` then tag "16 pairs". Numbers: 4, 16.
- L4: grey-fill the one-cell products (1, 25, 49, 64, 81 on the diagonal); side list "1 cell: 1, 25, 49, 64, 81".
- L5: amber-fill the 3-cell squares; side "3 cells: 4, 9, 16, 36" and `16 = 2 × 8 = 4 × 4 = 8 × 2` → write as THREE chips
  `2 × 8`, `4 × 4`, `8 × 2` (no chained equation).
- L6: purple-fill 6, 8, 12, 18, 24; then teal-fill everything left, counter "22 products". Numbers: 6, 8, 12, 18, 24, 22, 2.
- L7: row `5 + 44 + 12 + 20 = 81` (cells) with a ✓ "nothing missed". Numbers: 5, 44, 12, 20, 81.
- L8: four rows, coloured by group: `5 × 1²`, `22 × 2²`, `4 × 3²`, `5 × 4²` (display as `5 × 1`, `22 × 4`, `4 × 9`, `5 × 16`).
- L9: those become `5`, `88`, `36`, `80` and a row `5 + 88 + 36 + 80 =` with an empty result box.
- L10: `209` fills the box; the 209 choice chip turns green with ✓. Strong beat; chime at line end.

### sol2 (chapter "Solution 2: obvious pairs and surprises"), 8 lines
Pair cards on the right, the times grid small on the left.
- L1: card `33 & 77` (flip tiles swap: nothing changes); tag "Copies: 9 × 9 = 81". Numbers: 33, 77, 9, 81.
- L2: card `47 & 74`: flipped they trade places; tag "Swaps: 81".
- L3: card `22 & 22` in both piles; Venn-style overlap: `81 + 81 − 9 = 153`. Numbers: 9, 22, 81, 153.
- L4: card `12 & 63`: grid shows cells (1,6) and (2,3) linked by an arc; mirror cell (6,1) dimmed. Numbers: 12, 63, 2.
- L5: product 6's four cells; from (1,6) two arcs to (2,3),(3,2) — not to (6,1); label "4 cells × 2 = 8". Numbers: 8, 2.
- L6: three-cell product 16: arcs (2,8)↔(4,4) and (8,2)↔(4,4), both directions; label "4". Numbers: 16, 2, 8, 4.
- L7: rows `5 × 8 + 4 × 4 = 56` and `153 + 56 = 209`. Numbers: 5, 8, 4, 56, 153, 209.
- L8: caption-only line; side tag "second count = check".

### traps (chapter "Common traps"), 5 lines — red cards, value chip at left
- L1 `81`: tag "81 cells: added, not squared" with a "B, D never chose" note. Don't show the 5 + 44 + 12 + 20 sum (not said here). Numbers: 81.
- L2 `243`: `81 × 3 = 243` ("3 matches per cell"). Numbers: 243, 81, 3.
- L3: under the 243 card, chips "6: 4 cells", "25: 1 cell" (grid cells 6 purple, 25 grey). Numbers: 6, 4, 25, 1.
- L4 `161`: the three purple cells-groups 12, 18, 24 fade out of the sum; side: `12`, `18`, `24` "no 1 × pair". Do not
  show 48 (not spoken). Numbers: 161, 12, 18, 24.
- L5 `217`: two chips "217" and "8 too many", and the `81 cells ✓` check. Numbers: 217, 8, 81.

### variant (chapter "Your turn: dice digits"), 2 lines + try2 (pause, hold 5)
Card: "Same puzzle, every digit 1 to 6" with a die icon; same equation `AB × CD = BA × DC`. No answer, no grid.

### variant-answer (chapter "Dice digits: the answer"), 5 lines
- L1: `A × C = B × D`, 6×6 grid draws in. Numbers: 6.
- L2: grey cells 1, 9, 16, 25, 36; 9 and 16 shown as `3 × 3` and `4 × 4` chips.
- L3: amber cells (4), purple (6, 12), teal rest, "10 products". Numbers: 3, 4, 6, 12, 10, 2.
- L4: row `5 + 9 + 32 + 40 =` with an empty box. The group tags from L2–L3 ("5 products × 1", "1 × 9", "2 × 16", "10 × 4") may stay small beside the grid as carry-over labels, but the only NEW numbers on L4 are 5, 9, 32, 40.
- L5: `86` fills the box. Beat + chime at line end.

### recap (chapter "Recap"), 2 lines
- L1: card "Cancel what matches → A × C = B × D" and "3 cells → 3 × 3 pairs". Numbers: 3.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Have fun flipping!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Backwards, Same Answer?"** Figure: big flip tiles `12 × 63` over `21 × 36` with a
curved swap arrow on each number and a "=" between the rows. No answer, no choices, no 209/756.

## Title + thumb pairs (picked #1)
1. "AB × CD = BA × DC: How Many Pairs? | AMC 10 Number Theory" + "Backwards, Same Answer?" ← picked: the equation is
   exactly what a searcher types, and the thumb sells the surprise without sharing a word.
2. "12 × 63 = 21 × 36?! Count Every Pair | AMC 10 Number Theory" + "Flip Both Digits"
3. "Flip Both Numbers, Same Product: How Many? | AMC 10 Counting" + "12 × 63 = 21 × 36?!"
4. "Typed It Backwards, Still Right? | AMC 10 Digit Puzzle" + "Same Product?"
5. "Reverse Both Factors, Keep the Product | AMC 10 Number Theory" + "Count the Twins"
