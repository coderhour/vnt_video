# Build brief: 2026-11-18-squares-in-list-7

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-874` (difficulty 5). Answer **8, choice D**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on (captions show digits; the voice reads words). Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions). The bank has no figure.
Hook pattern: surprise. Choices (letters fixed): A 2, B 4, C 7, D 8, E 26.

Key visuals: the **list strip** (the list as a row of number chips), the **square checker** (squares with their remainder
by 7), the **grow picture** (2×2 grown into 9×9), the **two root chains** (2, 9, 16, 23 / 5, 12, 19, 26), and the
**cut-and-slide picture** (9×9 minus a 2×2 corner → 7×11 rectangle).

## Colors (one meaning each, whole video, shapes AND KaTeX)
- "in the list" / remainder 4 = primary green `#0cc281`; "not in the list" = grey `#9aa3ad` (faded, not red).
- the 7s (steps, multiples of seven, strips of width 7) = violet `#7b61ff`.
- chain "from 2" (roots 2, 9, 16, 23) = blue `#3c83f6`; chain "from 5" (roots 5, 12, 19, 26) = amber `#f59f0a`.
- traps red `#ef4343`; the correct answer success green `#21c45d`.

## Figure A: the list strip
A row of rounded chips, 52 px bold: `4  11  18  25  …  704`, with small violet `+7` arcs between neighbors.
Under the question card (y ≈ 560–640), centered. For the hook it can be a number line from 0 to ~90 with ticks at the
list members (4, 11, 18, 25, 32, 39, 46, 53, 60, 67, 74, 81, 88) — but only label the numbers spoken (see intro).

## Figure B: the grow picture (grow scene)
A 9×9 square of unit cells (cell ≈ 52 px, so ≈ 470 px; left x ≈ 300, top y ≈ 180). Pieces, top-left origin:
- the old **2×2** at the top-left corner (green, label `4`);
- strip 1: **7 wide × 2 tall** to its right (top rows, columns 3–9), violet, label `7 × 2 = 14`;
- strip 2: **2 wide × 7 tall** below it (left columns, rows 3–9), violet, label `7 × 2 = 14`;
- the **7×7** corner bottom-right, violet (lighter), label `49`.
Equation rows on a right panel x ≈ 1000–1880.

## Figure C: cut and slide (cut scene)
9×9 grid of cells (cell ≈ 48 px), left x ≈ 260, top y ≈ 170. Remove the **2×2 at the TOP-RIGHT corner** (rows 1–2,
columns 8–9), fading it out with a `−4` tag. What's left:
- the **top strip: 2 tall × 7 wide** (rows 1–2, columns 1–7);
- the **bottom block: 7 tall × 9 wide** (rows 3–9).
On cut L4, lift the top strip, **rotate it 90° to 7 tall × 2 wide**, and attach it to the **RIGHT side** of the bottom
block, so the result is **7 tall × 11 wide**. Label the sides `7` (height) and `11` (width). This matches the words
"turn … slide it to the side". Don't use the other decomposition (strip below) — it contradicts the narration.
Animate rotate + slide as one smooth move of a rigid piece (no in-between cell states).

## Scenes

**intro** (frame 0: the question card is up: prompt in KaTeX ≥ 48 px across the top, the 5 choice chips under it,
Figure A below.) Chapter "The question".
- L1 a small "squares" strip pops beside the list: `36`, `49`, `64` each grey with a small "✗" as each is said; then
  `81` drops onto the list strip (into the `…`) with a green check. Show only these four spoken numbers (no `6×6`
  labels, no neighbouring list terms like 74), no count, no other squares.

