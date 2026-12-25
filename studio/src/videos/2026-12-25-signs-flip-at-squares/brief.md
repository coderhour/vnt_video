# Builder brief: 2026-12-25-signs-flip-at-squares

Question id: `amc_practice_amc10_mixed_template:c4-091` (AMC 10, level 4)

Prompt: What is \(\displaystyle\sum_{k=1}^{100} (-1)^{\lfloor \sqrt{k} \rfloor}\, k\)? (Here \(\lfloor y \rfloor\) is the greatest integer less than or equal to \(y\).)

Choices A −990 · B −890 · C −790 · D 720 · E 890. **Answer B, −890.** Variant: same sum, k = 1 to 40 → **−20**.
Core trick: the sign changes only at perfect squares; group k into blocks between squares, pair neighbouring blocks, handle 100 on its own.
Hook pattern: **surprise** (assigned): powers of −1 usually alternate, but here the first three signs are all minus. Paid off in sol1-signs L0.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
`verify.py` asserts every number. 59 lines. Line numbers below are 0-based within a scene.
APP-FIRST: meta.json has `"mp4": "pending"`; do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the lines from tts.py.
`captions` in narration.json overrides captions by the exact line text: if you reword a line, change its key too.

Nearest siblings: `2026-12-25-square-blocks-divide-root` (sum of ⌊n/⌊√n⌋⌋, cookies and stacks) and `2026-12-25-number-pyramid-edges`
(pyramid of rows). Different questions. Look here: signed number tiles and coloured blocks on one line; no pyramid, no cookies.

## Packaging
Title: "When Do the Signs Flip? Add 1 to 100 | AMC 10 Sequences" (55). Thumb hook: **"Plus or Minus?"**
Pairs considered (title hook / thumb hook):
1. "When Do the Signs Flip? Add 1 to 100" / "Plus or Minus?" (chosen)
2. "Add 1 to 100, But the Signs Are Strange" / "Minus, Minus, Minus…"
3. "Minus Three Times in a Row? Add 1 to 100" / "What's Next?"
4. "100 Numbers, One Weird Sign Rule" / "Below Zero?"
5. "Cut 1 to 100 at the Squares" / "Which Sign?"
1 beats 2 because it asks the exact question the viewer must crack and needs no adjective; 4's thumb hints at the answer's sign; 5 gives the method away.
Search test: "floor function sum AMC 10", "alternating sum square root floor", "AMC 10 sequences problem": words are in the title or first description lines.

## Global rules
- −890 is never highlighted before `sol1-pairs` L6 (before that only as one of five equal, unmarked choices). −990 as a running total first at
  `sol1-pairs` L4, 720 at L3. In the variant no −210, 190 or −20 before `variant-solve` L2, L3, L4.
- In `intro`, `question` and `asked` show signs only for 1, 2, 3 and (from asked L2) 7. No cut lines, block colours or "perfect square" before `sol1-signs` L3.
- Never show 6m² or "6 × 3²" before `sol2-match` L3 / L5.
- Colours all video: minus = purple #7b61ff, plus = green #0cc281, block 10 (just 100) = green with an amber outline; red #ef4343 for traps only.
  A tile = rounded square with the number and its sign INSIDE ("−9", "+4"). In the block-adding scenes (sol1-blocks, sol1-table, sol2-match) the tiles
  show plain numbers, no sign, because those scenes add sizes; the colour alone recalls the sign.
- Use a true minus "−". Maths ≥ 48 px, KaTeX, `\lfloor\sqrt{k}\rfloor` with real floor brackets; in the exponent make it big enough to read
  (whole expression ≥ 96 px). Rows end before x = 1880. Stage above y = 860. `√7 ≈ 2.65`, never "=".

## Scenes
**intro** L0: from frame 0 the expression (−1)^⌊√k⌋ · k, large, top; under it a grey row "(−1)^k" with signs −, +, −, + popping on the four sign words.
L1: a second row, tiles 1, 2, 3 each turning into −1, −2, −3 on "first THREE signs"; tile 4 onwards grey with "?".

**question** L0: full question card (sum in KaTeX, floor definition, five choices) from the first frame. Sweep Σ and "k = 1 … 100", then the exponent on
"floor of root k". L1: sweep the whole sum. L2: sweep the definition row. L3: name line, nothing new.

**asked** L0: two chips, "(−1)^even = +1" green, "(−1)^odd = −1" purple. L1: row "k = 7: √7 ≈ 2.65, ⌊√7⌋ = 2" (small check 2² = 4 ≤ 7 < 9 = 3²).
L2: "(−1)² = +1 → +7", tile 7 turns green. L3: goal pill "find every sign, then add".

**try1**: pause, `<Countdown seconds={5}>`, question card with the choices visible.

**sol1-signs**: a row of tiles 1 to 16, 100 px pitch, tile centres x = 210 + 100·(k − 1) (210 … 1710), y ≈ 480; a "⌊√k⌋" row under it.
L0: floor 1 under 1, 2, 3; tiles turn −1, −2, −3. L1: √4 = 2; floor 2 under 4 to 8, tiles turn + one after another. L2: √9 = 3; floor 3 under 9 to 15, tiles turn −.
L3: vertical cuts just BEFORE 4, 9 and 16; tiles 1, 4, 9, 16 get tags 1², 2², 3², 4² (16 stays grey, floor 4). Then brackets "block 1", "block 2", "block 3".

