# Builder brief: 2026-12-24-lift-curve-to-zero

Question `amc_practice_amc10_algebra_template:c2-054` (AMC 10, level 4).
P has degree 4, leading coefficient 1, P(1)=P(2)=P(3)=P(4); P(x)=0 has a real solution, P is never negative. P(5)? Choices A 23, B 24, C 25, D 26, E 49. **Answer 25 (C)**.
Variant: P(1)=P(2)=P(5)=P(6), same rules, P(7) → **64** (60 + 4).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **trap-first** (as assigned).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "P(1)=P(2)=P(3)=P(4), So P(5)=? | AMC 10 Polynomials". **Thumb hook: "Not 24!"**
Pairs considered: (1) the chosen one; (2) "This Curve Never Goes Below Zero | AMC 10 Algebra" + "Is It 24?"; (3) "Four Equal Heights, One Mystery | AMC 10 Algebra" + "Fifth One?"; (4) "Think P(5) Is 24? Nope! | AMC 10 Algebra" + "Never Negative!"; (5) "The Curve That Just Touches Zero | AMC 10 Algebra" + "Find P(5)".
(1) beat (4) because the four equal values are the puzzle itself and "polynomials" is the word people search.

Related video, not a duplicate: `2026-11-30-paired-factors-beam` also pairs factors, but it counts integers k for (x+1)(x+3)(x+5)(x+7) = k. Don't reuse its roller-coaster / beam look. Here the picture is a curve being LIFTED until it rests on the floor.

59 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: outer pair (x−1)(x−4) purple `#7b61ff`; inner pair (x−2)(x−3) green `#0cc281`; the lift c orange (not the error red); the part of a curve below zero red `#ef4343`.
- **Never show c = 1, "+1" as the lift, or a lowest value of −1 before `sol1-low[1]`** (−1) / `sol1-low[4]` (lift 1). Outside the choice row, **never show 25 or highlight C before `sol1-low[5]`**.
- **Never show dips below the axis before `sol1-low[1]`.** Intro and `asked` use the un-numbered sketch below.
- **Never show q = 5 before `sol2-square[4]`.** Never show the numbers 1.38 / 3.62.
- **Never show 60 before `variant-a[4]`, 64 or 8² before `variant-a[5]`, lift 4 before `variant-a[3]`.**
- Maths ≥ 48 px, `\dfrac` for fractions, rows end before x ≈ 1880, stage above y ≈ 860.
- All curves use the real formula, y UP. Call "zero" the "floor" on screen if you like: a solid horizontal line labelled "0".

## Curves (one helper each, sampled from the formula)
- Main: Q(x) = (x−1)(x−2)(x−3)(x−4), drawn as Q(x) + lift. Window x ∈ [0.4, 5.4], y ∈ [−2.6, 3.4]; clip at the top. Key points of Q: zeros 1, 2, 3, 4; two equal lows of −1 at x = (5 ± √5)/2 ≈ 1.382 and 3.618; middle hump (2.5, 9/16). It is a W with a LOW hump. Stretch y (about 130 px per unit against 170 px per x unit) and don't fake the shape.
- **Sketch version** (intro, question, asked): the same W at its true resting height (Q + 1, touching the floor), four dots at x = 1, 2, 3, 4 on one dashed level line. NO y ticks, NO numbers on the y side; the level line is labelled "c" only from `asked[0]`. Add a small "sketch" tag.
- x = 5 is at height 24 or 25, far outside the window. Never draw a dot at x = 5 inside the plane: draw an arrow leaving the top of the right arm with "P(5) = ?".
- Hint for the lift: one `lift` value drives the curve, dots and level line together.

## Scenes
**intro** (≤ 8 s). Frame 0: sketch on the left with the four dots; on the right "P(5) = 24" big. Line 0: red strike through 24 on "It's wrong". Line 1: pill "never negative" pops and the floor line glows. No reason given yet.

**question**: full question card up by ~8 s, sketch small beside it. Line 0 highlights "degree 4" and "leading coefficient 1". Line 1: "P(1) = P(2) = P(3) = P(4)", the dots pop left to right. Line 2: highlight "real solution" then "never negative". Line 3: "P(5) = ?". Lines 4–5: each choice lights as it is read. Line 6 (name line): nothing new.

**asked**: sketch large.
- line 0: x labels 1, 2, 3, 4 under the dots, level line sweeps through them, label "c".
- line 1: the floor glows where the curve touches it; pill "lowest value = 0". Keep "Goal: P(5)" in a corner.

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-shift** (chapter): equation rows, right panel; small sketch left.
- line 0: P(1) − c = 0, P(2) − c = 0, P(3) − c = 0, P(4) − c = 0.
- line 1: each row drops its factor: (x−1), (x−2), (x−3), (x−4).
- line 2: "x · x · x · x = x⁴" with "leading coefficient 1 ✓", so P(x) − c = (x−1)(x−2)(x−3)(x−4).
- line 3: move c: P(x) = (x−1)(x−2)(x−3)(x−4) + c, c in orange with an up/down arrow. In the sketch, don't show the curve moving to a numbered height.
- line 4: P(5): (5−1)(5−2)(5−3)(5−4) = 4 · 3 · 2 · 1 = 24.
- line 5: P(5) = 24 + c, big; "c = ?" pulses. Keep this row pinned until the answer.

