# Brief: 2026-12-24-exactly-three-standing

Answer **10, choice C (index 2)**. Variant answer **15**. NEAR parent `2026-12-21-standing-dominoes-apart` (2×10 board, another rule).
Prompt (verbatim): "The \(2 \times 7\) board shown is covered with \(1 \times 2\) dominoes, with no gaps or overlaps. How many coverings use exactly \(3\) standing (vertical) dominoes?"
Choices A–E: 5, 6, 10, 20, 21.
Lines are 0-based within each scene. `caption_digits` on; keep all maths and meaning. Show each number when its line says it, not before.
Look: the parent's board helpers. Standing domino green `#0cc281`, lying domino violet `#7b61ff`, block = two stacked lying dominoes with a soft outline.
Board 2 rows × 7 columns, all squares equal (a grid, no lengths, so nothing needs drawing off-scale). S = standing, B = block below.

## Not on screen before
- Blocks: before `sol1-blocks` 1. The five-slot line: before `sol1-count` 2. 20 as a product: `sol1-count` 4 (it's only a choice before).
- 10 as a result and the green chip C: before `sol1-count` 7. Variant: no block before `variant-answer` 0, 30 at line 2, 15 only at line 4.

## Scenes
- intro 0: empty 2×7 board; three green dominoes hover above it and never land; "?" beside them.
- question 0–3: board + prompt card; 1 highlight 2×7 and 1×2; 2 highlight "exactly 3 standing"; 3 choice row.
- asked 0: reuse the parent's scene (one S in a column, one lying domino). 1: counter "standing: 3" with a lock; others tagged "flat".
- try1: pause card, countdown 5, board + prompt + choices.
- sol1-blocks 0–3: the parent's scene on 7 columns. Line 2 example: B S S B S (2+1+1+2+1 = 7). Line 3: legend S = 1 column, B = 2 columns.
- sol1-count 0: S S S over columns, `7 − 3 = 4`. 1: the four free columns become 2 blocks. 2: five equal slots in a row, chips S S S B B above.
  3: two slots light violet, the other three fill green. 4: `5 × 4 = 20`. 5: blocks swap places in one picture, tag "same covering".
  6: `20 ÷ 2` with no result. 7: `= 10`, choice C green, chime at line end.
- sol2 0: two blocks. 1: three amber gap markers. 2: three S chips waiting. 3: S S S hops through the 3 gaps, row `3 together → 3`.
  4: a pair in one gap, a single in another, `3 × 2 = 6`. 5: S B S B S, `1`. 6: `3 + 6 + 1 = 10`, check.
  7: all ten coverings as small thumbnails in a 5×2 grid: SSSBB SSBSB SSBBS SBSSB SBSBS SBBSS BSSSB BSSBS BSBSS BBSSS.
- traps: red cards, see below. - variant 0–1, try2: empty 2×8 board, counter "standing: 4"; no working.
- variant-answer 0: `8 − 4 = 4` columns, 2 blocks. 1: six slots, S S S S B B. 2: `6 × 5 = 30`. 3: `30 ÷ 2`. 4: `15`, green, chime.
- recap 0: a five-slot line with two violet slots. 1: SignOff "Happy stacking!".

## Traps
- E 21 (0): every covering of the 2×7 board (bank note). - D 20 (1): 5 × 4, not halved.
- A 5 (2): just the number of spots. - B 6 (3): coverings with FIVE standing: one block among six pieces.

## Thumb
Chip "AMC 8 Practice". Hook "How Many Ways?" ("Ways?" red). Figure: empty 2×7 board, three green dominoes standing above it. No blocks, no 10.
