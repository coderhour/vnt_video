# Builder brief: 2026-12-25-half-turn-parabola-kiss

Question `amc_practice_amc10_mixed_template:c1-671` (AMC 10, level 4).
Prompt: The parabola \(y = x^2 - 2x - 8\) is rotated \(180^\circ\) about the point \((a, 0)\). The new parabola and the original parabola meet at exactly one point. What is the sum of all possible values of \(a\)?
Choices A −2, B 0, C 1, **D 2** (correct), E 4.
Core trick: a half-turn pairs up shared points, so a lone shared point must be the center itself; the center is on the curve and on the x-axis, so a is a root (4 or −2), sum 2.
Variant: y = x² − 4x + 7 about (a, 4) → **a = 1 or 3**. `verify.py` asserts every number below.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the chapter lines from tts.py.
Hook pattern: **real-world setup** (a skate bowl turned upside down is a hill). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Line numbers are 0-based within a scene. Captions with maths are in the `captions` map of narration.json: if you reword a line, change its key too.

## Packaging
Title "Flip a Parabola, Touch Once: Where? | AMC 10 Algebra". Thumb hook **"Pin It Here?"** (red).
Pairs considered (title hook / thumb hook):
1. "Flip a Parabola, Touch Once: Where?" / "Pin It Here?" (chosen)
2. "Two Parabolas, One Shared Point" / "Where's the Pin?"
3. "Spin y = x² − 2x − 8 Around: One Touch?" / "Not Just 4"
4. "Turn a Bowl Into a Hill" / "Just One Touch?"
5. "Rotate a Parabola 180°: One Meeting Point" / "Spin It Where?"
1 beats 2: it says what you do and asks a question, and the thumb shows a pin that fails (two crossings). 3's thumb gives a root away.

## Figure (maths coordinates, y up, EQUAL scale, so the half-turn is a true rotation)
- 40 px per unit: screen x = 436 + 40x, screen y = 480 − 40y. Clip curves to x −9.4…11.4 and y −9.4…9.4 (screen 60…892 by 104…856).
  Chapter pill sits above (top left, y < 104). Equations and text go on the right panel, x 940…1860.
- Bowl (original), green #0cc281: y = (x − 1)² − 9, vertex (1, −9), crosses the x-axis at −2 and 4.
- Hill (rotated), purple #7b61ff: y = 9 − (x − (2a − 1))², vertex (2a − 1, 9). Draw both from the formula with 5 px strokes, sampled every 0.05 units or finer.
- Pin: a pushpin with its tip exactly at (a, 0), so the tip marks the point. Label "(a, 0)" beside it on the side without a curve.
- Half-turn animation: rotate a dashed copy of the bowl rigidly about the pin from 0° to 180°, then swap in the solid hill. In-between positions stay dashed and faint (they are not the hill).
- Pins used:

| a | hill vertex | shared points |
|---|---|---|
| 0 (demo) | (−1, 9) | (2√2, −4√2) ≈ (2.83, −5.66) and (−2√2, 4√2) ≈ (−2.83, 5.66) |
| 4 | (7, 9) | (4, 0) only |
| −2 | (−5, 9) | (−2, 0) only |
| 1 (trap, sol 2) | (1, 9) | (−2, 0) and (4, 0) |
| 5 (sol 2) | (9, 9), clipped at the right | none |

- The curves are tangent at a lone shared point (slope 6 at (4, 0), slope −6 at (−2, 0)), so near it they look merged. That is real, not a bug.
  Never describe or mark it as an overlap. Use the gap bars in `sol1-check` L3 to show that they separate. Put only one dot there.

