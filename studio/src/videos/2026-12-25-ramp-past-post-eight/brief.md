# Builder brief: 2026-12-25-ramp-past-post-eight

Question `amc_practice_amc10_algebra_template:c6-107` (AMC 10, level 4).
Prompt: An arithmetic sequence of real numbers \(a_1,a_2,a_3,\ldots\) satisfies \(a_3^2+a_8^2\le20\). What is the largest possible value of \(a_{10}+a_{11}+a_{12}+\cdots+a_{16}\)?
Choices: A 10, B 35, C 49, D 63, **E 70** (correct).
Core trick: the sum is 7·a13, a13 = 2·a8 − a3, then maximise 2q − p on the disk p² + q² ≤ 20 (slide a line to the edge, or add the partner square (q + 2p)²).
Variant: a2² + a5² ≤ 45, largest a6 + … + a10 = 5·a8 → **75**, at a2 = −3, a5 = 6.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. Replace its `CHAPTERS` line with the chapter lines from tts.py.
`verify.py` asserts every number below. Lines are numbered L0, L1… inside each scene. `captions` is keyed by the exact line text: if a line is reworded, move its key.
Hook pattern: **real-world setup** (as assigned): a ramp over posts, a true picture of an arithmetic sequence (equal steps = straight line). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Nearest videos, not duplicates: `2026-12-25-four-numbers-one-ahead` (four numbers, equal shares), `2026-11-30-xy-plus-2yz-max` (products). Neither has a sequence.

## Fixed look
- Colours: p / post 3 purple `#7b61ff`, q / post 8 green `#0cc281`, post 13 amber `#e08a00`, text `#333`, traps red `#ef4343`, correct `#21c45d`. Maths ≥ 48 px, all above y ≈ 860, right edge ≤ 1880.
- **Ramp figure** (full width): post n at screen x = 150 + 105(n − 1) (n = 1…16 → 150…1725); ground line at y = 640; 36 px per unit, up is positive, so y = 640 − 36·height.
  Posts are vertical bars from the ground to the ramp (up or down), the ramp is one straight line through all tops, running on a little past post 16. Post numbers sit just below the ground line; where a bar goes down, put the number above the ground instead.
  - Neutral ramp (intro to shrink-jump): post 3 = 2, post 8 = 3, step 0.2, so heights 1.6 … 4.6. No heights printed. It obeys the limit (4 + 9 = 13).
  - Final ramp: post 3 = −2, post 8 = 4, step 1.2; post 1 = −4.4 (y 798), post 13 = 10 (y 280), post 16 = 13.6 (y 150). Posts 10–16 = 6.4, 7.6, 8.8, 10, 11.2, 12.4, 13.6.
  - Smaller copies on split screens scale both axes by the same factor.
- **Map** (left panel): p across, q up, equal scales, centre at screen (480, 500), 70 px per unit, circle radius √20 ≈ 4.472 → 313 px. Axes labelled p and q; ticks only at ±2 and ±4, and only from sol1-touch L4 on.
  A line of equal value k is q = (p + k)/2: slope up one for two across. The touch point (−2, 4) is at screen (340, 220). The last line runs through it, drawn for p from −5 to 1 (q 2.5 to 5.5).

## Global rules
- Never show 10 as post 13's height, 2q − p = 10, the point (−2, 4), the steep final ramp, 70 or a lit choice E before the lines that say them (sol1-touch L4, sol1-answer L0, L1). No k readout on the sliding line.
- Limit always reads `a_3^2 + a_8^2 \le 20` (or `p^2 + q^2 \le 20`): "share a limit" is about the SQUARES. Never print "a₃ + a₈ ≤ 20".
- Brackets on screen: the voice's "q plus two p, squared" is `(q + 2p)^2`.
- The words "Cauchy-Schwarz" stay in the description only.

## Scenes
**intro** (L0–1): frame 0 has the neutral ramp over 16 numbered posts. L0: posts 3 and 8 glow, tag `a_3^2 + a_8^2 \le 20` between them. L1: posts 10–16 glow, a "?" over them.

**question** (L0–4): full question card from L0, small neutral ramp below. L2: sweep the limit. L3: sweep `a_{10} + a_{11} + \cdots + a_{16}`. L4: choice row A–E, neutral, each lit as read.

**asked** (L0–2): L0: ramp with equal step arrows along the tops, `a_1, a_2, a_3, …` on the posts. L1: a small side sketch only: one bar going down below the ground, tag "negative" (no number). L2: posts 10–16 bracketed, "biggest total = ?".

**try1**: pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.

**shrink-middle** (chapter "Shrink the problem"): L0: count 1…7 over posts 10–16, both end posts ringed, `16 − 10 + 1 = 7`. L1: post 13 amber; posts 12 and 14 with "− step" and "+ step" tags. L2: the bit above post 13's level on 14 slides onto 12, then 15→11, 16→10, making seven equal bars; `total = 7 × a_{13}`.

**shrink-jump** (hold 1): L0: two arcs, 3→8 "5 steps" and 8→13 "5 steps". L1: labels p on post 3, q on post 8, first rise tagged `q − p`. L2: the same rise is copied onto the second arc; `a_{13} = q + (q − p) = 2q − p` (both rows shown). L3: `2q − p` boxed with "biggest?"; the ramp pivots on post 8's top while post 3 steps from 2 to 1, and post 13 rises from 4 to 5 (no numbers printed).

