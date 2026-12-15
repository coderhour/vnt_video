# Build brief: 2026-12-15-lonely-number-tiles

AMC 10-style explainer (app-first), question `amc_practice_amc10_mock_test_template:c4-129` (difficulty 5, expected value
/ linearity). Answer **296/45** = choice **D** (index 3). Variant (numbers 1 to 6) answer **44/15**.
`narration.json` (48 lines) and `verify.py` (brute force over all 10! rows; ~1 min) are the contract: don't change maths
or meaning (reword only for TTS, and list every reworded line). `caption_digits` is on. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (topic only, same batch): `2026-12-15-clean-card-pairs` (expected clean pairs in a shuffle, linearity) and
`2026-12-14-pairs-product-six`. Keep visuals different: no "glue block" animation, no card art like clean-card-pairs;
here the visual language is **number tiles with "danger" neighbors in red** and a **spot-pair grid**.

Bank prompt (verbatim on the question card): "The numbers \(1\) to \(10\) are put in a row in random order. A number is
lonely if no number next to it differs from it by \(1\). What is the expected number of lonely numbers?"
Choices (in this order, lettered A–E): \(\dfrac{154}{45}\), \(\dfrac{56}{9}\), \(\dfrac{94}{15}\), \(\dfrac{296}{45}\), \(\dfrac{304}{45}\).

Hook pattern: **surprise claim** ("Every single number in Benedict's row of one to ten is lonely!"). True and checkable
(row 2,4,6,8,10,1,3,5,7,9; verify.py), makes no size claim about the average, rules out no choice, names no method.
Assigned name Benedict (only character; no other line names him except asked L1).

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (the row may be on screen before the voice reads it at
  question L5–L6; the voice catches up). Intro is one line, ≤ 14 words, tile row on screen from frame 0.
- Never show 296/45, a ✓ on choice D, 72/45 or 224/45 before sol1-total L2/L3 (296/45 + ✓ D only on sol1-total L3,
  chime at line end). 28/45 first appears at sol1-middle L8; 7/12 at sol1-middle L6; 4/5 and 1/5 not before sol1-ends.
- Pre-pause scenes (intro, question, asked, try1): no chances, no fractions except the five choices.
- Variant: never show 44/15, or the variant's 1/3, 2/3, 3/5, 3/10, 2/5, 20/15, 24/15 before variant-answer. The variant
  and try2 cards show only the variant question (no choices; it has none). 44/15 alone on variant-answer L5, chime at end.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX ≥ 56 px, every fraction `\dfrac` (never `\tfrac`). One equation per row; never chain
  (`\dfrac15\cdot\dfrac79 = \dfrac7{45}` and the sum go on separate rows).
- Trap cards red `#ef4343`; correct result green `#21c45d`. Lonely tiles get a soft green ring; "danger" numbers red.
- No figure from the bank (none exists) and nothing to scale: no off-scale concern.

## Shared visual: the tile row
Ten square tiles (~130 px, 14 px gap, centered, y ≈ 420 at full size), digits in Nunito 64 px. A lonely tile gets a green
ring `#0cc281`; a touching pair (differ by 1) gets a red bracket joining the two tiles. Reuse a smaller row (scale ~0.55,
y ≈ 140) as a header in solution scenes. Never animate a tile through an invalid state: swaps are instant hops.

## TTS notes
- "Choice A: one hundred fifty-four over forty-five…" lines must keep every number; if `--check` drops a word, split the line.
- "NOT" is emphasis (caps) on sol2 L1 and traps L1; keep it.
- Sign-off has no hyphen.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: Benedict's row 2 4 6 8 10 1 3 5 7 9 as tiles, full size; a small name tag "Benedict's row" above. On the line, the
green rings pop onto all ten tiles left to right (quick stagger, done by line end). Numbers: 1, 10 (the tiles themselves).

### question, 6 lines
Row slides up/shrinks to the header (y ≈ 140); prompt card under it on L1 ("Hi, I'm Vantee.") and the A–E choice row
along the bottom (y ≈ 760) fades in with it, so both are up by ~8 s.
- L2: highlight "1 to 10" and "random order" in the prompt.
- L3: highlight "lonely … differs from it by 1".
- L4: highlight "expected number".
- L5: choices A, B, C pulse as read. L6: D, E pulse as read (D gets no special style).

### asked, 2 lines
Prompt card fades to a compact strip; Benedict's row back at full size, center.
- L1: tiles light up one by one as read (2, 4, 6, 8, 10, 1, 3, 5, 7, 9); under the 10|1 gap a small grey label "10 − 1 = 9".
  Then caption chip "no neighbors differ by 1". Numbers: the ten tiles, 9, 1.
