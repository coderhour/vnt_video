# Builder brief: 2026-12-15-parabola-in-a-parabola

Question `amc_practice_amc10_algebra_template:c1-616` (AMC 10, level 5). f(x) = x² + 4x + c; f(f(x)) = 0 has
exactly two different real solutions exactly when a < c < b. b − a = ? Choices 1, 2, 3, 4, 5. **Answer 3 (C)**, 0 < c < 3.
App-first: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: no mp4 yet, vnt export only).
`verify.py` checks everything below (exact root counts by brute force over c, both solutions, traps, variant).
Hook pattern: **surprise** (the solution count staircase 4, 3, 2, 1, 0 is true: c < 0 → 4, c = 0 → 3, 0 < c < 3 → 2, c = 3 → 1, c > 3 → 0).
Sign-off: "Keep that pencil moving!" (`SignOff text="Keep that pencil moving!"`).
Title: "f(f(x)) = 0 With Exactly Two Roots? | AMC 10 Algebra". **Thumb hook: "Which c Works?"**

Line references below are `scene[line]`, 0-based.

## Global rules
- Maths plane with y UP (like `2026-10-29-triangle-in-square`). Standard window for the big parabola: x ∈ [−5.5, 1.5], y ∈ [−4.5, 3].
- **Never show the numbers 0 or 3 as values of c (or the interval 0 < c < 3, or "b − a = 3") before `sol1-answer[1]`.**
  The answer chip "3 · C" appears on `sol1-answer[2]` (chime at the END of that line).
- Solution 1 is general (letters t, −2 + t, −2 − t, −t²). Draw the parabola with c = 2 coordinates but **never label c = 2 in
  Solution 1** (it would hint the range). c = 2 is labelled only in `sol2-test`.
- The intro dial must not show any c number: only a dial icon labelled "c" and a big count readout stepping 4 → 3 → 2 → 1 → 0.
- Colours: high root line = primary green `#0cc281` dashed; low root line = secondary purple `#7b61ff` dashed; crossing dots
  success `#21c45d`; "misses" = error `#ef4343`; lowest point = dark dot with label "−t²".
- Every spoken expression on screen as KaTeX ≥ 48 px, one idea per row, right panel x ≈ 1080–1860, graph on the left.

## Figure (c = 2, unlabeled in Solution 1)
f(x) = (x + 2)² − 2. Vertex (−2, −2). Roots −2 ± √2 ≈ −0.586 and −3.414 (x-axis dots).
High line y = −0.586 meets the parabola at x = −2 ± √(1.414) ≈ −0.811 and −3.189. Low line y = −3.414 lies below the vertex
(gap ≈ 1.41, clearly visible; do not move it closer). The two root lines are well separated from the vertex, so nothing reads as
touching by accident.

## Scenes

**intro** (≤ 8 s, figure from frame 0): top: `f(x) = x^2 + 4x + c`, big `f(f(x)) = 0`. Small parabola that moves UP as a
"c" dial turns (no numbers on the dial), with the two root flat lines and their crossing dots; a big readout "solutions: 4 → 3 → 2
→ 1 → 0" stepping in sync with line 0's words "four, three, two, one, zero". Line 1: readout freezes on "2?" with a ring.
(For the motion, use the real staircase: c = −5 (4), 0 (3), 2 (2), 3 (1), 3.75 (0), but do not print those c values.)

**question**: full question card by ~8 s: f(x) = x² + 4x + c; "f(f(x)) = 0 has exactly two different real solutions exactly when
a < c < b. What is b − a?" Choices row A 1 · B 2 · C 3 · D 4 · E 5 (line 3). Line 4 = name line.

**asked**: highlight (Mark sweep) "exactly two different real solutions" (line 0) and "a < c < b", "b − a" (line 1). Draw a number
line for c with an unlabeled bracket [a, b] and a double arrow "length = b − a" (no numbers on it).

**try1**: pause card, `<Countdown seconds={5}>`, the question still visible.

**sol1-outside**: right panel: `f(\text{something}) = 0` → arrow → "something is a root of f" (line 1, first half); then
`f(x) = \text{a root of } f` (line 1, second half). Optional "outside → inside" arrow over f( f(x) ).

**sol1-square**: rows appear one per line:
- [0] `x^2 + 4x + c = (x+2)^2 + c - 4`
- [1] `t = \sqrt{4 - c}` and `c - 4 = -t^2` (show the step: t² = 4 − c)
- [2] roots `-2 + t`, `-2 - t`; draw the parabola on the left, dots on the x-axis at −0.586 (label "−2 + t") and −3.414 (label "−2 − t")
- [3] vertex dot at (−2, −2), label "lowest: −t²", a thin dashed horizontal guide at that height
- [4] side note card: "c ≥ 4: f has no root f(x) can reach → 0 solutions" with two mini sketches: c = 4 (parabola touching the
  x-axis at x = −2; its root −2 is below the bottom 0, red ✗) and c > 4 (parabola above the x-axis, no roots). Then row `c < 4, \; t > 0`.

**sol1-lines**:
- [0]–[2] a separate small parabola (or the same one, root lines hidden): a flat line y = k sweeps from high to low: 2 green dots
  above the vertex, 1 dot at the vertex, 0 below (red "no crossing"). Labels "2", "1", "0" appear on each word.
- [3] each x-axis root dot "lifts": the value −2 + t travels to a green dashed line y = −0.586, the value −2 − t to a purple dashed
  line y = −3.414 (label each line with its expression at the left edge).
