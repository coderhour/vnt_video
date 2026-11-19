# Build brief: 2026-11-16-unit-fractions-sixth

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-099` (difficulty 5). Answer **5 pairs, choice B**:
(7, 42) (8, 24) (9, 18) (10, 15) (12, 12). `narration.json` (54 lines) and `verify.py` are the contract: don't change maths or
meaning (reword only for TTS, and list every reworded line). `caption_digits` is on, and the fraction/equation lines have
caption overrides in `narration.json` `captions` (they use `1/a`, `×`, `−`, `≤`). Keep them; if you reword a line, update its key.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860.
Hook pattern: **real-world setup** (two hoses filling a pool). The bank has **no figure**.
Choices (letters fixed): A 4, B 5, C 8, D 9, E 10.

## Key idea in one picture
1/a + 1/b = 1/6 → (×6ab) → 6a + 6b = ab. Draw an a-wide, b-tall rectangle; a bottom strip (a × 6) and a left strip (6 × b)
together cover 6a + 6b − 36 (they overlap in a 6 × 6 corner). Since 6a + 6b is the WHOLE area, the unshaded top-right corner,
(a − 6) wide and (b − 6) tall, has area 36. So pairs ↔ factor pairs of 36.

## Colours (one meaning each, whole video, shapes AND KaTeX)
- hose A / `a` = primary green `#0cc281`; hose B / `b` = secondary violet `#7b61ff` (letters in KaTeX too: `{\color{#0cc281}a}`).
- the "6" strips in Solution 2 = blue `#3c83f6` tint (~0.2), the 6 × 6 overlap darker blue (~0.4).
- the unshaded corner (a − 6)(b − 6) = amber `#f59f0a` outline + light tint, label `36` in amber once revealed.
- found pairs / answer = success green `#21c45d`; traps / failed test (a = 11) = error red `#ef4343`.

## Figure H: the hoses and pool (intro, question corner, asked, variant)
Simple flat illustration, right half (x 1000–1820, y 200–760): a rectangular pool (light blue water, rounded rim) with two hoses
coming in from the top-left and top-right, labelled `A` (green hose) and `B` (violet hose). A clock chip `6 hours` above the pool.
No numbers of hours per hose anywhere (never 7, 42, 12 etc. before the reveal). Water level can rise in a loop (seeded/deterministic).
Variant: same art, labelled "tank", chip `4 hours`.

## Figure R: the rectangle (sol2-rect, variant-answer, Thumb optional)
Schematic, NOT to scale with any solution, no grid lines. Rectangle x 260–860 (600 wide = "a"), y 160–800 (640 tall = "b").
The "6" unit = 150 px both ways (so it reads as a strip, not a solution).
- Bottom strip: x 260–860, y 650–800 (a wide, 6 tall), blue tint, label `6` at its right end inside, `6a` in its middle.
- Left strip: x 260–410, y 160–800 (6 wide, b tall), blue tint, label `6b` in its middle (rotate the label or place at y ≈ 400).
- Overlap: x 260–410, y 650–800, darker blue, label `6 × 6` (later `36`).
- Unshaded corner: x 410–860, y 160–650, amber outline; labels `a − 6` above its top edge (y ≈ 130; check vs the chapter pill)
  and `b − 6` to its right (x ≈ 880). Outer labels: `a` under the bottom edge (y ≈ 830, or inside if it clashes with captions),
  `b` to the left (x ≈ 200).
Right panel x 960–1860 for KaTeX rows (≥ 56 px, `\dfrac`; longest row must end before x ≈ 1880).
Variant: same rectangle with the strips labelled `4`, `4a`, `4b`, overlap `4 × 4`, corner `(a − 4)(b − 4) = 16`.

## Scenes (numbers on screen per line; shown == said)

**intro** (chapter "The question"; ≤ 8 s; Figure H on screen from frame 0)
- L1 (15 words): water flows; `6 hours` clock chip pops on "six hours"; on "each take alone?" a `? hours` chip appears on each hose
  (green `A: ? h`, violet `B: ? h`). No other numbers.

**question** (no chapter)
- Question card goes up at the START of this scene (during the name line L1) so the full question is on screen by ~8 s:
  "How many pairs of positive whole numbers a and b, with a ≤ b, make  1/a + 1/b = 1/6  true?" (KaTeX `\dfrac{1}{a}+\dfrac{1}{b}=\dfrac{1}{6}`
  ≥ 72 px on its own row; text ≥ 48 px, x 120–1800). Figure H shrinks to a corner thumbnail (top right) or hides; don't let it crowd the card.
