# Build brief: 2026-11-18-sqrt-closer-above

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-687` (difficulty 5). Answer **190, choice C**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on (captions show digits; the voice reads words). Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions). The bank has no figure.
Hook pattern: trap-first (the bank's noted trap, 210). Choices (letters fixed): A 180, B 189, C 190, D 200, E 210.

Fractions on screen as mixed numbers in KaTeX (`2\tfrac14` is too small: use `2\dfrac{1}{4}` or the text "2¼" at ≥ 48 px).
Never show a decimal. Squares as `(1\tfrac12)^2`-style rows → use `\left(1\dfrac{1}{2}\right)^2 = 2\dfrac{1}{4}`.

Key visuals: the **block strip** (a row of number chips between two squares, split at a red/green **halfway marker**), the
**root ruler** (a number line of roots with the halfway point), the **grow picture** (3×3 → 4×4, then 3×3 → 3½×3½), the
**block ladder** (blocks 1…19 stacked with their counts), and the **half-and-half bar** for Solution 2.

## Colors (one meaning each, whole video, shapes AND KaTeX)
- "closer to the root ABOVE" (counts) = primary green `#0cc281`.
- "closer to the root BELOW" (doesn't count) = violet `#7b61ff`.
- perfect squares (never count) = grey `#9aa3ad`, chip with a square-corner outline.
- the halfway marker / halfway square = amber `#f59f0a` (a thin vertical bar between chips).
- traps red `#ef4343`; the correct answer success green `#21c45d`.

## Figure A: block strip
Chips 72×72 px, number 48 px bold, gap 12 px, centered, y ≈ 420. Ends are grey square chips (e.g. `4 … 9`). Between them the
block's chips; the amber halfway bar drops in between the two groups with its value tag above it (`6\dfrac{1}{4}`). Chips left
of the bar turn violet, right of it green. For long blocks (362…399) use `362 363 … 380 | 381 … 399` with an ellipsis chip.

## Figure B: root ruler
Horizontal line x 300–1620 at y ≈ 640, ticks at whole numbers being discussed (e.g. 1 and 2, labels 48 px), an amber tick at the
halfway point labelled `1\dfrac{1}{2}`. Roots as small dots with labels `\sqrt{2}`, `\sqrt{3}`. Place √n dots **to scale**
(√2 ≈ 1.414, √3 ≈ 1.732 of the way; √5 2.236, √6 2.449, √7 2.646, √8 2.828) — only in Solution 1 and later.

## Figure C: grow picture (why scene)
Unit cell 70 px. A 3×3 square of cells (green-grey fill) at left x ≈ 260, top y ≈ 200 (so 210 px).
- L2: it grows to 4×4: a **3×1 strip on the right** (violet), a **1×3 strip on the bottom** (violet), and a **1×1 corner**
  bottom-right (amber). Labels: `9`, `3`, `3`, `1`. Side labels `3 + 1 = 4`.
- L4: reset to 3×3, then grow only to 3½: **3 × ½ strips** right and bottom (half-width, 35 px; violet, lighter), and a
  **½ × ½ corner** (amber). Labels on the strips `3 \times \dfrac{1}{2}`, corner `\dfrac14`. Side label `3\dfrac{1}{2}`.
- L5: the strips relabel `1\dfrac12` each; row `9 + 3 + \dfrac14 = 12\dfrac14`.
Draw to scale (it's after the pause and it is the proof). Equation rows on a right panel x ≈ 1000–1880.

## Scenes

**intro** (frame 0: the question card is up: prompt in KaTeX ≥ 48 px across the top, the 5 choice chips A–E under it, y ≈ 520.)
Chapter "The question". ONE line, 14 words.
- L1 on "Two hundred ten" chip E 210 pulses (red outline, NOT a ✗ yet); on "twenty numbers past four hundred" a small red strip
  slides in under the choices: `421  422  …  440` (three chips + ellipsis) with a tag `> 400`. Nothing else (no blocks, no 190).

**question** (card stays; don't repeat the hook; the red strip fades)
- L1 name line: no extra visual.
- L2 `Mark` "from 1 to 400"; small tag `n = 1, 2, 3, …, 400` and `\sqrt{n}`.
- L3 `Mark` "not a whole number" and "closer to the whole number just above".
- L4 chips A 180, B 189, C 190, D 200, E 210 light up in turn as said.

**asked** (card shrinks to a strip at the top)
- L1 root ruler (Figure B) with ticks 2 and 3 only; a bracket from 2 to 3 labelled `\sqrt{8}`; rows `2^2 = 4`, `3^2 = 9`,
  `4 < 8 < 9`. **Draw √8 OFF-scale**: no dot, just the bracket spanning 2 to 3 with a `?` — don't show where √8 sits.
- L2 the tick 3 glows green with the tag "upper whole number"; a grey chip `9 = 3^2` with a ✗ "never counts".

**try1** pause card (`hold: 5`, `<Countdown seconds={5}>`), the question card visible.

**blocks** (Solution 1) — Figure A strip on top, root ruler below.
- L1 a full number row 1…16 appears; squares 1, 4, 9, 16 turn grey and act as dividers; blocks between them get brackets.
- L2 zoom on block 1: strip `1 | 2 3 | 4`; ruler ticks 1 and 2, dots `\sqrt2`, `\sqrt3`.
- L3 amber halfway tick at `1\dfrac12` on the ruler; row `1\dfrac12 \times 1\dfrac12 = 2\dfrac14`; the amber bar drops into
  the strip between 2 and 3 with tag `2\dfrac14`.
- L4 chip 2 violet ("closer to 1"), chip 3 green ("closer to 2"); counter badge `block 1: 1`.
- L5 block 2: strip `4 | 5 6 7 8 | 9`; ruler ticks 2 and 3, halfway tick `2\dfrac12`.
- L6 row `\left(2\dfrac12\right)^2 = 6\dfrac14`; amber bar between 6 and 7; 5, 6 violet, 7, 8 green; badge `block 2: 2`.

**why** (Figure C on the left, block strip `9 | 10 … 15 | 16` on the right top)
- L1 the strip `9 | 10 11 12 13 14 15 | 16` appears.
- L2 3×3 grows to 4×4 as described (strips 3, 3, corner 1).
- L3 row `16 = 9 + 3 + 3 + 1`; the strip's chips group as `10 11 12` and `13 14 15` with a gap (both neutral color yet);
  tag `6` numbers = `3 + 3`.
- L4 reset to 3×3; grow to 3½ (½-strips and ¼ corner); labels `3 \times \dfrac12`, `\dfrac14`.
- L5 strips relabel `1\dfrac12`; row `9 + 3 + \dfrac14 = 12\dfrac14`; amber bar drops between 12 and 13 with tag `12\dfrac14`.
- L6 10, 11, 12 violet ("closer to 3"), 13, 14, 15 green ("closer to 4"); badge `block 3: 3`.
- L7 rule card: "block after k²: top group = k numbers" — write it in words + examples instead of k:
  `\text{after } 9 = 3^2:\ 3`, `\text{after } 16 = 4^2:\ 4`. (No "k" spoken, so keep the card in these examples.)

**count** chapter "Solution 1: add them up" — block ladder: rows `1 → 4: 1`, `4 → 9: 2`, `9 → 16: 3`, `…`
- L1 ladder rows 1, 2, 3 (counts green), then `…` and a `?` at the bottom.
- L2 rows `19^2 = 361`, `20^2 = 400` (400 boxed "last number").
- L3 last ladder row `361 → 400:\ 362 \text{ to } 399` gives `19` (green).
- L4 the row `1 + 2 + 3 + \dots + 19`; arcs pair 1–19, 2–18 (each arc tag `20`), then `9 \times 20`, and the middle `10` circled.
  Show only 1+19 and 2+18 arcs explicitly plus "9 pairs"; don't draw all nine pairs' sums as new numbers.
- L5 row `180 + 10 = 190`; big **190** success green + chime at the END of the line; chip C lights green.
  Never show 190 (or a running total) before L5. `180` appears only on L4–L5 as `9 \times 20 = 180`.

**half** (Solution 2) — the half-and-half bar
- L1 three block strips stacked (blocks 1, 2, 3 from before) with each block's violet group and green group the same width;
  tag "same size".
- L2 the three amber tags `2\dfrac14`, `6\dfrac14`, `12\dfrac14` pulse; tag "always ends in ¼ → no ties".
- L3 a long bar "1 to 400" splits: grey slice "squares", and the rest split into equal violet/green halves; label "half".
- L4 row `1^2, 2^2, 3^2, \dots, 20^2` → `20` squares.
- L5 rows `400 - 20 = 380`, `380 \div 2 = 190` (190 green, small chime optional at line end).
- L6 tip card: "numbers from 1 up to a square → every block complete → split in half".

**traps** (each trap = a red-outlined card on the right with the choice letter + value; the block ladder or bar stays left)
- L1 card "E 210"; row `1 + 2 + \dots + 20 = 210`; a 20th ladder row appears red: `400 → 441`.
- L2 that red row's strip: `401 … 420 | 421 … 440` with amber bar tag `420\dfrac14`; the top group `421 … 440` red with
  tag `> 400` and "20 numbers". (Matches the hook.)
- L3 card "D 200"; row `400 \div 2 = 200`; then the 20 grey square chips flash with "✗ never count".
- L4 card "A 180"; rows `400 \div 2 = 200`, `200 - 20 = 180`.
- L5 the correct order beside it in green: `(400 - 20) \div 2`. (Don't write 190 again here, it's already known — fine
  either way, but keep the row short.)
- L6 card "B 189"; row `2 + 3 + \dots + 19 = 189`; ladder row 1 (`1 → 4: 1`) crossed out.
- L7 strip `1 | 2 | 3 | 4` with amber bar `2\dfrac14` between 2 and 3; chip 3 green; ✓ on "3 counts". Strike only the
  "skipped" ladder row, never the `= 189` sum without its result (strike the whole row if struck).
- L8 habit card: "square the halfway point → see which side each number lands".

**variant** (clean card) chapter "Your turn: closer below". L1: card "From 1 to 144: how many √n are not whole and closer to the
whole number just **BELOW**?" with BELOW in violet. No blocks drawn, no 12, no 66.

**try2** pause card (`hold: 5`, `<Countdown seconds={5}>`), the variant card visible. Nothing of the answer.

**variant-answer**
- L1 row `12^2 = 144`, tag "every block complete", then `12` squares (chips `1^2 … 12^2`).
- L2 row `144 - 12 = 132`.
- L3 bar split violet/green; violet half labelled "closer below"; row `132 \div 2 = 66`; big **66** green + chime at the END.
- L4 row `11^2 = 121`; ladder bottom row `121 → 144` (its bottom/violet group = 11); row `1 + 2 + \dots + 11`.
- L5 arcs 1–11, 2–10 (tag `12`), `5 \times 12 + 6 = 66`.

**recap**
- L1 card: a block strip with violet bottom half / green top half; text "between neighboring squares: split evenly; top half →
  closer to the root above".
- L2 `<SignOff start={at(scene, 1, 0.1)} text="Find the halfway point!" />` (0-based line index 1).

## Numbers that must be on screen, per line (shown == said)
intro L1 210; 20, 400 (421…440 strip carries the 20) ·
question L2 1, 400 · L4 180, 189, 190, 200, 210 ·
asked L1 8, 2, 3, 4, 9 · L2 3, 9 ·
blocks L2 2, 3, 1, 4; 1, 2 · L3 1½, 1½ × 1½, 2¼ · L4 2, 1; 3, 2; count 1 · L5 5 to 8, 4, 9; 2, 3, 2½ · L6 2½², 6¼, 7, 8, 3; count 2 ·
why L1 9, 16 · L2 3 by 3, 4 by 4, 3, 1 · L3 16 = 9 + 3 + 3 + 1; 6, 10 to 15, 3 · L4 3½, 3 × ½, ¼ · L5 1½, 9 + 3 + ¼ = 12¼ ·
L6 10, 11, 12, 3; 13, 14, 15, 4; count 3 · L7 (examples on card: 3, 9, 4, 16) ·
count L1 1, 2, 3 · L2 19² = 361, 20² = 400 · L3 362 to 399, 19 · L4 1 to 19, 1 + 19, 2 + 18, 9 pairs of 20, 10 · L5 180 + 10, 190, C ·
half L2 ¼ (on the halfway tags) · L4 1², 20², 20 · L5 400 − 20 = 380, 190 · L6 1 ·
traps L1 E 210, 1 to 20 · L2 20, 400, 20, 421 to 440 · L3 D 200, 400 · L4 A 180, 400, 20 · L6 B 189, 2 to 19 · L7 3, 2¼, 2 ·
variant L1 1, 144 ·
variant-answer L1 144 = 12², 12 · L2 144 − 12 = 132 · L3 132, 66 · L4 11² (= 121), 1 to 11 · L5 5 × 12, 6, 66 ·
recap (none).
Gating: never show 190 before count L5; never show 12, 132 or 66 before variant-answer L1–L3.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Think it's 210?"** (210 red). Figure: a big block strip `9 | 10 11 12 13 14 15 | 16`
with an amber `?` halfway bar between 12 and 13 and `\sqrt{n}` with arrows "← closer?" / "closer? →" over it. Never show 190,
the ladder sums, a choice row or captions.

## meta.json text (step 7)
- **title** (63 chars): `Think It's 210? Count the Last Block Again | AMC 8 Square Roots`
- **description**:
  ```
  From 1 to 400, how many square roots are not whole and sit closer to the whole number just above?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on square roots between perfect squares, solved block by block with a halfway-square picture, then with a faster counting shortcut. (Level 5 of 5)
  Is the root of 13 closer to 3 or to 4? Vantee shows how to tell without a calculator, counts every block up to 400, and explains each wrong choice. Then try a new range on your own.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `For how many whole numbers n from 1 to 400 is √n not a whole number and closer to the whole number just above it than to the one just below it?\n(A) 180  (B) 189  (C) 190  (D) 200  (E) 210\n\nComment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_arithmetic_template:c1-687`, `created`: `2026-11-18`.
