# Builder brief: 2026-12-24-ana-ben-cy-races

Question `amc_practice_amc8_arithmetic_template:c2-140` (AMC 8, level 4), NEAR: no parent scenes reused.
Prompt: In a \(100\) meter race, Ana beats Ben by \(10\) meters. In another \(100\) meter race, Ben beats Cy by \(20\) meters. Each runner runs at the same steady speed in every race. If Ana and Cy race \(100\) meters, by how many meters does Ana beat Cy?
Choices: A 10, B 18, C 19, D 20, E 28.
Answer 28 = E (index 4). Frozen moment: Ana 100, Ben 90, Cy 72. Variant answer 14 (Dee 50, Eli 40, Fay 36).

## Figure (all new)
Straight race lanes with a chequered finish line on the right; runners are coloured discs: Ana green #0cc281, Ben violet #7b61ff, Cy orange.
BEFORE the pause: two SEPARATE cards ("Race 1: Ana, Ben", "Race 2: Ben, Cy"), schematic and off-scale: both tracks have a zigzag break, and both gaps
are drawn at the same width, 0.15 of the lane, labelled 10 m and 20 m (rulers read 20 or 40, asserted in verify.py). Never overlay them, never draw an Ana-Cy gap.
AFTER the pause the lanes are to scale, 0 to 100 m = 1400 px (90 m = 1260 px, 72 m = 1008 px).

## Scenes (lines 0-based)
- intro: two finished race cards and a third card "Ana vs Cy: ?".
- question: L1 card 1 with 10 m; L2 card 2 with 20 m; L3 "steady speed" badge; L4 third card "?"; L5 choices one by one.
- asked: L0 card 1, the 10 m bracket pulses; L1 the third card with "?" bracket (no positions). try1: pause card, 5 s.
- sol1-freeze: L0 three lanes, runners move at true relative speeds and freeze when Ana hits the line; Cy's disc is NOT placed (only a "?" at the lane's start) until sol1-cy L3. L1 labels 100, 90, then Cy's lane glows.
- sol1-cy: L0 inset race 2: 100 and 80. L1 inset tile "Ben 10 → Cy 8". L2 Ben's 90 cut into 9 blocks of 10. L3 Cy's lane gets 9 blocks of 8, end label 72, disc appears at 72. L4 "100 − 72 = ?". L5 reveal 28 with bracket. L6 badge E.
- sol1-why: L0 "10 + 20 = 30" struck out in red. L1 inset: full 100 → gap 20. L2 main lanes: brackets 10 (Ana-Ben) and 18 (Ben-Cy) join into 28.
- sol2: ratio rows. L1 100:90 = 10:9. L2 100:80 = 5:4. L3 highlight Ben's 9 and 5 → 45. L4 rows 50:45 and 45:36, the 45s line up in one column. L5 50 … 36. L6 ×2 → 100 … 72, gap 28. L7 tip card.
- traps: L0 number line, "> 20" shaded, choices 10, 18, 19, 20 outside it. L1 A 10 then D 20 (the two race cards); L2 B 18 on the frozen lanes; L3 C 19: 100 → 90 → 81, gap 19, in red.
- variant / try2: two separate swim-lane cards, same off-scale rule (equal gap widths, zigzag). variant-sol: true-scale pool, 40; tile 10 → 9; 4 blocks of 9 = 36; "50 − 36 = ?"; L4 reveal 14.
- recap: frozen lanes, chain arrows Ana → Ben → Cy; SignOff on L2 "Keep exploring!".

## Must not be on screen early
72 before sol1-cy L3; 28 (outside the choice row) or badge E before sol1-cy L5; 36 in the variant before variant-sol L2; 14 before variant-sol L4.

## Traps
A 10: Ana over Ben. B 18: Cy behind Ben when Ana finishes. D 20: Ben over Cy. (choice_notes.) C 19: no bank note; it is what a 10 m gap twice gives (100 − 81), worded "if". 30 (adding) is not a choice.

## Thumb
Hook "How Far Back?" Figure: finish line, three discs in lanes, labels "10 m" and "20 m" on two separate brackets as in the pre-pause cards, "?" beside Cy. No 28, 72, 30.