**question** (card stays; don't repeat the hook)
- L1 name line: no extra visual.
- L2 the list chips 4, 11, 18, 25, …, 704 light up in order as said; the `+7` arcs pulse on "goes up by seven".
- L3 `Mark` "perfect squares" in the prompt; then chips A 2, B 4, C 7, D 8, E 26 light up in turn.

**asked** (card shrinks to a strip at the top)
- L1 a 5×5 grid of cells with `5 × 5 = 25`; the side length 5 tagged `root`.
- L2 goal pill: "squares in the list, up to 704" with `704` big.

**try1** pause card (`hold: 5`, `<Countdown seconds={5}>`), the question card visible.

**rule** (Solution 1)
- L1 rows appear as said: `4 = 4 + 0`, `11 = 4 + 7`, `18 = 4 + 14` (0, 7, 14 in violet).
- L2 row `4 + (\text{multiple of } 7)`, then a `÷ 7 → \text{remainder } 4` tag (general only; no worked example here).
- L3 rule card (green outline): "in the list ⇔ remainder 4 when ÷ 7, and ≤ 704".

**small** (the square checker: a table of squares 1…81, columns `square`, `÷ 7 leaves`; rows appear as said)
- L1 `1 → 1` (grey), `4 → 4` (green ✓ "Yes!").
- L2 `9 → 2`, `16 → 2` (grey), `25 = 3 \times 7 + 4 → 4` (green ✓).
- L3 `36 → 1`, `49 → 0`, `64 → 1` (grey).
- L4 `81 = 11 \times 7 + 4 → 4` (green ✓). Then a "roots" column on the green rows: `2`, `5`, `9`.
- L5 row `9 = 2 + 7` (7 violet), and a `?` card "add 7 to a root → always works?".
  Show only the 9 squares 1, 4, 9, 16, 25, 36, 49, 64, 81 — no others.

**grow** (Figure B builds)
- L1 the 2×2 (label `2 × 2`) grows to the 9×9 outline; side labels `2 + 7 = 9`.
- L2 the pieces appear as said: the old `4`, the two `7 × 2` strips, the `7 × 7` corner.
- L3 row `4 + 14 + 14 + 49 = 81`.
- L4 `14`, `14`, `49` turn violet with tag "multiples of 7"; row `81 \to \text{leaves } 4`, just like `4 \to 4`.
- L5 rule card: "root + 7 → remainder stays the same". Optional tiny general picture (side "root" + 7, same 4 pieces,
  labels `7 × root` on the strips) — no new numbers.

**count**
- L1 row `26 \times 26 = 676 \le 704` (green).
- L2 row `27 \times 27 = 729 > 704` (red-ish grey), tag "roots 1 to 26"; a number line of roots 1…26 appears (chips 48 px,
  two rows of 13 if needed).
- L3 the first seven root chips 1…7 pulse as a group, tag `+ \text{some } 7\text{s}`; chips 2 and 5 green (from the
  small scene), 1, 3, 4, 6, 7 grey.
- L4 the blue chain lights in steps: 2 → 9 → 16 → 23 with violet `+7` hops, then the amber chain: 5 → 12 → 19 → 26.
  Then ghost chips `23 + 7 = 30` and `26 + 7 = 33` drop off the end with `> 26` ("too big").
- L5 row `4 + 4 = 8`; big **8** success green + chime at the END of the line; chip D lights green.
  Never show "8" or a running tally (no "4 + 4") before L5.

**cut** (Solution 2; Figure C)
- L1 row: list `4, 11, 18, …` minus 4 → `0, 7, 14, …` (violet) tag "multiples of 7".
- L2 goal row `\text{square} - 4 = \text{multiple of } 7`.
- L3 the 9×9 grid; the top-right 2×2 fades out; row `81 - 4 = 77`.
- L4 the 2×7 top strip turns and slides to the right side → 7 × 11 rectangle; row `77 = 7 \times 11`.
- L5 labels `7 = 9 - 2` and `11 = 9 + 2` on the rectangle's sides.

**prime**
- L1 row `\text{square} - 4 = (\text{root} - 2) \times (\text{root} + 2)`; the 7×11 rectangle small beside it with sides
  re-labelled `root − 2`, `root + 2`.
- L2 tag "7 is prime" and two arrows from 7 to the two factors, one with a `?`: "one factor holds the 7".
- L3 blue chain rows as said: `2 - 2 = 0`, `9 - 2 = 7`, `16 - 2 = 14`, `23 - 2 = 21` (results violet).
- L4 amber chain rows: `5 + 2 = 7`, `12 + 2 = 14`, `19 + 2 = 21`, `26 + 2 = 28`.
- L5 big `8` again (green, no chime needed or a soft one at line end); note card "step prime + remainder a square".

**traps** (each trap = a red-outlined card on the right with the choice letter + value; the root line 1…26 or the
list stays on the left with the trap's picks marked)
- L1 card "A 2"; the written chips `4, 11, 18, 25` with 4 and 25 marked; the `…` pulses on "More hide behind the dots!".
- L2 card "B 4"; only the blue chain 2, 9, 16, 23 marked; then the amber chain 5, 12, 19, 26 flashes green on "The roots
  from five count too!" (don't write the amber numbers newly; they're the chips already on the root line).
- L3 card "C 7"; roots up to 25 marked (2, 5, 9, 12, 16, 19, 23), a stop bar after 25; then root 26 flashes green with
  `26 \times 26 = 676` ✓ "in the list".
- L4 card "E 26"; all 26 root chips marked, then the ones not in the list fade grey (the 8 green stay). Don't write "18".
- L5 habit card: "check small squares → the working roots repeat every 7".

**variant** (clean card) Chapter "Your turn: a new list". L1: the list strip `1, 8, 15, 22, …, 400` with `+7` arcs, and
"How many perfect squares?". No roots, no squares marked.

**try2** pause card (`hold: 5`, `<Countdown seconds={5}>`), the variant card visible. Nothing of the answer.

**variant-answer**
- L1 the variant list strip stays on screen (chips pulse); tag `1 + (\text{multiple of } 7)`, then row
  `\text{square} - 1 = \text{multiple of } 7`.
- L2 a generic square (no numbers on it) with a 1×1 corner cut, strip turned and slid → rectangle labelled
  `root − 1` by `root + 1`; row `\text{square} - 1 = (\text{root} - 1) \times (\text{root} + 1)`.
- L3 row `20 \times 20 = 400` (400 = last chip, glowing), tag "roots up to 20".
- L4 rows as said: `1 - 1 = 0`, `8 - 1 = 7`, `15 - 1 = 14` (blue); `6 + 1 = 7`, `13 + 1 = 14`, `20 + 1 = 21` (amber).
- L5 row `3 + 3 = 6`, big **6** green + chime at the END of the line.

**recap**
- L1 card row 1: "root + 7 → same remainder ÷ 7".
- L2 card row 2: "check small squares → find the roots → step up by 7", tiny chain icon 2 → 9 → 16.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go hunt for squares!" />` (0-based line index 2).

## Numbers that must be on screen, per line (shown == said)
intro L1 36, 49, 64, 81 ·
question L2 4, 11, 18, 25, 704, 7 · L3 2, 4, 7, 8, 26 ·
asked L1 5 × 5, 25, 5 · L2 704 ·
rule L1 4 + 0, 4 + 7, 4 + 14 · L2 4, 7, remainder 4 · L3 4, 704 ·
small L1 7, 1 → 1, 4 → 4 · L2 9 → 2, 16 → 2, 25 = 3 × 7 + 4 · L3 36 → 1, 49 → 0, 64 → 1 · L4 81 = 11 × 7 + 4; 2, 5, 9 ·
L5 9 = 2 + 7 ·
grow L1 2 by 2, 9 by 9 · L2 4, 7 by 2 (twice), 7 by 7 · L3 4 + 14 + 14 + 49 = 81 · L4 14, 49, 7, 81, 4 · L5 7 ·
count L1 26 × 26 = 676, 704 · L2 27 × 27 = 729, 26 · L3 1 to 7, 7s; 2, 5 · L4 2, 9, 16, 23; 5, 12, 19, 26; 30, 33 · L5 4 + 4, 8, D ·
cut L1 4; 0, 7, 14; 7 · L2 4, 7 · L3 9 by 9, 2 by 2, 81 − 4, 77 · L4 2 by 7, 7 by 11 · L5 7 = 9 − 2, 11 = 9 + 2 ·
prime L1 4, 2, 2 · L2 7 · L3 2, 7; 2, 9, 16, 23 · L4 2, 7; 5, 12, 19, 26 · L5 8 ·
traps L1 A 2; 4, 25 · L2 B 4; 2, 9, 16, 23 · L3 C 7; 25, 676 · L4 E 26; 704 · L5 7 ·
variant L1 1, 8, 15, 22, 400, 7 ·
variant-answer L1 1, 7 (list strip 1, 8, 15, 22, …, 400 may stay) · L2 1 by 1, 1 · L3 20 × 20 = 400, 20 · L4 1, 7; 1, 8, 15; 6, 13, 20 · L5 3 + 3, 6 ·
recap L1 7 · L2 7.
(The extra arithmetic results like `9 − 2 = 7` / `26 + 2 = 28` in prime L3–L4 and `23 + 7 = 30` in count L4 are the
"where from" of the said numbers; keep them small, 48 px.)
Gating: never show 8 as a count before count L5; never show the variant's roots or 6 before variant-answer L4–L5.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"36 no. 81 yes?"** (36 grey with a ✗, 81 green). Figure: the list strip
`4, 11, 18, 25, …, 704` big with `+7` arcs, and a faint grey `?` over the `…`. Never show 8, the root chains,
a choice row or captions.

## meta.json text (step 7)
- **title** (63 chars): `AMC 8 Practice: Perfect Squares and Remainders — 81 Yes, 36 No?`
- **description**:
  ```
  AMC 8 practice problem on perfect squares in a list that goes up by 7, solved by checking remainders of squares and with a cut-and-slide square picture. (Level 5 of 5)
  The list 4, 11, 18, 25, … goes all the way to 704. It skips 36, 49 and 64, then lands on 81. How many squares hide in it?
  Vantee shows two ways: spot the pattern in small squares, then a clever take-away-four trick. Then try a new list on your own.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `The list 4, 11, 18, 25, …, 704 goes up by 7 each time. How many numbers in the list are perfect squares?\n(A) 2  (B) 4  (C) 7  (D) 8  (E) 26\n\nComment your answer before you watch the solution!`
