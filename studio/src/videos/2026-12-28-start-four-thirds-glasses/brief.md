# Build brief: 2026-12-28-start-four-thirds-glasses

Question `amc_practice_amc10_algebra_template:c4-090` (AMC 10, level 5). Answer **C = 3** (index 2). Variant (first term 7/5) answer **5/2**.
Parent: `2026-12-01-three-seven-forty-three` (first term 3, answer 1/2). Same rule and the same telescoping idea.
What differs: the start is a FRACTION, 4/3, so the pours are 3/4, 9/13, 81/133 of a glass and fill several glasses, not half of one. The parent's
single glass, halfway line, zoom on 1/1806 and unit-fraction splitting tree do not belong here. Solution 1 (rounded terms), solution 2 (extras and flips),
all trap stories and the variant are new. Reuse only the parent's question card and sum layout.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px
(`\dfrac`, never inline `\frac`), badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each
reveal line. `caption_digits: true`. The bank has no figure.

Prompt (verbatim): "A sequence has \(a_1 = \frac{4}{3}\) and \(a_{n+1} = a_n^2 - a_n + 1\) for every \(n \ge 1\). What is the value of the infinite sum
\(\frac{1}{a_1} + \frac{1}{a_2} + \frac{1}{a_3} + \cdots\)?"
Choices: A \(1\), B \(2\), C \(3\), D \(4\), E \(6\).

## Figure A: the row of SIX glasses (intro, question, solution 1, traps)
Always six glasses (the largest choice), so the count never hints. Inside of each is a true rectangle 140 wide x 300 high (300 px = 1 glass), gap 40:
left edges x = 440, 620, 800, 980, 1160, 1340 (last right edge 1480); bottom y = 820, top y = 520. Sum rows go above, y 130 to 470.
Pours fill glass 1, spill into glass 2, and so on; each pour has its own tint of #0cc281. Total height poured (px, all glasses laid end to end):
225 | 432.7 | 615.4 | 761.4 | 856.2 | 894.4 | 899.9. So:
- pour 1 (3/4): glass 1 to 225. Pour 2 (9/13): 75 finishes glass 1, 132.7 in glass 2. Pour 3 (81/133): 167.3 finishes glass 2, 15.4 in glass 3.
- pour 4: glass 3 to 161.4. Pour 5: to 256.2. Pour 6: to 294.4. Pour 7: to 299.9. Glasses 4, 5, 6 stay empty for good.
In small copies scale the whole group evenly.

## Figure B: the juice bar (solution 2, variant answer)
Horizontal bar, 400 px = 1 glass, left end x = 360 (= 0), y 600 to 700. Ends of the juice: 3 at x 1560, 9/4 at 1260, 81/52 at 983, next at 739.
Each pour is the piece cut off the RIGHT end: 300 px (3/4), 276.9 px (9/13), 243.6 px (81/133). Flips are labelled under the cut points, pours above the pieces.
Variant bar: same scale, start 5/2 at x 1360, next flip 25/14 at x 1074, cut piece 285.7 px (5/7).

## Not on screen too early
- Nothing beyond pour 3 before sol1-pour L4. No mark, number or glow on the third glass before sol1-level L5; no tick on C before then.
- The words "extra" and "flip", and 1/3, not before sol2-peel. Figure B not before sol2-peel L3.
- 2/5 not before variant-answer L0; 5/2 not before L1 (labelled "juice at the start"); the Answer badge only at L4.

## Scenes
- **intro**: six empty glasses from frame 0. L0 pour 1 with label 3/4, pour 2 with label 9/13, then the stream drips with "+ ...". L1 pill "How many glasses?".
- **question**: full card up by ~8 s, glasses small below. L0 marks a_1 = 4/3. L1 marks the rule. L2 marks the sum. L3 name line, nothing new. L4 chips lit as read.
- **asked**: L0 `(4/3)^2 = 16/9`. L1 `16/9 - 12/9 + 9/9 = 13/9`. L2 `169/81 - 117/81 + 81/81 = 133/81`. L3 each term turns over:
  `4/3 -> 3/4`, `13/9 -> 9/13`, `133/81 -> 81/133`; goal pill "exact total".
- **try1**: pause, card and chips.
- **sol1-pour**: L0 glasses empty. L1 pours 1 and 2, row `3/4 + 9/13 = 39/52 + 36/52 = 75/52` (approx 1.44). L2 pour 3, `total approx 2.05`.
  L3 table row of terms `a_4 approx 2.05`, `a_5 approx 3.17`, `a_6 approx 7.85` with `about 2, 3, 8`. L4 pours 4, 5, 6 land in turn, readout of the
  total `2.54 -> 2.85 -> 2.98` stepping, never sliding.
