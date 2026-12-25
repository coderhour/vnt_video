# Builder brief: 2026-12-24-each-divides-the-next-100

Question `amc_practice_amc10_number_theory_template:c4-091`: how many ordered triples (a, b, c) of positive integers satisfy a + b + c = 100, a | b and b | c?
Choices: (A) 12 (B) 19 (C) 20 (D) 28 (E) 36. Answer **C, 20**. Variant: total 45 → **14**. `verify.py` asserts every number below. 60 lines.
Hook pattern: surprise (start with 3: no answers; start with 4: the most of any start). It pays off at sol1-start L3 (3 fails) and sol1-four L1 (seven, the biggest group).
Sign-off "Keep that pencil moving!". No duplicate found (nearest: `2026-11-30-coprime-triples-20`, a sum with no common factor, different trick).
Line refs L0, L1… are 0-based, as in narration.json.

## Title + thumb hook pairs
1. **"Each Number Divides the Next, Sum 100 | AMC 10 Number Theory" (60) + "Start With 3?"** (chosen)
2. "3 Fails, 4 Wins: A Sum of 100 | AMC 10 Number Theory" + "Pick a Start"
3. "4, 8, 88 Works. How Many More? | AMC 10 Number Theory" + "Think It's 28?"
4. "Three Numbers, One Divides Chain | AMC 10 Number Theory" + "Sum of 100?"
5. "Zero Ruins 8 of These Triples | AMC 10 Number Theory" + "Not 28!"
Pair 1 beats the runner-up (3): the title says the whole puzzle in search words, and the thumb asks the same question the intro answers.

## Visual language
- The voice says first / middle / last; the screen shows a / b / c. Three cards labeled "a first", "b middle", "c last" connect the two, and stay in this order.
- Colours everywhere: a = green `#0cc281`, b = purple `#7b61ff`, c = amber `#f5a524`. Good `#21c45d`, bad `#ef4343`.
- **Total bar**: x 260→1660, 14 px = 1 unit, height 90, y 560. Split a | b | c to scale: (4, 8, 88) = 56 / 112 / 1232 px; (20, 40, 40) = 280 / 560 / 560 px.
  Narrow pieces get their number ABOVE the bar with a leader line, never inside. Change triples by a cut or a crossfade, never a tween (in-between splits are not valid triples).
- **Running table** (solution 1), right side x 1240→1800: rows "start a → how many", rows a = 1, 2, 4, 5, 10, 20, 25, 50, 100, row pitch 72 px from y = 170 (last row y = 746). Counts are blank until their line.
  The work area is x 120→1160.
- Maths ≥ 48 px, everything above y ≈ 860, captions 2 lines.

## Scenes
**intro** (L0–L1): from frame 0, three cards [3] [?] [?] with "a + b + c = 100" and "each divides the next". L0: red "no answers" pill under the 3. L1: the 3 flips to 4, green pill "the most answers". No counts.

**question** (L0–L3): full question card from L0, in the bank's words: "How many ordered triples (a, b, c) of positive integers satisfy a + b + c = 100, a | b and b | c?"
L1 mark "positive integers", then `a + b + c = 100`. L2 mark `a | b`, then `b | c`, then "How many". L3 choice row (`Choices` + `<Tex>`), each lighting as read, none favoured.

**asked**: L0 `a | b` = "b is a multiple of a", `b | c` = "c is a multiple of b". L1 total bar (4, 8, 88), under it `8 = 2 × 4`, `88 = 11 × 8`, `4 + 8 + 88 = 100` ✓. L2 bar (20, 40, 40), `40 = 2 × 20`, `40 = 1 × 40`, `20 + 40 + 40 = 100` ✓, label "equal is fine".

**try1** (pause, hold 5): question card and choices visible, `<Countdown seconds={5}>`.

**sol1-start**: use the (4, 8, 88) bar again.
- L0: b splits into 2 tiles of 4 (56 px each). L1: c splits into 11 tiles of 8 (112 px each), then each of those into two 4s.
- L2: the whole bar is 25 equal tiles of 4 (56 px each); row `a | 100`.
- L3: a card "3 + 3 + 3 + …" with `33 × 3 = 99` and a red "1 left over"; 3 crossed out.
- L4: the table's start column fills in: 1, 2, 4, 5, 10, 20, 25, 50, 100.

**sol1-one**: L0 bar = 1 | 99 (the 99 is one undivided purple/amber striped block), `b + c = 99`.
L1 the 99 block cuts into equal b-tiles, first tile purple, the others amber (use b = 33: three tiles of 462 px); row `b | 99`.
L2 list 1, 3, 9, 11, 33, 99. L3 99 struck red, tag `c = 99 − 99 = 0 ✗`. L4 table: 1 → **5**; then `1 + 3 + 96 = 100` ✓, with the 3 in the list ringed.

**sol1-two**: L0 `b + c = 98`, two job chips. L1 chip 1 `b | 98`, chip 2 `2 | b`. L2 factor list 1, 2, 7, 14, 49, 98: 1, 7, 49 grey out ("odd"), 2 and 14 turn green, 98 struck red "c = 0". Table: 2 → **2**.

**sol1-four**: L0 `b + c = 96`, chips `b | 96` and `4 | b`. L1 list 4, 8, 12, 16, 24, 32, 48 appears as spoken; 96 follows, struck red "c = 0". Table: 4 → **7**, row glows, small pill "biggest group" (pays off the hook).

