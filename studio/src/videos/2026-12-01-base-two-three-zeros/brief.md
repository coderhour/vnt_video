# Build brief: 2026-12-01-base-two-three-zeros

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c4-087` (difficulty 5). Answer **811**
(choice E, index 4). Variant (1 to 100, same zeros in base 2 and base 5) answer **45**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides (×, ≤, 6ᵏ, subscript bases like 1100₂).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920x1080 frame (y down).
Stage above y ~ 860. App-first: no full render (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "For how many integers \(n\) with \(1\le n\le2024\) does \(n\) end in the same
number of zeros when written in base \(2\) as when written in base \(3\)?" Choices: A 675, B 788, C 807, D 810, E 811.

Hook pattern: **which is bigger / guess first** ("do more than half the numbers tie? Guess now!"). Paid off in sol1-layers L16
(half is 1012, 811 is fewer).
Sign-off: `<SignOff text="Now go try the variant again without me!" />` on recap L3.
Thumb hook: **"More Than Half?"** (title "Same Zeros in Base 2 and Base 3? | AMC 10 Number Theory"; no shared word).

## Global rules
- NUMERAL ROW convention (the core visual): a number written in a base is a row of digit tiles (~90 px wide, digit 64 px)
  with a small subscript base after the row, e.g. `[1][1][0][0]₂`. The trailing zeros get a colored underline/bracket:
  base 2 zeros = primary green `#0cc281`, base 3 zeros = secondary purple `#7b61ff`. A tie = both brackets the same length
  with a small "=" badge; not a tie = red "≠".
- Factor chips: a factor 2 is a green circle chip "2", a factor 3 a purple circle chip "3", a pair 2+3 merges into an
  orange-ish/neutral rounded chip "6" (use `#333` text on light grey, or primary outline). Keep 2 = green, 3 = purple
  everywhere (including the variant, where 5 takes the purple role).
- No "811" badge, no ✓ on E, no green answer before sol1-layers L15 (chime at END of L15). The running layer table may show
  675, 113, 19, 3, 1 as each is spoken, but the TOTAL cell stays "?" until L15. On L14 show the sum row `675 + 113 + 19 + 3 + 1 =`
  with the result blank.
- Variant: no "45" badge before variant-answer L5 (chime at END of L5).
- KaTeX ≥ 48 px. Verified numerals (all in verify.py): 12 = 1100₂ = 110₃; 5 = 101₂ = 12₃; 6 = 110₂ = 20₃;
  36 = 100100₂ = 1100₃; 1296 = 10100010000₂ = 1210000₃.

## Scenes

### intro (chapter "The question", 2 lines, ≤ 8 s)
Figure from frame 0, center stage (y ~300-560): two numeral rows for 12: `12 = [1][1][0][0]₂` at y ~330 and
`12 = [1][1][0]₃` at y ~500 (left-aligned at x ~560). L1: green bracket under the two base-2 zeros with label "2 zeros",
purple bracket under the one base-3 zero with "1 zero", red "≠" between the labels. L2: a strip "1 … 2024" appears
above (y ~170), and a two-sided pill row below (y ~700): "more than half?" | "fewer?" (neutral grey, no highlight).