**sol1-map** (chapter "Solution 1: Slide a line"; map left, rows right): L0: axes, one dot at (2, 3) linked to its tiny ramp; then a dot at (1, 3) with its ramp. L1: right triangle from the centre to a dot, legs p and q, hypotenuse squared `p^2 + q^2`. L2: circle draws, inside shaded; `p^2 + q^2 \le 20`; radius tagged `\sqrt{20}`.

**sol1-line** (hold 0.5): L0: dot (0, 0), `2 × 0 − 0 = 0`. L1: step two across, one up to (2, 1), `2 × 1 − 2 = 0`. L2: the line through both, then parallel ghosts moving up. L3: slide the line up until it only touches the circle at the upper left; the touch dot pulses, no coordinates.

**sol1-touch**: L0: radius to the touch dot, right-angle mark. L1: a small arrow (2 across, 1 up) on the line turns a quarter turn counterclockwise into (1 left, 2 up) at the centre. L2: legs t (left) and 2t (up). L3: `t^2 + (2t)^2 = t^2 + 4t^2 = 5t^2 = 20`. L4: `t^2 = 4`, `t = 2` (tag: "t is a length, so positive"), `p = −2`, `q = 4`; the dot gets its label (−2, 4) and ticks appear.

**sol1-answer** (hold 1.5): L0: `2q − p = 2 × 4 − (−2) = 10`. L1: `7 × 10 = 70` in `Answer`, choice E green, chime at the END. L2: final ramp full width, posts 3, 8, 13 labelled −2, 4, 10, the arcs "+6", "+6"; check chip `4 + 16 = 20`.

**sol2-partner** (chapter "Solution 2: A partner square"; no map): L0: `(2q − p)^2`. L1: `= 4q^2 − 4pq + p^2`, the middle term red. L2: `(q + 2p)^2` lands under it, tag "partner". L3: `= q^2 + 4pq + 4p^2`, like terms lined up in columns. L4: `−4pq` and `+4pq` both struck; `(2q − p)^2 + (q + 2p)^2 = 5p^2 + 5q^2`.

**sol2-finish** (hold 1.5): L0: `5p^2 + 5q^2 = 5(p^2 + q^2) \le 5 × 20 = 100`. L1: `(q + 2p)^2 \ge 0`, so `(2q − p)^2 \le 100`; a bar of 100 split into "ours" and "partner". L2: `2q − p \le 10`. L3: `q + 2p = 4 + 2(−2) = 0`, `2q − p = 8 + 2 = 10 ✓`; the partner part of the bar shrinks to nothing. L4: `7 × 10 = 70`; two method cards, "Map" and "Partner square".

**traps** (chapter "Common traps"; choice row on top, one red card per line, E stays green)
- L0, A: `a_{13} = 10`, missing `× 7`.
- L1, B: `7 × \dfrac{10}{2} = 35` ✗ beside `\dfrac{6.4 + 13.6}{2} = 10` (first and last of the seven, already averaged).
- L2, C: `p = 1, q = 4`: `2 × 4 − 1 = 7`, `7 × 7 = 49`, tag "p can be negative".
- L3, D: `p = −1, q = 4`: `2 × 4 + 1 = 9`, `7 × 9 = 63`; `1 + 16 = 17 < 20`.

**variant** (chapter "Your turn: a variant"): card `a_2^2 + a_5^2 \le 45`, largest `a_6 + a_7 + a_8 + a_9 + a_{10}`? Changed numbers highlighted. No choices, a neutral ramp of 10 posts (post 2 = 2, post 5 = 3). **try2**: pause, hold 5, `<Countdown seconds={5}>`, the card visible.

**variant-sol** (hold 1.5): L0: `10 − 6 + 1 = 5`, post 8 amber. L1: arcs 2→5, 5→8, "3 steps" each; `p = a_2, q = a_5, a_8 = 2q − p`. L2: small map, radius √45, dot t left and 2t up; `5t^2 = 45, t^2 = 9, t = 3`. L3: `p = −3, q = 6`, `a_8 = 2 × 6 + 3 = 15`. L4: `5 × 15 = 75` in `Answer`, chime at the end; check chip `9 + 12 + 15 + 18 + 21 = 75`.

**recap** (chapter "Recap", hold 2): L0: `total = count × middle` over the final ramp. L1: left the map with its last line, right the two partner squares. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: **"Two Are Capped"** ("Capped" in red). Figure: the neutral ramp over its numbered posts, big and thick, posts 3 and 8 in purple and green under one small red cap each, a big "?" above posts 10–16. No heights, no steep ramp, no post 13 highlight, no choice row, nothing below the ground.

## Title choice (5 pairs considered)
1. "16 Posts, One Ramp: How High Can It Go? | AMC 10 Sequences" / "Two Are Capped" (chosen)
2. "Two Capped Terms: How Big a Sum? | AMC 10 Sequences" / "Push the End Up"
3. "63 or 70? How Big Can 7 Terms Get? | AMC 10 Sequences" / "Tilt the Ramp"
4. "One Limit, 7 Later Terms: Max Sum? | AMC 10 Algebra" / "How High?"
5. "The Middle Term Trick for a Max Sum | AMC 10 Sequences" / "Seven in One"
#1 beat #2: it leads with an object a kid can picture, and the thumb adds the missing half of the puzzle.
Query test: "AMC 10 arithmetic sequence problem", "maximum sum of arithmetic sequence", "Cauchy-Schwarz AMC 10": in the title or the first 3 text lines of the description.
