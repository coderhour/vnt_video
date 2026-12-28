# Build brief: 2026-12-28-thirds-sevenths-forty-thirds

Question `amc_practice_amc10_mock_test_template:c2-002` (level 4). Answer **C = 1/2** (index 2). Variant (a₁ = 5) answer **1/4**.
Parent (IDENTICAL problem, other choices): `2026-12-01-three-seven-forty-three`. Start from its Composition.tsx; change what is listed below.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px
(`\dfrac`), badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
The bank has no figure. `caption_digits: true`.

Prompt (verbatim): "The sequence starts with \(a_1=3\) and continues with \(a_{n+1}=a_n^2-a_n+1\) for \(n\ge1\). What is the sum of the reciprocals of all the terms, \(\dfrac{1}{a_1}+\dfrac{1}{a_2}+\dfrac{1}{a_3}+\cdots\)?"
Choices: A \(\frac13\), B \(\frac{10}{21}\), C \(\frac12\), D \(\frac23\), E \(1\).

## What differs from the parent (check for leftovers)
- Choices: the parent had A 1/3, B 1/2, C 2/3, D 3/4, E 1. The right one is now **C**, 2/3 is now **D**, 10/21 is new (**B**), 3/4 is gone.
- Badge / level: 4, not 5. Line changes: question L4, sol1-gap L7, sol2-why L0 ("counting number"), recap L2 and L3 (sign-off "Keep exploring!").
- traps: 5 lines, not 7: new card B, no 3/4 card, no "stop short of the top" line, no "less than half of one over three" line. So every line index after L0 moves.
- Variant starts at 5 (5, 21, 421; 1/4), not at 4 (4, 13, 157; 1/3). Chapter names say "five".

## Figure A: the glass (intro, solution 1, traps, thumb)
Inside is a true rectangle x 1180-1480, bottom y 820 (0), top y 220 (1 full glass): 600 px per unit, all layers to scale. Labels left of the layer with a leader line.
- 1/3 = 200 px (820 -> 620); 1/7 = 85.7 px (620 -> 534.3); 1/43 = 13.95 px (534.3 -> 520.3); 1/1807 = 0.33 px (lens only).
- Halfway line: dashed, y 520. Gaps to it: 100 px = 1/6; 14.3 px = 1/42; 0.33 px = 1/1806 (zoom lens, about x60, r 110 at (1640, 420)).

## Figure B: the splitting staircase (solution 2, variant answer)
Rows go down and to the right (y 300, 430, 560). Each row: start box -> KEEP (green) + LEFTOVER (purple); the leftover starts the next row.
1/2 -> 1/3 + 1/6; 1/6 -> 1/7 + 1/42; 1/42 -> 1/43 + 1/1806. Variant: 1/4 -> 1/5 + 1/20; 1/20 -> 1/21 + 1/420.

## Not on screen too early
- The halfway line and any 1/2 (except in the choice row): not before sol1-pour L4. No ticks on the glass before that.
- 1/2 as the answer, or a tick on C: not before sol1-gap L8 (L7 shows `total -> ?`).
- The general split `1/n = 1/(n+1) + 1/(n(n+1))`: not before sol2-why L2 (finished at L3).
- 1/4: not before variant-answer L1 (as the START box only); as the answer not before L4. No 21 or 421 on the variant card.

## Scenes
- **intro**: empty glass from frame 0. L0 pours land with labels 1/3, 1/7, 1/43. L1 the stream keeps dripping, pill "How full?".
- **question**: glass shrinks right, full card by ~8 s. L0 mark a₁ = 3. L1 mark the rule. L2 mark the sum. L3 name line, card stays. L4 choices light up as read.
- **asked**: L0 `3² - 3 + 1 = 7`. L1 `7² - 7 + 1 = 43`; 3, 7, 43 link to the pour labels. L2 pill "exact total of infinitely many fractions".
- **sol1-pour**: rows left (x <= 1100), glass right. L0 glass empties. L1 `total = 1/3`. L2 `1/3 + 1/7 = 7/21 + 3/21 = 10/21`.
  L3 `10/21 + 1/43 = 430/903 + 21/903 = 451/903`. L4 dashed halfway line draws in, label 1/2.
