# Builder brief: 2026-11-18-area-three-perimeter

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-999` (difficulty 5). Answer **5, choice B**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and the algebra lines have caption overrides in `narration.json` `captions`
(they use `6a + 6b`, `×`, `÷`, `(a − 6)`). If you reword a line that has a `captions` key, move the key with it.
Lines most likely to need TTS rewording: the ones starting with the letter "a" ("So, a minus six, times…", sol2-pairs L1)
and "six a plus six b" / "six b" (heard as "six bee" vs "sixty"?). Keep the meaning; update the caption keys.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860.
Hook pattern: **which is bigger / guess first** (a 10 × 20 rectangle: area vs three times the perimeter; NOT one of the five
answers, on purpose). The bank has **no figure**: draw rectangles yourself (helpers in `lib/grid.tsx`: self-drawing polygons).
Choices (letters fixed): A 4, B 5, C 6, D 8, E 9.

## Key idea in one picture
ab = 3 × (2a + 2b) = 6a + 6b. Shade a 6-tall strip along the bottom (area 6b) and a 6-wide strip up the left (area 6a);
they overlap in a 6 × 6 corner, so the L-shape = 6a + 6b − 36 = ab − 36, and the unshaded corner (a − 6) × (b − 6) = 36.
Pairs multiplying to 36, smaller first: 1·36, 2·18, 3·12, 4·9, 6·6 → rectangles 7×42, 8×24, 9×18, 10×15, 12×12 → 5.

## Colours (one meaning each, whole video, shapes AND KaTeX)
- side a = secondary violet `#7b61ff`; side b = primary green `#0cc281` (labels, KaTeX letters, the a column of the table).
- area = soft blue fill/tint (e.g. `#3b82f6` at 20 %); perimeter = amber `#f59f0a` outline / numbers.
- the 6-wide strips = amber tint (`#f59f0a` ~25 %), the doubled 6 × 6 overlap darker amber; the leftover corner (a−6)(b−6) =
  white with a violet-green dashed outline and big "36" once said.
- answer / found rows = success green `#21c45d`; traps, the failed a = 11 row, struck items = error red `#ef4343`.

