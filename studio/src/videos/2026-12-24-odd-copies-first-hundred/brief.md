# 2026-12-24-odd-copies-first-hundred (amc_practice_amc8_arithmetic_template:c1-915)
**Answer:** 1330, choice C (index 2). **Variant** (2, 2, 4, 4, 4, 4, …, first 30): 220.
**Nearest:** 2026-11-29-list-adds-its-place (NEAR, a different list; only stock lines reused).

**Prompt (verbatim):** In the list \(1, 3, 3, 3, 5, 5, 5, 5, 5, \ldots\), each odd number \(k\) appears \(k\) times in a row. What is the sum of the first \(100\) numbers in the list?
**Choices:** A 969, B 1000, C 1330, D 1771, E 2000

Each odd number has its own color; a group = a row of k tiles.

## Scenes (scene:line, lines from 0)
- intro:0 tiles 1, 3, 3, 3, 5, … sliding in, "first 100: sum = ?".
- question: :0 card + choices; :1 group 1, 3, 5; :2 mark "k appears k times"; :3 mark "sum of the first 100"; :4 chips pulse.
- asked: :0 seven 7s, nine 9s, "…" (don't show the last group); :1 "100 numbers, repeats count". try1:0 pause, countdown 5.
- sol1-where (dot square growing in L-shaped layers): :1 1, 4, 9, 16; :2 layer 1, 3, 5, 7 around two sides; :3 2 × 2, 3 × 3;
  :4 10 × 10 = 100, tenth layer labelled 19.
- sol1-squares: :0 3 × 3 = 9, 5 × 5 = 25, "k × k"; :1 1² + 3² + … + 19²; :2 1 + 9 + 25 + 49 + 81 = 165; :3 121, 169, 225, 289, 361;
  :4 sum 1165, then 165 + 1165 = ?; :5 REVEAL 1330, C, chime.
- sol2 (number line of the odds 1–19 with 10 marked, arcs join pairs): :1 7 and 13, 3 away, 49 and 169; :2 218 = 200 + 2 × 9;
  :3 7² = 100 − 60 + 9, 13² = 100 + 60 + 9, the 60s struck; :4 five arcs (9, 11), (7, 13), (5, 15), (3, 17), (1, 19), 5 × 200 = 1000;
  :5 2 × 165 = 330; :6 1000 + 330 = 1330 ✓; :7 when to use.
- traps: :0 A 1330 − 361 (group 19 missing); :1–2 B 100 × 10, big groups are longer; :3 D 1330 + 441 (group 21 added); :4 E 100 × 19 = 1900 < 2000.
- variant:0 two 2s, four 4s, six 6s; :1 first 30. try2:0 pause.
- variant-answer: :0 2, 6, 12, 20, 30; :1 4, 16, 36, 64, 100; :2 20, 56, 120, then 120 + 100 = ?; :3 REVEAL 220.
- recap:0 k copies of k = k²; :1 how many groups fit, add the squares; :2 sign-off.

## Traps
- A 969: only nine groups (stops after the 17s, 81 numbers).
- B 1000: average value 10 for all 100 numbers (bank note).
- D 1771: eleven groups (the 21s added, 121 numbers).
- E 2000: more than one hundred 19s (1900), so impossible.

## Not on screen early
- "19", "10 groups" and squares before sol1-where; 1330 before sol1-squares:5; 220 before variant-answer:3.

## Thumb
Chip "AMC 8 Practice", hook "What's the Total?", colored tile rows 1 / 3 3 3 / 5 5 5 5 5 / … No dot square (it gives the key idea), no sum.

## As built
- sol1-where: :0 "group sizes" tiles 1 3 5 7; :1 running sums 1+3=4, 4+5=9, 9+7=16; :2 layer 4 pulses, layer 5 = "next square"; :3 outlines 2×2, 3×3; :4 10×10 grid, `100 = 10 × 10`, "10 groups fit", "10th odd number = 19".
- sol1-squares: :0 tiles 3 3 3 / 5 5 5 5 5 with k × k = k²; :1–:4 a four-row ledger; the sum 1330 (C) shows only in :5.
- sol2: arcs carry the distance labels 1, 3, 5, 7, 9; the 60s are struck (red bars) at "cancel"; arcs and the 9 = 3² chip end with their lines.
- traps: A/D = bar of group widths (19s missing, 21s extra), B = bar chart of how often each value appears (average above 10), E = 100 × 19 = 1900 < 2000.
- Voice: one line reworded ("Those five squares add up to …").
- After review: intro line shortened (three 3s, five 5s; under 8 s); sol1-where:0 shows the list and "100th number = ?"; trap B stays lit through its second line.
