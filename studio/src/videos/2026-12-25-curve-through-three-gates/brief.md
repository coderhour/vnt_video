# Builder brief: 2026-12-25-curve-through-three-gates

Question `amc_practice_amc10_algebra_template:c2-015` (AMC 10, level 4).
Prompt: A quadratic function \(f(x)=ax^2+bx+c\) satisfies \(|f(-1)|\le1\), \(|f(0)|\le1\) and \(|f(1)|\le1\). What is the largest possible value of \(f(2)\)?
Choices A 3, B 5, C 7, D 9, E 11. **Answer 7 (C)**, reached only by 2x² − 1.
Core trick: write f(2) = 3f(1) − 3f(0) + f(−1), then bound each piece, then show one curve that reaches the bound.
Variant: same gates, largest f(3) = 6r − 8q + 3p → **17**, again 2x² − 1.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **guess first** (as assigned): "can it be above 5?"; paid off in `sol1-reach[4]`.
Nearest relative: `2026-12-01-quadratic-in-a-box` (whole curve in a box, maximises |a| + |b| + |c|). This one has limits at three points only and asks for a height.
Sign-off: `<SignOff start={at(<recap scene>, 2, 0.1)} text="Keep exploring!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py. If TTS forces a reword, update that line's key in `captions` too.

Title: "3 Gates, 1 Curve: How High Is f(2)? | AMC 10 Quadratics". **Thumb hook: "Where Does It Land?"**
Pairs considered: (1) the chosen one; (2) "Low, Low, Low, Then f(2) = ? | AMC 10 Quadratics" + "How high?"; (3) "5 or 7? How High Can f(2) Go? | AMC 10 Quadratics" + "One more step"; (4) "Three Clues Trap a Quadratic | AMC 10 Algebra" + "What's next?"; (5) "Can You Find the Biggest f(2)? | AMC 10 Functions" + "Up, up, up".
(1) beat (3) because it gives the picture (gates, a curve) without narrowing the five choices to two.

58 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: p (x = −1) orange, q (x = 0) purple `#7b61ff`, r (x = 1) blue, f(2) / f(3) green `#0cc281`; error red only for traps. Same colour for a height's dot, letter and term everywhere.
- **Graph** (one helper, used everywhere): maths coordinates, y up; x unit 150 px, y unit 75 px, x from −1.5 to 2.4, y from −1.6 to 7.6. With the origin at (1250, 720) that fills x 1025–1610, y 150–840. The y unit is half the x unit: draw every curve from its formula with these scales.
- **Gate** = a vertical opening at x = −1, 0, 1 from y = −1 to y = 1 (150 px tall), with a short post above and below. The curve must cross it inside the opening. No band between the gates: only those three x values have a limit.
- **Neutral curve** N(x) = x² + 0.2x − 0.4: heights 0.4, −0.4, 0.8 (legal; it would be 4 at x = 2, not a choice). Draw it solid from −1.3 to 1 and dashed to 1.5, then stop; a "?" sits above x = 2. Never print its formula or heights.
- **Never draw 2x² − 1, heights 1, −1, 1, or highlight choice C before `sol1-reach`.** The number 7 appears outside the choice chips only from the END of `sol1-bound[2]`, as "≤ 7".
- No y-axis number labels beyond −1, 1 and the dashed "5" line of the intro, before `sol1-reach`.
- **Never show 3r − 3q + p before `sol1-solve[6]`; never show the changes / growth before `sol2-steps`; never show 6, 8, 3 as weights or 17 before `variant-a[3]` / `[4]`.**
- Minus signs are real "−"; write f(−1) with its brackets. KaTeX in JS strings needs doubled backslashes. Maths ≥ 48 px; stage above y ≈ 860; rows end before x ≈ 1880 (equations left, x 100–960; graph right).

## Scenes
**intro** (≤ 8 s). Frame 0: axes, three gates and N already drawn, "?" above x = 2. Line 0: a dot rides N through the gates (each blinks), then along the dashed part. Line 1: a dashed level line labelled "5" across x = 1.6–2.4 with "above or below?" and the "?" pulsing on it.

**question**: full question card up from the scene's first frame, with a small copy of the graph. Line 0 sweeps f(x) = ax² + bx + c; 1 lights |f(−1)| ≤ 1, |f(0)| ≤ 1, |f(1)| ≤ 1 one after the other; 2 sweeps the question; 3 lights chips A–E in turn in one neutral style; 4 nothing new.

**asked**: 0: "|f(−1)| ≤ 1 means −1 ≤ f(−1) ≤ 1", then the same for 0 and 1, each next to its gate, labels −1 and 1 on the gate ends. 1: gates glow; the curve between them wobbles between N and x² − 0.2x − 0.4 (heights 0.8, −0.4, 0.4: always legal, so interpolate only between these two). 2: vertical dashed guide at x = 2 with a "?" and an up arrow.

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-names** (chapter): graph right, rows left.
- 0: a, b, c grey with "?"; the three gates light.
- 1: dots p, q, r pop on N at x = −1, 0, 1, with "p = f(−1)", "q = f(0)", "r = f(1)" and "each from −1 to 1".
- 2: "f(0) = a·0² + b·0 + c", first two terms fade: "q = c".
- 3: "r = a + b + c".
- 4: "(−1)² = 1", "p = a − b + c". The three rows stay as a small reference card for the next scene.

