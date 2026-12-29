# 2026-12-24-papaya-as-apart (amc_practice_amc8_counting_template:c1-238)
**Answer:** 12, choice B (index 1). **Variant answer:** 120 (BANDANA, no two A's touching)

**Prompt (verbatim):** How many arrangements of the letters in the word PAPAYA have no two A's next to each other?
**Choices:** A \(6\), B \(12\), C \(18\), D \(24\), E \(60\)

**Parent (TWIN):** 2026-12-14-notebook-os-apart (NOTEBOOK, no two O's). Reuse its letter tiles, gap arrows, waiting tray and spot strip.
Lines are scene:line, counted from 0. A tiles purple #7b61ff, P and Y neutral, good gaps green #0cc281, errors red. Nothing is to scale.
Letter tiles are rounded squares and choice chips are pills "(B) 12": the word contains A's, so never show a lone choice letter.

## Not on screen before
- 3 rows: sol1-letters:2. 4 gaps: sol1-gaps:1. 4 ways: sol1-gaps:4. 12 (except the choices row): sol1-total:1. 120: variant-answer:6.
- Before the pause: no gap arrows and no spot numbers.

## Scenes
- intro:0 the six tiles P A P A Y A; the A's lean away from each other.
- question:1 prompt card; :2 highlight "no two A's next to each other"; :3 choices.
- asked:0 groups A A A, P P, Y; :1 PAPAYA in order with a tick, and one failing row A A P P Y A with its AA in red. try1 pause card.
- sol1-letters (parent sol1-letters, new letters):0 the A's lift into the tray; :1 P P Y, the P's swap, same row; :2 Y P P, P Y P, P P Y: 3.
- sol1-gaps (parent sol1-gaps, 3 letters and 4 arrows):0 row P P Y; :1 2 inner arrows, 2 end arrows, 2 + 2 = 4; :2 A's drop into three gaps; two A's in one
  gap bounce back; :3 a good row, its A's lift out; :4 the one dark arrow steps through the four gaps, counter to 4.
- sol1-total (parent sol1-total):0 cards "3 letter rows" x "4 gap choices"; :1 reveal 12, badge B.
- sol2 (new):0 strip of spots 1 to 6; :1 pattern A _ A _ A takes 5, one spare spot (dashed); :2 spare at the end: 1 3 5, at the front: 2 4 6;
  :3 spare in the first space: 1 4 6, in the second: 1 3 6; :4 the four strips stacked; :5 Y steps through the 3 open spots, 4 x 3 = 12, tick; :6 tip card.
- traps, one red card per wrong choice (E, D, C, A):0 60; :1 P and P painted two colours, 6 x 4 = 24; :2 only 2 arrows lit, 3 x 6 = 18;
  :3 strips 1 3 5 and 2 4 6; :4 2 x 3 = 6, then strip 1 4 6 with "2 letters between".
- variant:0 tiles B A N D A N A; :1 the question. try2 pause.
- variant-answer:0 B N D N, 4 x 3 x 2 x 1 = 24; :1 the N's swap, 24 / 2 = 12; :2 five arrows, 3 + 2 = 5; :3 two dark arrows, 5 x 4 = 20; :4 the dark arrows swap,
  same pair, 20 / 2 = 10; :5 12 x 10 = ?; :6 reveal 120.
- recap:0 row P P Y with arrows; :1 the end arrows pulse; :2 SignOff "Bye for now!".

## Traps
- A 6: only the strictly alternating sets 1 3 5 and 2 4 6 (ours, no bank note).
- C 18: two of the four gaps, 3 x 6 (bank note).
- D 24: the P's treated as different, 6 x 4 (bank note).
- E 60: the rule forgotten, all arrangements (bank note).

**Thumb:** chip "AMC 8 Practice", hook "No AA Allowed?" (last word red); tiles A A P P Y A with a red mark on the touching pair. No arrows, no 12.

## As built (differences from the plan above)
- Scenes `sol1-letters` ids as in narration.json; `sol2` is one scene with a main 6-spot strip (cells A / ? / dashed spare) and four stacked mini strips; all 4 sets listed as they are spoken, then Y steps through the 3 open spots of set 1 on the main strip (4 x 3 = 12).
- sol1-gaps: the A's go into gaps 1, 2, 3 (row compacts to P A P A Y A); in line 4 the dark (empty) arrow starts at gap 0 and steps through all four gaps with a "n way(s)" counter.
- traps D: PAPAYA shown twice with its P's painted green / amber and swapped, "Same row, counted twice!", no equation; A: strips 1 3 5, 2 4 6, then 1 4 6 "also good".
- variant-answer: N's painted green / amber until "look the same"; chips "12 rows", "10 choices" stay as the results.
- Thumb: tiles A A P / P Y A, red box and ✗ on the touching A A, hook "No AA / Allowed?".