**sol1-pair**: the four factors in one row; brackets join outer (purple), inner (green).
- line 0: factors in a row, "lowest value = ?".
- line 1: (x−1)(x−4) = x² − 4x − x + 4 = x² − 5x + 4. line 2: (x−2)(x−3) = x² − 3x − 2x + 6 = x² − 5x + 6. Show the in-between step in both.
- line 3: "x² − 5x" boxed in both rows; 4 and 6 stand out.
- line 4: mini number line 4 – 5 – 6; u = x² − 5x + 5.
- line 5: x² − 5x + 4 = u − 1 ; x² − 5x + 6 = u + 1.

**sol1-low**:
- line 0: (u − 1)(u + 1) = u² + u − u − 1 = u² − 1; strike BOTH u and −u.
- line 1: u² ≥ 0 → u² − 1 ≥ −1. The main plane slides in with Q unlifted (axis ticks −1 and 0), dips red, dashed line at −1.
- line 2: "u = 0 possible?" pill.
- line 3: rows x = 1: 1 − 5 + 5 = 1 ; x = 2: 4 − 10 + 5 = −1; a tiny u number line with a marker sliding from 1 to −1 through 0, tick on "Yes". Highlight the curve between x = 1 and x = 2.
- line 4: the aha beat: the WHOLE curve, with its dots and level line, rises by 1 until it rests on the floor; red turns to the normal colour; orange arrow "+1", c = 1.
- line 5: pinned row becomes 24 + 1 = **25 · C**; light confetti, chime at the END of the line.

**sol2-mirror** (chapter): lifted curve, no y numbers.
- line 0: vertical dashed mirror at x = 2.5; arcs pair 1↔4 and 2↔3.
- line 1: ((5−x)−1) = −(x−4), ((5−x)−2) = −(x−3), ((5−x)−3) = −(x−2), ((5−x)−4) = −(x−1); note "four minus signs cancel". The left half flips onto the right half.
- line 2: a touch dot at the left low spot labelled r, its mirror dot labelled "5 − r". Letters only.
- line 3: marker at the hump and a level dash across to x = 2, "higher"; small working: middle product = (1.5)(0.5)(−0.5)(−1.5) = 9/16 > 0 = product at x = 2.

**sol2-square**:
- line 0: P = (x − r)² (x − (5 − r))², with "2 + 2 = 4 factors ✓ degree 4".
- line 1: r + (5 − r) = 5, so (x − r)(x − (5 − r)) = x² − 5x + q, where q = r(5 − r); then P(x) = (x² − 5x + q)².
- line 2: x = 1: 1 − 5 + q = q − 4 ; x = 2: 4 − 10 + q = q − 6.
- line 3: (q − 4)² = (q − 6)²; "2 apart" bracket on a number line, the insides land at 1 and −1 on either side of 0.
- line 4: q − 4 = 1 → q = 5 ; 25 − 25 = 0.
- line 5: P(5) = (0 + 5)² = 5² = **25**, soft chime at END.
- line 6: tip card "touches zero at two mirror spots → perfect square".

**traps** (chapter): a table (choice = 24 + lift | lowest value = −1 + lift) left, one lifted-curve plane right. The curve moves to each lift as its line plays.
- line 0: headers; row C ✓ 24 + 1, lowest 0, in green.
- line 1, B: 24 + 0 ; lowest −1 ✗ "negative" (dips red).
- line 2, A: 24 − 1 = 23 ; lowest −1 − 1 = −2 ✗ "negative" (deeper dips red).
- line 3, D: 24 + 2 = 26 ; lowest −1 + 2 = 1 ✗ "never 0" (gap between curve and floor marked).
- line 4, E: 24 + 25 = 49 ; lowest −1 + 25 = 24 ✗ "never 0"; the curve leaves the top of the frame with an up arrow.

**variant-q** (chapter): new card; line 0 "degree 4, leading coefficient 1"; line 1 "P(1) = P(2) = P(5) = P(6)"; line 2 "real solution of P(x) = 0, never negative" then "P(7) = ?". No curve (its shape gives away the lift).

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**:
- line 0: (x−1)(x−6) = x² − 7x + 6 ; (x−2)(x−5) = x² − 7x + 10.
- line 1: number line 6 – 8 – 10; u = x² − 7x + 8. line 2: (u − 2)(u + 2) = u² − 4, lowest −4.
- line 3: x = 1: 1 − 7 + 8 = 2 ; x = 2: 4 − 14 + 8 = −2 ; "u = 0 ✓", lift = 4.
- line 4: (7−1)(7−2)(7−5)(7−6) = 6 · 5 · 2 · 1 = 60.
- line 5: 60 + 4 = **64**, chime at END. Optional screen-only check: "u = 8 at x = 7, and 8² = 64 ✓".

**recap** (chapter): line 0: "P(a) = P(b) = … = c → P(x) − c = (x − a)(x − b)…". line 1: "(u − 1)(u + 1) = u² − 1" with the curve resting on the floor. line 2: `SignOff`. Check this chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Not 24!" at 96 px, "24" in red with a strike. Figure: the W sketch, big, thick stroke, floor line, four fat dots at one level numbered 1, 2, 3, 4, and the right arm leaving the frame with an arrow to a large "5?". No y numbers, no choices, no 25, no lift.