**sol1-solve**: target row pinned at the top.
- 0: "f(2) = a·2² + b·2 + c = 4a + 2b + c".
- 1: "r − q = (a + b + c) − c = a + b".
- 2: "p + r = (a − b + c) + (a + b + c)"; −b and +b strike each other: "= 2a + 2c".
- 3: "2q = 2c", "p + r − 2q = 2a".
- 4: tiles: two tiles [a + b], one tile [2a], one tile [c] slide together: "2(a + b) + 2a + c = 4a + 2b + c" with a tick against the target row.
- 5: each tile flips to heights: "2(r − q) + (p + r − 2q) + q", then the expanded row "2r − 2q + p + r − 2q + q".
- 6: count by colour: "2r + r = 3r", "−2q − 2q + q = −3q", "p". **f(2) = 3r − 3q + p** boxed. This is the main aha.

**sol1-bound**: boxed formula on top, three columns under its terms.
- 0: "r ≤ 1 → 3r ≤ 3".
- 1: "q ≥ −1 → −3q ≤ 3", small "−3 · (−1) = +3"; a down arrow on q's slider.
- 2: "p ≤ 1"; then "f(2) ≤ 3 + 3 + 1 = 7". Tag "a limit: can we reach it?".

**sol1-reach**:
- 0: dots go to the gate ends: p top, q bottom, r top.
- 1: "c = q = −1"; "2a = p + r − 2q = 1 + 1 − 2(−1) = 1 + 1 + 2 = 4", "a = 2".
- 2: "a + b = r − q = 1 − (−1) = 2", "2 + b = 2", "b = 0".
- 3: "f(x) = 2x² − 1" draws itself through (−1, 1), (0, −1), (1, 1); a tick on each gate.
- 4: the curve runs on to (2, 7), "2·2² − 1 = 8 − 1 = 7", chip **7 · C**, light confetti, chime at the END of the line.

**sol2-steps** (chapter): four height posts at x = −1, 0, 1, 2 (labels p, q, r, f(2)) in a row, arrows between them. Use N's shape, not 1, −1, 1.
- 0: the arrows appear one by one, blank.
- 1: arrow 1: "q − p = c − (a − b + c) = b − a".
- 2: arrow 2: "r − q = (a + b + c) − c = b + a"; arrow 3: "f(2) − r = (4a + 2b + c) − (a + b + c) = b + 3a".
- 3: small arcs between neighbours: "+2a", "+2a", tag "growth = 2a".

**sol2-push**:
- 0: "f(2) = r + (r − q) + growth", drawn as three stacked bars. Beside it: "next change = last change + growth".
- 1: "r ≤ 1"; "r − q ≤ 1 − (−1) = 2".
- 2: "growth = (r − q) − (q − p)"; "q − p ≥ −1 − 1 = −2" (must be on screen: the voice only says "negative two"); "growth ≤ 2 − (−2) = 4".
- 3: "f(2) ≤ 1 + 2 + 4 = 7"; heights row of 2x² − 1: 1, −1, 1, 7 with changes −2, +2, +6 and growths +4, +4. Chip 7 · C, a check mark, no confetti.
- 4: two tip cards: "target is the next step → watch the changes"; "any target → build it from p, q, r".

**traps** (chapter): chips A–E on top, one card at a time, graph right. Strike each choice at the end of its last line.
- 0, A: straight segment y = 2x − 1 from (0, −1) to (2, 3) only (don't extend it left: it misses the gate at −1). "2·2 − 1 = 3". Curve 2x² − 1 in faint green bends above it.
- 1, B: heights −1, −1, 1: "3·1 − 3·(−1) + (−1) = 5", curve x² + x − 1 through (2, 5). Arrow lifting p from −1 to 1.
- 2, E: "a ≤ 2", "b ≤ 1", "c ≤ 1", with sources small: "2a = p + r − 2q ≤ 4", "2b = r − p ≤ 2", "c = q ≤ 1".
- 3: "4·2 + 2·1 + 1 = 8 + 2 + 1 = 11"; tag "three different curves".
- 4: "a = 2 → q = −1 → c = −1"; "c = 1" struck in red.
- 5, D: "2·2² + 1 = 9"; curve 2x² + 1 shows (1, 3) above the gate, red cross: "f(1) = 3 > 1".

**variant-q** (chapter): new card with the same function and three conditions; line 1 shows "largest f(3) = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible, plus reminders "a + b = r − q", "2a = p + r − 2q", "c = q".

**variant-a**:
- 0: "f(3) = 9a + 3b + c".
- 1: "3(a + b) = 3a + 3b = 3r − 3q".
- 2: "9a − 3a = 6a"; "6a = 3 · 2a = 3p + 3r − 6q".
- 3: "c = q"; "f(3) = 3r − 3q + 3p + 3r − 6q + q = 6r − 8q + 3p", with "−3 − 6 + 1 = −8" small.
- 4: "p = 1, q = −1, r = 1": "f(3) ≤ 6 + 8 + 3 = 17".
- 5: "2·3² − 1 = 18 − 1 = 17", chip **17**, chime at END of line. No graph (17 doesn't fit the scale).

**recap** (chapter): 0: "1. f(2) = 3r − 3q + p" and "2. push: 3 + 3 + 1"; 1: "3. one curve hits them all: 2x² − 1" with the three-gate graph; 2: `SignOff`. Check the chapter is ≥ 10 s after TTS.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Where Does It Land?" at 96 px, "Land?" in red. Figure: the three gates very large, the neutral curve N in thick purple, solid to x = 1 then dashed to 1.5, and a big "?" at x = 2. Labels "−1", "0", "1", "2" on the x axis only. No formula, no choices, no 2x² − 1. Check at scale 0.25.
