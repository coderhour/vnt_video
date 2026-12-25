# Builder brief: 2026-12-25-fifth-power-trade-rule

Question `amc_practice_amc10_mixed_template:c4-083` (AMC 10, level 4): Real numbers x, y and z satisfy x + y + z = 3, x^2 + y^2 + z^2 = 9 and xyz = -2. What is x^5 + y^5 + z^5?
Choices A 123, B 141, C 153, D 171, E 243. **Answer 153 (C).**
Variant: x + y + z = 3, x² + y² + z² = 7, xyz = −1; x⁴ + y⁴ + z⁴ = **35**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. Replace the `CHAPTERS` line in its description with the chapter lines from tts.py.
`verify.py` asserts every number below. Hook pattern: **surprise** (as assigned). 60 narration lines; line refs are 0-based.
Nearest existing video: `2026-11-30-equal-output-fifth-powers` (equal outputs a³ − 3a, letter k, sum 0). The clues and the first step here are different; to keep them looking different use the total-bars below, not that video's "power ladder".

Title: "x⁵ + y⁵ + z⁵ From Just Three Clues | AMC 10 Algebra". **Thumb hook: "Think it's 243?"**
Pairs considered: (1) the chosen one; (2) "Squares Make 9. What Do Fifth Powers Make? | AMC 10 Algebra" + "Not 3⁵!"; (3) "Sum of Fifth Powers: Three Clues Are Enough | AMC 10 Algebra" + "Is it 3⁵?"; (4) "Add, Then Square: 9. Square, Then Add: 9! | AMC 10 Algebra" + "Fifth powers too?"; (5) "Swap Every Cube for Squares | AMC 10 Algebra" + "x⁵ = ?".
(1) beat (3): it shows the expression a student types into search and is shorter on a phone; the thumb adds the separate trap.

## Global rules
- All-algebra video: no geometric figure. The star visual is the **totals table**: one row per power, filled in as each total is found.
- Colours: x, y, z the same three colours throughout (purple `#7b61ff`, blue and orange from theme.ts; never the error red). Totals green `#0cc281`. The trade rule sits in its own bordered card.
- **153 only as a choice chip until `sol1-fifth[3]`**; do not highlight choice C or show "= 153" before that line.
- **Never show "= 0" for the pairs before `sol1-pairs[2]`**, and never show 1, 1 + √3 or 1 − √3 as values of x, y, z before `sol2-find` lines 1 and 4.
- **Variant: never show 35 before `variant-answer[6]`** (line 5 stops at "45 − 7 − 3 = ?"), nor the pairs total 1 before line 0's end.
- The totals are SUMS: always label them "x³ + y³ + z³ = 21", never "x³ = 21" or "t³ = 21".
- Always show (−2) as "−2" with its sign in the clue; in the cubic it becomes "+ 2", because it is minus the product.
- Maths ≥ 48 px, one idea per row, rows end before x ≈ 1880, stage above y ≈ 860. Double backslashes in KaTeX JS strings.

## Scenes
**intro** (≤ 8 s). Frame 0: two empty lanes, already labelled "(x + y + z)²" and "x² + y² + z²". Line 0: top lane fills "3² = 9". Line 1: bottom lane fills "= 9", and a "same!" link joins the two 9s.

**question**: full card up from the first frame: "Real numbers x, y and z satisfy x + y + z = 3, x² + y² + z² = 9 and xyz = −2. What is x⁵ + y⁵ + z⁵?" with chips A 123, B 141, C 153, D 171, E 243.
- 1: highlight x + y + z = 3. 2: highlight = 9, then xyz = −2. 3: underline x⁵ + y⁵ + z⁵. 4: chips A, B light in turn. 5: C, D. 6: E. All five chips keep the same style.

**asked**: 0: three clue cards "sum 3", "squares 9", "product −2". 1: x, y, z as "?" tiles; goal box "x⁵ + y⁵ + z⁵ = ?". 2: "3² = 9 ✓" then "3⁵ = 243 ?" with a question mark, not a cross.

**try1** (pause): `<Countdown seconds={5}>`, question + chips visible.

**sol1-pairs** (chapter). 3 × 3 multiplication table for (x + y + z)(x + y + z): heads x, y, z across and down; suggested square cells 170 px, table centred x ≈ 520, y from 260 to 770. Equation rows on the right (x ≈ 900–1850).
- 0: "(x + y + z)² = 9" and "x² + y² + z² = 9" side by side.
- 1: diagonal cells x², y², z² light green on "three squares"; then xy (two cells), yz (two), zx (two) light as matching pairs. Row: (x + y + z)² = x² + y² + z² + 2(xy + yz + zx).
- 2: rows 9 = 9 + 2(xy + yz + zx), then xy + yz + zx = 0. The six off-diagonal cells get one bracket "total 0" (the total is 0, NOT each cell; do not fade the cells away).

**sol1-cubic**: small strip at the top: sum 3, pairs 0, product −2.
- 0: "one equation for x, y and z". 1: (t − x)(t − y)(t − z); then "t = x" makes the first bracket show 0, whole product 0.
- 2: = t³ − (x + y + z)t² + (xy + yz + zx)t − xyz, each piece appearing on its words.
- 3: the strip values fly in: t³ − 3t² + 0·t − (−2), then t³ − 3t² + 2.
- 4: t³ − 3t² + 2 = 0 for t = x, y, z; then the two terms cross: t³ = 3t² − 2, boxed as the **trade rule** card.