- [4] green line: two crossing dots appear (x ≈ −0.811, −3.189), "✓ 2"; purple line: red "✗ 0". Row: "2 + 0 = 2".
- [5] two mini cards: "1 + 1? lines at different heights, can't both touch" and "low line crosses → high line crosses → 2 + 2 = 4".

**sol1-high**: rows: [0] `-2 + t > -t^2` (green line above the vertex dot, highlight); [1] `t^2 + t - 2 > 0`;
[2] `(t - 1)(t + 2) > 0`; [3] `t + 2 > 0 \Rightarrow t > 1` (box `t > 1`).

**sol1-low**: rows: [0] `-2 - t < -t^2` (purple line below the vertex dot, highlight); [1] `t^2 - t - 2 < 0` and
`(t - 2)(t + 1) < 0`; [2] `t + 1 > 0 \Rightarrow t < 2` (box `t < 2`).

**sol1-answer**: [0] `1 < t < 2` → `1 < 4 - c < 4` (squaring is safe, t > 0: small grey note). [1] show the in-between row
`-3 < -c < 0` then `0 < c < 3`, a = 0, b = 3 on the c number line from `asked`. [2] `b - a = 3 - 0 = 3`, answer chip "3 · C",
chime at the end of the line, one strong motion beat.

**sol2-slide**: [0] the parabola rises as c increases (animate c from −5 to 3.75, no c labels yet), root lines follow.
[1] freeze the moment a root line touches the vertex dot (that is c = 0 or 3; DON'T label it yet; just a flash "switch!").
[2] row `c - 4 \text{ is a root of } f`. [3] row `f(c - 4) = 0`.

**sol2-solve**: [0] `(c-4)^2 + 4(c-4) + c` then the in-between row `c^2 - 8c + 16 + 4c - 16 + c` (cancel the +16 / −16 with a
strike that covers both). [1] `= c^2 - 3c = c(c - 3)`, then `c = 0 \text{ or } c = 3` as two flags on a c number line.

**sol2-test**: a c number line with flags at 0 and 3 and five slots filled one per spoken value; above it, small multiples:
- c = −5: f = x² + 4x − 5, roots 1 and −5, vertex (−2, −9): both lines above the vertex → **4** dots (x = −2 ± √10 and x = 0, −4)
- c = 0: roots 0, −4, vertex (−2, −4): line y = 0 crosses twice (x = 0, −4), line y = −4 touches at x = −2 → **3**
- c = 2: roots −2 ± √2, vertex (−2, −2) → **2** (highlight green)
- c = 3: roots −1, −3, vertex (−2, −1): line y = −1 touches at x = −2, y = −3 below → **1**
- above 3 (draw c = 3.75: roots −1.5, −2.5, vertex (−2, −0.25), both lines below) → **0**
Line [2]: the strip 0 < c < 3 glows, "b − a = 3". Line [3]: card "count changes as a number slides → find switch points, then test".

**traps** (red trap cards with the sums):
- [0] A: `1 < t < 2` → "length 1" crossed out; arrow "that's t, not c".
- [1] B: "2 = number of solutions, not b − a".
- [2]–[3] D: "only low line misses: t < 2 → c > 0; roots need c < 4 → 0 < c < 4 → 4" ✗; mini graph c = 3.75 with both lines below the
  vertex (red "high line misses too", 0 solutions), the segment 3 < c < 4 shaded red on the number line.
- [4]–[5] E: "lowest value = c?" ✗ → wrong rows `-2 + t > 4 - t^2 \Rightarrow c < 0` and `-2 - t < 4 - t^2 \Rightarrow c > -5`,
  giving `-5 < c < 0` → 5. On line [5], on a parabola: mark the y-intercept (0, c) "c" and the vertex (−2, c − 4) "lowest: c − 4".

**variant-q**: card: f(x) = x² + c; "f(f(x)) = 0 has exactly two different real solutions exactly when a < c < b. Find b − a."

**try2**: pause card, `<Countdown seconds={5}>`, variant still visible.

**variant-a**: [0] `c < 0`, `t = \sqrt{-c}`. [1] roots `t, -t`; lowest at (0, c) = `-t^2`. Graph (use c = −1/4: f = x² − 1/4,
roots ±0.5, vertex (0, −0.25), zoom the window to x ∈ [−1.5, 1.5], y ∈ [−1, 1]; don't label c = −1/4). [2] green line y = t
crosses twice. [3] `-t < -t^2 \Rightarrow t^2 < t \Rightarrow t < 1`, purple line y = −t below the vertex. [4] `0 < -c < 1`
→ `-1 < c < 0`, `b - a = 1` chip, chime at the end.
(verify.py: c < −1 → 4, c = −1 → 3, −1 < c < 0 → 2, c = 0 → 1, c > 0 → 0.)

**recap**: [0] card "Solve the outside first: f(x) must be a root of f". [1] card with the parabola + flat lines: "a flat line
meets a parabola twice only above its lowest point". [2] `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Which c Works?" (96 px; "c" in the secondary purple). Figure, big: the c = 2 parabola
(unlabeled), green dashed line crossing it with two bright dots, purple dashed line below the vertex with a red "?",
and `f(f(x)) = 0` in KaTeX (≥ 72 px). A small dial icon labelled "c = ?". No answer, no 0 or 3, no choice row.
The hook shares no word with the title.
