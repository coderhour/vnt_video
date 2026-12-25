# Builder brief: 2026-12-25-boys-72-girls-81-mean

Question `amc_practice_amc10_algebra_template:c2-017` (AMC 10, level 4)
Prompt: A class has fewer than 50 students and has more girls than boys. On a test, the boys' mean score was 72 and the girls' mean score was 81. The mean score of the whole class was a whole number. Every student took the test, and the class has at least one boy. How many different pairs (number of boys, number of girls) are possible?
Choices: A 11, B 20, **C 31** (correct), D 40, E 62. `verify.py` brute-forces every number below, incl. the variant (13).
Core trick: weighted mean of two groups is a whole number -> each possible mean gives a smallest boys:girls pack; count the packs under the size limit.
Line refs = `scene[i]`, 0-based. Hook pattern: **real-world setup** (a class test).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

Title + thumb pairs considered:
1. **"Boys 72, Girls 81: How Many Classes? | AMC 10 Mean Problem" + "Think It's 20?"** (chosen)
2. "Boys 72, Girls 81: How Many Classes? | AMC 10 Mean Problem" + "Tip the Scale"
3. "The Class Mean Is Whole. Who's in It? | AMC 10 Averages" + "72 or 81?"
4. "Shrink the Pack, Count the Classes | AMC 10 Mean Problem" + "Think It's 20?"
5. "More Girls Than Boys, but How Many? | AMC 10 Averages" + "Find the Balance"
Chosen over #2 because the thumb names a real wrong choice (B, the packs-of-nine trap), which gives a reason to click; "Tip the Scale" only describes the picture.

## Global rules
- Before `sol1-where[1]`: never show 76.5. Before `sol1-where[3]`: no 77, 78, 79 or 80 singled out; the number line labels only 72 and 81 (plain ticks between them are fine).
- `intro` to `try1`: the class mean is a "?" chip floating ABOVE the middle of the line, with no pointer to a tick. The seesaw plank and fulcrum first appear in `sol1-where`.
- Before `sol1-77[3]`: no 4 : 5. Never show 31 as a total, or highlight C, before `sol1-answer[1]`. The choices row itself is neutral.
- `variant` and `try2`: show only 70 and 76 on the line; no 73, 74, 75, no packs.
- Move the fulcrum in discrete steps from one whole number to the next. No sliding readout of the mean.
- "Pair" = (boys, girls), always boys first. "Pack" = the smallest group with that mean.
- 72 and 81 are group MEANS, not every student's score: label them "boys' mean" and "girls' mean". Each disc stands for one student drawn at the group's mean.
- Colours: boys secondary `#7b61ff`, girls primary `#0cc281`; fulcrum and text `#333333`; traps `#ef4343`; answer `#21c45d`. Also letter the discs B and G, so colour isn't the only cue.
- Maths in KaTeX, `\dfrac`, digits ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards. Chime at the END of the answer lines only.

## Figure: balance on a number line (one helper in every scene)
- Full size: X(v) = 240 + 160(v − 72), so 72 → 240, 77 → 1040, 78 → 1200, 79 → 1360, 80 → 1520, 81 → 1680, middle 76.5 → 960. Plank y = 470, ticks and labels under it at y ≈ 530, fulcrum = triangle with its tip at (X(mean), 480), drawn behind the labels. The mean's label goes in a chip on the fulcrum.
- Discs: diameter 60, stacked upward from the plank in columns of at most 4 (two columns centred on X(72) or X(81), 34 px either side). Most discs needed: 8 girls = 2 columns × 4, top at y ≈ 220.
- Gap brackets ABOVE the plank would hit the discs, so draw them at y = 610: 72 → mean in purple ("5 below"), mean → 81 in green ("4 above"). Equation row at y ≈ 720, pack / count row at y ≈ 810.
- Always level when the pack is right. Tilt the plank (4° at most) only where stated.
- Compact size (question, asked, try1, variant, try2): same drawing scaled to 800 px wide on the left (x 80–880), card on the right (x 940–1860).
- Variant: X(v) = 240 + 240(v − 70): 70 → 240, 73 → 960, 74 → 1200, 75 → 1440, 76 → 1680.

