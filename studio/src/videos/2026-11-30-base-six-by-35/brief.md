# Build brief: 2026-11-30-base-six-by-35

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c3-005` (difficulty 5). Answer **60**
(Choice D, index 3). Variant (four-digit base-4 numbers using 0, 1, 2, 3 once, no leading 0, divisible by 15) answer **6**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides. Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
App-first: `meta.json` has `"mp4": "pending"`; no full render needed unless the orchestrator says so.

**No figure** in the bank. Number-theory video: the visuals are a six-tile digit strip with a subscript 6, a place-value
row under it, "over / short" tags, a gap table, case cards, and the strip cut into three pairs.

Bank prompt (verbatim on the question card, KaTeX): "A six-digit base-\(6\) integer \(\overline{abcdef}_6\) (with \(a \ne 0\))
uses each of the digits \(0, 1, 2, 3, 4, 5\) exactly once. How many such numbers are divisible by \(35\)?"
Choices (A–E): 12, 24, 36, 60, 72.

Hook pattern: **which is bigger / guess first** ("More than fifty ... or fewer? Guess now!"). Threshold 50 splits the choices
(12, 24, 36 below; 60, 72 above) without giving the answer.

## Global rules
- Full question card AND choice row on screen by ~8 s (question L2 at the latest).
- Never show 60, a ✓ on D, or "> 50 ✓" before sol1-count L8. Chime at the END of sol1-count L8 and variant-answer L8.
- Before the pause (intro … try1): no odd/even colouring, no sets {0,1,3}/{2,4,5}, no "over/short" tags, no counts 36/24 as counts.
- Variant scenes: never show 6 (as a count), 4 or 2 (as case counts) before variant-answer L5–L8. variant/try2 cards show
  only the variant question, no choices.
- Shown == said: every number spoken is on screen on that line. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880.
- Colours: odd places a, c, e = primary `#0cc281`; even places b, d, f = secondary `#7b61ff` (tiles carry these from
  sol1-seven L5 on). "over (+1)" / "short (−1)" tags are neutral dark text with a small `+` / `−` badge. Traps use `#ef4343`,
  correct counts `#21c45d`.
- Base-6 numerals always carry the subscript 6 (e.g. `204153_6`); base-10 values never do.

## Shared visual: the digit strip
Six tiles 140 wide, 24 gap: centers x = 550, 714, 878, 1042, 1206, 1370 (strip x 480–1440), center y 330, tiles 140 tall,
with a small subscript "6" after the last tile (x ≈ 1460, y ≈ 390). Letters a b c d e f in grey above the tiles (y ≈ 235)
from asked L1 on. Place-value row under the tiles (y ≈ 470, 48 px): from left `7776, 1296, 216, 36, 6, 1`.
Scale to 0.6 and park at top (y ≈ 150) during table/case scenes.

## Scenes

### intro (chapter "The question", 0:00), 2 lines
Frame 0: the six tiles holding `1 0 2 3 4 5` (102345_6, not a multiple of 35) with subscript 6, and a badge `÷ 35?` at x ≈ 1600, y 330.
- L1: tiles shuffle (seeded, stepwise swaps, each state a valid permutation; never land on a multiple of 35 and never on a
  state with a leading 0 at rest). Numbers: 0, 5 (the "0 … 5" label under the strip), 6 (subscript), "six-digit".
- L2: two buttons at y ≈ 640: "more than 50" (x 700) / "fewer than 50" (x 1220), neutral grey, "Guess now!" pill.
  Numbers: 50, 35. Neither highlighted.

### question, 4 lines
Strip shrinks to top; prompt card under it on L1 ("Hi, I'm Vantee.").
- L2: highlight "base-6", "each of the digits 0, 1, 2, 3, 4, 5 exactly once". L3: highlight "a ≠ 0" and "divisible by 35".
- L4: choice chips A 12, B 24, C 36, D 60, E 72 slide in one per value as said.

### asked, 3 lines
- L1: strip back at center with letters a–f; a small "×6" arrow hopping right-to-left between tiles.
- L2: place-value row appears right to left: 1, 6, 36, 216 as said, then 1296 and 7776 fade in on "and so on".
- L3: row `35 = 5 × 7` (x ≈ 960, y ≈ 620). Tile a gets a small "≠ 0" tag.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible.

### sol1-five (chapter "Solution 1: test five, then seven"), 6 lines
Strip at top (scale 0.8, y 200) with place values under it.
- L1: two pills "test 5" (active) and "test 7" (dim) at y ≈ 90.
- L2: rows `6 = 5 + 1`, `36 = 35 + 1` (left panel x ≈ 300).
- L3: the last digits of 7776, 1296, 216, 36, 6, 1 get a highlight sweep ("ends in 1 or 6").
- L4: under each place value: `= 5k + 1` small tags (or a row "each = multiple of 5, plus 1"). Then a row
  `number → a + b + c + d + e + f (for 5)`.
- L5: row `0 + 1 + 2 + 3 + 4 + 5 = 15 = 5 × 3`.
- L6: big green ✓ "every shuffle ÷ 5". Pill "test 5" turns green; "test 7" lights up.

### sol1-seven, 6 lines
Same strip. Rows on a right panel x ≈ 1000–1850.
- L1: `6 = 7 − 1` → tag "short (−1)" under the place value 6 (tile e).
- L2: `36 = 35 + 1` → "over (+1)" under 36 (tile d); `216 = 217 − 1` → "short (−1)" under 216 (tile c).
- L3: row `6 × (7k + 1) = 7(6k + 1) − 1` small, or the words "6 over = 1 short of the next 7". Keep it ≥ 48 px.
- L4: remaining tags: 1 → over (tile f), 1296 → over (tile b), 7776 → short (tile a). Optional side check rows
  `1296 = 1295 + 1 = 7 × 185 + 1`, `7776 = 7777 − 1 = 7 × 1111 − 1`. Small text "like the 11 test in base 10".
