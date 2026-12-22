# Builder brief: 2026-12-22-square-minus-two-thrice

Question `amc_practice_amc10_mock_test_template:c2-004` (AMC 10, level 5): f(x) = x² − 2. How many real x satisfy
f(f(f(x))) = x? Choices A 2 / B 4 / C 6 / D 7 / E 8. **Answer 8 (E).** Variant: g(x) = 2x² − 1, g applied four times = x → **16**.
`verify.py` (< 1 s): sympy real roots of the degree-8 polynomial (8 distinct, all in [−2, 2]), sign-change brute force,
"no solution outside [−2, 2]", 2 / 4 / 8 monotone full-height pieces for f, f∘f, f∘f∘f, the 9 piece ends, the 2cos θ
angles (match the roots), every trap number, and the variant (16 roots, all in [−1, 1]).
Duplicate check: no existing video uses x² − 2 iterated. Related (sweep counting, different functions/methods):
`2026-11-30-tent-map-three-folds`, `2026-12-01-robot-home-six-turns` (tent map), `2026-12-15-roller-coaster-cubic`,
sibling `2026-12-22-cubic-echo-count` (f(f(f(x))) = f(x), cubic). This one adds the "trap in a box" step, the degree bound and the
2cos θ angle-doubling trick, so it is not a numbers-only copy.

Hook pattern: **which is bigger / guess first** ("Which has more solutions: f(x) = x, or f(f(f(x))) = x?"). 60 lines.
`caption_digits: true`. Sign-off "Now go try the variant again without me!" (SignOff text: "Try the variant without me!").
App-first: `"mp4": "pending"`, no mp4. Thumb hook: **"Which Has More?"**. Title: "f(f(f(x))) = x for x² − 2: How Many x? | AMC 10 Functions"
(picked over "Plug x² − 2 In 3 Times: How Many x Come Back?" because f(f(f(x))) is exactly what a kid types into search).

## Global rules
- Never show the graph of f(f(x)) before sol1-double L1, nor f(f(f(x))) before sol1-double L2. No f(f(f)) graph anywhere in
  intro / question / asked / try1 (it would show 8 crossings = the answer).
- The answer "8 / choice E" badge only at sol1-degree L3 (chime at the END of that line). The 8 crossing dots appear at
  sol1-double L3 ("at least eight") — that's reasoning, fine, but no "= 8 solutions" chip before sol1-degree L3.
- Variant: never show 16 (no g⁴ graph, no "16" chip) before variant-answer L3 ("two, four, eight, sixteen").
- Colours: f / curve = primary green `#0cc281`; the line y = x = purple `#7b61ff`; crossing dots = orange `#f59e0b` with a white ring;
  the box = dark grey `#333` 4 px outline with a pale fill `#f5f7fa`; traps red `#ef4343`, answer green `#21c45d`.
- All maths ≥ 48 px. Curves drawn by sampling the SAME formula as verify.py (f(t) = t² − 2), ≥ 1500 samples for f∘f∘f
  (its end pieces are steep and only 0.15 wide).

## The box (shared figure, scenes asked → traps)
Maths plane, y up. Box [−2, 2] × [−2, 2]. Centre (600, 460) px, scale 160 px per unit → box corners x 280…920, y 140…780.
Axes through (0, 0) thin grey; tick labels −2, −1, 1, 2 at 48 px outside the box (x labels at y ≈ 830, y labels left of x = 280).
Right panel x 1000…1880 for formula rows.
- y = x: purple, from corner (−2, −2) to (2, 2). It touches the top/bottom edges ONLY at those corners.
- f: parabola from (−2, 2) down to (0, −2) and up to (2, 2). Crossings with y = x: (−1, −1) and (2, 2).
- f∘f piece ends (x): −2, −1.414, 0, 1.414, 2 with heights 2, −2, 2, −2, 2.
- f∘f∘f piece ends (x): −2, −1.848, −1.414, −0.765, 0, 0.765, 1.414, 1.848, 2; heights alternate 2, −2, 2, …, 2.
  Its 8 crossings (one per piece, left to right): −1.879, −1.802, −1, −0.445, 0.347, 1.247, 1.532, 2.
  (Check: crossing 8 is the corner (2, 2), the END of the last piece; no two pieces share a crossing.)