### question (5 lines)
Question card (prompt in KaTeX) top at y ~120-330 enters on L1 "Hi, I'm Vantee." (full question on screen by ~8 s); the 12
figure shrinks into the right corner (x ~1450-1820, y ~400-520). L2-L3 = reading the prompt (Mark sweep on "same number of
zeros" on L3; "base 2" green, "base 3" purple). L4-L5: five choice chips A 675, B 788, C 807, D 810, E 811 in one row at
y ~600 (chip ~260 w, x from 200 step 310), lit one by one with the voice (A, B on L4; C, D, E on L5). No highlight on E.

### asked (3 lines)
L1: card "compare the zeros at the END" with the 12 example rows (small) and an arrow pointing at the right end of each row.
L2: new pair of rows for 5: `5 = [1][0][1]₂`, `5 = [1][2]₃`, labels "0 zeros" (green) and "0 zeros" (purple), and a green "="
tie badge; small chip row "5: no 2, no 3". L3: goal pill "Count the ties for n = 1, 2, …, 2024".

### try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, question card + choices visible.

### sol1-zeros (chapter "Solution 1: blocks of six", 8 lines)
Left column x ~120-900 (base 10 → base 2), right column x ~1000-1800 (factors).
- L1-L2: `300 = [3][0][0]₁₀` with a grey bracket under "00"; on L2 the row `300 = 3 × 10 × 10` with each "10" linked by a
  thin line to one zero (two tens ↔ two zeros).
- L3: replace with `12 = [1][1][0][0]₂`, green bracket under the two zeros, caption "each zero = one factor 2".
- L4: row `12 = 2 × 2 × 3`: the two 2s become green chips, each linked to one base-2 zero.
- L5: `12 = [1][1][0]₃` appears below; the 3 becomes a purple chip linked to the single base-3 zero.
- L6: rule pill (top-right, stays for next scene): "tie ⇔ # of 2s = # of 3s".
- L7: demo with 36 (verified 36 = 2·2·3·3): chips 2 2 3 3 slide together into two pairs, each pair merges into a "6"
  chip: `36 = 6 × 6`. (Voice says "pair each two with a three" — 36 shows it with two pairs; label "36 ties: 2 zeros each".)
- L8: big boxed row `n = 6ᵏ × m` with labels under it: "k = number of pairs", "m: no factor 2 or 3".

### sol1-layers (16 lines) — main visuals: the block strip + the layer table
Layer table on the right (x ~1180-1840, y ~150-760), columns `k | n | m up to | count`; rows k = 0..4 filled as spoken,
plus a TOTAL row (blank "?" until L15).
- L1: table row k = 0 appears: `n = m`, `m ≤ 2024`.
- L2: on the left (x ~100-1100, y ~200), a block of six tiles 1 2 3 4 5 6: 2, 4, 6 crossed (green strike, "has a 2"),
  3 crossed (purple strike, "has a 3"; 6 is struck by both); 1 and 5 stay lit. Label "2 per block".
- L3: a strip of blocks: `[1-6][7-12][13-18] … [2017-2022]` with "× 337" counter (slide one block across, ghosts behind,
  NOT all at once), then a small tail `[2023][2024]` labeled "2 extra". Row `2024 = 6 × 337 + 2`.
- L4: `337 × 2 = 674`.
- L5: tail: 2023 lit (it's 7 × 17 × 17, show just "no 2, no 3"), 2024 struck green (even). `674 + 1`.
- L6: table cell count k = 0 → 675.
- L7: row k = 1: `n = 6 × m`, `m ≤ 337` (side note `2024 ÷ 6 = 337.3…`).
- L8: `337 = 6 × 56 + 1`, `56 × 2 = 112`, tail 337 lit (337 is prime, show "no 2, no 3"), `112 + 1 = 113` → table cell.
- L9: row k = 2: `n = 36 × m`, `m ≤ 56` (`2024 ÷ 36 = 56.2…`).
- L10: `56 = 6 × 9 + 2`, `9 × 2 = 18`, tail 55 lit, 56 struck, `18 + 1 = 19` → cell.
- L11: row k = 3: `n = 216 × m`, `m ≤ 9`; tiles 1-9 with 1, 5, 7 lit → cell 3.
- L12: row k = 4: `n = 1296 × m`, `m ≤ 1` → cell 1.
- L13: greyed row k = 5: `6⁵ = 7776 > 2024` with a red "too big" tag; no count.
- L14: sum row under the table: `675 + 113 + 19 + 3 + 1 = ?`.
- L15: TOTAL → **811**, Answer badge, chime at END of L15, choice chip E turns green (strong motion beat here).
- L16: comparison bar: full bar 2024, a half mark at 1012, the 811 bar stops short of it; pill "fewer than half".

### sol2 (chapter "Solution 2: cross out, add back", 7 lines)
Two overlapping circles (Venn) on the left (x ~150-950, y ~200-720): green "multiples of 2", purple "multiples of 3",
overlap "multiples of 6". Rows on the right (x ~1050-1850):
- L1: box "all 1…2024: 2024".
- L2: green circle fills, `− 1012` (2024 ÷ 2).
- L3: purple circle fills, `− 674` (2024 ÷ 3 = 674.6…, round down).
- L4: overlap flashes (it was subtracted twice), `+ 337` (2024 ÷ 6 = 337.3…).
- L5: single row `2024 − 1012 − 674 + 337`.
- L6: `= 675` with a link arrow "same as blocks"; then a mini table `337 → 113, 56 → 19, 9 → 3, 1 → 1` (each computed
  with the same pattern, e.g. `337 − 168 − 112 + 56 = 113`, `56 − 28 − 18 + 9 = 19`, `9 − 4 − 3 + 1 = 3`, `1 − 0 − 0 + 0 = 1`).
- L7: pill "Long blocks? Cross out, add back." (example label "avoid 5 and 7: block of 35").

### traps (chapter "Common traps", 6 lines)
Trap cards (red border) with the sum that produces each wrong choice, plus the layer table (small, right) with the layers
used highlighted:
- L1: card A `675 = layer k = 0 only` (rows k = 1..4 dimmed).
- L2: rows `6 = [1][1][0]₂ = [2][0]₃` with one green and one purple bracket and a "=" tie badge.
- L3: card B `675 + 113 = 788` (stopped after k = 1).
- L4: card C `675 + 113 + 19 = 807` (stopped after k = 2).
- L5: card D `675 + 113 + 19 + 3 = 810` (missing 1296).
- L6: `1296 = 6⁴ = [1][0][1][0][0][0][1][0][0][0][0]₂ = [1][2][1][0][0][0][0]₃`, four green-bracketed zeros, four purple.
  (11 tiles: use ~64 px tiles so the row ends before x ~1840.)

### variant (chapter "Your turn: bases 2 and 5", 3 lines)
L1-L2: variant card "From 1 to 100: same number of zeros in base 2 as in base 5?" (base 2 green, base 5 purple).
L3: hint chips: green "2" + purple "5" merge into "10" (`2 × 5 = 10`).

### try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Bases 2 and 5: the answer", 5 lines)
- L1: block of ten tiles 1..10; evens struck green, 5 struck purple (10 struck by both); 1, 3, 7, 9 lit. "4 per block".
- L2: table row k = 0: `100 = 10 × 10 blocks` → `10 × 4 = 40`.
- L3: row k = 1: `n = 10 × m`, `m ≤ 10` → 4 (10, 30, 70, 90).
- L4: row k = 2: `n = 100` → 1.
- L5: `40 + 4 + 1 = 45`, badge 45 + chime at END of L5.

### recap (chapter "Recap", 3 lines)
L1: two cards: "zero at the end in base 2 = factor 2" (green), "in base 3 = factor 3" (purple).
L2: boxed `n = 6ᵏ × m`, `m: no 2, no 3` + "count each layer, then add".
L3: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`Thumb`, 1280×720, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "More Than Half?" at 96 px. Figure: the 36 tie, big: `36 = [1][0][0][1][0][0]₂` over
`36 = [1][1][0][0]₃`, green bracket under the last two base-2 zeros, purple bracket under the last two base-3 zeros, a
green "=" badge between them, and a small "1 → 2024" tag. No answer, no choice row, no captions.