## Figures
- **R20 (hook rectangle)**: 10 × 20 at 28 px/unit: x 680–1240, y 240–520. Labels `20` above (y ≈ 215), `10` left (x ≈ 640). ≥ 56 px.
- **RS (solution-2 rectangle)**: draw it with 10 × 15 proportions (one of the answers; fine, it is after the reveal) at 40 px/unit,
  x 140–740 (b = 15 units = 600 px), y 180–580 (a = 10 units = 400 px). Faint 1-unit grid inside (thin, 15 % grey) so areas are countable.
  Labels: `b` under the bottom edge (y ≈ 625), `a` left of the left edge (x ≈ 100). Do NOT label it 10 / 15; it stands for any a × b.
  - bottom strip: x 140–740, y 340–580 (6 units tall), label `6` on its right edge (x ≈ 765, y ≈ 460) and `6b` inside (x ≈ 570, y ≈ 470).
  - left strip: x 140–380, y 180–580 (6 units wide), label `6` above it (y ≈ 160, x ≈ 260) and `6a` inside (x ≈ 260, y ≈ 260).
  - overlap: x 140–380, y 340–580 (6 × 6), label `36` (and "×2" tag on sol2 L4).
  - leftover corner: x 380–740, y 180–340 (9 × 4 units = 36 squares; with the grid that's checkable). Labels on it: top edge
    `b − 6` (y ≈ 160, x ≈ 560), right edge `a − 6` (x ≈ 790, y ≈ 260). Big `36` inside when said (sol2 L6).
  - Equation rows: right panel x 880–1860, KaTeX ≥ 56 px, one idea per row.
- Variant reuses RS restyled with 8-wide strips (proportions e.g. 12 × 24 at 25 px/unit, or keep RS's frame and just relabel
  strips `8`, corner `8 × 8 = 64`, leftover `(a−8)(b−8)`). Not to scale is OK; keep the labels truthful.

## Scenes (numbers on screen per line; shown == said)

**intro** (chapter "The question"; 1 line, 13 words). From frame 0: R20 with labels 20 and 10, and two chips under it
(y ≈ 620): `Area` (blue) and `3 × Perimeter` (amber), with a big `?` between them / a balance-scale icon tilting back and forth.
Do NOT show 200 or 180 yet. Numbers on screen: 10, 20, 3.

**question** (no chapter). The full question card goes up at the START of this scene (during L1, the name line) so it is on screen by
~6 s: "A rectangle has whole-number side lengths, and its area is 3 times its perimeter. How many different rectangles are possible?
(An a × b and a b × a rectangle count as the same.)" (text ≥ 48 px, x 120–1800). R20 shrinks to the top-right corner or hides.
- L2 Mark sweep on "whole-number side lengths", then on "area is 3 times its perimeter". Numbers: 3.
- L3 Mark on "How many different rectangles"; a small rectangle icon rotates 90° with a "= same" tag. Numbers: none.
- L4 choice row `(A) 4  (B) 5  (C) 6  (D) 8  (E) 9` (≥ 56 px), each chip lighting as it's read. Stays until try1 ends.

**asked** (no chapter). Question card shrinks to the top strip (y 40–200); R20 back centre-left.
- L1 inside R20 `Area = 10 × 20 = 200` (blue); then `Perimeter = 10 + 20 + 10 + 20 = 60` (amber), then `3 × 60 = 180`.
  Numbers: 10, 20, 200, 60, 3, 180.
- L2 balance tips to the Area side; chip "Area wins". Then a "tie" target chip `Area = 3 × Perimeter`. Numbers: 3.
- L3 a generic rectangle replaces R20: `a` (violet) on the short side, `b` (green) on the long side. Row: `Perimeter = 2a + 2b`.
- L4 rows `3 × (2a + 2b) = 6a + 6b`, then the goal row boxed: `ab = 6a + 6b` ("a times b" shown as `a × b` the first time,
  `ab` after). Numbers: 3, 2, 6.

**try1** pause card `<Countdown seconds={5}>` (hold 5), question card + choice row visible.

**sol1-bounds** (chapter "Solution 1: try the short side"). Left: a number line from 1 to 15 (x 140–860, y ≈ 520) for the
short side a; right: rows. Goal row `ab = 6a + 6b` pinned at top right.
- L1 number line appears with a violet marker `a = ?`. Numbers: none said (tick labels 1…15 are fine as axis labels).
- L2 the ticks 1–6 get a grey band; row `a ≤ 6 \Rightarrow ab \le 6b`. Numbers: 6.
- L3 row `6a + 6b > 6b` (red "too small" tag on `ab ≤ 6b`); ticks 1–6 turn red and get struck; marker jumps to `a ≥ 7`.
  Numbers: 6, 7.
- L4 row `6a \le 6b`, so `6a + 6b \le 6b + 6b = 12b`. Numbers: 6, 12.
- L5 row `ab \le 12b \Rightarrow a \le 12`; ticks 13–15 struck red; ticks 7–12 glow violet as a bracket `7 ≤ a ≤ 12`.
  Numbers: 12 (and 7 on the bracket, already said in L3).

**sol1-table** (no chapter). Right panel becomes a table with columns `a | 6a ÷ (a − 6) | b`. Rows appear ONE AT A TIME on
their words (never a running "found" count that passes 4, 6, 8 or 9 before L7).
- L1 rows `ab − 6b = 6a` then `b(a − 6) = 6a` (the 6b travels across). Numbers: 6.
- L2 row `b = \dfrac{6a}{a - 6}`; empty table with a column 7, 8, 9, 10, 11, 12. Numbers: 6, 7, 12.
- L3 row 7: `\dfrac{6 \cdot 7}{7 - 6} = \dfrac{42}{1} = 42` → b `42` green ✓; row 8: `\dfrac{48}{2} = 24` ✓. Numbers: 7, 42, 1, 8, 48, 2, 24.
- L4 row 9: `\dfrac{54}{3} = 18` ✓; row 10: `\dfrac{60}{4} = 15` ✓. Numbers: 9, 54, 3, 18, 10, 60, 4, 15.
- L5 row 11: `\dfrac{66}{5}` in red with a ✗ and "not whole" (do NOT show 13.2, it isn't said);
  row 12: `\dfrac{72}{6} = 12` ✓. Numbers: 11, 66, 5, 12, 72, 6.
- L6 check card over the left side: a 7 × 42 rectangle sketch (long thin, not to scale OK) with rows `Area = 7 × 42 = 294`,
  `Perimeter = 7 + 42 + 7 + 42 = 98`, `3 × 98 = 294` ✓. Numbers: 7, 42, 294, 98, 3.
- L7 the 12 × 12 row gets a little square icon + tag "square = rectangle ✓"; then the five ✓ rows pulse together and the
  answer badge `5 rectangles · B` (success green), chime at the END of the line. Numbers: 12, 5.

**sol2** (chapter "Solution 2: the corner trick"). RS on the left, rows on the right; goal row `ab = 6a + 6b` pinned top right.
- L1 RS outline draws itself, labels `a`, `b`; small tag `a, b ≥ 7`. Numbers: 7.
- L2 bottom strip fills amber, `6` and `6b` labels. Numbers: 6.
- L3 left strip fills amber, `6` and `6a` labels. Numbers: 6.
- L4 overlap darkens, label `6 × 6 = 36` and a "counted twice" ×2 tag. Numbers: 6, 36.
- L5 row `L\text{-shape} = 6a + 6b - 36`, then `= ab - 36` (the `6a + 6b` morphs into `ab` using the goal row). Numbers: 6, 36.
- L6 leftover corner outlines (dashed), labels `b − 6`, `a − 6`; row `ab - (ab - 36) = 36` and big `36` inside the corner
  (strike nothing here; every row stays true). Numbers: 36, 6.

**sol2-pairs** (no chapter).
- L1 boxed row `(a - 6)(b - 6) = 36`. Numbers: 6, 36.
- L2 tag "both positive: a, b ≥ 7"; a 36-square block (6 × 6 of unit squares) appears, ready to be re-arranged. Numbers: 36, 7.
- L3 the 36 squares re-tile into each rectangle in turn, smaller side first, leaving a small ghost list:
  `1 × 36`, `2 × 18`, `3 × 12`, `4 × 9`, `6 × 6`. Numbers: 1, 36, 2, 18, 3, 12, 4, 9, 6.
  (Step from one tiling to the next; no in-between non-rectangle states.)
- L4 a "+6" arrow on each pair turns it into the rectangle: `7 × 42`, `8 × 24`, `9 × 18`, `10 × 15`, `12 × 12` (green).
  Then ("Five again!") `5 pairs = 5 rectangles` with the answer chip `5`. Numbers: 6, 7, 42, 8, 24, 9, 18, 10, 15, 12, 5.
- L5 a tip card: `ab = (\text{number}) \cdot a + (\text{number}) \cdot b` → "fill in the corner". No numbers.

**traps** (chapter "Common traps"). One red trap card per line (choice letter + value big), the 5-rectangle list stays as a
small column on the right (x ≈ 1500) so each card can point at it.
- L1 card A `4`: the `12 × 12` row in the list gets struck red + "left out" → `4`; then a green "squares count ✓". Numbers: 4, 12.
- L2 card C `6`: the `6 × 6` pair is shown twice (second copy red), row `5 + 1 = 6`. Numbers: 6, 5, 1.
- L3 card E `9`: row of all nine numbers that divide 36: `1, 2, 3, 4, 6, 9, 12, 18, 36` (tiles, not a running counter),
  chip `9`. Numbers: 9, 36 (the tile values are on screen as a list; the voice says "nine of them").
  The builder may keep the tiles small (≥ 48 px) in one row.
- L4 two rectangles: `7 × 42` and the same one turned, `42 × 7`, with an "= same" tag in red. Numbers: 7, 42.
- L5 card D `8`: the four non-square pairs each shown twice (`7×42` / `42×7` …), square struck; row `4 × 2 = 8`. Numbers: 8, 4, 2.
- L6 habit card: the 36 pair list with `6 × 6` circled, tag "pairs with itself: count once". No numbers said; show the list only.

**variant** (chapter "Your turn: four times the perimeter"). Card: "Whole-number sides. Area = **4** × perimeter. How many
rectangles are possible?" (≥ 56 px), with the generic a × b rectangle. Numbers: 4. No answer choices (open answer).
Do not show 64, 8-wide strips or anything from variant-answer here, and nothing that says "like choice A".

**try2** pause card `<Countdown seconds={5}>` (hold 5), variant card visible.

**variant-answer** (chapter "Four times: the answer").
- L1 rows `4 × (2a + 2b) = 8a + 8b`; the rectangle gets 8-wide amber strips with labels `8`. Numbers: 4, 8.
- L2 overlap `8 × 8`, row `(a - 8)(b - 8) = 64`. Numbers: 8, 64.
- L3 tag "both positive ✓" (no numbers on it); then the pair list `1 × 64`, `2 × 32`, `4 × 16`, `8 × 8` appearing one by one. Numbers: 64, 1, 2, 32, 4, 16, 8.
- L4 "+8" arrows → `9 × 72`, `10 × 40`, `12 × 24`, `16 × 16` (the square row gets the little square icon). Numbers: 8, 9, 72, 10, 40, 12, 24, 16.
- L5 answer badge `4 rectangles` success green, chime at the END of the line. Numbers: 4.

**recap** (chapter "Recap").
- L1 rule card, generic: `ab = (\text{number}) \cdot a + (\text{number}) \cdot b` with a corner-square icon and "+ corner, both sides". No digits.
- L2 the card adds `(\;\cdot\;) \times (\;\cdot\;)` = "two numbers multiplied together". No digits.
- L3 this video's case: `ab - 6a - 6b + 36 = 36` → `(a - 6)(b - 6) = 36`; the pair list with `6 × 6` circled "once". Numbers: 6, 36.
- L4 `<SignOff start={at('recap', 3, 0.1)} text="Try area = perimeter next!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook (96 px) **"How Many Rectangles?"**; figure: the generic rectangle with sides labelled `a` (violet) and
`b` (green), blue area fill, amber perimeter outline, and under it the big row `Area = 3 × Perimeter` (amber 3). Optionally two or three
ghost rectangles of different shapes behind it with `?` tags. Never show 5, 36, the strips/corner, or any of the five rectangles' sizes.

## meta.json text (step 7)
- **title** (64 chars): `AMC 8 Practice: Rectangle Area 3 Times the Perimeter — How Many?`
- **description** line 1: `AMC 8 practice problem on whole-number rectangles whose area is three times the perimeter, solved by bounding the short side and with a picture of strips and a corner square. (Level 5 of 5)`
  Then:
  `A rectangle with whole-number sides has area equal to 3 times its perimeter. How many such rectangles are there? Vantee tries every possible short side, then shows a picture trick that turns the equation into a quick count, every trap behind the wrong choices, and a your-turn variant.`
  `Pause at the countdown and try it first!`
  (then the chapter lines from tts.py)
- **pinned_comment**: `A rectangle has whole-number side lengths, and its area is 3 times its perimeter. How many different rectangles are possible? (An a × b and a b × a rectangle count as the same.) Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_number_theory_template:c1-999`
