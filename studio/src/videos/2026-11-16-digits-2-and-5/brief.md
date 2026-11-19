# Build brief: 2026-11-16-digits-2-and-5

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-121` (difficulty 5). Answer **920, choice B**.
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on, and some captions are overridden in `narration.json` `captions` (keep them).
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above
y ≈ 860 (captions). The bank has no figure; the key visuals are the **digit slots**, the **Venn diagram** and the **case tree**.

Choices (letters fixed): A 840, B 920, C 974, D 1200, E 1432.
Hook pattern: trap-first (974).

## Colors (one meaning each, whole video, shapes AND KaTeX)
- digit **2** = blue `C.blue` #3c83f6; digit **5** = amber `C.amber` #f59f0a (digit tiles tinted with that color).
- **"no 2" pile** = blue outline circle, **"no 5" pile** = amber outline circle, the **overlap** (neither) = violet #7b61ff lens.
- **first-digit slot** = always has a small grey tag `not 0` under it (the recurring idea of the video).
- totals / tallies = primary green #0cc281; traps red #ef4343; the correct answer success green #21c45d.
- Variant: digit **0** = teal `#0ea5a4`, digit 5 stays amber.

## Figure A: the digit slots (intro, question, asked, Solution 1, Thumb)
Four rounded slots in a row, each 150×170, gap 24, digits 96 px bold. Row centered at x = 960 (slots at x = 621, 795,
969, 1143 … adjust so the row is centered), y ≈ 330. Under each slot a choice-count chip (56 px) appears when a
line says it: e.g. `9 | 10 | 10 | 10`, with `×` signs between the chips and `= 9000` at the right.
The first slot carries the tag `not 0` (48 px, grey) from **asked L1** onward.

## Scenes

**intro** (frame 0: the full question card: prompt in Text/KaTeX ≥ 48 px across the top, 5 choice chips in a row
under it, Figure A on the right/below with empty slots and a blue `2` and amber `5` tile floating beside them.)
- L1 "974" chip (C) pulses red with a red tag "tempting". Then a red `0` drops into the first slot with a red `?`
  ("a sneaky zero"). Don't mark B.

**question** (question card stays)
- L1 name line: no extra visual.
- L2 highlight (`Mark`) "at least one digit 2" (blue) and "at least one digit 5" (amber) in the prompt.
- L3 chips A 840, B 920, C 974 light up in turn; L4 chips D 1200, E 1432. Shown = said.

**asked**
- L1 range row `1000 \;\text{to}\; 9999`; the first slot's `not 0` tag appears (a red-struck `0` inside the slot).
- L2 two example cards: `5222` with the 2s blue and 5 amber + green ✓; `2200` with 2s blue, no amber + red ✗ ("no 5").

**try1** pause card `<Countdown seconds={5}>`, question card still visible.

**total** (chapter "Solution 1: count the misses")
- L1 title chip "count the misses = no 2, or no 5" (blue "no 2", amber "no 5").
- L2 Figure A with chips under the slots: `9` (first, `1–9`), `10`, `10`, `10`, then `9 \times 10 \times 10 \times 10 = 9000` (green).
  Keep a `9000` total badge top-right for the rest of Solution 1.

**piles** (left: Figure A small, y ≈ 250; right: the Venn diagram, a rectangle labelled `all 9000` x 1000–1860, y 160–760,
blue circle "no 2" and amber circle "no 5" overlapping)
- L1 first-slot chip `8` with the struck list `0, 2` beside it ("can't be 0 or 2").
- L2 other slots `9`, `9`, `9` ("anything but 2").
- L3 row `8 \times 9 \times 9 \times 9 = 5832`; the blue circle fills lightly and gets the label `no 2: 5832` on its rim.
- L4 amber circle label `no 5: 5832` (row `8 \times 9 \times 9 \times 9 = 5832` again, in amber).
- L5 a tile `3100` drops into the lens (violet), tag "in both piles".