## Scenes
**intro** (L0–L1; chapter "The question"): from frame 0 two cards side by side: left "f(x) = x", right "f(f(f(x))) = x", a big "?"
between, and under them "f(x) = x² − 2" (64 px). L0: the left card then the right card pulse as named. L1: a "Guess!" pill pops
(the one strong motion beat of the intro). No graphs, no counts.
**question** (L0–L3): full question card (prompt + choices row A 2 · B 4 · C 6 · D 7 · E 8, KaTeX `\(\)` as in bank) by ~8 s.
L0 highlight "f(x) = x² − 2"; L1 highlight "f(f(f(x))) = x"; L2 the choice row lights left to right. L3 name line: no visual change.
**asked** (L0–L1): L0: a "machine" row: x → [f] → [f] → [f] → x (three green boxes, arrows), the last x in purple ("want x back").
L1: the empty box figure fades in with ONLY the line y = x drawn (no curve yet) and the label "solution = curve meets y = x".
**try1** (pause, hold 5): PauseCard, Countdown seconds={5}, question card small at top.

**sol1-box** (chapter "Solution 1: count the sweeps"): right panel rows, a number line on the left (not the box yet).
L0: title chip "Step 1: trap the solutions in a box". L1: chain chips 3 → 7 → 47 with arrows labelled "f", growing to the right.
L2: row `x^2-2-x=(x-2)(x+1)` . L3: under it, for x > 2: `x-2>0`, `x+1>0` ticks → `f(x)>x` and `f(x)>2` (two green chips).
L4: staircase arrow x < f(x) < f(f(x)) < f(f(f(x))) (KaTeX row), red ✗ over "= x".
L5: row for x < −2: `f(x)=x^2-2>2` → then same climb, ✗. Show e.g. −3 → 7 → 47 as the example chips.
L6: number line with the segment [−2, 2] shaded green, labelled "the box", the outside rays red with "no solutions".
**sol1-sweeps**: box figure (coords above). L0: the empty box + axes draw in. L1: the left half of the parabola draws from (−2, 2) to
(0, −2) with a down arrow "2 → −2" beside it. L2: the right half draws (0, −2) → (2, 2), arrow "−2 → 2"; then both halves get a
"sweep 1", "sweep 2" tag (48 px) in empty space (left tag near (−1.6, −1.2)… check it clears the curve; right tag near (1.4, −1.4)).
L3: the purple line y = x draws corner to corner. L4: on sweep 1, mark its top end (−2, 2) "above the line" and bottom end
(0, −2) "below the line" (small ▲/▼ markers), same for sweep 2. L5: orange dots at (−1, −1) and (2, 2) with labels "x = −1", "x = 2";
right panel: `f(-1)=-1`, `f(2)=2`.
**sol1-double**: L0: keep f; along sweep 1 a moving dot runs from (−2, 2) down to (0, −2) while a vertical readout "f(x)" on the
right panel slides from 2 to −2 (values stay in [−2, 2], so it never shows a choice value). L1: replace with the graph of f∘f
(4 pieces, draw left to right piece by piece, each piece tagged 1–4 as it lands). L2: "2 × 2 = 4 sweeps" row, then the graph of
f∘f∘f draws piece by piece with a counter "sweeps: 1 … 8" (step the counter per piece, never a smooth tween), row "4 × 2 = 8 sweeps".
L3: the purple line, then the 8 orange crossing dots pop one per piece, left to right (positions listed above). Right panel: "≥ 8 solutions".
L4: highlight the piece ends on the top and bottom edges (small grey dots at the 7 inner ends) and flash the line's only edge
contacts, the two corners; caption-level note "ends are on the edges, away from the line".
**sol1-degree**: right panel rows, box shrinks left. L0: "≤ ?" chip. L1: row `f(f(f(x)))=((x^2-2)^2-2)^2-2`. L2: row
`= x^8 - \dots` (show `x^8` term highlighted) and `\text{degree } 8 \Rightarrow \le 8 \text{ solutions}`. L3: "≥ 8" and "≤ 8" chips slide
together → "= 8"; Answer badge **E · 8** (chime at line end). Confetti allowed here only.

