# Build brief: 2026-12-24-product-double-the-sum (NEAR)

Question `amc_practice_amc8_number_theory_template:c1-683` (difficulty 4). Answer **3** = choice C, index 2 (36, 44, 63). Variant **4** (product = sum + 5: 27, 34, 43, 72).
Prompt (verbatim): "For how many two-digit numbers is the product of the digits exactly twice the sum of the digits?"
Choices A–E: 1, 2, 3, 4, 5. Nearest video: 2026-12-21-last-digit-on-top (topic only); nothing of its scenes is reused.

## Global rules
- Badge "AMC 8-style · Level 4". `caption_digits` on; `captions` map in narration.json. Line numbers below are 1-based per scene.
- Pause scenes: prompt card + choice chips visible, `<Countdown seconds={5}>`. Variant card has no choices.
- Trap cards red #ef4343, correct count green #21c45d; the chip of the choice being told glows. Numbers ≥ 48 px.
- Bank has no figure; nothing on screen is drawn to scale before the pause. No leftovers from another video: every scene is new (NEAR).

## Not on screen early
36, 44, 63 before their row in solution 1; the count 3 as an answer before sol1-rest L7; any rectangle before sol2; 27, 34, 43, 72 before variant-answer L5.

## Scenes
- intro: two "?" tiles; a "×" machine and a "+" machine, the "×" total marked "2 ×?".
- question: prompt card; L2 tiles feed both machines; L3 highlight "exactly twice"; L4 chips A–E.
- asked: L1 tiles 4 5, `4 × 5 = 20`, `4 + 5 = 9`; L2 `2 × 9 = 18`, 18 ≠ 20, cross.
- sol1-small: table, one row per tens digit 1–9, columns "product" and "twice the sum" (◻ = ones digit). L2 row 1 `1 × ◻` vs `2 + 2 × ◻` cross; L3 row 2 `2 × ◻` vs `4 + 2 × ◻` cross; L4 row 3 `3 × ◻ = 6 + 2 × ◻`; L5 two ◻ fade on both sides, `◻ = 6`; L6 36, `3 × 6 = 18`, `2 × 9 = 18`, check.
- sol1-rest: L1 `2 × ◻ = 8`, 44; L2 `3 × ◻ = 10` cross; L3 `4 × ◻ = 12`, 63; L4 `5 × ◻ = 14`, `6 × ◻ = 16` crosses; L5 `7 × ◻ = 18` cross; L6 the three hits line up, counter box empty; L7 "3", chip C check.
- sol2-cut: generic rectangle about 7 × 6 units, sides labelled "tens digit", "ones digit" (no numbers). L2 the two side labels swap, "1 and 2: too small" on both sides; L3 0 crossed, "both ≥ 3"; L4 green strip 2 wide on the right (full height), violet strip 2 tall on top (full width), both shaded in place, nothing is removed; L5 strip areas `2 × ones`, `2 × tens`; L6 the 2 × 2 corner where they cross flashes.
- sol2-left: L1 corner tagged "counted twice", then the white piece left glows "area 4"; L2 three small rectangles 1×4, 2×2, 4×1; L3 each grows by 2 on both sides: 3×6, 4×4, 6×3 → 36, 44, 63; L4 "when to pick it" card.
- traps: A 1 (only 44). B 2 (36, 63; 44 missing). D 4 (44 flips to 44, struck). E 5 (44 twice and 00; `0 × 0 = 2 × 0`, 00 struck).
- variant: tiles "? ?", `product = sum + 5`.
- variant-answer: L1 "both ≥ 2"; L2 the same rectangle with strips 1 wide / 1 tall, 1 × 1 overlap; L3 `5 + 1 = 6`; L4 1×6, 2×3, 3×2, 6×1; L5 27, 34, 43, 72; L6 "4".
- recap: rectangle + factor pairs; L2 `<SignOff text="Shade, count, keep going!" />`.

## Thumb
Chip "AMC 8 Practice". Hook "Times vs. Plus". Figure: two "?" digit tiles, "×" bubble (big) over "+" bubble (half its size). Never 36, 44, 63 or a rectangle.

## As built (2026-12-29)
- Table of tens digits 1–9 (product / twice the sum, ◻ = ones digit) is the sol1 figure; each row's cells appear when spoken; the reduced equation (`5 × ◻ = 14`) sits on the right.
- sol2: one generic rectangle (RX/RY/U in Composition.tsx, "not drawn to scale"), label swap = the rectangle transposes; strips 2 wide / 2 tall, corner outlined red; sol2-left shows 1×4, 2×2, 4×1 growing by the two strips into 3×6, 4×4, 6×3 (36, 44, 63).
- variant-answer: same rectangle with 1-unit strips, then 1×6, 2×3, 3×2, 6×1 growing into 27, 34, 43, 72.
- Traps: one red card with a window per choice; the ChoiceRow on top strikes A, B, D, E. Thumb: "Times vs. Plus", two "?" tiles, big × bubble over half-size + bubble.
- After review: sol1-rest's right panel shows `k × ◻ − 2 × ◻ = 2k`, then `(k−2) × ◻ = 2k`; the tens digits 1–9 are listed in sol1-small L1; variant-answer L3 stacks `whole = sum + 5`, `strips = sum − 1`, `rest = 5 + 1 = 6`.