## Global rules (never show X before line Y)
- Until `sol1-lone` L2 use only the a = 0 demo pin (or, in `asked` L1, a slide between a = −1 and a = 0.5 that never reaches −2, 1 or 4). Do not print the demo pin's value; label it (a, 0).
- No x-axis numbers at −2, 1 or 4 and no dots at the bowl's x-intercepts before `sol1-solve` L3. Draw the axes with unlabeled ticks.
- Don't highlight choice D or show the sum 2 before `sol1-check` L4. Green ✓ only for true results, red #ef4343 only for traps.
- `traps` L3 (pin at 1 meets at −2 and 4) must not be previewed anywhere earlier, except the "two points" case in `sol2-solve` L7, which uses a = 0.
- Variant: never show 1, 3, or a pin on the curve before `variant-a` L4 (L0 uses the words only).
- All maths ≥ 48 px, stage above y = 860.

## Scenes
**intro** from frame 0: the bowl, pin at a = 0 and the hill faint. A small skateboarder dot in the bowl is optional. L0: dashed copy turns 180° about the pin and becomes the hill (rider removed before the turn).
L1: the pin wiggles in place, "?" above it. No shared-point dots, no numbers.

**question**: the full question card with the formula and all five choices, complete at the start of the scene, small figure (bowl only) beside it.
L1: highlight the equation. L2: highlight "180° about (a, 0)". L3: highlight "exactly one point". L4: highlight "sum of all possible values of a", then pulse the choices together.

**asked** L0: figure, pin labeled (a, 0), half-turn plays. L1: labels "bowl", "hill"; pin slides a from −1 to 0.5 and back to 0, the hill moves twice as far (vertex 2a − 1). L2: goal pills "exactly 1 shared point" and "add the values of a".

**try1**: pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-pair** (a = 0 demo)
- L0: hill hidden. One plain gray point at (5, 3), a dashed segment through the pin to its partner (−5, −3), equal tick marks on both halves.
- L1: gray pair fades, the hill is back, an orange dot P at (2.83, −5.66), ring around it, no coordinates. On "half-turn" a circular arrow appears around the pin.
- L2: rotate the whole pair of curves 180° about the pin: the green one lands on the hill's place, the purple one on the bowl's place. Keep static faint copies of both so the landing is visible. Then return to the usual colors.
- L3: P travels on a half circle about the pin (radius √40 ≈ 6.32) to P′ (−2.83, 5.66), dot and dashed segment P–pin–P′ with equal ticks.
- L4: right panel "away from the pin: 2 by 2", two dots joined by an arc.

**sol1-lone** L0: right panel, one dot alone, its partner slot crossed out. L1: the pin pulses, "its own partner". A gray pair slides in along the dashed segment towards the pin and merges into it.
L2: the pin slides along the axis from 0 to the right until its tip is ON the bowl (a = 4) with the hill following; stop there, one dot (dots for the crossings are hidden during the slide). This is the strong motion beat. No number yet. Text "pin is on the parabola".

**sol1-solve** (right panel rows, figure stays) L0: "height of the pin = 0", y = x² − 2x − 8, then a² − 2a − 8 = 0 (x morphs into a). L1: "? × ? = −8" and "? + ? = −2".
L2: −4 × 2 = −8, −4 + 2 = −2, then (a − 4)(a + 2) = 0. L3: a = 4 and a = −2, both dots with x-axis labels 4 and −2.

**sol1-check** (pin at 4) L0: two dashed "?" dots placed off the curves on the right panel, never on the figure.
L1: rows: bowl x² − 2x − 8, hill −x² + 14x − 40, x² and −x² highlighted. L2: x² − 2x − 8 = −x² + 14x − 40 → 2x² − 16x + 32 = 0 → tag "at most 2 solutions"; then "pin + pair = 3" with a red ✗.
  Small extra row, optional: 2(x − 4)² = 0, so only x = 4.
L3: two vertical gap bars, both with the bowl on top: at x = 5 from y = 5 to 7, at x = 3 from y = −7 to −5, tag "gap" (no numbers). One dot at (4, 0).
L4: the pin jumps to −2 (hill vertex (−5, 9), one dot at (−2, 0), ✓), then 4 + (−2) = 2, choice D green, chime at the END of the line.

