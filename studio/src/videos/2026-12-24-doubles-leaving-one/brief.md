# 2026-12-24-doubles-leaving-one (amc_practice_amc8_arithmetic_template:c1-910, Level 4)
**Answer:** 34, choice C (index 2). **Variant** (1, 3, 9, 27, ... first 50, remainder 1 by 13): 17.
**Parent:** none; nearest by wording 2026-11-16-remainder-7-vs-6 (NEAR, different problem). All scenes are new. Relatives with the same 1, 2, 4 cycle by 7: 2026-12-24-doubling-from-two, 2026-10-30-powers-of-two-remainder (they ADD the powers; here we COUNT).

**Prompt (verbatim):** Consider the list \(1, 2, 4, 8, 16, \ldots\), where each number is double the one before. How many of the first \(100\) numbers leave a remainder of \(1\) when divided by \(7\)?
**Choices:** A 32, B 33, C 34, D 35, E 50

Colours: remainder 1 = green #0cc281 ("winner"), remainders 2 and 4 = violet #7b61ff, traps red #ef4343. No bank figure. Lines are scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.

## Not on screen early
- Before sol1: the list 1, 2, 4, 8, 16, ... with no remainders under it (asked:0 may show 16 = 2 x 7 + 2 only), no groups of three, no green tiles.
- 34 as the count or a lit C: sol1-count:4 (on :3 "33 + 1 = ?"). Never a fully drawn row of 100 places before that: use "...".
- Variant: remainders only from variant-answer:0; 17 only at :4 (on :3 "16 + 1 = ?").

## Scenes
- intro:0 tiles 1, 2, 4, 8, 16 grow by doubling, a "/ 7" stamp waits.
- question: :0 name; :1 the tiles; :2 "x2" arrows; :3 "first 100", "remainder 1" marked; :4 choices light in turn, none green.
- asked: :0 16 dots as two rows of 7 and 2 loose; :1 goal pill "how many leave 1?".
- sol1: a two-row strip, number over remainder. :0 "100th = 2 x 2 x ... x 2" running off the card; :1 1, 2, 4 under 1, 2, 4; :2 8 = 7 + 1, tile green; :3 16 -> 2, 32 = 28 + 4 -> 4; :4 row 1 2 4 1 2 4; :5 a number bar (sevens + leftover) and its double; :6 wheel 1 -> 2 -> 4 -> 1, "8 = 7 + 1".
- sol1-count: :0 places 1 to 100 in brackets of three, "33 x 3 = 99"; :1 first tile of each bracket green; :2 place 100 on its own, green; :3 "33 + 1 = ?"; :4 REVEAL 34, badge C, chime.
- sol2: number line of places. :0 "winner = leaves 1"; :1 x2 x2 x2 = x8, 8 = 7 + 1; :2 bar 8n = 7n + n, the 7n part slides away; :3 dots 1, 4, 7, ... green; :4 the two between: 2 and 4; :5 1 to 100, "99 places = 33 hops of 3"; :6 "1 + 33 = 34"; :7 "When?" card.
- traps: :0 B, brackets full, place 100 greyed; :1 A, 32 x 3 = 96, places 97 and 100 green after it; :2 D, place 103 beyond the red end mark at 100; :3 E, "half" crossed out, one tile in three green.
- variant: :0 tiles 1, 3, 9, 27, "x3"; :1 "first 50", "/ 13 leaves 1". No choices.
- variant-answer: :0 remainders 1, 3, 9; :1 27 = 2 x 13 + 1; :2 "16 x 3 = 48", 2 left; :3 last two 1 and 3, "16 + 1 = ?"; :4 REVEAL 17, chime.
- recap: :0 the wheel 1, 2, 4; :1 brackets and the last tile green; :2 SignOff "Keep doubling!".

## Traps
- B 33 (bank note): full groups only. A 32: too few, groups to place 96, winners at 97 and 100 missed. D 35: needs place 103. E 50: "half the numbers".

**Thumb:** chip "AMC 8 Practice", hook "Who leaves one?", figure: tiles 1, 2, 4, 8, 16 with x2 arrows and a "/ 7" stamp. No remainders, no groups, no 34.
