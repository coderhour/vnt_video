# Build brief: 2026-11-29-zoe-red-blue-tiles

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-257` (difficulty 5). Answer **34** (choice C,
index 2). Variant (5 red + 3 blue tiles, same rule) answer **16**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure, no lengths.** The visuals are rows of square tiles (red `#ef4343`-ish is the ERROR colour, so use a
distinct tile red, e.g. `#e8604c` with a darker border, and tile blue `#3b82f6`; keep success green / error red for
✓ / trap marks only). Nothing is measured, so there is no off-scale concern. A tile = 80×80 px square, 10 px gap,
rounded 10 px; a full row of 8 = 8·80 + 7·10 = 710 px wide.

Bank prompt (verbatim on the question card): "Zoe lines up \(4\) identical red tiles and \(4\) identical blue tiles. How
many rows have no three tiles of the same color in a row?"
Choices (in this order, lettered A–E): 22, 32, 34, 36, 70.

Hook pattern: **person + rule + guess prompt** ("Zoe's tile rule: never three of one color in a row. Guess how many rows
work!"). No size claim, no method named, no choice ruled out.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (bring both in at question L1, "Hi, I'm Vantee.").
- Never show 34, a ✓ on choice C, "12" or "22 + 12" before sol1-unequal L5. "22" as a result first appears in
  sol1-equal L4 (it is also choice A, which is fine: it's just a chip until then).
- Pre-pause scenes (intro, question, asked, try1) show NO blocks/brackets, no "1 or 2", no run lengths: just tiles.
  Example rows shown there must be generic (see asked).
- Never show the variant answer 16 or its products (6, 6, 4) before variant-answer. variant/try2 show only the new
  question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers on that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
- **Blocks visual**: a block = consecutive same-colour tiles wrapped by a rounded bracket/outline underneath with its
  size (1 or 2) as a small label. A "cut" of 4 red tiles = the 4 red tiles drawn with small gaps (≈ 40 px) between blocks.
- Answer reveals (sol1-unequal L5, variant-answer L5): chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343` borders; correct counts success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: four red tiles and four blue tiles in two loose stacks at left (x ≈ 300–600), and an empty row of 8 dashed
slots center-right (x ≈ 800–1510, y ≈ 420). On "never three of one color in a row" a 3-tile red row R R R flashes in
the slots with a red ✗ over it, then clears. "Guess" pill on "Guess how many rows work!". Numbers on screen: none
(or the 3 of the ✗ example, no label needed).

### question, 4 lines
L1: the prompt card (top, y ≈ 140–330) and the A–E choice row (y ≈ 760) come in together; the tile stacks shrink to
a small strip under the card. L2: highlight "4 identical red tiles" and "4 identical blue tiles" (numbers 4, 4).
L3: highlight "no three tiles of the same color in a row". L4: each choice chip pulses as said: 22, 32, 34, 36, 70.

### asked, 2 lines
L1: two example rows: `R R B R B B R B`-style is NOT needed; use exactly these: a row with "R R" side by side marked
green "OK" (show only a 2-tile pair R R), and a 3-tile R R R marked red ✗. Numbers: none spoken; nothing labelled.
L2: two red tiles swap places with a little arc and the row looks identical, tag "same row". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the prompt card + choice row still visible.

### sol1-cuts (chapter "Solution 1: cut into blocks"), 7 lines
- L1: one good row big at top center: `R R B R B B R B` (y ≈ 200; blocks R2 B1 R1 B2 R1 B1). Brackets appear under
  each same-colour run. Brackets only, no sizes yet.
- L2: block sizes 2,1,1,2,1,1 appear as small labels under brackets; then a quick alternating colour strip
  "red, blue, red, blue" arrow under it. Numbers: 1, 2, 3 (show a tiny "3 ✗" note on "never three").
- L3: header "4 red tiles → blocks of 1 or 2". Numbers: 4, 1, 2.
- L4: column "2 blocks": cut `RR | RR`, label `2 + 2`, count badge "1 way". Numbers: 2, 2, 1.
- L5: column "3 blocks": three cuts appear one per spoken pattern `1,1,2` / `1,2,1` / `2,1,1`, badge "3 ways".
  Numbers: 3, 1, 1, 2 …, 3.
- L6: column "4 blocks": `R | R | R | R`, badge "1 way". Then a red-crossed `RRRR` "1 block of 4 ✗". Numbers: 4, 1, 4.
- L7: a blue copy of the three columns slides in beneath (same badges 1 / 3 / 1, blue). No new numbers.
Keep the badges as a compact table for the next scenes: `blocks: 2 → 1, 3 → 3, 4 → 1` (red and blue).

### sol1-equal, 4 lines
- L1: rule card "red blocks and blue blocks: equal, or differ by 1". Numbers: 1.
- L2: row `2 & 2: 1 × 1 = 1` with a sample row `RR BB RR BB`. Numbers: 2, 2, 1, 1, 1.
- L3: rows `3 & 3: 3 × 3 = 9` and `4 & 4: 1 × 1 = 1`. Numbers: 3, 3, 3, 3, 9, 4, 4, 1. (Speech says "one" for 4&4;
  the row can show `= 1` only; omit `1 × 1` if you prefer, it's what's said.)
- L4: a "×2: red first or blue first" tag (flip the sample row's colours), then `(1 + 9 + 1) × 2 = 11 × 2 = 22`.
  Numbers: 1, 9, 1, 11, 2, 22.

### sol1-unequal, 5 lines
- L1: sample row **`R BB R BB RR`** (red blocks 1,1,2 = 3 blocks; blue 2,2 = 2 blocks). Red ends glow: "more blocks → both ends".
  No new numbers.
- L2: "no ×2" tag. Rows `red 2, blue 3: 1 × 3 = 3` and `red 3, blue 2: 3 × 1 = 3`. Numbers: 2, 3, 1, 3, 3, 3.
  (Speech: "three more" — show the second row's `= 3`.)
- L3: rows `red 3, blue 4: 3 × 1 = 3` and `red 4, blue 3: 1 × 3 = 3`, then `3 + 3 + 3 + 3 = 12`. Numbers: 3, 4, 1, 3, 12.
- L4: `22 + 12 =` with the box empty. Numbers: 22, 12.
- L5: `= 34`; choice C (34) turns green with ✓. Chime at line end.

### sol2 (chapter "Solution 2: blue first, red in the gaps"), 9 lines
- L1: three blue blocks laid out `BB  B  B` with 4 gap slots: 2 inside (solid outline), 2 at the ends (dashed). Numbers: none.
- L2: inside slots get a tag "exactly 1 red block"; end slots "0 or 1". Numbers: 1, 0.
- L3: header "blue in 3 blocks". Red cut `RR | RR` drops into the two inside gaps → `BB RR B RR B`. Badge "1 way".
  Numbers: 3, 2, 1.
- L4: red in 3 blocks: inside gaps + one end, shown left end then right end (two ghost placements), row
  `3 cuts × 2 ends = 6`. Then red in 4 blocks fills all four slots, badge `1`. Numbers: 3, 2, 6, 4, 1.
- L5: `1 + 6 + 1 = 8`, then `8 × 3 = 24` with "3 blue cuts" label. Numbers: 1, 6, 8, 3, 24.
- L6: small card "blue in 2 blocks" (`BB _ BB`, 1 inside gap + 2 ends): `red 2 blocks: 2`, `red 3 blocks: 3`, `= 5`.
  Numbers: 2, 3, 5.
- L7: small card "blue in 4 blocks" (`B _ B _ B _ B`, 3 inside gaps): `red 3 blocks: 3`, `red 4 blocks: 2`, `= 5`.
  Numbers: 4, 3, 2, 5.
- L8: `24 + 5 + 5 = 34` (green). Numbers: 24, 5, 34.
- L9: "When to use it" pill: "Fix one colour, slot the other into the gaps". No numbers.

### traps (chapter "Common traps"), 4 lines
One trap card per wrong choice, headed by choice letter + value; voiced card full opacity, others dimmed.
- L1 (E, 70): `choose 4 of 8 spots = 70`, tag "ignores the rule", strike. Numbers: 70, 4, 8.
- L2 (A, 22): `22` = "equal block counts only"; a green tag "+ 12 more". Numbers: 22, 12.
- L3 (B, 32): `34 − 2 = 32` style card: the two zigzag rows `RBRBRBRB` / `BRBRBRBR` fade (they were forgotten),
  label "4 blocks each". Only say/show: 32, 4, and the 2 rows (show "2 rows" as text is fine; "two" is spoken).
- L4 (D, 36): `rows that break the rule: 36`, then `70 − 36 = 34`. Numbers: 36, 70, 34.
(All checked in verify.py: 36 rows break the rule; 34 − 2 zigzags = 32.)

### variant (chapter "Your turn: five red, three blue"), 2 lines
Stacks of 5 red and 3 blue tiles + 8 empty slots (same look as the intro). L1 numbers 5, 3; L2: "no 3 in a row" rule
tag + "How many rows?". No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Five red, three blue: the answer"), 5 lines
- L1: red table: `3 blocks (1, 2, 2 in any order): 3 ways`, `4 blocks: 4 ways`. Numbers: 5, 3, 1, 2, 2, 3, 4, 4.
- L2: blue table: `2 blocks: 2 ways`, `3 blocks: 1 way`; then red `5 blocks` row struck: "needs 4 blue blocks".
  Numbers: 3, 2, 2, 3, 1, 5, 4.
- L3: `red 3, blue 2: 3 × 2 = 6`, `red 3, blue 3: 3 × 1 × 2 = 6`. Numbers: 3, 2, 6, 3, 3, 1, 6.
- L4: `red 4, blue 3: 4 × 1 = 4`, then `6 + 6 + 4 =` box empty. Numbers: 4, 3, 1, 4, 6, 6, 4.
- L5: `= 16`, green badge "16 rows", chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "Cut each colour into allowed blocks, then let the blocks take turns." No numbers.
- L2: two rows: "Equal block counts → × 2" and "Off by 1 → the colour with more blocks on both ends". Numbers: 2, 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy tiling!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Many Rows?"** (title doesn't use "Rows"). Figure: a big row of 8 tile slots,
a few filled red/blue with "?" on the rest, plus a red-crossed `R R R`. Never 34, no choice row, no block brackets.

## Title + thumb options
1. `Red & Blue Tiles: Never 3 in a Row? | AMC 8 Counting` (52) + "How Many Rows?" ← **picked**
2. `Zoe's Tile Rule: How Many Rows Work? | AMC 8 Counting` (53) + "Never 3 Touching?"
3. `Zoe's Tiles: Never 3 of a Color in a Row | AMC 8 Counting` (57) + "How Many Rows?"
4. `No Three Same Tiles in a Row: How Many Rows? | AMC 8 Counting` (61, too long) + "Zoe's Rule?"
5. `8 Tiles, No Color 3 Times in a Row? | AMC 8 Counting` (52) + "Count Them All?"
Why 1 over 2: "Red & Blue Tiles" + "Never 3 in a Row" are the words a parent searches; option 2's "Zoe's Tile Rule"
says nothing searchable.

## meta.json — written at `videos/2026-11-29-zoe-red-blue-tiles/meta.json` (add chapter lines from tts.py after the
"(Level 5 of 5)" block + kid lines, then "Sound effects: Freesound (CC0).").