- L5: tiles a, c, e turn green (odd places, "short"); b, d, f purple ("over").
- L6: row `(b + d + f) − (a + c + e)` = "the gap", with "÷ 7?" after it. Do NOT add "= 15 − 2 × odd sum" yet.

### sol1-gap, 4 lines
- L1: row `a + c + e = odd sum`, row `b + d + f = 15 − odd sum`.
- L2: range `0 + 1 + 2 = 3` to `3 + 4 + 5 = 12`.
- L3: table, three rows × 10 columns (odd sum 3…12; even sum 12…3; gap 9, 7, 5, 3, 1, −1, −3, −5, −7, −9), columns ~150 wide from x 230.
  On L3 highlight the columns for odd sum 4 (even sum 11, gap 7) and 11 (gap −7) in green; build the table left-to-right
  quickly (all ten columns visible by the end of L3; the "drops by 2" pattern is visible).
- L4: grey out the other eight columns; "0" not in the gap row (a struck "gap = 0?" tag). Big "odd sum = 4 or 11".

### sol1-count, 8 lines
Strip small at top.
- L1: two set cards: `{0, 1, 3}` sum 4 and `{2, 4, 5}` sum 11, joined by a "partners" link.
- L2: Case 1 card (left, x 250–900): tiles a, c, e = 2,4,5 (green); `3 × 2 × 1 = 6`.
- L3: tiles b, d, f = 0,1,3 (purple); `6 × 6 = 36` in green. Example under it: `204153_6 = 16485 = 35 × 471` (small, optional).
- L4: Case 2 card (right, x 1020–1670): odd places 0,1,3; tile a shows a struck red 0.
- L5: `a: 1 or 3 → 2`, `c, e: 2 orders`, `2 × 2 = 4`.
- L6: even places 2,4,5 → `6 orders`, `4 × 6 = 24` in green.
- L7: row `36 + 24 = ?` centered.
- L8: `= 60` big green, choice chip D gets ✓, "more than 50" button turns green. Chime at line end.

### sol2 (chapter "Solution 2: cut it into pairs"), 8 lines
- L1: pill "5 and 7 at once".
- L2: rows `36 = 35 + 1`, `36 × 36 = 1296 = 35 × 37 + 1`.
- L3: the six-tile strip (with example digits a–f letters) splits into three pairs with gaps: [a b] [c d] [e f]; under the pairs
  their place weights `× 1296`, `× 36`, `× 1`.
- L4: weights morph to `× 1`, `× 1`, `× 1` (labelled "for 35"); row `number ↔ [ab] + [cd] + [ef]`.
- L5: under each pair `6a + b`, `6c + d`, `6e + f`.
- L6: row `6(a + c + e) + (b + d + f)` → `6 × odd + (15 − odd)` → `5 × odd + 15` (three short rows, one under another).
- L7: number line 30…75 with ticks; 35 and 70 marked green; labels "odd = 4" (35) and "odd = 11" (70). Row `5×3+15 = 30`,
  `5×12+15 = 75` as the ends.
- L8: "same cases → 60" chip; tip card "base² = divisor + 1 → cut into pairs".

### traps (chapter "Common traps"), 4 lines
Four red trap cards, each with its sum:
- L1: C 36 = "case 1 only" (`6 × 6`).
- L2: B 24 = "case 2 only" (`4 × 6`).
- L3: E 72 = `36 + 36` with case 2 redone as `6 × 6` and a red "0 first!" example `021435_6` struck through (it is a multiple of 35 but only five digits long).
- L4: A 12 = "too few: case 1 alone is 36" (`12 < 36`).
D 60 stays green at the side.

### variant (chapter "Your turn: base four"), 2 lines
Four tiles (0 1 2 3, subscript 4), card with: "A four-digit base-4 number uses 0, 1, 2, 3 exactly once (no leading 0).
How many are divisible by 15?" No choices.

### try2 (pause, hold 5)
`<Countdown seconds={5}>` with the variant card.

### variant-answer (chapter "Base four: the answer"), 8 lines
Tiles a b c d with place values 64, 16, 4, 1 under them (left to right).
- L1: `15 = 3 × 5`, `4 = 3 + 1`, `0 + 1 + 2 + 3 = 6` ✓ "÷ 3 free".
- L2: `4 = 5 − 1`; tags short/over/short/over over a, b, c, d (a and c green = odd); row `gap = 6 − 2 × (a + c)`.
- L3: mini table a + c = 1…5 → gap 4, 2, 0, −2, −4; only the 0 column (a + c = 3) green.
- L4: sets `{1, 2}` and `{0, 3}` for a, c.
- L5: `{1,2}`: `2 × 2 = 4`.
- L6: `{0,3}`: a = 3 forced, `1 × 2 = 2`.
- L7: `4 + 2 = ?`.  L8: `= 6` green, chime at end. Optional list: 1023, 1320, 2013, 2310, 3102, 3201 (base 4).

### recap (chapter "Recap"), 3 lines
- L1: card "base b: divisible by b − 1 → digit sum".  L2: "divisible by b + 1 → alternating sum + − + −".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"More Than 50?"** (shares no key word with the title "Base 6 Shuffle: How Many Divide by 35?").
Figure: the six digit tiles shuffled as `3 1 0 5 2 4` (310524_6 is NOT a multiple of 35, so it shows no answer)
with subscript 6 and a big `÷ 35` badge. No answer, no choices.