**sol1-trade**: trade rule card on top; totals table on the left with rows
 `x + y + z = 3`, `x² + y² + z² = 9`, `x³ + y³ + z³ = ?`, `x⁴ + y⁴ + z⁴ = ?`, `x⁵ + y⁵ + z⁵ = ?`.
- 0: the rule card pulses, "t³" swaps into "3t² − 2".
- 1: three stacked rows x³ = 3x² − 2, y³ = 3y² − 2, z³ = 3z² − 2, a sum line, then x³ + y³ + z³ = 3·9 − 3·2 (tag 3·2: "three 2s, one for each letter").
- 2: 27 − 6 = 21; the cubes row fills.
- 3: "× t" on the rule: t⁴ = 3t³ − 2t. The −2 becomes −2t: highlight it.
- 4: x⁴ + y⁴ + z⁴ = 3·21 − 2·3 (21 and 3 fly from the table) = 63 − 6 = 57; the fourth-powers row fills.

**sol1-fifth**: 0: "× t" again: t⁵ = 3t⁴ − 2t². 1: x⁵ + y⁵ + z⁵ = 3·57 − 2·9 (57 and 9 fly from the table). 2: 171 − 18 = ?. 3: = 153; chip **153 · C**, light confetti, chime at the END of the line.

**sol2-find** (chapter):
- 0: t³ − 3t² + 2 = 0, "t = 1 ?". 1: 1 − 3 + 2 = 0 ✓; beside it (1 − x)(1 − y)(1 − z) = 0, "one bracket is 0"; then z = 1, note "the order doesn't matter".
- 2: x + y = 3 − 1 = 2 and xy·1 = −2, so xy = −2.
- 3: number line from −2 to 4 with a mark at 1 and two dots moving out equally to 1 − d and 1 + d (d drawn as √3 ≈ 1.73 to scale; label only "d").
- 4: (1 + d)(1 − d) = 1 − d² = −2 → d² = 3 → d = √3; labels become x = 1 + √3, y = 1 − √3. Small screen note "(d = −√3 only swaps x and y)".
- 5: (4 + 2√3) + (4 − 2√3) + 1 = 8 + 1 = 9 ✓.

**sol2-fifth**:
- 0: small Pascal triangle, rows 0–5, bottom row 1 5 10 10 5 1 lit; (1 + d)⁵ = 1 + 5d + 10d² + 10d³ + 5d⁴ + d⁵.
- 1: directly under it, columns aligned: (1 − d)⁵ = 1 − 5d + 10d² − 10d³ + 5d⁴ − d⁵; the d, d³, d⁵ columns are struck in both rows.
- 2: x⁵ + y⁵ = 2(1 + 10d² + 5d⁴). 3: d² = 3, d⁴ = 9; 1 + 10·3 + 5·9 = 1 + 30 + 45 = 76.
- 4: 2·76 = 152; z⁵ = 1⁵ = 1; 152 + 1 = 153 ✓ (soft chime).
- 5: two tip cards: "A small whole number fits → find the numbers"; "Any clues → the trade rule".

**traps** (chapter): one card per choice, struck red after its line.
- 0, E: (x + y + z)⁵ = 3⁵ = 243. 1: "squares: 9 = 9 + 2·0" beside "fifth powers: 243 ≠ 153".
- 2, D: 3·57 = 171, with "− 2·9" ghosted as the missing piece.
- 3, A: 2(1 + 5·3 + 5·9) + 1 = 2·61 + 1 = 123; the wrong 5 in red, the Pascal "10" beside it.
- 4, B: 3·53 − 18 = 141, "but x⁴ + y⁴ + z⁴ = 57".

**variant** (chapter): new card. 0: x + y + z = 3; x² + y² + z² = 7 (7 pulses). 1: xyz = −1; "x⁴ + y⁴ + z⁴ = ?".
**try2** (pause): `<Countdown seconds={5}>`, variant card visible, "xy + yz + zx = ?" as a small prompt.
**variant-answer**: new totals table (3, 7, ?, ?).
- 0: 3² = 9 = 7 + 2(xy + yz + zx) → xy + yz + zx = 1. 1: t³ − 3t² + 1·t − (−1) = 0 → t³ − 3t² + t + 1 = 0.
- 2: trade rule t³ = 3t² − t − 1. 3: 3·7 − 3 − 3·1 = 21 − 3 − 3 = 15 (tags: the first 3 is x + y + z, the second is three 1s).
- 4: t⁴ = 3t³ − t² − t. 5: 3·15 − 7 − 3 = 45 − 7 − 3 = ?. 6: = 35, chime at the END of the line.

**recap** (chapter): 0: three clue cards (sum, pairs, product) feed one card "t³ − (sum)t² + (pairs)t − (product) = 0". 1: arrows t⁵ → t⁴ → t³ → t², each marked "trade". 2: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`. Check the chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think it's 243?" at 96 px, "243?" in red. Figure: three large clue cards stacked, "x + y + z = 3", "x² + y² + z² = 9", "xyz = −2", and a bigger green box "x⁵ + y⁵ + z⁵ = ?". No choices, no 153, 21, 57 or trade rule. Check that the exponents read at scale 0.25.
