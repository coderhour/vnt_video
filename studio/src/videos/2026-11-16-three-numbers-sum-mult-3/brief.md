# Build brief: 2026-11-16-three-numbers-sum-mult-3

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-496` (difficulty 5). Answer **76, choice D**.
`narration.json` (57 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on (captions show digits; the voice reads words). Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions). No figure in the bank, so the
key visual is the **remainder board** below. Hook pattern: trap-first (73).

Choices (letters fixed): A 12, B 64, C 73, D 76, E 88.
Prompt (on screen, KaTeX/Text ≥ 48 px): "How many ways can you choose 3 different numbers from 1 to 12 so that their sum is a
multiple of 3? The order does not matter."

## Colours (one meaning each, whole video, tiles AND KaTeX)
- Green is reserved for answers, so: **remainder 0 = blue** `C.blue` #3c83f6,
  **remainder 1 = violet** #7b61ff, **remainder 2 = amber** `C.amber` #f59f0a. Tile = light tint fill + coloured border,
  small remainder tag under it when the groups are first named ("r 0", "r 1", "r 2", 48 px muted). Remainder digits written
  anywhere (pattern rows, 1, 2, 0) use the same colour as their group.
- Un-sorted tiles (before `groups` L2) = white, grey `C.muted` border, dark digit.
- Good pattern ✓ / correct answer = success green #21c45d. Bad pattern ✗ and traps = red #ef4343.
- Running totals (12, 64, 220, 144) = text colour #333 in KaTeX rows; only the final 76 turns success green, on the reveal lines.

## Figure R: the remainder board (THE key visual: intro, asked, groups, patterns, count, Thumb)
Tiles 110×90, rounded 14, number 56 px bold. Two states:
1. **Row state** (intro, question, asked, groups L1): numbers 1–12 in one row, x from 150 step 130 (1 at x 150 … 12 at x 1580), y 560.
2. **Column state** (groups L2 on, and every later use): three columns, header chip above each.
   - column "remainder 0" (blue) x = 220: 3, 6, 9, 12
   - column "remainder 1" (violet) x = 420: 1, 4, 7, 10
   - column "remainder 2" (amber) x = 620: 2, 5, 8, 11
   - rows y = 260, 370, 480, 590 (top to bottom in that order). Header chips at y = 160 (48 px, text "rem 0" / "rem 1" / "rem 2").
   - Tiles move from row state to their column one group at a time, on the line that names the group (smooth slide is fine:
     a tile moving is not an invalid state).
   - A "×4" badge under each column (y ≈ 690) on groups L5.
   Right panel for KaTeX rows: x 900–1860, rows 90 px apart from y 200, ≥ 56 px, `\dfrac` for any fraction. Longest row must end
   before x ≈ 1860.

## Scenes

**intro** (1 line, ~5 s. Frame 0: question card on screen: prompt text across the top (y 90–260), 5 choice chips in a row
under it (y ≈ 330), figure R row state at y 560 below. Everything readable from frame 0.)
- L1 "one third of all the picks, about 73? the trap answer": a red tag over chip C `73` reading "1/3 of all picks ≈ 73?" (48 px)
  chip C pulses red on "trap answer". Nothing marks D. No 220 on screen yet.

**question** (same card; highlights only)
- L1 name line: nothing new.
- L2 `Mark` sweep on "3 different numbers" and "1 to 12" ("Choose three different numbers from one to twelve.") (the row tiles 1–12 give a soft one-by-one glow).
- L3 `Mark` on "multiple of 3" and "order does not matter".
- L4 chips A 12, B 64, C 73 light up one by one as read. L5 chips D 76, E 88. No chip turns green.

**asked** (question card shrinks to a strip at the top, y < 200; row state tiles stay at y 560)
- L1 tiles 1, 5, 9 lift up (y 420) and get a ring; a pick chip `\{1, 5, 9\}` appears at right; on "Nine, five, one" a second
  chip `\{9, 5, 1\}` with "= same pick" (48 px).
- L2 KaTeX row: `1 + 5 + 9 = 15` with a green ✓ and "multiple of 3".
- L3 goal card: "count every pick with sum a multiple of 3".
- Numbers shown: 1, 5, 9, 15, 3.

**try1** pause card: `<Countdown seconds={5}>` (= hold), question + choices still visible (dimmed is fine).

**groups** (figure R)
- L1 row state back (all 12 white tiles, no pick); small text "list them all? too many" can fade in and out. No count shown.
- L2 a "÷ 3 → remainder" chip; three empty column headers appear: rem 0, rem 1, rem 2.
- L3 tiles 3, 6, 9, 12 slide into the blue column as said.
- L4 tiles 1, 4, 7, 10 slide into violet ("Remainder one…"), then 2, 5, 8, 11 into amber ("Remainder two…").
- L5 "×4" badge under each column.
- L6 tiles 1 (violet), 5 (amber), 9 (blue) ring up again; right panel row: `1,\ 5,\ 9 \;\to\; \text{remainders } 1,\ 2,\ 0`
  (remainder digits coloured by group).
- L7 right panel row: `1 + 2 + 0 = 3 \;✓` and under it `1 + 5 + 9 = 15 \;✓` (the "just like fifteen" link).
- Numbers shown == said: the 12 tiles, 0/1/2 headers, 4 per group, 1 5 9, 1 2 0, 3, 15.

**patterns** (board stays left; right panel = a pattern table, one row per pattern, remainders as coloured dots/digits
`r r r → sum`, ✓ green / ✗ red at the end)
- L1 table title "remainder patterns".
- L2 three rows appear one by one as said: `0+0+0 = 0`, `1+1+1 = 3`, `2+2+2 = 6` (each gets ✓ on L3's "All good!").
- L3 "All good!" ✓ on the three rows; then row `0+1+2 = 3 ✓` (label "all different").
- L4 row `1+1+2 = 4 ✗` (label "two same, one different"; a small note "the only other kind").
- L5 the `1+1+1 = 3` row glows (start point).
- L6 one of its 1s morphs into a 2 (amber) and a small "+1" jumps over the sum: `3 → 4` ✗; then show the rule card:
  `\text{change one remainder: sum moves by } 1 \text{ or } 2 \;\Rightarrow\; \text{not a multiple of } 3`.
  (Optional second ghost: 0,0,0 → 0,0,2: `0 → 2` ✗.) Keep it to these numbers.

**count** (board left; right panel KaTeX rows)
- L1 two case cards: "all 3 from one group" and "one from each group".
- L2 in the blue column, cross out one tile at a time (3, then 6, then 9, then 12: four "leave one out" frames, a counter
  `1, 2, 3, 4`), ending at row `\text{one group: } 4 \text{ ways}`.
- L3 row `3 \times 4 = 12` (the three columns each flash "4").
- L4 an arrow from one tile in each column (e.g. 3, 1, 2 highlighted) and the label "4 choices" under each column.
- L5 row `4 \times 4 \times 4 = 64`; small note "each number from its own group".
- L6 row `12 + 64 = 76`; on the END of the line chip D turns success green (`Answer` + chime). Strong motion beat here.
  Nothing green-marks 76 before this line.

**complement** (new layout: left a big "all picks" box, right KaTeX rows)
- L1 title chip "all picks − bad picks".
- L2 row `12 \times 11 \times 10 = 1320` ("in order" label).
- L3 the pick `\{1, 5, 9\}` shown in its 6 orders as small chips (1 5 9, 1 9 5, 5 1 9, 5 9 1, 9 1 5, 9 5 1), row
  `3 \times 2 \times 1 = 6`.
- L4 row `1320 \div 6 = 220 \text{ picks}`.
- L5 the board returns small (scale ~0.6, left) with an example bad pick: two tiles from violet (1, 4) + one from amber (2), red ring; label "two from one group + one from another".
- L6 row `3 \times 2 = 6 \text{ (which groups)}`.
- L7 row `\dfrac{4 \times 3}{2} = 6 \text{ (the pair)}` (label "each pair in 2 orders").
- L8 row `6 \times 6 \times 4 = 144 \text{ bad}`.
- L9 row `220 - 144 = 76` with green ✓ (no chime needed; the answer is already known).
- L10 tip card "pick this when the bad ones are easier to count / to double check".
  Rows get long: use two columns of rows or clear the panel between L4 and L5 (keep `220` visible as a chip).

**traps** (choice chips row at top; one trap card per wrong choice, red, under its chip)
- L1–L2 chip C 73: card `220 \div 3 \approx 73.3` and text "sums don't split evenly". (Say/show nothing else: no 72.)
- L3 chip B 64: card `4 \times 4 \times 4 = 64` with "missing: + 12" in red.
- L4 chip A 12: card `3 \times 4 = 12` with "missing: + 64".
- L5–L6 chip E 88: card `64 + 12 + 12 = 88`, the second 12 struck out in red; then `64 + 12 = 76` in green.
- L7 habit card: "multiple of 3? sort by remainder first".

**variant** (new card: "Choose 3 different numbers from 1 to 10. Sum a multiple of 3. How many?", tiles 1–10 in row state)
- L1 card + tiles 1–10.
- L2 a small "groups not equal!" tag. Don't sort the tiles yet.

**try2** pause card: `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (figure R column state for 1–10: rem 0 = 3, 6, 9; rem 1 = 1, 4, 7, 10; rem 2 = 2, 5, 8. Badges ×3, ×4, ×3.)
- L1 tiles slide into columns as each group is said.
- L2 rows: `\text{rem 0: } 1`, `\text{rem 1: } 4`, `\text{rem 2: } 1` (the 3-columns get "take all 3", the 4-column "leave one out").
- L3 row `1 + 4 + 1 = 6`.
- L4 row `3 \times 4 \times 3 = 36`.
- L5 row `6 + 36 = 42` green, soft chime at the END of the line.