**overlap**
- L1 Figure A: first-slot chip `7`, struck list `0, 2, 5` beside it.
- L2 other slots `8`, `8`, `8`; row `7 \times 8 \times 8 \times 8 = 3584`; the lens labelled `neither: 3584`.
- L3 row `5832 + 5832 = 11664`; the lens flashes with a `×2` tag ("counted twice").
- L4 row `11664 - 3584 = 8080`, label `misses: 8080` (whole union outlined).
- L5 row `9000 - 8080 = 920`; big **920** success green + "Choice B" chip B green + chime at the END of the line.

**case12** (chapter "Solution 2: split on the first digit"; the case tree on the left x 120–900: a root
"first digit" with three branches `2`, `5`, `other 7`; right panel x 1000–1860 for rows)
- L1 tree root + three empty branch boxes appear; the first slot of a small Figure A glows.
- L2 branch `2` (blue) highlighted; mini slots `2 _ _ _` with "need a 5" amber tag.
- L3 row `10 \times 10 \times 10 = 1000` "endings".
- L4 row `9 \times 9 \times 9 = 729` "no 5".
- L5 row `1000 - 729 = 271`; `271` written on branch `2`.
- L6 branch `5` (amber) gets `271` (mini slots `5 _ _ _`, "need a 2").

**case3**
- L1 branch "other" expands to the digit list `1, 3, 4, 6, 7, 8, 9` (7 tiles, grey), count `7`.
- L2 mini slots `\square\, \_\, \_\, \_` with "need a 2 AND a 5".
- L3 three tiles `2` `5` `x`, with `x` = 8 choices: list `0, 1, 3, 4, 6, 7, 8, 9` (the `0` highlighted, "0 included").
- L4 the three tiles shuffle through their 6 orders (show the 6 orders as a small list: 25x, 2x5, 52x, 5x2, x25, x52);
  rows `3 \times 2 \times 1 = 6`, `8 \times 6 = 48`.
- L5 lists `225, 252, 522` (3) and `552, 525, 255` (3).
- L6 row `48 + 3 + 3 = 54` "endings".
- L7 row `7 \times 54 = 378`; `378` on the "other" branch.
- L8 the three branch numbers sum: `271 + 271 + 378 = 920` (green); no chime needed (the reveal was in Solution 1), a check mark.
- L9 chip "one picky spot? split on it" (green outline). No new numbers.

**traps** (choice row across the top; each trap a red card x 150–1770, y 220–780)
- L1–L3 chip C 974: card "if a number could start with 0". L2: the case tree from Solution 2 (small) grows a 4th red
  branch `0` with `54` on it. L3 row `920 + 54 = 974`; then the string `0257` in slots with the `0` struck red and the tag
  "not a four-digit number". (Optional side note on the card: `10000 - 6561 - 6561 + 4096 = 974` is the same count; only
  add it if it fits by x ≈ 1880 and stays small; it is not spoken, so prefer to leave it out.)
- L4–L6 chip E 1432: card "0 allowed to lead only in the overlap". L5 row `8 \times 8 \times 8 \times 8 = 4096`
  next to the correct `7 \times 8 \times 8 \times 8 = 3584` (struck comparison: `4096 \ne 3584`), then `4096 - 3584 = 512`
  so "512" has its source on screen. L6 row `920 + 512 = 1432`.
- L7–L9 chip D 1200: card "place a 2, place a 5, fill the rest". L8 slots animation: the blue `2` steps through 4 spots, the
  amber `5` through 3 spots, two `10` chips; row `4 \times 3 \times 10 \times 10 = 1200`. L9 two copies of `2257`: one
  with the first 2 marked "placed", the other with the second 2 marked "placed" (`counted twice`); then `0257` with a red `0`.
- L10 chip A 840: card "too small", row `840 < 920` (920 green, from both solutions).
- L11 habit card (green outline, ≥ 56 px): "Count digit choices? Ask: can this spot be 0?"