## Scenes
- **intro**: frame 0 = number line with "boys' mean 72" and "girls' mean 81" flags. [0] pulse each flag on its number. [1] "class mean ?" chip and a class silhouette of B and G discs with "? boys, ? girls".
- **question**: compact figure left; full question card + choices row A–E on the right from the scene's first frame. [0] name line, no wordmark. [1] sweep "fewer than 50", "more girls than boys", "at least one boy". [2] sweep 72 and 81. [3] sweep "whole number". [4] sweep "(number of boys, number of girls)".
- **asked**: [0] blank pairs "(?, ?)", "(?, ?)", "…" with the tag "how many?". [1] three rule chips landing on their words: "b + g < 50", "g > b", "class mean = whole number" (plus a small "b ≥ 1").
- **try1**: pause card, question and figure still visible.
- **sol1-where**: full-size figure. [0] B disc at 72, G disc at 81. [1] fulcrum at the middle, chip "76.5", "1 boy, 1 girl". [2] second G drops on; an arrow pulls right; the part of the line right of 76.5 tints green; open circle at 81 with "needs 0 boys" crossed out. [3] ticks 77, 78, 79, 80 light one by one on their words; four empty case cards appear.
- **sol1-77**: [0] fulcrum at 77, brackets "5 below", "4 above". [1] sums label "total below = total above". [2] row "5b = 4g". [3] 4 B discs (counter 5, 10, 15, 20), then 5 G discs (4, 8, …, 20), plank levels; rows "4 × 5 = 20", "5 × 4 = 20". [4] pack card "4 boys + 5 girls = 9"; two and three copies of the pack slide in as whole blocks: (4, 5), (8, 10), (12, 15). Note "4 and 5 share no factor". [5] list 9, 18, 27, 36, 45 on their words, with 54 greyed and struck; case card 77 → "5 pairs".
- **sol1-78**: [0] fulcrum at 78, "6 below", "3 above", row "6b = 3g". [1] row "g = 2b"; 1 B and 2 G, "6 = 3 + 3"; pack "1 boy + 2 girls = 3". [2] list "3, 6, 9, …, 48" as 16 small cells, "48 ÷ 3 = 16"; case card 78 → "16 pairs".
- **sol1-rest**: [0] fulcrum at 79, "7b = 2g", 2 B and 7 G, "2 × 7 = 14", "7 × 2 = 14". [1] "2 + 7 = 9", case card 79 → "5 pairs". [2] fulcrum at 80, "8b = 1g", 1 B and 8 G, "1 × 8 = 8", "8 × 1 = 8". [3] "1 + 8 = 9", case card 80 → "5 pairs".
- **sol1-answer**: four case cards in a row with their packs. [0] highlight the four different means. [1] "5 + 16 + 5 + 5 = 31", badge C, chime at the end.
- **sol2-share**: no seesaw; bars instead. [0] a row of equal bars, all at height 72 (use 2 boys and 4 girls: mean 78). [1] each G bar gets a "+9" cap; the caps (4 × 9 = 36) melt and refill all six bars evenly, +6 each. [2] row "class mean = 72 + \dfrac{9g}{N}", with "g = girls, N = class size"; highlight the fraction, "must be whole".
- **sol2-sizes**: three-row table filled as she speaks (class size | possible girls | ways). [0] row 1 "not a multiple of 3", example N = 10: "9g/10". [1] "10 must divide g, but g < 10": 0 ways. [2] example N = 12: "\dfrac{9g}{12} = \dfrac{3g}{4}", so "g = 4, 8, 12". [3] 12 seats in three blocks of 4: 4 crossed ("not more than half"), 12 crossed ("no boys"), 8 ticked. [4] row 2 "multiple of 3, not 9": "g = \tfrac{2}{3} of N", 1 way. [5] example N = 18 with "\dfrac{9g}{18} = \dfrac{g}{2}", so g goes in twos: 18 seats in nine blocks of 2. [6] half mark at 4.5 blocks; blocks 5, 6, 7, 8 light, 9 crossed "no boys"; "g = 10, 12, 14, 16"; row 3, 4 ways.
- **sol2-count**: [0] strip 3, 6, …, 48 (16 cells); 9, 18, 27, 36, 45 turn green ("5"), the rest stay purple ("11"). [1] "11 × 1 + 5 × 4 = 11 + 20 = 31". [2] two pills: "few means → balance", "sort by size → share".
- **traps** (one card at a time; the choices row stays on top and marks the choice in red):
  [0] B: "4 cases × 5 = 20", packs 4+5, 3+6, 2+7, 1+8, all 9. [1] "3 : 6 = 1 : 2" shrinks; the missed class (1, 2) with "mean 78 ✓"; "5 → 16 pairs". [2] A: the strip from sol2-count with only the 11 purple cells kept; the 5 green ones faded with "+20 missing". [3] E: "31 × 2 = 62"; example (4, 5) mean 77 next to (5, 4) mean 76; the flipped pair is struck, "more boys". [4] D: "means 73 to 80 = 8", "8 × 5 = 40", tags "no girls rule" + "all packs of 9".
- **variant**: compact figure with 70 and 76, card with the full variant text: "Fewer than 30 students, at least one boy, more girls than boys. Boys' mean 70, girls' mean 76, class mean a whole number. How many pairs (boys, girls)?"
- **try2**: pause card, card and figure visible.
- **variant-sol**: [0] fulcrum 73, "3 below, 3 above, so b = g", struck out; 74 and 75 light up. [1] "4b = 2g", pack 1 + 2 = 3, "3, 6, …, 27: 9". [2] "5b = 1g", pack 1 + 5 = 6, "6, 12, 18, 24: 4". [3] "9 + 4 = 13", answer badge, chime at the end.
- **recap**: full-size figure, level at 78 with 1 B and 2 G. [0] glow the fulcrum. [1] three chips "find the means → shrink the packs → count what fits". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think It's **20**?" (96 px, "20" in red). Figure on the right, big: a plank on a fulcrum, purple B discs over "72" and more green G discs over "81", with "?" on the fulcrum. Draw 2 B and 3 G so no real pack is shown, and no scale ticks. No 31, no choices.
