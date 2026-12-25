# Build brief: 2026-12-24-five-is-largest-prime

AMC 8-style, `amc_practice_amc8_number_theory_template:c1-124`. Answer **14, choice C** (index 2). Variant answer **12**.
NEAR `2026-11-29-three-prime-products` (topic only). Everything below is new drawing. No bank figure, nothing to scale.
Lines are 1-based inside each scene.

Prompt (verbatim): "How many whole numbers from \(2\) to \(100\) have \(5\) as their largest prime factor?"
Choices A-E: 10, 12, 14, 15, 20.

## Colors
The prime 5 = green #0cc281; allowed small primes 2, 3 = blue #3c83f6; a bigger prime (7, 11, ...) = red #ef4343; kept partner = green outline.

## Key visual: the partner board
20 tiles in 4 rows of 5. Each tile: "5 × m" and the product 5m (m = 1..20). Bad partners 7, 11, 13, 17, 19 and 14 turn red and drop back.

## Must not show early
- Before try1 ends: no list of multiples of 5, no 70, no board.
- Before sol1-cross L5: the count 14, a tick on C, any running "left" counter. In sol1-cross L2 label the sixth crossed tile "2 × 7" / 70,
  and before that show partners as 5 × m tiles without pointing at tile 14.
- Before variant-answer L5: 12.

## Scenes
- intro: a green 5 wearing a crown, grey "?" number tiles around it. No numbers.
- question: L1 card + chips both in. L2 mark "2 to 100". L3 mark "largest prime factor". L4 pulse chips.
- asked: L1 factor tree of 60 (2, 2, 3, 5), 5 crowned, tick. L2 35 = 5 × 7, 7 takes the crown, cross. L3 two rules: "at least one 5", "nothing bigger".
- try1: pause card, 5 s, question visible.
- sol1-list: L1 the products 5, 10, 15, ..., 100 fill the tiles. L2 each splits into 5 × m, "20 numbers". L3 a magnifier on the m part.
- sol1-cross: L1 m = 7, 11, 13, 17, 19 red. L2 the tile 5 × (2 × 7) = 70 red. L3 21 and 22 appear off the board edge at 20, struck. L4 "20 − 6". L5 "14 numbers", C ticks.
- sol2: four baskets. L1 bricks 2, 3, 5, limit 20. L2 {1, 2, 4, 8, 16} 5. L3 {3, 6, 12} 3, 24 bounces off. L4 {9, 18} 2, 27 bounces. L5 {5, 10, 15, 20} 4.
  L6 5 + 3 + 2 + 4 = 14. L7 "when to use" pill.
- traps: one card per choice in spoken order E, D, A, B, others dimmed.
- variant: card "2 to 100, largest prime factor 7". No choices. try2: pause over it.
- variant-answer: L1 7 × 14 = 98, 14 partner tiles. L2 7 stays allowed, 11 and 13 red. L3 22 off the edge. L4 14 − 2. L5 "12 numbers".
- recap: L1 "number = prime × partner". L2 a red 7 hiding inside a tile. L3 SignOff "Happy hunting!".

## Traps
- A 10: allowed only one 5, so 25, 50, 75, 100 are lost (L3-L4).
- B 12: dropped 5 and 25 because 5 is their only prime (L5-L6).
- D 15: crossed out 7, 11, 13, 17, 19 but forgot 70 = 5 × 2 × 7 (L2).
- E 20: every multiple of 5 (bank note) (L1).

## Thumb
Hook "5 Wears the Crown". Figure: crowned green 5 above small tiles 2 and 3, and a red 7 kept outside a rope. No 14, 70 or 20.