- **sol1-level**: L0 `a_7 approx 55`, pour `1/55`, zoom lens on the top of the juice. L1 `a_8 approx 2952`, pour `1/2952`.
  L2 `a > 3: a^2 - a + 1 > 2a`, with why: `a^2 > 3a`, so `a^2 - a + 1 > 2a + 1`. L3 pieces, each under half the last, then a red cross on 4 and 6.
  L4 1 and 2 crossed ("already past 2"), no tick yet. L5 Answer `3`, chip C green, third glass glows. L6 card "looks like 3 is not a proof".
- **sol2-peel**: three columns: term, extra (term - 1), flip (1 over the extra). L0 the "+ 1" of the rule is marked. L1 `4/3 - 1 = 1/3`.
  L2 `13/9 - 1 = 4/9`, `133/81 - 1 = 52/81`. L3 flips `3, 9/4, 81/52`, then figure B. L4 `3 - 9/4 = 12/4 - 9/4 = 3/4`, matched with pour 1.
  L5 `9/4 - 81/52 = 117/52 - 81/52 = 36/52 = 9/13`, matched with pour 2. L6 the pieces slide off the bar into glasses.
- **sol2-why**: one row per line. L0 `extra = a - 1`. L1 `(a^2 - a + 1) - 1 = a^2 - a`. L2 `= a(a - 1)`, labels "term" and "old extra".
  L3 `1/(a-1) - 1/(a(a-1))`. L4 `= a/(a(a-1)) - 1/(a(a-1)) = (a-1)/(a(a-1)) = 1/a`, strike BOTH `a - 1`. L5 `drop = pour`, a question mark at the left end of the bar.
  L6 `next term - a = (a-1)^2 > 0`, so every term is at least 4/3; `next extra >= 4/3 x old extra`. L7 extras grow (1/3, 4/9, 52/81, ...), flips shrink to 0.
  L8 bar empties, Answer `exactly 3`. L9 chip "subtract 1 and it factors? telescope".
- **traps**: L0 card A. L1 card B, glasses with three pours. L2 card D. L3 on card D: 1 is struck next to `total`, kept next to `term`. L4 card E. L5 pours 1, 2, 3 side by side as bars, 225, 207.7, 182.7 px.
- **variant**: question card with `a_1 = 7/5`. **try2**: pause.
- **variant-answer**: L0 `7/5 - 1 = 2/5`. L1 flip `5/2`, variant bar. L2 `7/5 x 2/5 = 14/25`. L3 `5/2 - 25/14 = 35/14 - 25/14 = 10/14 = 5/7`. L4 Answer `5/2`.
- **recap**: L0 `1/a_n = 1/(a_n - 1) - 1/(a_{n+1} - 1)`, labels "this flip", "next flip". L1 `(3 - 9/4) + (9/4 - 81/52) + (81/52 - ...) + ... = 3`,
  strike every cancelled term. L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 1: start 2 gives `1/(2 - 1) = 1` · B 2: three pours are about 2.05, rounded · D 4: `3 + 1` · E 6: `8 x 3/4 = 6`.

## Thumb
Chip "AMC 10 Practice", hook **"How Many Glasses?"** ("Glasses?" red). Figure: the six glasses with pours 1 and 2 only, labelled 3/4 and 9/13, a jug and "+ ...".
No third pour, no number on a glass, no choice row.
Title / thumb pairs considered: (1) "Start at 4/3, Add the Flips Forever" / How Many Glasses? (2) "3/4 + 9/13 + 81/133... Forever?" / How Many Glasses?
(3) "Can You Add 3/4 + 9/13 + 81/133 + ⋯ Forever?" / Where Does It Stop? (4) "The Pours That Barely Shrink" / How Full? (5) "Square It, Subtract It, Add 1" / Then Sum Them.
Picked (2): the numbers themselves are the puzzle and it reads in under 40 characters; (1) uses "flips", a word that only makes sense after watching.

## Built (as shipped)
Scenes ended up differently from the plan above: the juice bar sits at y 620-690 (BY=620, bar height 70) with flip labels under it; sol2-peel is a three-column table (term, extra, flip) over the bar;
asked/pause cards show the question, choices and the six glasses small (asked is two columns: question card, choices and glasses left, working right); question card and choices appear in the intro by 8 s.
Trap A card shows 1/2 + 1/3 + 1/7 + 1/43 + ... = 1 (first term 2). Lens (x10) on the third glass in sol1-level. No poster.jpg (Thumb exported).
