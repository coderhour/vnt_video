# Build brief: 2026-12-24-bottoms-up-to-ten
Question `amc_practice_amc8_mock_test_template:c2-575`, AMC 8-style, level 4. Relation NEAR; nearest: 2026-11-16-unit-fractions-sixth (different problem; nothing to reuse).
Answer **31 (choice B, index 1): 1, 2, 2, 4, 2, 6, 4, 6, 4 for denominators 2 to 10**. Variant answer **40 (10, 4, 12, 6, 8 for denominators 11 to 15)**.
Prompt (verbatim): How many different fractions \(\frac{a}{b}\) in lowest terms have whole numbers \(a\) and \(b\) with \(1 \le a < b \le 10\)?
Choices A to E: 27, 31, 36, 45, 55.
The numbers in `narration.json` are checked by `verify.py`. Numbers appear when spoken, not earlier.
## Look
One staircase of tiles: a row per bottom (2 to 10), a tile per smaller top (1 to 9 tiles). Kept tiles turn green, tiles that simplify turn grey with a strike. Everything is drawn new.
Tiles at least 64 px, digits at least 40 px. On screen "bottom" and "top" labels; the prompt card keeps a/b.
## Scenes (line numbers are 1-based)
- intro: a fraction frame with an empty top and an empty bottom; tag "bottom up to 10", tag "below 1". No staircase.
- question: prompt card and choices A 27, B 31, C 36, D 45, E 55. L2 a/b. L3 the three conditions light up one by one.
- asked: L1 0 and 1 posts, bottoms chip "2 to 10". L2 5/8 with "in", 6/8 with "out".
- try1: PauseCard, Countdown 5.
- sol1-start: the staircase rows appear as spoken. L2 pill "no repeats". L3 row 2: 1; row 3: 1, 2; row 4: 1, 3 (2 struck). L4 row 5: 1, 2, 3, 4, tag "prime". L5 row 6: 2, 3, 4 struck, 1 and 5 green. L6 row 7: six green, tag "prime".
- sol1-rest: L1 row 8: 1, 3, 5, 7. L2 row 9: 3 and 6 struck, six left. L3 row 10: 1, 3, 7, 9. L4 count column 1, 2, 2, 4, 2 and `= 11`. L5 6, 4, 6, 4 and `= 20`, then `11 + 20 = ?`. L6 big 31. L7 choice B tick.
- sol2: the same staircase, all tiles white. L2 row lengths 1, 2, ... 9. L3 `1 + 2 + … + 9 = 45`. L4 rows 2, 3, 5, 7 flash "prime, nothing to cross out". L5 strike 2 | 2, 3, 4 | 2, 4, 6. L6 strike 3, 6 | 2, 4, 5, 6, 8. L7 `1 + 3 + 3 + 2 + 5 = 14`, then `45 − 14 = 31`. L8 pill.
- traps: D 45: full staircase, 2/4 = 1/2 called out. E 55: staircase plus one extra tile per row, starting from a new row 1 (1/1), 10/10 called out; `1 + 2 + … + 10 = 55`. C 36: rows 2 to 9, no strikes; `1 + 2 + … + 8 = 36`. A 27: rows 2 to 9 with strikes, row 10 dashed "forgot these 4".
- variant: card "bottom 11 to 15, top smaller, lowest terms".
- try2: PauseCard, Countdown 5.
- variant-answer: L1 rows 11 and 13 all green (10, 12). L2 row 12: 1, 5, 7, 11. L3 row 14: 1, 3, 5, 9, 11, 13. L4 row 15: strike 3, 6, 9, 12, then 5, 10; `14 − 6 = 8` may show. L5 `10 + 4 + 12 + 6 + 8 = ?`. L6 big 40.
- recap: L1 mini staircase; L2 row 7 all green; L3 SignOff "Keep that pencil moving!".
## Traps
D 45: keeps repeats. E 55: 1 + ... + 10, top may equal bottom. C 36: 1 + ... + 8. A 27: stops at bottom 9 (31 − 4).
## Not before
The staircase, row counts and strikes not before sol1-start. 31 and the tick on B only from sol1-rest L6. 40 only on variant-answer L6.
## Thumb
Chip "AMC 8 Practice". Hook "Who Stays, Who Goes?" (last word red). Figure: loose tiles 1/2, 2/4, 5/10, 3/10 around a "?", none marked right or wrong. No total.
