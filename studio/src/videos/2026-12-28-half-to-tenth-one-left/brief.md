# Build brief: 2026-12-28-half-to-tenth-one-left

Question `amc_practice_amc10_mock_test_template:c4-052` (AMC 10, level 4). Answer **27/28** (choice C, index 2). Variant (board 1/4 … 1/9, five moves) answer **13/17**.
Parent: `2026-12-15-erase-two-to-ten` (same rule, board 2 … 10, answer 28/27). Reuse its board, tiles, score tags, rule card and scene layout.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac` everywhere,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question (or new board) visible, chime at the END of each reveal line. `caption_digits` is on.

Prompt (verbatim): "The numbers \(\frac12,\frac13,\frac14,\ldots,\frac1{10}\) are written on a board. A move erases two of the numbers, \(a\) and \(b\), and writes \(\dfrac{a+b}{1+ab}\) in their place. After \(8\) moves only one number is left. What is it?"
Choices: A \(\frac{9}{11}\), B \(\frac{10}{11}\), C \(\frac{27}{28}\), D \(\frac{54}{55}\), E \(\frac{109}{111}\). Valeria is the prompt's unnamed person.

## What differs from the parent (leftover check)
- Tiles are fractions 1/2 … 1/10, not 2 … 10. The nine starting scores are **all positive**: 1/3, 2/4, 3/5, 4/6, 5/7, 6/8, 7/9, 8/10, 9/11. No minus signs, no "9 minus signs" chip, product +1/55 (parent: −1/55).
- Equation `55 − 55x = 1 + x`, so `54 = 56x` and x = 54/56 (parent: 54x = 56, answer upside down).
- Solution 2: always S/(S + 2), S = sum of the BOTTOMS. No flipping, no odd/even count.
- Choice order, trap stories and letters are all new. 28/27, 55/54, 10/9 and 11/13 appear nowhere.
- Variant is new, and the sum pattern fails on it.

## Not on screen too early
- No score, no `1 − x`, no product before sol1-score. The only fractions before it: the tiles, the rule, the five choices.
- 1/55 not before sol1-product L4. `54 = 56x` not before sol1-solve L2, and no `x = 54/56` there (only a "÷ 56, then ÷ 2" chip). 27/28 or a tick on C not before sol1-solve L3.
- Variant: 12/90 and 2/15 not before variant-answer L2. The `13 = 17x` row only together with the answer (L5). 13/17 not before L5. 39/41 not before L6.

## Figure
The bank has no figure and nothing has a length. Board: panel x 90-1830, y 130-430; nine tiles 160 x 190, tile centers x = 200 + 190k (k = 0 … 8), y = 280 (last right edge 1800).
Solution scenes: the same board at scale 0.65 centered on x = 960 at the top, y ~ 190. Variant: six tiles, centers x = 485 + 190k (k = 0 … 5), y = 280.
Do not size the tiles by value and do not draw a number line.

## Scenes
- **intro**: L0 board with nine tiles and the rule card from frame 0. "any order": tiles 1/4 and 1/9 glow, then 1/7 and 1/2 (no merge, no new number). "never changes": one empty slot "?" under the board.
- **question**: full prompt card and choice row fade in on L0, both up by ~8 s. L1 "nine fractions" chip. L2 tiles 1/2, 1/3, 1/4 then 1/10 pulse as read. L3 the rule pulses (no example merge). L4 "After 8 moves". L5 chips A, B, C as read; L6 D, E.
- **asked**: L0 two pairs of tiles glow in turn, then the "?" slot with "1 answer"; the five choices stay below.
- **sol1-score**: L0 `score(x) = (1−x)/(1+x)`. L1 `1 − 1/2 = 1/2`, `1 + 1/2 = 3/2`, then `1/2 ÷ 3/2 = 1/3`, tag 1/3 under tile 1/2. L2 same for 1/3: `2/3 ÷ 4/3 = 2/4`, tag **2/4, not reduced** (the canceling needs it).
  L3 the two tiles merge: `1/2 + 1/3 = 5/6`, `1 + 1/2·1/3 = 7/6`, `5/6 ÷ 7/6 = 5/7`. L4 `1 − 5/7 = 2/7`, `1 + 5/7 = 12/7`, `2/7 ÷ 12/7 = 2/12`, tag 2/12. L5 `1/3 × 2/4 = 2/12`, the two old tags fly into the product: "scores multiply!".
- **sol1-why**: exactly the parent's scene. L0 `1 − (a+b)/(1+ab) = (1+ab−a−b)/(1+ab)`. L1 top becomes `(1−a)(1−b)`, side row `= 1 − a − b + ab`. L2 `1 + (a+b)/(1+ab) = (1+a)(1+b)/(1+ab)`. L3 divide, strike BOTH `1+ab`, boxed `new score = score(a) × score(b)`.
- **sol1-product**: L0 banner "product of all scores: same after every move", one quick merge into a tile that shows "?". L1 general row for a tile 1/k: `score(1/k) = (k−1)/(k+1)`, small working `(1 − 1/k) ÷ (1 + 1/k)`, both times k; colour "bottom − 1" and "bottom + 1".
  L2 score tags appear: 1/3, 2/4, 3/5, the middle four quickly, then 9/11 on its word. Then the long product row, all nine factors, not reduced. L3 strikes in pairs: bottom 3 with top 3, 4 with 4, … 9 with 9 (seven pairs).
  L4 what is left, `(1·2)/(10·11) = 2/110 = 1/55`.
- **sol1-solve**: L0 empty tile x with score tag 1/55, row `(1−x)/(1+x) = 1/55`. L1 `55 − 55x = 1 + x`. L2 `54 = 56x`, chips "+55x, −1 each side" and "÷ 56, then ÷ 2". L3 tile 27/28 pops green, tick on choice C.
- **sol2**: mini boards in rows, columns "board / last number / sum of bottoms". L0 title "Smaller boards". L1 row `1/2, 1/3 → 5/7`; row `1/2, 1/3, 1/4 → 9/11` with small working `(5/7 + 1/4)/(1 + 5/7·1/4)`, times 28: `(20+7)/(28+5) = 27/33 = 9/11`.
  L2 row down to 1/5 → `7/8 = 14/16`, working times 55: `(45+11)/(55+9) = 56/64 = 7/8`. L3 sums `2+3 = 5`, `2+3+4 = 9`, `2+3+4+5 = 14`. L4 colour top = sum, bottom = sum + 2 in 5/7, 9/11, 14/16.
  L5 `2 + 3 + … + 10 = 54`, row `54/56`. L6 `54/56 = 27/28`, tick, note "a pattern is a check, not a proof".
- **traps**: "score test" table, one row per choice. L0 A: tiles 1/2, 1/3, 1/4 merged in order, "2 moves done, 6 to go", its score 1/10. L1 B: tiles 1/2 … 1/6 merged in order, "4 moves done, 4 to go", its score 1/21.
  L2 D: `1 − 1/55 = 54/55`. L3 `(1−x)/(1+x) = 1/55`, not `x = 1 − 1/55`; D's own score is 1/109. L4 E: `(1·2)/(10·11)` with the 2 crossed out in red. L5 `1/110`, next to the true `2/110 = 1/55`. L6 C, green, score 1/55 with a tick.
- **variant**: L0 six tiles 1/4 … 1/9 (1/4, 1/5, 1/9 on their words). L1 rule card and chip "5 moves". No choices.
- **variant-answer**: L0 scores 3/5, 4/6, 5/7, 6/8, 7/9, 8/10. L1 strikes: 5, 6, 7, 8 (four pairs), left `(3·4)/(9·10)`. L2 `= 12/90 = 2/15`. L3 `(1−x)/(1+x) = 2/15`, `15 − 15x = 2 + 2x`. L4 chip "solve for x". L5 tile 13/17 pops green.
  L6 `4+5+6+7+8+9 = 39`, `39/41` crossed out in red. L7 two mini boards: "starts at 1/2: pattern OK" and "starts at 1/4: pattern fails", the score card ticked for both.
- **recap**: L0 card "Merge rule? Find a score that multiplies. Its product stays fixed." with the score below. L1 `<SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 9/11: in order, stopped after 2 moves (score 1/10) · B 10/11: in order, stopped after 4 moves (score 1/21) · D 54/55: `1 − 1/55` instead of solving (score 1/109) · E 109/111: the 2 on top lost, 1/110 instead of 1/55.

## Voice notes
"a b" (= ab) in sol1-why L0 is the parent's checked clip. Reuse it. All other parent-identical lines keep their clips too.

## Thumb
Chip "AMC 10 Practice", hook **"Erase and Merge"** ("Merge" red; no word shared with the title). Figure: the board with tiles 1/2 … 1/10, tiles 1/4 and 1/9 glowing with an arrow to a "?" tile, and the rule `(a+b)/(1+ab)` large. No scores, no choices.
