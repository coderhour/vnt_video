# Builder brief: 2026-12-28-rising-chain-sum-100

Question `amc_practice_amc10_mock_test_template:c4-067` (AMC 10, level 4). Answer **D = 11** (index 3). Variant (total 52) answer **6**.
Prompt (verbatim): "How many triples \((a,b,c)\) of positive integers with \(a<b<c\) satisfy \(a+b+c=100\), with \(a\) a divisor of \(b\) and \(b\) a divisor of \(c\)?"
Choices: A \(7\), B \(9\), C \(10\), D \(11\), E \(13\). The bank has no figure.
`narration.json` and `verify.py` are the contract. Line refs L0, L1… are 0-based. 1920x1080, stage above y ~ 860, maths >= 48 px, captions 2 lines.
Badge "AMC 10-style · Level 4". Both pauses `<Countdown seconds={5}>` with the question card visible. Chime at the END of each reveal line. 58 lines.

Parent (same scenes and ids): `2026-12-24-each-divides-the-next-100` (`parts.tsx`, `scenes1.tsx`, `scenes2.tsx`). Copy its components, never edit it.

## What differs from the parent (watch for leftovers)
- Here **a < b < c**; the parent allows equal neighbors. So every list has up to three strikes: `b = a` ("repeat"), `b = c` ("repeat"), `c = 0`.
- Counts per start: 4, 1, 5, 0, 1, 0, 0, 0 (parent 5, 2, 7, 1, 2, 2, 1, 0). Answer 11, not 20. Choice D, not C.
- (20, 40, 40) and (4, 48, 48) are now WRONG; no "equal is fine" label. (25, 25, 50) never appears.
- Rectangles need rows of 2 or more AND 3 rows or more. No factor-count sum, no 28, no 36, no "minus 8".
- All four traps, the variant (52, not 45) and the variant table are new.

## Visual language
- a = green `#0cc281` "a first", b = purple `#7b61ff` "b middle", c = amber `#f5a524` "c last". Good `#21c45d`, bad `#ef4343`.
- **Total bar**: x 260→1660, 14 px = 1 unit, height 90, y 560. (4, 8, 88) = 56 / 112 / 1232 px; (20, 40, 40) = 280 / 560 / 560 px.
  Narrow pieces get their number above the bar with a leader line. Change triples by cut or crossfade, never a tween.
- **Running table** (solution 1): x 1240→1800, rows a = 1, 2, 4, 5, 10, 20, 25, 50, 100, pitch 72 px from y = 170 (last y = 746). Counts blank until their line. Work area x 120→1160.
- Struck values are red with a small tag: `b = a`, `b = c` or `c = 0`.

## Scenes
- **intro**: from frame 0 cards [3] < [?] < [?], "a + b + c = 100", "each divides the next". L0 red pill "no answers". L1 the 3 flips to 4, green pill "the most answers". No counts.
- **question**: full card from L0. L1 marks "positive integers", `a < b < c`, `a + b + c = 100`. L2 marks "a a divisor of b", "b a divisor of c", then "How many". L3 choices light as read, none favoured.
- **asked**: L0 `a | b` = "b is a multiple of a", `b | c` = "c is a multiple of b". L1 bar (4, 8, 88), `8 = 2 × 4`, `88 = 11 × 8`, `4 + 8 + 88 = 100` ✓. L2 cut to bar (20, 40, 40), `40 = 40` red, tag "b = c ✗", chip `a < b < c`.
- **try1**: pause card.
- **sol1-start**: bar (4, 8, 88). L0 b splits into 2 tiles of 4 (56 px). L1 c splits into 11 tiles of 8 (112 px), then into fours. L2 25 equal tiles of 4; `a | 100`.
  L3 `33 × 3 = 99`, red "1 left over", 3 crossed out. L4 the start column fills in as spoken.
