# 2026-12-24-five-flips-triple-run (amc_practice_amc8_counting_template:c1-911)
**Answer:** 1/2, choice D (index 3). **Variant** (six flips): 19/32.
**Parent:** 2026-10-30-no-three-in-a-row (TWIN)

**Prompt (verbatim):** A fair coin is flipped \(5\) times. What is the probability that the same side comes up at least \(3\) times in a row somewhere?
**Choices:** A \(\frac{1}{4}\), B \(\frac{3}{8}\), C \(\frac{7}{16}\), D \(\frac{1}{2}\), E \(\frac{5}{8}\)

The parent asks for NO streak of 3 in eight flips; here we want a streak of 3+ in five flips, so the "good" outcomes swap sides.
Heads amber, tails blue, single green, double violet (as in the parent).

## Scenes (scene:line, lines from 0)
- intro:0 five face-down coins flip in, only H H ? ? ? land; "Streak of 3?" (parent Intro, 5 coins). No result, no fraction.
- question: parent Question; choices above. :0 five coins; :1 "at least 3 in a row"; :2 name line.
- asked: parent Asked with 5 coins, ticks and crosses swapped. :0 H or T; :1 2×2×2×2×2 = 32; :2 THHHT ✓ box flips 2–4, then HTTTH ✓;
  :3 THHHH ✓ and HHHHH ✓; :4 P = outcomes we want / 32.
- try1:0 pause card, question + choices, countdown 5.
- streaks (parent Streaks): :0 pill "Count the opposite: no streak longer than 2", coins HHTHH; :1 box the first HH; :2 boxes 2, 1, 2;
  :3 blocks 2+1+2 = 5; :4 coins gone, blocks + first side; :5 refill, sides take turns; :6 outcomes = 2 × block patterns.
- blocks (parent BlocksScene, 3 rows, total 5 units): :1 no doubles 1; :2 1 double, 4 blocks, cycle 4 places: 4; :3 2 doubles + 1 single, 3 blocks,
  cycle the single: 3; :4 1+4+3 = 8, 8×2 = 16; :5 32 − 16 = 16, 16/32; :6 REVEAL 1/2, D, chime.
- starts (new): five numbered coin slots, one row per start, streak boxed, count at right.
  :1 6 slots needed for two triples (3+3 = 6 > 5); :2 row 1 [S S S ? ?], 2×2×2 = 8; :3 row 2 [other, S S S, ?]; :4 2×2 = 4;
  :5 row 3 [?, other, S S S], 2×2 = 4; :6 8+4+4 = 16, 16/32 = 1/2 ✓ same answer.
- traps (parent Traps cards): :0 A, first three flips match, 8/32; :1 example HTTTH, streak starts at flip 2;
  :2 B 12/32, row 3 of `starts` crossed out; :3 C 14/32, HHHHH and TTTTT crossed out; :4 E 20/32; :5 HTHTH, 3 heads, longest streak 1.
- variant:0 six coin slots; :1 question. try2:0 pause.
- variant-answer (parent BlocksScene, 4 rows, total 6 units): :1 1 and 5; :2 2 doubles + 2 singles, 4 blocks, 4×3÷2 = 6 (label "÷ 2: each pair is counted twice");
  :3 1, then 1+5+6+1 = 13, 13×2 = 26; :4 2^6 = 64, 64 − 26 = 38; :5 38/64; :6 REVEAL 19/32.
- recap:0 all − opposite; :1 HHTHH cut into blocks; :2 sign-off.

## Traps
- A 1/4: only the first three flips match (8/32); misses streaks that start later.
- B 3/8: 12/32, misses the 4 outcomes whose streak starts at flip 3.
- C 7/16: 14/32, forgets HHHHH and TTTTT.
- E 5/8: 20/32, one side exactly three times in any order (10 × 2).

## Not on screen early
- 16, 16/32 as "wanted" and 1/2 before blocks:5–6 (blocks:4 shows 16 only as the UNWANTED count). 38/64 before variant-answer:5, 19/32 before :6.
- Thumb: hook "Same side again?", coins H H H? with the third still spinning, no fraction.