**sol1-rest**: one compact row per line in the work area, b values green and `b = what's left` struck red.
- L0 `100 − 5 = 95`: b = 5 (95 ✗) → **1**. L1 `100 − 10 = 90`: b = 10, 30 (90 ✗) → **2**. L2 `100 − 20 = 80`: b = 20, 40 (80 ✗) → **2**.
- L3 `100 − 25 = 75`: b = 25 (75 ✗) → **1**. L4 `100 − 50 = 50`: b = 50 ✗, c = 0 → **0**; `100 − 100 = 0` → **0**.

**sol1-answer**: L0 the counts leave the table and form `5 + 2 + 7 + 1 + 2 + 2 + 1 =` with an empty slot. L1 `20` reveal (`Answer`, chime at the END of the line), choice C green.

**sol2-blocks** (a = 4):
- L0 "1 block = 4". L1 25 unit squares in one line (44 px pitch, x 410→1510); the first turns green, the other 24 go grey, `25 − 1 = 24`.
- L2 the 24 rearrange (hop by row, or crossfade) into rows of 2: a purple top row of 2 (b = 8), then 11 amber rows (c = 88), cell 44 px, y 210→738. The green block sits apart on the left. Side note "(4, 8, 88)".
- L3 crossfade to rows of 6: 4 rows, cell 70 px (420 × 280), purple top row, 3 amber rows: "(4, 24, 72)". Tag "at least 2 rows".
- L4 gallery of all 8 rectangles, cell 18 px, 60 px gaps, bottoms aligned at y = 770, row lengths 1, 2, 3, 4, 6, 8, 12, 24, starting at x = 210; row counts 24, 12, 8, 6, 4, 3, 2, 1.
  Label centers (row length, 48 px, y = 822): x = 219, 306, 411, 534, 684, 870, 1110, 1494. The 24 × 1 row turns red, "c = 0 ✗".
- L5 `8 − 1 = 7` ✓ matches the 7 from solution 1.

**sol2-all**: table with 8 columns, a = 1, 2, 4, 5, 10, 20, 25, 50 (column pitch 170, first at x = 480), row labels at x ≤ 380.
- L0 the row "start a"; a small grey "100: no blocks left" beside it. L1 row "blocks left" 99, 49, 24, 19, 9, 4, 3, 1, with the small note `100 ÷ a − 1`.
- L2 row "factors" 6, 3, 8, 2, 3, 3, 2, 1; right end or line below `6 + 3 + 8 + 2 + 3 + 3 + 2 + 1 = 28`. Under it, two small worked lists: "99: 1, 3, 9, 11, 33, 99" and "49: 1, 7, 49".
- L3 row "− 1" gives 5, 2, 7, 1, 2, 2, 1, 0; `28 − 8 = 20` ✓. L4 tip card "Pick this when the total is big."

**traps** (one red card per wrong choice):
- L0 D 28: `6 + 3 + 8 + 2 + 3 + 3 + 2 + 1 = 28`, a single purple row with "c = 0 ✗", "8 single rows".
- L1 E 36: "a | b and b | 100", factors b = 1, 2, 4, 5, 10, 20, 25, 50, 100 with choices for a: `1 + 2 + 3 + 2 + 4 + 6 + 3 + 6 + 9 = 36`. L2 (1, 2, 97): `2 | 100` ✓, `2 | 97` ✗ red.
- L3 B 19: `20 − 1 = 19`, missing (25, 25, 50) in a dashed red outline.
- L4 A 12: `5 + 7 = 12` (a = 1 and a = 4), the other counts 2, 1, 2, 2, 1 greyed.

**variant**: card "How many ordered triples (a, b, c) of positive integers satisfy a + b + c = 45, a | b and b | c?" L0 marks 45; L1 marks "How many".
**try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.

**variant-answer**: a table that fills in: start a, what's left, b values, count. Header chip `a | 45`: 1, 3, 5, 9, 15, 45.
L0 1: 44 → 1, 2, 4, 11, 22 → 5. L1 3: 42 → 3, 6, 21 → 3. L2 5: 40 → 5, 10, 20 → 3. L3 9: 36 → 9, 18 → 2, then 15: 30 → 15 → 1.
L4 45: 0 left → 0, then `5 + 3 + 3 + 2 + 1 =` with an empty slot. L5 `14` reveal + chime at the end of the line.
Small red note from L0: "b = everything left ✗ (c = 0)".

**recap**: L0 chain a → b → c with `a | total`. L1 `b | (total − a)`, and "c ≠ 0" in red. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Global rules
- As the answer, 20 never shows before sol1-answer L1; do not tint or enlarge C before then. (20 as a start value or inside the triple (20, 40, 40) is fine.)
- 28 and 36 as counts: only in the choice row, sol2-all from L2 (28), and traps. 12 as a count only in the choice row and traps.
- The counts 5 and 7 never show before sol1-one L4 and sol1-four L1. The intro says only "no answers" and "the most answers".
- 14 as an answer, and the starts for 45, never show before variant-answer.
- Never draw c = 0 as a valid triple: it is always red and struck.
- `a | b` is written with a thin bar and spaces (`\\mid` in JS strings), so it never reads as "alb" or a fraction.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"Start With 3?"** at 96 px, the 3 in red `#ef4343`. Figure: three big cards [3] → [?] → [?] in green / purple / amber outlines, arrows between them, and "= 100" after the last card with "+" signs between the cards.
Never 20, no choice row, no captions.