- L2: a second row labelled "a random row" below: 7 2 4 5 9 1 10 3 8 6 (verify by eye: only 4|5 touch; 10|9 not adjacent).
  Red bracket over 4|5, both tiles lose their ring (grey). Numbers: 4, 5. Keep the other tiles unringed (don't count them).

### try1 (pause, hold 5)
`<PauseCard>` with `<Countdown seconds={5}>`, the prompt card + choice row visible, calm.

### sol1-plan (chapter "Solution 1: One number at a time"), 2 lines
- L1: "average over all rows" and a counter `10! = 3,628,800 rows` (big; "over 3 million" chip). Numbers: 3 million (shown as
  3,628,800 and "> 3 million").
- L2: ten small slots `P(1 lonely) + P(2 lonely) + … + P(10 lonely)` appear in a row (write "chance" not P if cleaner:
  `chance 1 is lonely + … + chance 10 is lonely`). A small purple tag "works even when they affect each other".
  Numbers: 1, 10 (labels only).

### sol1-ends, 4 lines
Left: a strip of ten empty spots (boxes numbered by position is NOT needed; plain boxes). Right: equation column.
- L1: tile 1 (green outline) and tile 2 (red, "danger"). Numbers: 1, 2.
- L2: the spot-pair visual: a 10-spot strip; show ONE pair of chosen spots, then the count `\binom{10}{2} = 45` written as
  "10 × 9 ÷ 2 = 45 pairs of spots" (two rows: `10 × 9 = 90`, `90 ÷ 2 = 45`) and the 9 side-by-side pairs as nine short
  brackets sliding along the strip one spot at a time (Slide + ghosts + ×9 counter). Numbers: 45, 9.
  (10, 9, 90, 2 appear here as the working of 45: allowed as one labelled computation.)
- L3: row `\dfrac{9}{45} = \dfrac{1}{5}`. Numbers: 9, 45, 1, 5.
- L4: row `1 − \dfrac15 = \dfrac45` labelled "1 is lonely". Then a mirrored mini-card "10: danger 9 → also \dfrac45".
  Numbers: 4, 5, 10, 9.

### sol1-middle, 8 lines
Header: tile 5 green-outlined, tiles 4 and 6 red ("danger"). Two case columns: "5 at an end" (left), "5 inside" (right).
- L1: highlight 4 and 6 as dangers. Numbers: 5, 2, 4, 6.
- L2: left column: 10-spot strip, the two end spots glow; row `\dfrac{2}{10} = \dfrac15`. Numbers: 2, 10, 1, 5.
- L3: 5 at the left end, one neighbor slot "?"; a bank of the other 9 numbers below, 4 and 6 red, the 7 safe ones green;
  row `\dfrac79`. Numbers: 9, 7.
- L4: right column: 5 inside, two neighbor slots "? 5 ?"; row `\dfrac45`. Numbers: 4, 5, 2.
- L5: row `\binom92 = 36` pairs (show as "9 × 8 ÷ 2 = 36", one row). Numbers: 9, 36.
- L6: rows `\binom72 = 21` safe pairs ("7 × 6 ÷ 2 = 21"), then `\dfrac{21}{36} = \dfrac7{12}`. Numbers: 21, 36, 7, 12.
- L7: tree with two branches: `\dfrac15` → `\dfrac79`, `\dfrac45` → `\dfrac7{12}`; rows `\dfrac15 \times \dfrac79` and
  `\dfrac45 \times \dfrac7{12}` (separate rows). Numbers: 1, 5, 7, 9, 4, 12.
- L8: rows `= \dfrac7{45}` and `= \dfrac{21}{45}` under each product, then `\dfrac7{45} + \dfrac{21}{45} = \dfrac{28}{45}`
  (aha beat, small). Numbers: 7, 45, 21, 28.

### sol1-total, 3 lines
Ten tiles 1…10 in order with their chances under them: 1 and 10 → `\dfrac45`, 2–9 → `\dfrac{28}{45}`.
- L1: chances drop under the tiles, then the row `\dfrac45 \times 2 + \dfrac{28}{45} \times 8`. Numbers: 2, 9, 4, 5, 28, 45, 8.
- L2: rows `\dfrac45 \times 2 = \dfrac{72}{45}` and `\dfrac{28}{45} \times 8 = \dfrac{224}{45}` (separate rows). Numbers: 72, 45, 224.
- L3: big `\dfrac{296}{45}`, choice D chip turns green with ✓ (the strong motion beat; chime at line end). Numbers: 296, 45.

### sol2 (chapter "Solution 2: Count the not lonely"), 7 lines
Venn-style: two overlapping soft circles "next to 4" (left) and "next to 6" (right) around a tile 5.
- L1: the circles appear, each labelled `\dfrac15`. Numbers: 5, 4, 6, 1, 5.
- L2: the overlap glows; two little rows of tiles inside it: 4 5 6 and 6 5 4. Numbers: 4, 5, 6.
- L3: rows `\dfrac45` (inside) and `\dfrac1{36}` (exactly that pair). Numbers: 5, 4, 6, 36, 1.
- L4: row `\dfrac45 \times \dfrac1{36} = \dfrac1{45}` (overlap label). Numbers: 4, 5, 1, 36, 45.
- L5: row `\dfrac15 + \dfrac15 - \dfrac1{45}` then on its own row `= \dfrac{17}{45}` "not lonely". Numbers: 1, 5, 45, 17.
- L6: row `\dfrac{45 - 17}{45} = \dfrac{28}{45}` and a green "matches!" stamp beside the earlier 28/45. Numbers: 45, 17, 28.
- L7: tip card: "Add the dangers, then fix the double count." No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per choice, the choice row at the bottom with that chip highlighted red.
- L1 (A): `\dfrac{154}{45}` "counts the NOT lonely"; then row `\dfrac{154}{45} + \dfrac{296}{45} = 10` (two-step:
  first the sum row, then `= 10`; `\dfrac{450}{45}` is NOT spoken, don't show it). Numbers: 154, 45, 296, 10.
- L2 (B): `\dfrac{56}{9}`; ten tiles all showing two red dangers, then tiles 1 and 10 lose one danger each (strike the
  extra danger). Numbers: 56, 9, 10, 1.
- L3 (C): `\dfrac{94}{15}`; tile 5 with the "at an end" branch greyed out, `\dfrac7{12}` stamped on 8 tiles.
  Numbers: 94, 15, 5, 7, 12, 8.
- L4 (E): `\dfrac{304}{45}`, row "1 next to 2: `\dfrac19`" in red. Numbers: 304, 45, 1, 2, 9.
- L5: tile 1 at the end with ONE neighbor spot (`\dfrac19`, grey "true here"), then tile 1 inside with TWO neighbor
  spots, and the green `\dfrac15`. Numbers: 1, 2, 5.

### variant (chapter "Your turn: a variant"), 1 line + try2
Six tiles 1–6 shuffled (e.g. 3 6 1 4 2 5, no extra numbers spoken; the tile digits are the variant's own numbers).
Card: "Numbers 1 to 6 in a random row. Expected number of lonely numbers?" Numbers: 1, 6.
try2: pause card, `<Countdown seconds={5}>`, the variant card visible.

### variant-answer, 5 lines
- L1: `\binom62 = 15` spot pairs, 5 side by side: row `\dfrac5{15} = \dfrac13`; then `1 − \dfrac13 = \dfrac23` on tiles 1 and 6.
  Numbers: 2, 5, 15, 1, 3, 6, 2, 3.
- L2: tiles 2–5; "end" branch: `\dfrac13 \times \dfrac35 = \dfrac15`. Numbers: 2, 5, 1, 3.
- L3: "inside" branch: `\dfrac23 \times \dfrac3{10} = \dfrac15`; then `\dfrac15 + \dfrac15 = \dfrac25` (separate row).
  Numbers: 2, 3, 10, 1, 5.
- L4: rows `\dfrac43 = \dfrac{20}{15}` and `\dfrac25 \times 4 = \dfrac{24}{15}`. Numbers: 4, 3, 2, 5, 20, 15, 24.
- L5: big green `\dfrac{44}{15}`, chime at end. Numbers: 44, 15.

### recap (chapter "Recap"), 2 lines
- L1: key-idea card: "Expected count = add each item's own chance (they can depend on each other). Split by end or inside
  when the neighbors change." with the ten-tile row and its chances (4/5 … 28/45 … 4/5) small underneath.
- L2: `<SignOff start={at('recap', 1, 0.1)} text="Lay out some number cards tonight, and spot the lonely ones. Talk soon!" />`

## Packaging
Title + thumb-hook pairs (≤ 60 chars):
1. "Shuffle 1 to 10: How Many Are Lonely? | AMC 10 Probability" (58) + "Alone in the Row?" ← **picked**
2. "Shuffle 1 to 10: Expected Lonely Numbers | AMC 10 Probability" (61, too long) + "Who's Alone?"
3. "Lonely Numbers in a Shuffled 1 to 10 | AMC 10 Probability" (57) + "No Neighbor Off by 1?"
4. "No Neighbor Off by 1: Lonely Numbers | AMC 10 Probability" (57) + "Shuffle and Count?"
5. "Benedict's Lonely Numbers, 1 to 10 | AMC 10 Expected Value" (55) + "All Ten Lonely?"
Why 1 beat 3: it leads with the action ("Shuffle 1 to 10") a kid can picture and asks the question; 3 reads like a label.

Thumb (`ThumbFrame`, chip "AMC 10 Practice"): hook "Alone in the Row?" at 96 px; figure = a shuffled ten-tile row
(e.g. 7 2 4 5 9 1 10 3 8 6) with a red bracket on 4|5 and green rings on two or three other tiles, big. No fraction, no
choices, no answer.