**variant** (new card, teal/amber theme)
- L1 card: "three-digit numbers with at least one 0 AND at least one 5" (0 teal, 5 amber), three empty slots. No choices (open-ended).

**try2** pause card `<Countdown seconds={5}>`, variant card still visible.

**variant-answer** (three slots, rows on the right)
- L1 slot chips `9`, `10`, `10`; row `9 \times 10 \times 10 = 900`.
- L2 "no 0": chips `9 9 9` (`1–9`); row `9 \times 9 \times 9 = 729`.
- L3 "no 5": chips `8 9 9`; row `8 \times 9 \times 9 = 648`; tag "piles differ" (729 vs 648).
- L4 "neither": chips `8 8 8`; row `8 \times 8 \times 8 = 512`.
- L5 row `729 + 648 - 512 = 865` "misses".
- L6 row `900 - 865 = 35`; big **35** success green + chime at the END of the line.

**recap**
- L1 card row 1: "At least one of each? Count the misses."
- L2 card row 2: "total − (pile 1 + pile 2 − overlap)" in words/KaTeX: `\text{total} - (\text{no }2 + \text{no }5 - \text{neither})`.
- L3 card row 3: "First digit: never 0" with the slots icon and the struck 0.
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Count smart!" />` (0-based line index 3).

## Numbers that must be on screen, per line (shown == said)
intro L1 974 · question L3 840, 920, 974 · L4 1200, 1432 · asked L1 1000, 9999, 0 · L2 2, 5, 5222, 2200 ·
total L2 9, 10, 10, 10, 9000 · piles L1 0, 2, 8 · L2 9 · L3 8, 9, 9, 9, 5832 · L4 5832 · L5 3100 ·
overlap L1 7, 0, 2, 5 · L2 8, 7·8·8·8, 3584 · L3 11664 · L4 8080 · L5 9000, 8080, 920 ·
case12 L2 2, 5 · L3 1000, 10·10·10 · L4 9·9·9, 729 · L5 1000, 729, 271 · L6 5, 271 ·
case3 L1 7; 1, 3, 4, 6, 7, 8, 9 · L3 8, 0 · L4 3·2·1, 6, 8·6, 48 · L5 2, 2, 5; 3; 5, 5, 2; 3 · L6 48, 3, 3, 54 · L7 7, 54, 378 ·
L8 271, 271, 378, 920 · traps L1 974 · L2 54 · L3 920, 54, 974, 0257 · L4 1432 · L5 8·8·8·8, 4096, 3584 · L6 512, 920, 1432 ·
L7 1200 · L8 4, 3, 10, 10, 1200 · L9 2257, 0257 · L10 840, 920 · L11 0 · variant L1 0, 5 ·
variant-answer L1 9·10·10, 900 · L2 1–9, 9·9·9, 729 · L3 8, 9, 9, 648 · L4 8·8·8, 512 · L5 729, 648, 512, 865 · L6 900, 865, 35.
Never show 920 before overlap L5 (e.g. no running total passing through it) and never show 35 before variant-answer L6.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Think it's 974?"** with 974 in red. Figure: the four digit slots, big, with a blue
`2` and an amber `5` in two slots, an empty slot, and a red `0` with a red `?` in the FIRST slot. Never show 920, no choice
row, no captions.

## meta.json text (step 7)
- **title** (64 chars): `AMC 8 Practice: Four-Digit Numbers with a 2 and a 5 — Is It 974?`
- **description**:
  ```
  AMC 8 practice problem on counting four-digit numbers that contain a 2 and a 5, solved with complementary counting and inclusion-exclusion. (Level 5 of 5)
  How many four-digit numbers have at least one digit 2 and at least one digit 5? 974 is tempting, but a sneaky zero gets in the way.
  Vantee shows two ways: count the misses, and split on the first digit. Then try a variant with a 0 and a 5.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `How many four-digit numbers contain at least one digit 2 and at least one digit 5?\n(A) 840  (B) 920  (C) 974  (D) 1200  (E) 1432\n\nComment your answer before you watch the solution!`
