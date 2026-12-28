# Build brief: 2026-12-28-double-scores-a-point

Question `amc_practice_amc10_mock_test_template:c1-657` (AMC 10, level 4). Answer **C = 20** (index 2). Variant (n = 1 to 255, f(n) = 5) answer **28**.
Parent: `2026-11-30-binary-score-function`. Same nodes, arrows, path strip, group cards and digit tiles.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A function \(f\) on the positive integers has \(f(1) = 0\), \(f(2n) = f(n) + 1\) and \(f(2n + 1) = f(n)\) for every positive integer \(n\). For how many integers \(n\) with \(1 \le n \le 63\) is \(f(n) = 2\)?"
Choices: A \(10\), B \(15\), C \(20\), D \(21\), E \(35\).

## What differs from the parent (check for leftovers)
- f(1) = **0** (was 1). Odd step is **+0** (was -1): no "lose", "loss" or "balanced" anywhere. Steps are S = scoring (green) and Q = quiet (purple); parent letters were W / L.
- Range is **1 to 63** (was below 256): at most **5** steps, at most **6** binary digits. Target score is **2** (was 1).
- Groups are 2, 3, 4, 5 steps with 1, 3, 6, 10 (parent 0, 2, 4, 6 steps with 1, 2, 6, 20). No middle-of-Pascal picture.
- Score chips on the 22 path are **0, 1, 1, 1, 2** (parent 1, 2, 1, 0, 1).
- All five trap stories and the variant are new. Sign-off is "Happy solving!".

## Core objects
- Number node: circle r = 54, white, 4 px `#333` border, number ~56 px. Score chip: small pill under the node, 48 px.
- S step: green `#0cc281` arrow, chip "×2  +1 point". Q step: purple `#7b61ff` arrow, chip "×2+1  +0". Never red for Q (red = traps).
- S / Q letter tiles 90x90. Binary digit tiles 100x120: leading 1 grey, later 0 green, later 1 purple.

## Not on screen too early
- Question card up by L1 of question, choices on L4 (the choice row is the only place 20 may show before the reveal).
- Group counts 1, 3, 6, 10 fill only as said in sol1-count; cards are empty in sol1-rule L4.
- Sum 20 and the tick on C: not before the word "twenty" on sol1-count L6 (until then `1 + 3 + 6 + 10 = ?`). Never write 5 x 4 = 20 on L5: go straight to `\dfrac{5\times4}{2}=10`.
- No binary digits before sol2. 28 as an answer not before variant-answer L5 (28 the number is fine on sol1-count L3).

## Scenes
- **intro**: node 1 at (960, 300), chip 0; green arrow to node 2 (720, 560), purple arrow to node 3 (1200, 560); chips under 2 and 3 are "?".
  L0 the green arrow pulses with "+1 point", then the purple one with "+0". L1 text at the right: `1 \le n \le 63`, `f(n) = 2\,?`.
- **question**: L0 board shrinks. L1 card with `f(1)=0`. L2 `f(2n)=f(n)+1` (green), `f(2n+1)=f(n)` (purple). L3 marks `1 \le n \le 63` and `f(n)=2`. L4 choices as read.
- **asked**: L0 two rule rows: "×2: +1", "×2+1: +0". L1 `2 = 2\times1`, `f(2)=0+1=1`, chip 2 fills.
  L2 `3 = 2\times1+1`, `f(3)=f(1)=0`, chip 3 fills. L3 goal pill "n = 1, 2, …, 63 with f(n) = 2".
- **try1**: countdown, card and choices.
- **sol1-path**: strip built right to left, nodes on y = 360 at x = 260 (1), 620 (2), 980 (5), 1340 (11), 1700 (22).
  L0 node 22. L1 `22 = 2 x 11`, green arrow 11 to 22, S. L2 `11 = 2 x 5 + 1`, purple arrow 5 to 11, Q. L3 `5 = 2 x 2 + 1` (Q), `2 = 2 x 1` (S).
  L4 a dot travels 1, 2, 5, 11, 22 and S Q Q S light in order. L5 chips 0, 1, 1, 1, 2 fill, `f(22) = 0+1+0+0+1 = 2`. L6 "÷2, drop the remainder: 22, 11, 5, 2, 1" going left.