- L2 Mark sweep on "positive whole numbers" and `a ≤ b`. L3 the equation row glows. L4 choice row `(A) 4  (B) 5  (C) 8  (D) 9  (E) 10`
  (≥ 56 px), each chip lighting as it's read.

**asked** (no chapter) — Figure H back, left half x 120–900; right panel rows.
- L1 tags on the hoses: green `A: a hours`, violet `B: b hours`.
- L2 two pie-slice icons over the pool or chips: `1/a` from hose A, `1/b` from hose B, with "in 1 hour" tag. Numbers: 1, 1/a, 1/b.
- L3 row `\dfrac{1}{a}+\dfrac{1}{b}=\dfrac{1}{6}` builds from the two chips + `= 1/6` ("each hour"). Clock chip `6 hours` pulses.
- L4 goal card "Count the pairs (a, b), a ≤ b" + a small flip icon `(a, b) = (b, a)` → "counts once". Choice row stays at the bottom of the stage.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row visible.

**sol1-squeeze** (chapter "Solution 1: squeeze, then test")
- A number line from 1 to 14 across x 160–1760 (ticks every integer, labels ≥ 48 px), y ≈ 640. Rows on top half.
- L1 title chip "squeeze a into a small range".
- L2 row `\dfrac{1}{a} < \dfrac{1}{6}` with a small note "hose A alone is slower than both together", then `a > 6`:
  shade 1–6 grey/out on the number line (an open circle at 6).
- L3 row `\dfrac{1}{a} \ge \dfrac{1}{b}` (note "A is faster, or they tie") → `\dfrac{1}{a} \ge \text{half of } \dfrac{1}{6}`.
- L4 row `\text{half of }\dfrac{1}{6} = \dfrac{1}{12}` → `a \le 12`: grey out 13–14 (closed dot at 12). Numbers: 1/6, 1/12, 12.
- L5 the six numbers 7, 8, 9, 10, 11, 12 pop as green chips on the line, one per word; tag `6 to test`.

**sol1-test** (no chapter) — a 6-row table, x 160–1760, rows ~85 px from y ≈ 220:
columns `a` | `\dfrac{1}{6}-\dfrac{1}{a}` | `b`. Fill ONE row per line (never pre-fill).
- L1 header + rule row `\dfrac{1}{b}=\dfrac{1}{6}-\dfrac{1}{a}`.
- L2 `7 | 7/42 − 6/42 = 1/42 | 42` ✓ green.
- L3 `8 | 4/24 − 3/24 = 1/24 | 24` ✓.
- L4 `9 | 3/18 − 2/18 = 1/18 | 18` ✓.
- L5 `10 | 5/30 − 3/30 = 2/30 = 1/15 | 15` ✓ (show the `2/30 = 1/15` step).
- L6 `11 | 11/66 − 6/66 = 5/66 | ✗` red row, note "not 1 over a whole number".
- L7 `12 | 2/12 − 1/12 = 1/12 | 12` ✓.
- L8 the five green rows pulse, counter `5 pairs`, the (B) 5 chip lights green + soft chime at the END of the line.
Use `\tfrac`-free `\dfrac` and check digits ≥ 48 px; if the table is too tall, use two columns of three rows.

**sol2-clear** (chapter "Solution 2: the rectangle trick")
- L1 the equation `\dfrac{1}{a}+\dfrac{1}{b}=\dfrac{1}{6}` centred.
- L2 a `\times 6ab` tag slides under each of the three terms.
- L3 terms morph one at a time: `\dfrac{6ab}{a} = 6b`, `\dfrac{6ab}{b} = 6a`, `\dfrac{6ab}{6} = ab` (show each small working row, then the result).
- L4 row `6a + 6b = ab` (box it; it stays at the top of the right panel for sol2-rect).

**sol2-rect** (no chapter) — Figure R left, rows right.
- L1 note "a > 6, b > 6" (small chip), then the rectangle draws; labels `a` (green, width) and `b` (violet, height).
- L2 row `\text{area} = ab`; bottom strip shades blue, labels `6` and `6a`.
- L3 left strip shades blue, labels `6` and `6b`.
- L4 overlap darkens, label `6 × 6`; row `\text{shaded} = 6a + 6b - 36`.
- L5 the boxed `6a + 6b = ab` from sol2-clear flies next to it; row `\text{unshaded} = ab - (ab - 36) = 36`; amber corner fills, label `36`.
  (one in-between row is required: shaded = ab − 36, then unshaded = 36).
