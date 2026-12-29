# 2026-12-24-neighbor-roots-under-20 (amc_practice_amc8_arithmetic_template:c1-682)
**Answer:** 99, choice B (index 1): n = 1 to 99. **Variant** (limit 14): 48.
**Parent:** none; nearest by wording is 2026-12-21-root-pairs-72 (NEAR, a different problem). Related AMC 10 video: 2026-12-22-root-pair-floor. All scenes are new.

**Prompt (verbatim):** How many positive whole numbers \(n\) satisfy \(\sqrt{n} + \sqrt{n + 1} < 20\)?
**Choices:** A 98, B 99, C 100, D 199, E 200

Colours: works green #0cc281, cards / variant violet #7b61ff, fails / traps red #ef4343. Fractions, roots and powers as real maths; no "!" right after a number.
No bank figure. Lines are written scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.

## Not on screen early
- Before the pause: two bars labelled with the roots and a "20" limit line are NOT to scale: draw both bars at 30% of the limit, so nothing suggests ten each.
- 10 and 100: sol1-aim:1 and :2. The number 99 (also as root 99): not before sol1-count:3. On sol1-test:2 to :3 and sol1-count:2 the smaller root is a "?" bar and the number is "one before 100".
- Variant: 7 and 49 at variant-answer:0; 48 only at :4.

## Scenes
- intro:0 two root bars end to end under a limit line "20" (off-scale, as above).
- question: :0 name; :1 prompt card; :2 the rule large; :3 choices.
- asked: :0 3 x 3 = 9, root 9 = 3; :1 n = 9: 3 + (a little more than 3), "just over 6", tick; :2 goal pill "how many n?".
- sol1-aim: :0 bars drawn almost equal; :1 limit 20 cut into 10 and 10; :2 10 = root 100.
- sol1-test: :0 n = 100: 10 + root 101; :1 the second bar sticks past 10, total past 20, red "fails"; :2 step back: root 100 = 10 is now the second bar; :3 first bar just short of 10, total under 20, green "works".
- sol1-count: :0 smaller n: bars shrink, green; :1 bigger n: bars grow, red; :2 strip from 1 to "one before 100", "count = ?"; :3 REVEAL 99, badge B, chime.
- sol2 (area picture, square of side root n + root (n+1)): :0 "square both sides"; :1 20^2 = 400, the square; :2 corner squares n and n + 1; :3 two rectangles, each "between n and n + 1"; :4 4n + 1 < area < 4n + 3; :5 n = 99: < 399, tick; :6 n = 100: > 401, cross; :7 "When?" card, limit 15.
- traps: :0 C, 10 + root 101 > 20; :1 A, "both under 10?"; :2 the pair with one root exactly 10, tick; :3 D, one root over n + (n + 1), red; :4 2n + 1 < 400; :5 root 9 + root 16 = 7, but 9 + 16 = 25 and root 25 = 5; :6 E, 400 / 2 = 200.
- variant: :0 prompt; :1 the rule with 14. No choices.
- variant-answer: :0 14 = 7 + 7, 7 = root 49; :1 7 + root 50, red; :2 step back, bar 7 and a shorter bar, green; :3 strip, "count = ?"; :4 REVEAL 48, chime.
- recap: :0 card "split the limit in half"; :1 last that works / first that fails; :2 SignOff "See you next time!".

## Traps
- A 98: wants both roots under 10, dropping n = 99. C 100: lets in n = 100 (bank note). D 199: adds under one root, 2n + 1 < 400. E 200: the same slip, half of 400.

**Thumb:** chip "AMC 8 Practice", hook "How far can n go?", figure: two root bars under a "20" line, off-scale. No 10, 99 or 100.

## As built
- Bars: on-scale (80 px per unit) only from sol1-aim:1; the √101 / √50 and "one before" gaps are stretched and noted "gap stretched so you can see it". Pre-pause bars (intro, question:0, try1, sol1-aim:0) are 30% of the limit, noted "not drawn to scale".
- asked: 3 × 3 grid + rows stay on screen into line 1 (so √9 = 3 lasts 2 s); the "works" / "total under" chips are held into the next scene (sol1-count:0, variant-answer:3) for the 2 s rule.
- sol2: square 520 px, corner squares n (green) and n + 1 (violet), amber rectangles labelled "√n × √(n+1)" on two lines. Right column: 20² = 400, the product chain √n√n < √n√(n+1) < √(n+1)√(n+1), n < … < n + 1, then the two area sums (= 4n + 1, = 4n + 3), then the n = 99 / n = 100 working with its chips on the row below. "When?" card: "limit 15: half is 7.5".
- traps: the choice row stays on top and strikes C, A, D, E as each is explained.
- Recap: split bar "limit" → two "half" bars; then n ✓ / n + 1 ✗ chips; SignOff "Keep rooting for square roots!".
- Thumb: chip "AMC 8 Practice", hook "How far can n go?", two off-scale bars + "20" line.