**sol2** (chapter "Solution 2: the angle trick"): left: a circle of radius 2 (centre (560, 470), 160 px per unit → radius 320) with
a point at angle θ on the upper half; its shadow on the horizontal diameter is x = 2cos θ (dashed drop line). Right panel rows.
L0: title chip "if you know cosine". L1: the point sweeps θ from 0° to 180° (upper half only) and the shadow sweeps 2 → −2; row
`x = 2\cos\theta,\ 0^\circ \le \theta \le 180^\circ`. L2: row `f(x) = 4\cos^2\theta - 2`. L3: row `= 2\cos 2\theta` with the
note `\cos 2\theta = 2\cos^2\theta - 1`; on the circle, a second point at angle 2θ (θ = 30° → 60° for the demo). L4: row
`f(f(f(x))) = 2\cos 8\theta`, then `\cos 8\theta = \cos\theta`. L5: two small circle icons: "match" (same point) and "mirror"
(reflection over the horizontal axis), plus "± full turns of 360°". L6: row `7\theta = 360^\circ k` → chips θ = 0, 360/7, 720/7, 1080/7
(show ≈ 0°, 51.4°, 102.9°, 154.3°); draw those 4 points on the upper semicircle in green. L7: row `9\theta = 360^\circ k` → `\theta = 40^\circ k`.
L8: chips 0°, 40°, 80°, 120°, 160° and those 5 points in purple (0° gets both colours). L9: row `4 + 5 - 1 = 8`; drop the 8 shadows to
the diameter → 8 dots (−1.88 and −1.80 are only 13 px apart: don't label the dots; list the 8 x values 2, 1.53, 1.25, 0.35,
−0.45, −1, −1.80, −1.88 as a 2-row chip grid on the right panel instead). L10: chip `x = 2\cos 40^\circ \approx 1.53`.

**traps** (chapter "Common traps"): four trap cards, red heading, one per choice, each over the box thumbnail on the left:
- L0: card A "2" — box with f only, 2 dots; note `f(x)=x` only.
- L1: card B "4" — box with f∘f (4 pieces, 4 dots: −1.618, −1, 0.618, 2); note "2 rounds, not 3".
- L2: card C "6" — row `8 - 2 = 6`, the dots at −1 and 2 struck through. L3: green rebuttal: `f(x)=x \Rightarrow f(f(f(x)))=x`, both dots restored.
- L4: card D "7" — row `8 - 1 = 7`, the corner dot (2, 2) struck. L5: rebuttal `f(2)=2` → dot restored, all 8 dots back.

**variant** (chapter "Your turn: a variant"): L0: card `g(x) = 2x^2 - 1`; L1: `g(g(g(g(x)))) = x`, "how many real x?".
**try2** (pause, hold 5): Countdown seconds={5}, variant card visible.
**variant-answer**: L0: row `2x^2-1-x=(2x+1)(x-1)>0 \text{ for } x>1`. L1: chain example 2 → 7 → 97 (g(2) = 7, g(7) = 97) and
"x < −1 ⇒ g(x) > 1". L2: number line, [−1, 1] shaded "the box". L3: box [−1, 1]² with g's 2 sweeps ((−1, 1) → (0, −1) → (1, 1)),
then a sweep counter stepping 2 → 4 → 8 → 16 (chips; do NOT draw g⁴). L4: "≥ 16". L5: `\text{degree } 2^4 = 16 \Rightarrow \le 16`,
answer badge **16** (chime at line end).

**recap** (chapter "Recap"): three icons in a row: 1) box with arrows pointing in ("trap in a box"), 2) zigzag with "count sweeps",
3) `\text{degree}` chip ("no extras"). L0 lights 1, L1 lights 2 then 3, L2 = `<SignOff start={at('recap', 2, 0.1)} text="Try the variant without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Which Has More?"** (shares no key word with the title). Figure: two panels side by side, each a small box
[−2, 2]² with the purple y = x line: LEFT panel labelled `f(x) = x` showing the parabola y = x² − 2 and its 2 orange crossing dots;
RIGHT panel labelled `f(f(f(x))) = x` with NO curve, just a big purple "?" in the box. Under both, `f(x) = x^2 - 2` at ≥ 56 px.
Never draw f∘f∘f or the number 8 on the thumb. No captions, no choice row.
