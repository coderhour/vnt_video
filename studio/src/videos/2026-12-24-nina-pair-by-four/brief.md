# Build brief: 2026-12-24-nina-pair-by-four

AMC 8-style, `amc_practice_amc8_counting_template:c1-007` (Level 4). Answer **4/9** (choice C, index 2; 20 of 45 pairs).
Variant (same question, 1 to 8) answer **1/2** (14 of 28 pairs). TWIN of `2026-12-14-pairs-product-six`: its number strip,
pair chips, equation rows and trap cards carry over. Line numbers are 1-based within a scene.

Prompt (verbatim on the card): "Nina picks two different whole numbers at random from \(1\) to \(10\), with every pair equally likely. What is the probability that their product is a multiple of \(4\)?"
Choices: A \(\frac{2}{9}\), B \(\frac{17}{45}\), C \(\frac{4}{9}\), D \(\frac{5}{9}\), E \(\frac{7}{9}\) (draw with `\dfrac`).

## Rules
- No lengths in this video, so no scale issue. All ten tiles are the same size and evenly spaced.
- Before the pause: no color by "how many twos", no good or bad pair marked, no "2 × 2".
- 45 (as a total) not before sol1-total L2. 17 as a count not before sol1-big L4 (the choice chip 17/45 is fine).
- 20 not before sol1-answer L1; 4/9 highlighted only on sol1-answer L2. Variant: 28, 6, 8 pairs, 14, 1/2 only in variant-answer.
- Shown == said. Math at least 48 px. One equation per row, never chained. Traps red #ef4343, correct green #21c45d.
- "Two badge" = small purple #7b61ff dot, one per factor of two: 2, 6, 10 get one; 4 gets two; 8 gets three; odd tiles none.

## Scenes
- intro (parent intro, no name bubble): strip 1 to 10 big; two blank "?" tiles, × between, "÷ 4 ?" tag. Name tag "Nina".
- question: strip shrinks to the top, prompt card and choice row in by L2; highlight phrases on L2, L3; chips pulse L4, L5.
- asked: L1 row "8, 20: 4 divides them evenly". L2 parent's same-tile-twice ✗. L3 `{3, 4} = {4, 3}` "same pair" (don't show the product).
- try1: PauseCard + 5 s countdown, question and choices visible.
- sol1-total: exactly the parent's sol1-total (10 and 9 slots, 90, ÷ 2, 45 pill parks top right).
- sol1-big: L1 `4 = 2 × 2`. L2 badges pop on tiles 4 (two) and 8 (three). L3 lines fan from 4 to its nine partners, then from 8;
  row `9 + 9 = 18` may show with 18 only ("nine" and "nine" are spoken as 'so can the eight'). L4 the 4-8 link blinks twice, row `18 − 1 = 17`.
- sol1-small: L1 tiles 4 and 8 grey out, one badge on each of 2, 6, 10. L2 links 2-6, 2-10, 6-10, pill "3 more". L3 odd tiles tagged "no twos". L4 `2 × 5 = 10` red ✗.
- sol1-answer: L1 `17 + 3 = 20`, then 20/45, both ÷ 5. L2 big 4/9, chip C green ✓ (chime at the end of the line). The one strong beat.
- sol2 (parent's sol2 without the overlap: these two bad piles never overlap): L2 two piles "no twos" and "just one two".
  L3 pile 1: tiles 1 3 5 7 9, `5 × 4 ÷ 2 = 10`. L4 pile 2: grid 5 odd rows × columns 2, 6, 10, `5 × 3 = 15`.
  L5 `10 + 15 = 25`, `45 − 25 = 20`, "same answer". L6 "when to use it" chip.
- traps: L1-L2 card B (then `2 × 6 = 12` with one badge on each tile). L3 card A. L4 card D. L5-L6 card E, then `3 × 2 = 6` "even, not a multiple of 4".
- variant / try2: strip 1 to 8, question only, no choices. variant-answer: L1 `8 × 7 ÷ 2 = 28`; L2 tiles 1 3 5 7, `4 × 3 ÷ 2 = 6`;
  L3 4 × 2 grid = 8; L4 `6 + 8 = 14` bad, 14 good; L5 big 1/2.
- recap: L1 two mini pairs: one tile bringing both badges; two tiles bringing one each. L2 "all − bad = good". L3 SignOff "Until next time!".

## Traps (one line each)
A 2/9 = 10/45, only both-odd pairs (bank). B 17/45 = only pairs with a 4 or an 8. D 5/9 = the 25 failing pairs (bank).
E 7/9 = 35/45, only both-odd pairs removed (bank).

## Thumb
Hook "Does 4 Go In?" (last words red). Figure: two face-down "?" tiles with × between and a "÷ 4" tag; no badges, no real pair, no fraction.
Not the parent's figure (a highlighted 6 with fan lines): a highlighted 4 or 8 with a fan would draw trap B.

## As built (differences from the plan above)
- sol1-big: row `4 = 2 × 2` stays; badges sit above the tiles; fans are violet (from 4) and green (from 8, the 4-8 link drawn a second time); 4-8 blinks red; rows `9 + 9 = 18`, `18 − 1 = 17`.
- sol1-small L3 odd tiles get a red ring plus "odd = no twos"; L4 lifts tiles 2 and 5 with `2 × 5 = 10` ✗.
- sol2: two separate red piles; pile 2 grid is transposed (columns = odd 1 3 5 7 9, rows = 2, 6, 10); L5 rows `10 + 15 = 25`, `45 − 25 = 20` replace the piles.
- traps: card order B, A, D, E; E shows `7/9`, "only odd pairs removed" (struck), `3 × 2 = 6`, no 35/45.
- variant-answer: grid rows = odd 1 3 5 7, columns = 2, 6. Recap L1 uses tiles 4 / 2 + 6 with dots.
- sol2 L5 line reworded for TTS ("bad pairs" -> "bad ones", heard as "pears"); verify.py phrase updated to match.
- review: `asked` shows card, choices and strip above the three facts; try1 shows the strip; bad-pair grid cells are red ✗; trap ideas sit beside the choice pill, E has no second 7/9; sol1-total shows (3,4), (4,3).