**sol1-blocks**: block 3 alone, tiles 9 … 15, 150 px pitch, x = 510 … 1410. L0: counter "7 numbers". L1: arcs 9–15, 10–14, 11–13 one by one, each "= 24".
L2: 24 ÷ 2 = 12, tile 12 enlarges; "7 × 12 = 84". L3: rule card "block total = how many × middle".

**sol1-table**: columns block m / how many / middle / total.
| m | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| from–to | 1–3 | 4–8 | 9–15 | 16–24 | 25–35 | 36–48 | 49–63 | 64–80 | 81–99 |
| how many | 3 | 5 | 7 | 9 | 11 | 13 | 15 | 17 | 19 |
| middle | 2 | 6 | 12 | 20 | 30 | 42 | 56 | 72 | 90 |
| total | 6 | 30 | 84 | 180 | 330 | 546 | 840 | 1224 | 1710 |
Sideways as above (9 columns of about 180 px), columns tinted purple / green by sign. L0: columns 1, 2 (tiny strips 1 [2] 3 and 4 5 [6] 7 8 show the middles), and column 3 (84, already found).
L1: side row "(m + 1)² − m² = 2m + 1", fill "how many" for all blocks. L2: row "m² + m = m(m + 1)", with steps drawn m² → middle; fill "middle" for all blocks.
L3: totals 180 and 330 with 9 × 20 and 11 × 30. L4: 546 (13 × 42), 840 (15 × 56), 1224 (17 × 72), each on its number. L5: "81 to 99" lit, 1710 (19 × 90).

**sol1-pairs**: the nine totals as chips in one row, now with signs: −6 +30 −84 +180 −330 +546 −840 +1224 −1710. L0: brackets (1,2) (3,4) (5,6) (7,8).
L1: 30 − 6 = 24, 180 − 84 = 96. L2: 546 − 330 = 216, 1224 − 840 = 384. L3: 24 + 96 + 216 + 384 = 720. L4: 720 − 1710 = −990.
L5: a new tile 100 = 10² arrives, ⌊√100⌋ = 10, turns +100. L6: −990 + 100 = −890, choice B green, chime at the END of the line.

**sol2-match**: block 3 (9 … 15) on top, x = 510 … 1410, 150 px pitch; block 2 (4 … 8) below, x = 660 … 1260, so 6 sits exactly under 12.
L0: block 2 slides in, middles 6 and 12 lit. L1: connectors 4–10, 5–11, 6–12, 7–13, 8–14, each "+6"; "5 × 6 = 30". L2: 9 and 15 outlined amber, "9 + 15 = 24".
L3: "84 − 30 = 54 = 30 + 24 = 6 × 3²" as two rows: "30 + 24 = 54", "54 = 6 × 9 = 6 × 3²" (small check 84 − 30 = 54).
L4: general rows on the right: "block m − 1: 2m − 1 numbers"; "middles: m(m + 1) − (m − 1)m = 2m"; keep "m = 3: 5 numbers, 6 bigger" beside them.
L5: rows "matches: (2m − 1) · 2m = 4m² − 2m", "ends: m² + (m² + 2m) = 2m² + 2m", "together: 6m²" (−2m and +2m fade out together).

**sol2-all**: chips 1 to 9 (plain block labels, purple / green), then 100. L0: brackets (2,3) (4,5) (6,7) (8,9). L1: under each: −6·3², −6·5², −6·7², −6·9²;
row "+ block 2 − block 3 = 30 − 84 = −54" as the example. L2: block 1: −6 = −6·1². L3: 1 + 9 + 25 + 49 + 81 = 165. L4: −6 × 165 = −990.
L5: −990 + 100 = −890 (chime at the end). L6: card "many blocks → match and use 6m²".

**traps**: one red card per choice with its sum; the five choices stay on a side row, B in green.
- L0 A −990: 720 − 1710, an empty dashed slot "+100". L1 C −790: −990 + 100 + 100, the second 100 in red.
- L2 D 720: 24 + 96 + 216 + 384, then the missing "−1710" and "+100" dashed. L3 E 890: "+1 +2 +3 −4 …" in red with "⌊√1⌋ = 1, odd → −1".

**variant**: card with the same sum, top limit 40 highlighted. **try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-solve** L0: strip of blocks 1 to 5 (ends 3, 8, 15, 24, 35), cut before 36 = 6². L1: block 1 alone, brackets (2,3) (4,5), under them −6·1², −6·3², −6·5².
L2: 1 + 9 + 25 = 35, −6 × 35 = −210. L3: tiles +36 +37 +38 +39 +40, 38 enlarged, 5 × 38 = 190. L4: −210 + 190 = −20, chime at the end.

**recap** L0: ⌊√k⌋ and a strip cut at 1, 4, 9, 16, 25, blocks purple / green. L1: three ticks "add in blocks", "pair neighbors", "check the end". L2: SignOff.

## Thumb
Chip "AMC 10 Practice". Hook "Plus or Minus?" at 96 px, "Minus?" in red. Figure, big: Σ (−1)^⌊√k⌋ k (limits k = 1 and 100) in KaTeX, and under it a row of tiles
"−1", "−2", "−3" (purple), then "? 4", "? 5" (grey), "…", "? 100" (grey). No cut lines, no squares marked, no total, no choice row.
