# Review: 2026-12-28-equal-steps-to-100-lists

Own answer before opening the scenes: lengths 4, 5, 8, 10 give 8 + 9 + 2 + 1 = 20 = C. Variant (sum 40): 3 + 3 = 6. Both match; verify.py passes.

1. MUST intro / question: the card came at frame 299 and the choices only after 23 s (limit: frame 240). Fix: card and all choices enter at the second intro line, highlighted as they are read.
2. MUST asked / try1: no choices or figure (asked), no figure (try1). Fix: add them.
3. MUST timing: many results appeared by line fraction, before their word (middle 20, first + last, 200, step 10 starts at 0, the ÷3 and ÷7 verdicts). Fix: key each one to words.json.
4. MUST sol1-pairs: `n × (first + last) = 200` touched the caption. Fix: move the lower rows up.
5. MUST count4: the "½ step" labels sat outside 24 and 26, not between them and 25; the axis stopped short of its end ticks; labels 44 px. Fix: brackets 24–25 and 25–26, new axis.
6. MUST red lines ended in a KaTeX ×, which reads as "times" (`first = −2 ×`). Fix: `−2 < 1`, `35 > 25`, `36 > 20`, `45 > 40`, `14 > 10`.
7. MUST sol2-table: `n top + T step`, T never explained; the pill was off centre; the n = 5 count was up for about 1 s. Fix: worked n = 6 example, centred pill, n = 5 card stays until the rule is spoken.
8. MUST recap: the last line touched the card border. Fix: taller card.
9. MUST text under 48 px (tally header, labels, small dots, table rows). Fix: 48 px or more.
10. NICE sol1-total: found counts went back to "?", and "=?" stayed next to "= 20". Fix: counts stay, the sum builds and "?" becomes 20.
11. NICE count4 / count8 / count10: "first + last" had no "where from". Fix: show `n × (first + last) = 200` first.
12. NICE count5 / trap D: the strike on 0 missed the digit. Fix: rotate about the centre.
13. NICE variant card: half empty. Fix: a reminder of the rules.
14. NICE intro: "row = one term" sat on the equation. Fix: beside the rows.

## Fixed
1. done: card and choices complete by frame 196.
2. done: choices and dot rows in both scenes.
3. done: reveals keyed to words.json; a missing phrase throws.
4. done: both formulas clear of the caption.
5. done: brackets 24–25 and 25–26, labels 48 px or more.
6. done: all five lines end in the inequality.
7. done: n = 6 example, centred pill, n = 5 count up for over 2 s.
8. done.
9. done: own text 48 px or more (choice chips come from lib/ui).
10. done.
11. done.
12. done.
13. done.
14. done.

No narration change. Duration 6:33 (11,780 frames).
