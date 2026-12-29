# Build brief: 2026-12-24-nineteen-neighbor-products
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-059`, Level 4. Answer **2660, choice C (index 2)**. Variant answer **400**.
Prompt (verbatim): What is \(1 \times 2 + 2 \times 3 + 3 \times 4 + \cdots + 19 \times 20\)?
Choices: A 1330, B 2470, C 2660, D 2870, E 3080.
Relation NEAR. `2026-12-21-ninety-nine-products` has the same kind of sum but asks for a remainder (its recap states this formula); don't copy its blocks.
Line numbers are 1-based per scene. No figure in the bank, nothing to scale before the pause.

## Rules
- Not on screen: 2660 marked right before sol1 L10; tripling before sol1 L3; 19×20×21 before sol1 L8; 400 or 1200 before variant-answer L4 / L3.
- Digits >= 48 px, every `=` true, multiplication as `\times`. Two-neighbor products blue, three-neighbor products violet, survivor / correct green, traps red.
- Numbers named in a line are on screen in that line.

## Scenes
**intro** The sum row over a small calculator; dots stretch the row off both sides.
**question** Card with the sum + dimmed choices from L1. L2 terms 1-3. L3 last term. L4 A, B, C. L5 D, E.
**asked** L1 link the two neighbors in each product; first numbers 1 … 19 count up. L2 chip "19 products", goal "exact total".
**try1** PauseCard with sum + choices, Countdown 5.
**sol1** Table, 4 rows, columns fill in turn: product | total so far | × 3 | as a product.
- L1 products 2, 6, 12, 20 (1×2, 2×3, 3×4, 4×5). L2 totals 2, 8, 20, 40. L3 column × 3: 6, 24, 60, 120.
- L4 last column 1×2×3, 2×3×4, 3×4×5, 4×5×6, row by row. L5 in a row, "last product" blue + "next number" violet.
- L6 row 4: 4×5 and 6 light up. L7 new row: 19×20, next number 21. L8 "3 × total = 19×20×21".
- L9 21 ÷ 3 = 7, 19×20 = 380, 380×7 = empty frame. L10 reveal 2660 + badge C (strong beat, chime).
**sol2**
- L1 "why?" card. L2 number strip 2, 3, 4, 5: 3 and 4 blue, 2 and 5 ringed, bracket "3 apart".
- L3 a 3 by 4 dot array (12 dots): 5 copies, 2 of them fade, 3 stay. L4 3×4×5 − 2×3×4 = 60 − 24 = 36 and 3 × 12 = 36.
- L5 the ringed strip slides back to (0, 1, 2, 3): 0 and 3 ringed, 3 × (1×2) = 1×2×3 − 0; then runs along up to (18, 19, 20, 21).
- L6 ladder rows: 3 × (1×2) = 1×2×3; 3 × (2×3) = 2×3×4 − 1×2×3; 3 × (3×4) = 3×4×5 − 2×3×4; ⋮; last row 19×20×21 − 18×19×20.
- L7 pairs strike together, one by one. L8 19×20×21 green, ÷ 3 = 2660, tick. L9 chip "neighbors multiplied".
**traps** One red card per choice.
- L1 A: 19×20×21 ÷ 6, the 6 crossed out, 3 beside it. L2 E: an extra term 20×21 = 420 stuck on the end, 2660 + 420 = 3080.
- L3 B: 1×1 + 2×2 + ⋯ + 19×19 = 2470. L4 dot array 3 by 3 plus one more column of 3. L5 1 + 2 + ⋯ + 19 = (19×20) ÷ 2 = 190, 2470 + 190 = 2660.
- L6 D: same row with 20×20 added = 2870.
**variant** L1 5×6 + 6×7 + 7×8, L2 + ⋯ + 10×11 = ?. **try2** same card, Countdown 5.
**variant-answer** L1 10×11×12 = 1320 (green). L2 first ladder row 5×6×7 − 4×5×6, −4×5×6 = −120 stays green, 5×6×7 is struck with the next row.
 L3 1320 − 120 = 1200, ÷ 3. L4 reveal 400, chime.
**recap** L1 3 × (3×4) = 3×4×5 − 2×3×4. L2 mini ladder with the ends left, "÷ 3". L3 SignOff "See you at the next one!".

## Traps in one line each
A divided by 6; E one product too far; B squares to 19 instead of neighbors; D squares to 20.

## Thumb
Hook "No Adding Machine?" with 1×2 + 2×3 + ⋯ + 19×20 and a big "?". No triple products, no 2660, no choices.

## As built
- Composition is new (the parent is a fractions video): one `sol1` table scene (4 rows + a new 19×20 row, then a calculation card with the empty frame), no intro dots off both sides.
- asked: neighbor pairs (1 2, 2 3, 3 4, ⋯, 19 20) with arcs; sol2 L5: strips 0-3, 1-4, 2-5, ⋮, 18-21 stacked; the ladder's last two rows (18×19, 19×20) appear with the cancel line, pairs strike one by one, "the rows between cancel too" beside the ⋮, then 3 × total = 19×20×21.
- traps B: 3×4 = 3×3 + 3 shown with a 4×3 dot array; variant-answer L2 uses a second row (6×7×8 − 5×6×7) as the partner that cancels 5×6×7.
- Pause cards: sum + choices on top, ring at y 600–610. Thumb: "No Adding Machine?" with the sum stacked and "= ?".
