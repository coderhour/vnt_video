# Build brief: 2026-12-24-four-digit-product-twelve
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-385` (Level 4). Answer **36** (choice C, index 2). Variant (product 8): **20**.
NEAR: closest video `2026-11-18-digit-product-24` (numbers up to 999, product 24): its digit tiles and factor boxes can be reused, with FOUR slots. Lines are 0-based per scene.

Prompt (verbatim): "How many four-digit whole numbers have digits whose product is \(12\)?"
Choices, in order: A 24, B 30, C 36, D 42, E 48. No figure in the bank, nothing is measured.

## The maths
- Sets by biggest digit: 6 → {1,1,2,6}; 4 → {1,1,3,4}; 3 → {1,2,2,3}. Each has one pair and two single digits: 4 × 3 = 12 orders. 3 × 12 = 36.
- Factor boxes: 12 = 2 × 2 × 3. The 3: 4 boxes. The two 2s: 4 (same box) + 6 (two boxes) = 10, minus the one with both on the 3 = 9. 4 × 9 = 36.
- Variant: {1,1,1,8} 4 orders, {1,1,2,4} 12, {1,2,2,2} 4. Total 20.

## Scenes
- **intro**: four blank digit slots `□ × □ × □ × □ = 12` from frame 0.
- **question**: L0 name clip. L1 prompt card, highlight "four-digit" and "product is 12". L2 choice chips.
- **asked**: L0 tiles 1 1 2 5, `1 × 1 × 2 × 5 = 10`. L1 red ✗, "10, not 12". L2 a 0 tile, "× 0 = 0", crossed out.
- **try1**: pause, `<Countdown seconds={5}>`, prompt and four empty slots.
- **sol1-sets**: L0 header "Biggest digit first". L1 tiles 1–9, only 1, 2, 3, 4, 6 stay lit. L2 row `6 | 1 1 2` ("6 × 2 = 12"). L3 row `4 | 1 1 3`. L4 row `3 | 1 2 2`, with a small crossed-out 4.
  L5 row "2 or 1" crossed out, "no 3 to be found". L6 the three sets framed, "3 sets".
- **sol1-orders**: L0 tiles 1, 1, 2, 6 above four slots. L1 the 2 tries the 4 slots and settles, "4"; the 6 tries the 3 left, "3"; the 1s drop in. L2 `4 × 3 = 12`; the two 1s swap, nothing changes.
  L3 the same `12` beside {1,1,3,4} and {1,2,2,3}, the pair and the two singles marked. L4 `3 × 12 =`, result box EMPTY. L5 `36`, Answer "C 36", chime.
- **sol2**: L0 a "12" block. L1 it splits into 2, 2, 3 above four boxes. L2 an empty box shows a faint 1; the 3 tries the 4 boxes, "4". L3 the two 2s: 4 pictures with both in one box, then 6 pictures with two boxes, `4 + 6 = 10`.
  L4 both 2s on the 3's box: "12", red ✗. L5 `10 − 1 = 9`, `4 × 9 = 36`. L6 nothing new.
- **traps**: cards in line order A, B, D, E (below). L2 stays on B: {1,1,2,2} "two pairs: 6 orders" beside {1,1,2,6} "one pair: 12 orders".
- **variant** / **try2**: `□ × □ × □ × □ = 8`.
- **variant-answer**: L0 row `8 | 1 1 1`, 4. L1 row `4 | 1 1 2`, 12. L2 row `2 | 1 2 2`, 4 (the 1 tries the 4 slots). L3 tiles 3, 5, 6, 7, 9 crossed out; `1 × 1 × 1 × 1 = 1`. L4 `4 + 12 + 4 =`, empty box. L5 `20`, chime.
- **recap**: L0 the three sets, biggest digit on the left. L1 the two singles placed, then the pair. L2 a house number plate (1126 is fine), then `<SignOff text="Happy counting!" />`.

## Traps
- A 24: one of the three sets missed, 2 × 12 (bank note).
- B 30: one set given six orders, 12 + 12 + 6; six is right only for two pairs.
- D 42: no natural slip: not a multiple of 12, and every set makes 12.
- E 48: one set listed twice, 4 × 12. Show {1,1,3,4} and {1,1,4,3} with "same set".

## Not on screen before
- Any digit set or number that works: sol1-sets L2. "3 sets": sol1-sets L6. 36: sol1-orders L5 (its chip is fine).
- A working set for 8: variant-answer L0. 20: variant-answer L5.

## Thumb
Chip "AMC 8 Practice", hook **"Can You List Them All?"**. Figure: four big digit slots with × signs between them, "= 12" at the end, one slot showing "?". No set that works.
