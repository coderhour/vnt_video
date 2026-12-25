# 2026-12-24-two-picks-three-apart (amc_practice_amc8_counting_template:c1-867)
**Answer:** 7, choice D (index 3): three chains, two from each, plus one
**Variant:** 11 (1 to 15, differ by exactly 5): five chains, two from each, plus one
**Parent:** 2026-11-29-dodge-three-in-a-row (NEAR: same dodger idea, other rule). Closest in form: 2026-12-24-pick-till-sure-twenty (chains, then boxes).

**Prompt (verbatim):** Different whole numbers are chosen from \(1\) to \(12\). What is the fewest numbers that must be chosen to be sure that two of them differ by exactly \(3\)?
**Choices:** A \(4\), B \(5\), C \(6\), D \(7\), E \(10\)

References are scene:line, lines counted from 0. Numbers on screen at 48 px or more.
Picked numbers green #0cc281, skipped grey, a forbidden gap red #ef4343, chain links violet #7b61ff.

## Scenes
- intro:0 number tiles 1 to 12 in a row, tag "gap of 3?".
- question: :1 card; :2 "sure" and "exactly 3" highlighted; :3 choices.
- asked: :0 tiles 5 and 8, arrow +3 ✓; 5 and 9, arrow +4 ✗; :1 text. try1:0 pause, countdown 5.
- sol1-dodge: :0 row of 12 tiles; :1 1, 2, 3 green, then 4, 5, 6 grey with +3 arrows; :2 7, 8, 9 green, then 10, 11, 12 grey; :3 counter 6, "still safe".
- sol1-chains: :0 the tiles move into three rows; :1 rows 1-4-7-10, 2-5-8-11, 3-6-9-12 with +3 links; :2 one link pulses; :3 in a row, two tiles green, a third turns red; :4 3 × 2 = 6; :5 6 + 1 =; :6 REVEAL 7, D chip, chime.
- sol2: :0 one empty box with two slots, "+3"; :1 six boxes fill: 1|4, 2|5, 3|6, 7|10, 8|11, 9|12; :2 counter "6 boxes"; :3 seven pick tokens drop, one box holds two; :4 dodger's six from sol1; :5 text.
- traps: one card each (see below); :2 chain 1-4-7-10 with 1 and 7 green, arrow +6; :5 nine arcs over the row.
- variant:0 tiles 1 to 15; :1 "gap of 5". try2:0 pause, countdown 5.
- variant-answer: :0 rows 1-6-11, 2-7-12, 3-8-13, 4-9-14, 5-10-15, the third and fourth with "and so on"; :1 5 rows, 3 in each; :2 both ends of each row green; :3 5 × 2 = 10, 10 + 1 =; :4 REVEAL 11, chime.
- recap: :0 the three chains; :1 "most from each chain, then + 1"; :2 SignOff "Good luck!".

## Traps
- C 6: the most with no gap of three (bank note); one more is needed.
- A 4 = 3 + 1: the three chains as boxes, but two picks in one chain can be six apart.
- B 5 = 4 + 1: one chain's four numbers, plus one; the dodger already has six safe picks.
- E 10 = 9 + 1: the nine pairs that are three apart, plus one; it forces the gap, but isn't the fewest.

## Not on screen early
- The chain rows before sol1-chains:0; the boxes before sol2:0; 7 as an answer before sol1-chains:6 (tile 7 is fine); the variant's rows before variant-answer:0; 11 as an answer before variant-answer:4.

## Thumb
Hook "Can You Dodge It?"; chip "AMC 8 Practice"; twelve plain tiles in one row, tiles 5 and 8 joined by a "+3" arc. No chains, no boxes, no picks colored.
