# Build brief: 2026-12-24-between-third-and-half
Question `amc_practice_amc8_arithmetic_template:c1-199`, AMC 8-style, level 4. Relation NEAR; nearest: 2026-11-30-two-or-thirteen (unrelated problem, only the word overlap; nothing to reuse but the layout style).
Answer **7 (choice D, index 3): 2/5, 3/7, 3/8, 4/9, 4/11, 5/11, 5/12**. Variant answer **6 (1/3, 2/5, 2/7, 3/7, 3/8, 4/9)**.
Prompt (verbatim): How many fractions in lowest terms, with denominator \(12\) or less, are greater than \(\frac{1}{3}\) and less than \(\frac{1}{2}\)?
Choices A to E: 4, 5, 6, 7, 8.
The numbers in `narration.json` are checked by `verify.py`. Numbers appear when spoken, not earlier.
## Look
A horizontal "gap" bar: left post 1/3, right post 1/2, fractions drop into it. The bar is a stage, not a ruler: no ticks, and fractions sit in order found.
Everything is drawn new. Fractions as stacked `\dfrac`, at least 56 px.
## Scenes (line numbers are 1-based)
- intro: the empty gap bar with posts 1/3 and 1/2 and a "?" inside.
- question: bar shrinks to the top; prompt card and choices A 4, B 5, C 6, D 7, E 8. L2 highlight "denominator 12 or less", L3 the two posts.
- asked: L1 pill "lowest terms = no shared factor bigger than 1" (no sample fraction); L2 both posts get a grey "not counted".
- try1: PauseCard, Countdown 5.
- sol1-test: L2 row `2 × top < bottom`, L3 row `3 × top > bottom`; they stay on the left.
- sol1-small: a table, one row per denominator. L1 rows 2, 3, 4 greyed (1/2; 1/3, 2/3; 1/4, 2/4, 3/4). L2 2/5 green, with `2 × 2 = 4`, `3 × 2 = 6`, 4 < 5 < 6. L3 row 6 grey, 2/6 = 1/3 and 3/6 = 1/2. L4 3/7, 3/8 green.
- sol1-big: L1 4/9 green, 3/9 = 1/3 grey. L2 4/10 slides in, flips to 2/5, lands on the 2/5 already there and is struck. L3 4/11, 5/11 green. L4 5/12 green, 4/12 and 6/12 grey. L5 tally of ones and one pair, slot "?". L6 big green 7. L7 choice D tick.
- sol2: new table, one row per top. L1 row `2 × top < bottom < 3 × top`. L2 top 1 (2 to 3, empty), top 2 (4 to 6: 5). L3 top 3 (6 to 9: 7, 8). L4 top 4 (8 to 12: 9, 11; 4/10 struck). L5 top 5 (10 to 15: 11, 12; 13, 14 greyed behind a wall at 12). L6 top 6 (12 to 18) all behind the wall. L7 `1 + 2 + 2 + 2 = 7`. L8 pill "few tops can work".
- traps: one red card per line. E 8: the list plus 4/10 = 2/5. C 6: 4/11 with 5/11 as a dashed "missed" chip. B 5: tops 2, 3, 4 lit, 5/11 and 5/12 dashed. A 4: rows up to 9 lit, rows 11 and 12 behind a curtain.
- variant: gap bar with posts 1/4 and 1/2, chip "denominator 9 or less".
- try2: PauseCard, Countdown 5.
- variant-answer: L1 row `2 × top < bottom < 4 × top`. L2 1/3, 2/5, 2/7 green; 2/6 = 1/3 struck. L3 3/7, 3/8 green; 3/9 = 1/3 struck. L4 4/9 green; top 5 "bottom at least 11" behind a wall at 9. L5 `1 + 2 + 2 + 1 = ?`. L6 big 6.
- recap: L1 card "fix one number, list the other"; L2 card "still simplifies? skip it"; L3 SignOff "See you at the next one!".
## Traps
E 8: counts 4/10 too (bank note). C 6: one eleventh missed. B 5: stops at top 4. A 4: stops at ninths.
## Not before
No fraction inside the gap, no 4/10 and no count before sol1-small. 7 as a count and the tick on D only from sol1-big L6 (denominator 7 may show). Variant list from variant-answer L2, its 6 only on L6.
## Thumb
Chip "AMC 8 Practice". Hook "What Fits Here?" (last word red). Figure: the empty gap bar, posts 1/3 and 1/2, one "?". No fraction inside, no number.