**recap**
- L1 card "only the remainders matter".
- L2 card "3 numbers: remainders all the same, or all different" with two mini rows `0\,0\,0 \;/\; 1\,1\,1 \;/\; 2\,2\,2` and `0\,1\,2`.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
Chip "AMC 8 Practice". Hook (96 px): **"Think it's 73?"** with 73 in red. Figure: the 12 tiles in the three coloured remainder
columns (no headers needed, or tiny "rem 0/1/2"), big on the right. Never 76, no choice row, no captions.

## meta.json text
- **title** (68 chars): `AMC 8 Practice: Three Numbers Whose Sum Is a Multiple of 3 — Not 73!` (names the trap, not the answer)
- **description** line 1: `AMC 8 practice problem on counting groups of three numbers whose sum is a multiple of 3, solved with remainder groups and complementary counting. (Level 5 of 5)`
  Lines 2–3: `Choose 3 different numbers from 1 to 12. How many groups add up to a multiple of 3? Vantee sorts the numbers by their remainder, tests every remainder pattern, then double-checks by counting the bad picks.`
  `Then try the variant: the same question with 1 to 10, where the groups aren't equal.`
  then the chapter lines from tts.py.
- **pinned_comment**: `How many ways can you choose 3 different numbers from 1 to 12 so that their sum is a multiple of 3? Comment your answer before you watch the solution!`