- **sol1-gap**: gap brackets on the glass, gap table on the left. L0 `1/2 - 1/3 = 3/6 - 2/6 = 1/6`. L1 `1/2 - 10/21 = 21/42 - 20/42 = 1/42`.
  L2 `1/2 - 451/903 = 903/1806 - 902/1806 = 1/1806`, lens. L3 `6 = 7 - 1`, `42 = 43 - 1`. L4 `gap = 1/(next term - 1)`.
  L5 `43² - 43 + 1 = 1849 - 43 + 1 = 1807`, so `1806 = 1807 - 1`. L6 brackets shrink 1/6 -> 1/42 -> 1/1806 -> 0.
  L7 the level closes in on the dashed line in the lens; never draw it touching or crossing. L8 Answer 1/2, chip C glows. L9 card "pattern, not yet a proof".
- **sol2-split**: figure B. L0 title "fractions with 1 on top". L1, L2, L3 one split each. L4 sweep the kept 3, 7, 43, label "our sequence!".
- **sol2-why**: staircase dimmed left, rows from x 1000. L0 `n = 1, 2, 3, ...`. L1 `1/n - 1/(n+1)`. L2 `= ((n+1) - n)/(n(n+1)) = 1/(n(n+1))`.
  L3 `1/n = 1/(n+1) + 1/(n(n+1))`. L4 `a = n + 1`, `n = a - 1`. L5 `(a-1) x a = a² - a`. L6 `a² - a + 1` beside the rule, check mark.
  L7 `pours + leftover = 1/2`. L8 leftovers shrink to 0, Answer 1/2. L9 "pick this when a leftover keeps its shape".
- **traps**: red cards left, small glass with the halfway line right. L0 card A, only the 1/3 layer. L1 card B, two layers, gap bracket 1/42 above them.
  L2 card D `1/3 + 1/6 + 1/12 + ... = 2/3`. L3 card E, glass top marked 1, level far below.
  L4 "every total < 1/2"; 2/3 and 1 crossed out together.
- **variant**: card `a₁ = 5`, same rule, the sum `= ?`. **try2**: the same card.
- **variant-answer**: L0 `5² - 5 + 1 = 21`, `21² - 21 + 1 = 421`. L1 start box 1/4, `4 = 5 - 1`. L2 `1/4 = 1/5 + 1/20`, `20 = 21 - 1`.
  L3 `1/20 = 1/21 + 1/420`. L4 leftovers shrink to 0, Answer 1/4.
- **recap**: L0 `1/a_n = 1/(a_n - 1) - 1/(a_{n+1} - 1)`, labels "leftover before" and "leftover after".
  L1 `(1/2 - 1/6) + (1/6 - 1/42) + (1/42 - 1/1806) + ...`; strike EVERY cancelled pair and leave the last -1/1806 unstruck (it cancels with the dots); label "telescoping sum".
  L2 `sum = 1/(a₁ - 1)` with "for this rule" and the two results: start 3 -> 1/2, start 5 -> 1/4. L3 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 1/3: only the first pour · B 10/21: only the first two pours, 1/42 short · D 2/3: pours that halve each time · E 1: a full glass.

## Thumb
Chip "AMC 10 Practice", hook **"Pour It Forever?"** ("Forever?" red). Figure: the glass with layers labelled 1/3, 1/7, 1/43 and a stream still pouring.
No halfway line, no 1/2, no 1807. Title: "1/3 + 1/7 + 1/43 + ⋯ = ? | AMC 10 Infinite Series" (no shared word).

## As built (differences from the plan above)
- sol1-gap: the three working rows (1/2 - 1/3 ...) leave at L3 (the gap values stay beside the glass); the later rows end at L6; the lens level stops short of the dashed line (never touches).
- traps: glass half-line drawn from L0; layer 1/7 pours at B, the 1/43 layer with the final wall card; Choice C glows on the last card.
- recap L2: sum = 1/(a1 - 1) with the two results (start 3 -> 1/2, start 5 -> 1/4) beside it.
- All reveals keyed to words.json (wf/sq helpers throw when a phrase is missing). KaTeX rows are 56 px.
- Before the pause (intro, question, asked) the pours are drawn 1.2x too tall (`OFF`), marked "not to scale": to scale, the glass stops at half = the answer. The real scale starts when the glass is empty in sol1-pour.
- intro: the question card and choices come in during the last 26 frames (up by frame 240). asked: the sum and the choices stay on screen.
- sol2-why: the left column runs the same steps with n = 6 (1/6 = 1/7 + 1/42, next a = 43) instead of the dimmed staircase.
- variant-answer: the leftovers don't shrink (unreadable); "leftover -> 0" is written beside the last one.