- **sol1-one**: L0 bar 1 | 99 (one undivided striped block), `b + c = 99`. L1 the 99 cuts into three tiles of 33 (462 px each), first purple, others amber; `b | 99`. L2 list 1, 3, 9, 11, 33, 99.
  L3 1 struck `b = a`, 99 struck `c = 0`. L4 table 1 → **4**; `1 + 3 + 96 = 100` ✓, the 3 ringed.
- **sol1-two**: L0 `b + c = 98`, two job chips. L1 `b | 98`, `2 | b`. L2 factor list 1, 2, 7, 14, 49, 98: 1, 7, 49 grey ("odd"); 2, 14, 98 light, then 2 struck `b = a`, 98 struck `c = 0`; 14 green with (2, 14, 84). Table 2 → **1**.
- **sol1-four**: L0 `b + c = 96`, chips `b | 96`, `4 | b`. L1 list 4, 8, 12, 16, 24, 32, 48, 96 as spoken. L2 4 struck `b = a`; 96 struck `c = 0`; 48 struck `b = c`, with `4 + 48 + 48 = 100`.
  L3 the five left turn green; table 4 → **5**, row glows, pill "biggest group" (pays off the hook).
- **sol1-rest**: one compact row per line. L0 `100 − 5 = 95`: 5 ✗, 95 ✗ → **0**. L1 `100 − 10 = 90`: 10 ✗, 30 ✓, 90 ✗, (10, 30, 60) → **1**. L2 `100 − 20 = 80`: 20 ✗, 40 ✗ (`b = c`), 80 ✗ → **0**.
  L3 `100 − 25 = 75`: 25 ✗, 75 ✗ → **0**; `100 − 50 = 50`: 50 ✗ → **0**; `100 − 100 = 0` → **0**.
- **sol1-answer**: L0 `4 + 1 + 5 + 1 =` and an empty slot (the zeros stay grey in the table). L1 `11` reveal, choice D green.
- **sol2-blocks** (a = 4): L0 "1 block = 4". L1 25 squares in a line (44 px pitch, x 410→1510), first green, other 24 grey, `25 − 1 = 24`.
  L2 rows of 2: purple top row (b = 8), 11 amber rows (c = 88), cell 44 px, y 210→738; green block apart on the left; "(4, 8, 88)".
  L3 crossfade to rows of 6: 4 rows, cell 70 px (420 × 280), "(4, 24, 72)"; chip "2 or more in a row", beside it a single column of 24 (cell 18) struck `b = a`.
  L4 chip "3 rows or more"; beside it two rows of 12 (cell 18), struck `b = c`, "(4, 48, 48)".
  L5 gallery of all 8 rectangles, cell 18 px, 60 px gaps, bottoms at y = 770, widths 1, 2, 3, 4, 6, 8, 12, 24 blocks from x = 210, rows 24, 12, 8, 6, 4, 3, 2, 1; labels at y = 822, centers x = 219, 306, 411, 534, 684, 870, 1110, 1494.
  Widths 1 (`b = a`), 12 (`b = c`) and 24 (`c = 0`) red and struck; 2, 3, 4, 6, 8 light green as spoken; then "5 ✓".
- **sol2-all**: 8 columns a = 1, 2, 4, 5, 10, 20, 25, 50 (pitch 170, first x = 480), row labels x ≤ 380. L0 row "start a", small grey "100: no blocks left". L1 row "blocks left" 99, 49, 24, 19, 9, 4, 3, 1, note `100 ÷ a − 1`.
  L2 row "rectangles" 4, 1, 5, _, 1 as spoken, small lists "99: rows of 3, 9, 11, 33", "49: rows of 7", "9: rows of 3". L3 zeros under 19, 4, 3, 1, with a small 2 × 2 square "only 2 rows ✗" for the 4; `4 + 1 + 5 + 1 = 11` ✓. L4 tip card "Pick this when the total is big."
- **traps** (one red card per line): L0 E 13: `11 + 2 = 13`, (4, 48, 48) and (20, 40, 40) struck `b = c`. L1 C 10: `11 − 1 = 10`, (10, 30, 60) in a dashed red outline.
  L2 B 9: `4 + 5 = 9` (a = 1 and a = 4), greyed (2, 14, 84) and (10, 30, 60). L3 A 7: `11 − 4 = 7`, the a = 1 group (b = 3, 9, 11, 33) in a dashed red outline.
