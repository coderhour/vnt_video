# 2026-12-24-three-numbers-by-three (amc_practice_amc8_mock_test_template:c2-664)
**Answer:** 5/14, choice C (index 2). **Variant** (numbers 1 to 7): 13/35.
**Parent:** 2026-11-19-cards-sum-multiple-3 (TWIN: same problem, other choices, so C and not D). Sibling: 2026-12-24-nine-cards-by-three (choice E trap lines).

**Prompt (verbatim):** Three different numbers are chosen at random from \(1, 2, 3, \ldots, 9\). What is the probability that their sum is a multiple of \(3\)?
**Choices:** A \(\frac{2}{7}\), B \(\frac{9}{28}\), C \(\frac{5}{14}\), D \(\frac{3}{7}\), E \(\frac{1}{2}\)

The prompt has plain numbers, no cards and no box: use the verbatim prompt on every question and pause card. asked:0 puts the numbers on cards, so the parent's card
lines and visuals work from there on. CHOICE_TEX = 2/7, 9/28, 5/14, 3/7, 1/2; glow index 2. Off-scale rule: N/A (no measurable figure).
Colours from sol1-groups:1 on: remainder 0 green, 1 violet, 2 amber. Before that everything is neutral.

## Scenes (scene:line, lines from 0)
- intro:0 the numbers 1 to 9 as plain round tiles in a row; three lift as "?" tiles on "three numbers"; chip "÷ 3 ?" on "divide their sum".
- question: prompt card and choices from :0. :1 highlight "three different numbers"; :2 highlight "multiple of 3", chips sweep.
- question also moves tiles 2, 4, 9 out to a tray; asked and both pause cards keep the question, the choices (try1) and the tiles / cards on screen.
- asked: :0 (new) each round tile turns into a card (parent's card row), three lift out; :1 and :2 = parent asked:0 and :1.
- try1:0 pause, 5 s, this prompt and these choices.
- sol1-total, sol1-groups: parent, unchanged (word for word). Results are held into the next line for 2 s (504, the 0, 1, 2 row); groups:2 keeps the three remainder labels as a colour key.
- sol1-count: parent, :0 to :3 unchanged; :4 REVEAL 5/14 with badge C (parent has D), chime at line end.
- sol2: parent, unchanged (tree with first card 4; 2/8 × 1/7 = 2/56, 6/8 × 3/7 = 18/56, 20/56 = 5/14).
- Code base: Composition.tsx and parts.tsx come from the sibling 2026-12-24-nine-cards-by-three (words.json cues); PCard `m` morphs a round tile (0) into a card (1).
- Spoken results carry over as small lines: "84 sets in all", "all from one group: 3 sets", "35 sets in all", "one from each group: 12 sets".
- traps (parent card layout):
  :0 A 2/7: 2/7 of 84 = 24 sets needed. :1 the box "one from each group: 27 sets" lights, 27 > 24, A crossed out.
  :2 and :3 B 9/28: parent traps:2 and :3, unchanged (same letter).
  :4 and :5 D 3/7: parent traps:6 and :7, letter D instead of E.
  :6 E 1/2 (reworded for the voice: "so the chances are equal"): two equal halves "works", "doesn't"; :7 the bar redrawn as 30 against 54.
  (The parent's choice A 1/28 and choice C 1/3 cards are not used: drop them.)
- variant: :0 seven neutral cards, 1 to 7; :1 question card. try2:0 pause, 5 s.
- variant-answer (parent layout, new numbers): :0 7 × 6 × 5 over 6 = 35; :1 groups 3, 6 / 1, 4, 7 / 2, 5; :2 2 × 3 × 2 = 12;
  :3 the groups 3, 6 and 2, 5 tagged "only 2", the set 1, 4, 7 lifts as "1 set"; :4 (12 + 1)/35, not added up yet; :5 REVEAL 13/35, chime at line end.
- recap: parent, unchanged; sign-off text "Happy counting!", on "draw three".

## Traps
- A 2/7: would need 24 good sets of 84, but one from each group alone gives 27 (shown to fail, no slip claimed).
- B 9/28: counts only the 27 one-from-each sets, forgets the 3 all-one-group sets.
- D 3/7: the last step of solution 2 alone, true only when the first two cards come from different groups.
- E 1/2: "it works or it doesn't" as fifty-fifty; really 30 sets against 54.

## Not on screen early
- Group colours and remainders before sol1-groups:1; 27 before sol1-count:1; 30 and 30/84 before sol1-count:2; 5/14 outside the choice row, and any badge on C, before sol1-count:4.
- Variant groups before variant-answer:1; the number 13 and 13/35 before variant-answer:5.

## Thumb
Hook "Divides Evenly?"; chip "AMC 8 Practice"; nine neutral round tiles 1 to 9, three lifted as "? + ? + ?". No remainder colours, no fraction, no cards (the parent and sibling thumbs use cards).
