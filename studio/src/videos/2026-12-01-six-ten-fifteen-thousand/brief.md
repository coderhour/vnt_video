# Builder brief: 2026-12-01-six-ten-fifteen-thousand

Question `amc_practice_amc10_number_theory_template:c4-092`. Answer **C, 528**. Variant (= 500): **120**.
`verify.py` asserts everything below. 57 narration lines, 13 scenes, 6 chapters.
Hook pattern: "which is bigger / guess first" (assigned): more than 500 solutions, or fewer? Sign-off: "You have got this!".
Title: "6x+10y+15z=1000: How Many Solutions? | AMC 10 Number Theory". Thumb hook: **"More Than 500?"**
(runner-up "Think It's 496?" lost: the guess-first hook matches the intro and needs no trap explanation at feed size).

## Colours / core visuals
Letter colours for the whole video: x / a primary #0cc281, y / b secondary #7b61ff, z / c amber #f5a524.
Core visual = **blocks of 30**: a horizontal row of 33 equal blocks (each ~40 px wide, 6 px gap → row ≈ 1520 px,
x 200–1720) plus one small grey "10" stub at the left end (width ~13 px, 1/3 of a block) = 1000 total.
Blocks are coloured by owner (a green, b purple, c amber). Never show 528 / 496 etc. on a figure before its line.

## Scenes
**intro** (2 lines, ≤ 8 s, figure from frame 0): L0 big Tex `6x + 10y + 15z = 1000` (≥ 96 px, centred, y≈380),
each term underlined in its letter colour. L1: two pills under it, "more than 500?" (left) and "fewer than 500?" (right),
with a big "?" between and a "Guess now!" chip. No counts.

**question**: L0 full question card (Tex prompt) + choice chips A 465, B 496, C 528, D 561, E 595 – up by ~8 s.
L1 "Hi, I'm Vantee." keep card.

**asked**: L0 Mark "positive" in the card; rows `x ≥ 1, y ≥ 1, z ≥ 1`, "no zeros". L1 example triple chip `(5, 1, 64)`.
L2 check row `6·5 + 10·1 + 15·64 = 30 + 10 + 960 = 1000` ✓ (one row; if too wide split after the first `=`).
L3 goal pill "count every (x, y, z)".

**try1**: PauseCard `<Countdown seconds={5}>`, question card visible.

**sol1-forms** (chapter "Solution 1: A pattern for each letter"): three test cards in a column on the right
(x 1100–1860): "÷ 2", "÷ 5", "÷ 3"; the equation stays on top-left (y≈200). Per line:
- L1: under `6x`, `10y`, `1000` an "even" tag (green ✓); `15z` gets "must be even" tag.
- L2: `15` odd → `z` even; card "÷ 2" fills with `z = 2, 4, 6, …` (amber).
- L3: `10y`, `15z`, `1000` get "×5" tags.
- L4: `6x` must be ×5, `6` isn't → card "÷ 5" fills `x = 5, 10, 15, …` (green).
- L5: `6x`, `15z` get "×3" tags.
- L6: row `1000 = 999 + 1` → "remainder 1" (999 = 3 × 333, show `999 = 3 × 333` small).
- L7: row `10y = 9y + y` (the `9y` part greys as a multiple of 3) → `y` remainder 1.
- L8: card "÷ 3" fills `y = 1, 4, 7, …` (purple). End state: all three patterns visible.

**sol1-blocks**: patterns → block form. L1 `x = 5a ⇒ 6x = 30a`, L2 `z = 2c ⇒ 15z = 30c`, L3 `y = 3b + 1 ⇒ 10y = 30b + 10`
(three rows, left panel, letter colours). L4 row `30a + 30b + 30c + 10 = 1000`; the block row appears beneath:
the grey "10" stub, then 33 blocks of 30 (uncoloured). L5: the "10" stub fades with `−10`, row `30(a + b + c) = 990`,
then `a + b + c = 33`; a counter "33 blocks" over the row. L6: chips `a ≥ 1` (x ≥ 5), `c ≥ 1` (z ≥ 2) in green/amber.
L7 chip `b ≥ 0` (y = 1 ⇒ b = 0) in purple, highlighted. Leave the 33 blocks uncoloured in this scene.