- **variant**: the question card with 52 in place of 100. L0 marks 52, then "How many" on "How many triples". **try2**: pause card.
- **variant-answer**: chip `a | 52`: 1, 2, 4, 13, 26, 52. Table start / left / b / count. L0 1: 51 → 3, 17 (1 and 51 struck) → 2. L1 2: 50 → 10 (2 and 50 struck) → 1.
  L2 4: 48 → 8, 12, 16 (4, 24, 48 struck, 24 tagged `b = c`) → 3. L3 13: 39 → 13 ✗, 39 ✗ → 0; 26: 26 → 26 ✗ → 0; 52: 0 left → 0; then `2 + 1 + 3 =` and an empty slot. L4 `6` reveal.
- **recap**: L0 chain a → b → c with `a | total`. L1 `b | (total − a)`, `a | b`, then `a < b < c`. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Not on screen too early
- 11 as the answer, or any tint on D: not before sol1-answer L1 (11 as a value of b, or in `88 = 11 × 8`, is fine).
- Counts 4 and 5: not before sol1-one L4 and sol1-four L3. 7, 9, 10 and 13 as counts: only in the choice row and traps.
- The struck rectangles and "3 rows or more": not before sol2-blocks L3 / L4.
- 6 as an answer and the starts for 52: not before variant-answer.
- A triple with `b = a`, `b = c` or `c = 0` is always red and struck.
- Write `a | b` with a thin bar and spaces (`\\mid`), never like "alb" or a fraction.

## Traps in one line each
A 7: forgets a = 1 (11 − 4) · B 9: only the two biggest groups (4 + 5) · C 10: misses one triple · E 13: allows b = c (11 + 2).

## Title + thumb hook pairs
1. **"4 + 8 + 88 = 100: Count the Chains | AMC 10 Number Theory" + "Which Starts Work?"** (chosen)
2. "3 Fails, 4 Wins: A Sum of 100 | AMC 10 Number Theory" + "Pick a Start"
3. "Three Growing Numbers, Sum 100 | AMC 10 Number Theory" + "Find Every Chain"
4. "How Many Chains Add to 100? | AMC 10 Number Theory" + "Pick a Start"
5. "Can You Find Every 100 Chain? | AMC 10 Number Theory" + "4, 8, 88, ?"
Pair 1 beats pair 2: a real example shows the puzzle at once, and the thumb adds the question solution 1 answers.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"Which Starts Work?"** at 96 px, "Work?" red. Figure: three cards [?] < [?] < [?] in green / purple / amber, the first one biggest, small start tiles 1, 2, 3, 4, 5 under it, all the same grey.
No ticks or crosses, no 11, no choice row, no captions.

## As built (deviations)
- sol1-one keeps the parent's 7 px/unit bar (x 150-850) so it clears the running table; sol1-rest items run 10, 30, 90 and have no per-item tags (struck values only).
- sol1-four: the "biggest group" pill reads "5 = the biggest group", at y 715. sol2-blocks gallery sits 40 px higher (bottoms y 730, labels y 778) to clear the captions; the single column and the 2 x 12 rows are red with tags, "5 rectangles" at the right.
- sol2-all: the three "rows of" lists end at L3, where `4 + 1 + 5 + 1 = 11` appears at the left; the tip card is at y 730.
- variant-answer: a table of start / left / b values (struck or green) / count, six rows.
- After review: intro L1 is "But FOUR has more than any other start!" (question card by frame 240); sol1-four crosses the triple (4, 48, 48), not the sum; sol2-all zeros sit in the "rectangles" row with "19, 3 and 1: only 1 row or 1 per row"; the gallery tags b = a, b = c, c = 0; variant-answer opens with "a | 52, so a = 1, 2, 4, 13, 26 or 52".