- L6 corner labels `a − 6` and `b − 6`; row `(a-6)(b-6) = 36` (the "aha": one strong motion beat, e.g. the amber corner lifts out
  and slides to the right panel with its labels).
- L7 header "36 = small × big".
- L8 five factor-pair chips one per phrase: `1 × 36`, `2 × 18`, `3 × 12`, `4 × 9`, `6 × 6`.
- L9 each chip gets `+6` arrows → `(7, 42)`, `(8, 24)`, `(9, 18)`, `(10, 15)`, `(12, 12)` (all five on screen; the voice names
  the first and last, the screen shows all), tag `5 pairs again!` green.
- L10 card "Big numbers → use the rectangle" (green outline).

**traps** (chapter "Common traps")
- L1 choice row with wrong chips red-outlined. Chip D `9`: the five pairs list with flipped copies appearing: `(7,42)` and `(42,7)` highlighted.
- L2 the nine divisors of 36 as chips: `1 2 3 4 6 9 12 18 36`, counter `9`.
- L3 chip E `10`: all five pairs + five flips (`(12,12)` flipped again, shown greyed with `= same!` red tag). Row `5 × 2 = 10` ✗.
- L4 chip C `8`: the four unequal pairs + their flips (`4 × 2 = 8`), `(12,12)` missing (dashed empty slot, red "forgot").
- L5 chip A `4`: the four unequal pairs, `(12,12)` crossed out; then it comes back green with tag `a ≤ b allows a = b`.
- L6 card "equal pairs count ✓, flipped pairs don't ✗".

**variant** (chapter "Your turn: a four-hour tank")
- Card: "Two hoses fill a tank together in 4 hours. How many pairs of positive whole numbers a and b, with a ≤ b,
  make 1/a + 1/b = 1/4?" (KaTeX row ≥ 72 px). Figure H (tank) small beside it, chip `4 hours`. No choices.

**try2** pause card `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (chapter "Four-hour tank: the answer")
- L1 Figure R with `4` strips, overlap `4 × 4`, amber corner `16`; row `(a-4)(b-4) = 16`.
- L2 chips `1 × 16`, `2 × 8`, `4 × 4`.
- L3 `+4` arrows → `(5, 20)`, `(6, 12)`, `(8, 8)`; `3 pairs` in success green + chime at the END of the line.
- L4 row `\dfrac{2}{12}+\dfrac{1}{12}=\dfrac{3}{12}=\dfrac{1}{4}` ✓ (with small `1/6 = 2/12` note).

**recap** (chapter "Recap")
- L1 card row 1: "Clear the fractions → find the corner rectangle" (mini Figure R icon, corner amber).
- L2 card row 2: `\dfrac{1}{a}+\dfrac{1}{b}=\dfrac{1}{n} \;\Rightarrow\; (a-n)(b-n) = n \times n`.
- L3 card row 3: "Each factor pair of n × n (smaller first) → one pair (a, b)".
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Happy factoring!" />` (0-based line index 3).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"How many pairs?"** Figure: the equation `\dfrac{1}{a}+\dfrac{1}{b}=\dfrac{1}{6}` big
(≥ 120 px, a green, b violet) with the two-hoses pool (Figure H) beside it and `? hours` tags on both hoses. Never 5, any pair
(7/42, 12/12 …), 36 or a choice row; no captions.

## meta.json text (step 7)
- **title** (64 chars): `AMC 8 Practice: Unit Fractions 1/a + 1/b = 1/6 — How Many Pairs?`
- **description**:
  ```
  AMC 8 practice problem on unit fractions: count the whole-number pairs with 1/a + 1/b = 1/6, solved by narrowing the range and with a rectangle factoring trick. (Level 5 of 5)
  Two hoses fill a pool together in 6 hours. How long could each one take alone, in whole hours?
  Vantee squeezes the possibilities into a short list, then draws a rectangle that turns the fractions into a multiplication, and shows the traps hidden in "a ≤ b". Then try a 4-hour tank yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `How many pairs of positive whole numbers a and b, with a ≤ b, make 1/a + 1/b = 1/6 true?\n(A) 4  (B) 5  (C) 8  (D) 9  (E) 10\n\nComment your answer before you watch the solution!`