**sol2-setup** L0: title row "How many points for any pin?". Figure back to a pin at a = 3 (d = 2), so d is positive and easy to see; not labeled with its number.
L1: x² − 2x − 8 = (x² − 2x + 1) − 9 = (x − 1)² − 9. L2: dashed vertical line x = 1 labeled "x = 1", arrow from it to the pin labeled d, row d = a − 1. Small note: "pin on the left: d is negative".
L3: arrow from the pin, t to the right (draw t = 1, so x = 4), vertical bar from the axis to the bowl would be 0 at x = 4, so use **t = 1.5** instead: x = 4.5, bowl height 3.25. Rows: x = a + t, x − 1 = d + t, bowl: (d + t)² − 9.
L4: the mirror arrow, t to the left (x = 1.5, bowl height −8.75), and the hill at x = 4.5 has height 8.75 (hill vertex (5, 9)). Dashed segment through the pin joins (1.5, −8.75) and (4.5, 8.75).
L5: rows: bowl at the partner (d − t)² − 9, then on "opposite" the hill: −((d − t)² − 9) = 9 − (d − t)². Don't print 3.25 or 8.75.

**sol2-solve** L0: (d + t)² − 9 = 9 − (d − t)² → (d + t)² + (d − t)² = 18.
L1: d² + 2dt + t² + d² − 2dt + t² = 18, strike BOTH 2dt terms, → 2d² + 2t² = 18. L2: d² + t² = 9 (box it, keep it through L7).
L3: "t = 0 → one point", beside it "t and −t → two points". L4: d² = 9, d = 3 or −3; number line with 1 in the middle, hops of 3 to 4 and −2 (a = 1 + 3, a = 1 − 3).
L5: 4 + (−2) = 2 ✓, chime. L6: "when to pick it" card.
L7: figure with a = 0 (one step from the middle line, 2 dots), then a = 5 (four steps, no dots). Tags "closer than 3: two", "3: one", "farther than 3: none". a = 0 has d = −1, distance 1.

**traps** L0: cards A −2 and E 4 with (a − 4)(a + 2) = 0, each root lit in turn, the other in a dashed red slot; "sum of ALL values".
L1: card B: x² − 8 = 0 with the lost −2x struck in red; x = 2√2 or −2√2; 2√2 + (−2√2) = 0. A "what you'd get if" story, not a common mistake.
L2: card C: number line −2, 1, 4, "average = (−2 + 4)/2 = 1", "sum = 2". L3: figure with a = 1: hill vertex (1, 9), dots at (−2, 0) and (4, 0), "2 points ✗".

**variant-q**: card with y = x² − 4x + 7, "180° about (a, 4)", "exactly one point", "all possible values of a?". L1: pulse the 4 in (a, 4).
Own figure window, equal scale 80 px per unit: screen x = 300 + 80x, screen y = 800 − 80y, clip x −2.5…6.5 and y −0.5…8.4. Bowl y = (x − 2)² + 3, vertex (2, 3). The pin line y = 4 dashed, pin off the curve at a = 0 (point (0, 4)), label (a, 4).
**try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-a** L0: "lone point = pin → pin on the parabola" (words only, the figure stays). L1: a² − 4a + 7 = 4, with a red-struck "= 0" beside it. L2: a² − 4a + 3 = 0. L3: (a − 1)(a − 3) = 0.
L4: a = 1 or a = 3, dots (1, 4) and (3, 4); hills y = 5 − x² (vertex (0, 5)) for a = 1, then y = 5 − (x − 4)² (vertex (4, 5)) for a = 3, one at a time. Chime at the end.

**recap** L0: the a = 0 demo pair with the dashed segment, then the pin at a = 4 with its one dot. L1: the pin pulses, "the center stays put". L2: SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Pin It Here?" at 96 px, red. Figure: bowl (green) and hill (purple) at a = 0, 10 px strokes, a large red pushpin at the origin, a curved half-turn arrow round it, and dots on the two crossings.
No numbers, no equation, no pin on a curve (that would show the key idea).