**sol1-count**: table/list built row by row on the right (x 1000–1860), header "a | c can be | choices":
- L0 label "pick a and c, b = 33 − a − c ≥ 0".
- L1 row `a = 1 | c = 1 … 32 | 32` (block row: 1 green block, then c sliding from 1 to 32 amber blocks, rest purple – step block by block, no smooth tween).
- L2 row `a = 2 | c = 1 … 31 | 31`.
- L3 rows `⋮` and `a = 32 | c = 1 | 1`.
- L4 sum row `32 + 31 + ⋯ + 2 + 1`; arcs pair 32 with 1, 31 with 2, … each pair labelled `33`, "16 pairs".
- L5 `16 × 33 = 528` (528 only after the "<short pause>").
- L6 hook payoff: `528 > 500` pill glows on the "more than 500?" side; Answer badge "C 528", chime at line end.

**sol2** (chapter "Solution 2: Blocks and dividers"): L0 33 blocks in a row (unowned grey). L1 one extra purple
block slides in ("lend b 1"), row `a + (b + 1) + c = 34`. L2 counter "34 blocks, each part ≥ 1". L3 the 33 gaps between
neighbours tick with small dots (count up visibly, label "33 gaps"). L4 two dividers drop into two gaps, e.g. after block 5 and
after block 12 → parts coloured a = 5 (green), b + 1 = 7 (purple), c = 22 (amber); show `5 + 7 + 22 = 34` (a = 5, b = 6, c = 22 ⇒ (x, y, z) = (25, 19, 44): 150 + 190 + 660 = 1000, may be shown small).
L5 `\dbinom{33}{2} = \dfrac{33 × 32}{2}` (≥ 48 px digits). L6 `= 528` ✓ green. L7 small tip pill "fixed total → blocks and dividers".

**traps** (chapter "Common traps"): one red trap card per choice, each with its sum:
- L0–L1 card B 496: `b ≥ 1 ⇒ \dbinom{32}{2} = 496`; note `528 − 496 = 32` triples with y = 1 (e.g. `(5, 1, 64)`), red ✗.
- L2 card D 561: `x = 0` or `z = 0` allowed ⇒ `\dbinom{34}{2} = 561` ✗.
- L3 card E 595: both may be 0 ⇒ `\dbinom{35}{2} = 595`; stamp "0 isn't positive" ✗.
- L4–L5 card A 465: `1 + 2 + ⋯ + 30 = 465` vs the real list `1 + 2 + ⋯ + 32 = 528`; the 31 and 32 rows highlighted as missing ✗.
- C 528 card green ✓ stays at the end.

**variant** (chapter "Your turn: a variant"): `6x + 10y + 15z = 500`, positive whole numbers, "how many?".
**try2**: PauseCard `<Countdown seconds={5}>`, variant card visible.
**variant-solve**: L0 chips `z = 2, 4, 6, …`, `x = 5, 10, 15, …`. L1 `500 = 498 + 2` → remainder 2, `y = 2, 5, 8, …`.
L2 `10y = 30b + 20`, `500 − 20 = 480`. L3 `a + b + c = 16` (`a, c ≥ 1, b ≥ 0`). L4 `15 + 14 + ⋯ + 1 = 120`
(120 only after the "<short pause>"), green check, chime at line end. (Check: (75, 2, 2) works: 450 + 20 + 30 = 500.)

**recap** (chapter "Recap"): L0 three mini test cards "÷ 2, ÷ 3, ÷ 5" → "find each letter's pattern".
L1 block row with two dividers → "share the blocks, count the ways". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"More Than 500?"** (96 px, "500" in secondary purple, not red: it's not a trap).
Figure: big `6x + 10y + 15z = 1000` in letter colours above a row of coloured blocks of 30 (green/purple/amber
parts, two dividers). No answer, no choices, no 528.

## Notes
- Captions use `caption_digits` + overrides in `narration.json`.
- The x/y/z ordering: different coefficients, so every (x, y, z) is its own triple; no orders to multiply.