- **sol1-rule**: L0 `f(n) =` number of S steps; two S tiles, then faded Q tiles "the rest". L1 `1 \to 2 \to 4 \to \cdots` tag "at least ×2".
  L2 nodes 1, 3, 7, 15, 31, 63 with purple arrows (x = 260 to 1660, 280 apart, y = 360), 63 ticked "≤ 63". L3 `6\text{ steps} \ge 2^6 = 64` boxed red, chip "at most 5 steps".
  L4 four empty cards "2 steps", "3 steps", "4 steps", "5 steps" at x = 300, 740, 1180, 1620, y = 640.
- **sol1-count**: cards stay at y ~ 700. L0 S S as 1, 2, 4; card count 1. L1 SSQ, SQS, QSS; count 3; under them 9, 10, 12 as said.
  L2 3x2 grid SSQQ, SQSQ, SQQS, QSSQ, QSQS, QQSS; count 6. L3 under them 19, 21, 22, 25, 26, 28 (that order); circle 22, our example.
  L4 five blank slots, two fill with S. L5 `\dfrac{5\times4}{2}=10`, note "S1 S2 = S2 S1: same pair"; count 10.
  L6 arrows from the cards into `1+3+6+10=?` as said, then `=20` on "twenty", C ticked. Chime at the end.
- **sol2**: L0 title "base 2". L1 `5 = 101_{\text{two}}`, a green 0 slides on: `10 = 1010_{\text{two}}`; side note `37 \times 10 = 370`. L2 a purple 1 slides onto 101: `11 = 1011_{\text{two}}`.
  L3 tiles 1 0 1 1 0, the last four bracketed. L4 path strip above, connectors S-0, Q-1, Q-1, S-0. L5 rule card "f(n) = number of 0s in base 2".
  L6 `64 = 1000000_{\text{two}}`, `63 = 111111_{\text{two}}`, chip "≤ 6 digits". L7 six tiles, first locked as 1, the other five open.
  L8 rows of 2, 3, 4, 5 open places with 1, 3, 6, 10, sum `= 20`. L9 tip card "2n and 2n+1: think base 2".
- **traps** (red cards, choice row on top): L0 A: only the "5 steps: 10" card lit. L1 B: six open tiles, `\dfrac{6\times5}{2}=15`. L2 tile strings `011011` with its first 0 crossed, then `10011` "only 4 places after the 1".
  L3 D: `20 + 1 = 21`, node 1 with chip 0, crossed. L4 E: a fifth card "6 steps: 15", `20 + 15 = 35`, then that card crossed, "64 or more".
- **variant**: card "Same f. For how many n from 1 to 255 is f(n) = 5?" No choices. **try2**: countdown with that card.
- **variant-answer**: L0 `8\text{ steps} \ge 2^8 = 256`, chip "at most 7 steps". L1 five S tiles; Q tiles are the ones to place. Cards "5 steps", "6 steps", "7 steps" at x = 480, 960, 1440.
  L2 SSSSS, 1, 2, 4, 8, 16, 32; count 1. L3 six slots, a Q hops from slot to slot; count 6. L4 `\dfrac{7\times6}{2}=21`; count 21. L5 `1+6+21=28`. Chime at the end.
- **recap**: L0 "×2 writes 0, ×2+1 writes 1" with small tiles 10110. L1 "number, path, count the paths". L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 10: five-step (six-digit) numbers only · B 15: two zeros in any of six places, first included · D 21: adds n = 1, which scores 0 · E 35: also takes the 15 six-step numbers from 64 to 127.

## Figure checks
Nodes and strips are evenly spaced and not to scale, and nothing implies a scale. In sol1-rule the last node (x = 1660, r = 54) ends at x = 1714, inside the frame.

## Thumb
Chip "AMC 10 Practice", hook **"Double or Nothing?"** ("Nothing?" red; shares no key word with the title). Figure: tree 1 (960, 300) to 2 (720, 560) and 3 (1200, 560), then 4, 5 under 2 and 6, 7 under 3
(±120 px, y = 800), green ×2 and purple ×2+1 arrows; scale the group to fit the ThumbFrame figure area. No score chips, no binary, no 20, no choices.

## As built
Scene plan followed. Small changes: sol1-count L5 note is the text "swapping the two S: same pair" (no subscripts); sol1-rule cards sit at y = 700; traps D strikes the label "count n = 1" (not the true sum); thumb figure has numbers only.

After review: the full card and choices come up on intro L1 (by frame 240) and are highlighted as read; arrow chips read "×2: +1 point" / "×2+1: +0" (plain ×2 / ×2+1 in asked);
6 / 8 steps read "at least 2^6 = 64" / "at least 2^8 = 256"; the 20 in sol2 L8 stays up until "when a rule" in L9.
