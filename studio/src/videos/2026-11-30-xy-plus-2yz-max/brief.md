# Build brief: 2026-11-30-xy-plus-2yz-max

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c4-078` (difficulty 5, inequalities).
Answer **√5/2** (choice B, index 1), reached at x = 1/√10, y = 1/√2, z = 2/√10.
Variant (x² + y² + z² = 2, maximise 3xy + 4yz): answer **5**, at (3/5, 1, 4/5).
`narration.json` (60 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS,
and list every reworded line. `caption_digits` is on, and `captions` overrides every line that has a root, power or fraction.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 with screen y pointing down.
Keep the stage above y ≈ 860. App-first: `meta.json` has `"mp4": "pending"` (no full render).

Bank prompt (verbatim on the question card): "Real numbers \(x\), \(y\) and \(z\) satisfy \(x^2+y^2+z^2=1\). What is the
largest possible value of \(xy+2yz\)?" Choices in this order: (A) 1 (B) √5/2 (C) √2 (D) 3/2 (E) √5. Use `\dfrac{\sqrt5}{2}`
and `\dfrac32` so the digits stay ≥ 48 px.

Hook pattern: **real-world setup**, as assigned. It is a game: "pick three numbers whose squares add up to exactly one; your
score is xy + 2yz".
Thumb hook: **"Think It's 3/2?"**. Title: "x²+y²+z²=1: Max of xy + 2yz? | AMC 10 Algebra". The two share no words.

## TTS notes
- "x y", "y z", "x z", "y r" are letters said one by one. "xy"/"XY" in a transcript is fine because it gets normalised. If a
  letter drops, reword the line minimally ("x times y").
- "root five over two", "one over root ten", "five over root twenty": these must be heard exactly.
- "two x minus z, squared": the comma pause matters. If it is heard as "two x minus z squared", reword to
  "the square of two x minus z".
- "r squared" may come out as "are squared". Reword to "the radius squared" if `--check` flags it.
- "Choice A/B/C/D/E": every letter must stay audible.

## Global rules
- Full question card + choice row on screen by about 8 s. Put both up at the start of `question`.
- Never show √5/2 as an answer or a ✓ on B before sol1-balance L9 ("That's choice B!"). Put the chime at the END of that line.
  Up to then, the only places √5/2 appears are the choice row and the "at most √5/2" bound on sol1-balance L7. Do NOT show
  the numeric 1.118 at all (decimals are never spoken).
- The pre-pause scenes show only the budget bar, the score formula, the prompt card and the choices. No circle, no line, no triangle.
- Never show the variant's answer 5 or (3/5, 1, 4/5) before variant-answer L4/L5.
- Shown == said. KaTeX rows end before x ≈ 1880, with one idea per row.
- Colours: x = primary `#0cc281`, y = secondary `#7b61ff`, z = orange accent (e.g. `#f59e0b`). Keep them the same everywhere
  (budget bar segments, letters in formulas). r (the circle radius) = text grey/dark `#333`. Traps `#ef4343`, correct `#21c45d`.

## Figure 0: the "squares budget" game (intro, question, asked, try1)
- A horizontal bar on the left, from x = 160 to x = 880 px (width 720 = "1") at y ≈ 300, 70 px tall. Label above it:
  "x² + y² + z² = 1".
- Intro L1: the bar fills with three coloured segments x², y², z². Intro L2: a score card "Score = xy + 2yz" appears under it
  (KaTeX ≥ 64 px), with x, y, z in their colours.
- The question scene shows the prompt card on the right (x 960–1880) and the 5-chip choice row under it. The bar + score card
  stay on the left, scaled down.
- asked L2: a sample round. The segments become exactly 4/9, 4/9, 1/9 of the bar (widths 320, 320, 80 px), with
  labels x = 2/3, y = 2/3, z = 1/3. The score card shows "= 4/9 + 4/9 = 8/9". 8/9 is not a choice (verify.py §3).
- asked L3: put a "?" beside the score: "Beat 8/9?".

## Solution 1: slide a line
**sol1-factor**
- L1–L2: the formula morphs: the y in xy and the y in 2yz both glow purple and travel out front, giving `y(x + 2z)`.
- L3: a small note `(−x, −y, −z)` → "same score, same squares" (one row, then it fades).
- L4: rows `x² + z² = 1 − y²` then `= r²`.
- L5: the math plane appears on the right half. Axes: horizontal **x** (right), vertical **z** (UP; maths axes,
  screen y down). Origin O at (1320, 520). Draw a circle of radius r = 230 px (generic; do NOT label a number on r, only "r").
  Show a dot P moving around the circle (a valid point at every frame), with readout "x + 2z = ?" (no numbers).

**sol1-line** (the strong visual)
- L1: draw a line with slope −1/2 in maths terms, i.e. on screen it goes 2 px right for every 1 px DOWN. Label it "x + 2z = c".
  Start position: through O (c = 0).
- L2: slide it outward (towards upper-right, along the direction (1, 2) in maths coordinates = screen (+1, −2)/√5). Leave faint
  ghosts at 2–3 earlier positions. Each position must still cross the circle. Animate c upward with no numeric readout.
- L3: the line stops tangent. Touch point T = O + 230·(1, 2)/√5 in maths terms = screen (1320 + 102.9, 520 − 205.7) ≈ (1423, 314).
  Draw radius OT and a right-angle mark at T between OT and the line.
- L4: on the line near T, a small step triangle "2 across, 1 down" (arrows). On OT, a step triangle "1 across, 2 up".
  The radius and the line are perpendicular; the slopes 2 and −1/2 confirm it (verify.py §4).
- L5: a little right triangle with legs 1 and 2, hypotenuse labelled √5.
- L6: label T with `(r/√5, 2r/√5)`. Put it outside the circle, up-right, at e.g. (1450, 250). Check that it clears the line.
- L7–L8: right panel rows: `x + 2z = r/√5 + 4r/√5` → `= 5r/√5` → `= √5·r`. Box `x + 2z ≤ √5 r` (keep it on screen into the
  next scene).

**sol1-balance**
- L1: row `score ≤ √5 · y · r`, and `y² + r² = 1`.
- L2: replace the plane with a right triangle. Hypotenuse = 1, horizontal, from A (1000, 720) to B (1440, 720) (440 px = 1).
  Start the right-angle vertex C at a generic point on the semicircle: centre M (1220, 720), radius 220, angle 50° from MB:
  C ≈ (1220 + 141.4, 720 − 168.5) = (1361, 552). Legs: CA labelled y (purple), CB labelled r (grey), hypotenuse "1".
  The legs are visibly unequal (y ≈ 0.91, r ≈ 0.42).
- L3: shade the triangle and show "area = y·r/2".
- L4: draw the semicircle on AB (dashed) and put a right-angle mark at C. C sits on it (Thales).
- L5: drop the height from C to AB. Then slide C along the semicircle (every frame is a valid right triangle) to the top
  (1220, 500). The height there = radius = 1/2. Rows: "height ≤ 1/2", "area ≤ 1/4".
- L6: at the top the triangle is isosceles. Show "y·r ≤ 1/2" and "y = r". Faintly mirror it into a square (half a square).
- L7: row `score ≤ √5 · 1/2 = √5/2` (a bound, not yet the answer; no ✓).
- L8: rows `y = r = 1/√2`, `x = 1/√10`, `z = 2/√10`.
- L9: `xy + 2yz = 1/√20 + 4/√20 = 5/√20 = √5/2`. ✓ on choice B, chime at the END of the line.

## Solution 2: two perfect squares (sol2)
Algebra on a single column (left-aligned at x ≈ 260), one row per line:
- L2: `(2x − z)² ≥ 0` → `4x² − 4xz + z² ≥ 0`
- L3: `+ (x² + 4xz + 4z²)` on both sides, with a brace labelling it `(x + 2z)²`
- L4: the −4xz and +4xz both get struck (`\cancel` on BOTH). Then `5x² + 5z² ≥ (x + 2z)²` and `5x² + 5z² = 5r²`
- L5: `(x + 2z)² ≤ 5r²` → `x + 2z ≤ √5 r` (highlight with the same box style as in sol1, "same as the line picture")
- L6: `(y − r)² ≥ 0` → `2yr ≤ y² + r²`
- L7: `= 1` → `yr ≤ 1/2` → `score ≤ √5 · yr ≤ √5/2`
- L8: show a mini-copy of the sol1 tangent picture on the right, with "2x − z = 0 ⇔ z = 2x" pointing at T.
- L9: a pill "No drawing needed: fast on a timed test".

## Common traps (traps): one red trap card per wrong choice, with its sum/reason on the card
- L1–L2 card A "1": `x = 0` → `score = 2yz ≤ y² + z² = 1`. Then a green note "using x does better: √5/2 > 1".
  (Show the comparison as squares if you need a number: `(√5/2)² = 5/4 > 1`.)
- L3–L4 card D "3/2": `xy ≤ 1/2` (needs z = 0) + `2yz ≤ 1` (needs x = 0) = 3/2. Strike it: "can't both happen".
- L5–L6 card E "√5": `x + 2z = √5` (needs y = 0) and `y = 1` (needs x = z = 0). Strike it: "no room for both".
- L7–L8 card C "√2": `(√2)² = 2` vs `(√5/2)² = 5/4`. A horizontal "ceiling" line at √5/2, with √2 drawn above it in red.
  Optional summary for L8: a number line with A below the ceiling, the ceiling at B, and C, D, E above it (don't print decimals).

## Variant (variant, try2, variant-answer)
- variant: card "x² + y² + z² = 2. Largest 3xy + 4yz?" The try2 pause card keeps it visible (`<Countdown seconds={5}>`).
- variant-answer L1: `y(3x + 4z)`. L2: a circle + tangent line again, radius step "3 across, 4 up" and a 3-4-5 triangle
  labelled 5. Touch point direction (3, 4)/5: if the circle centre is O and the radius is R px, T = O + R·(0.6, −0.8) on screen.
  L3: `3x + 4z ≤ 5r`, `y² + r² = 2`. L4: `y = r = 1`, `x = 3/5`, `z = 4/5`. L5: `5 × 1 × 1 = 5` with a green ✓ and the chime at the end.

## Recap
- L1: "Factor out the shared letter, then bound what's left."
- L2: a mini tangent picture (1 across, 2 up arrow) + "y² = r²" balance scale.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`

## Thumb (`Thumb` export via `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice". Hook at 96 px: "Think It's **3/2**?" with 3/2 in red `#ef4343`.
- Figure, big on the right: the x–z circle with 2 faint ghost lines and the tangent line touching it, plus the "1 across,
  2 up" arrow on the radius. No numbers, no √5/2, no choice row, no captions.

## Title + thumb-hook pairs considered
1. "x²+y²+z²=1: Max of xy + 2yz? | AMC 10 Algebra" + "Think It's 3/2?" (**chosen**)
2. "Squares Add to 1: How Big Can xy + 2yz Get? | AMC 10 Algebra" (61 chars, too long) + "Beat 8/9?"
3. "Think It's 3/2? The xy + 2yz Trap | AMC 10 Algebra" + "Squares = 1"
4. "One Budget, Three Numbers: Max xy + 2yz | AMC 10 Algebra" + "How High?"
5. "Pick 3 Numbers, Squares = 1: Top Score? | AMC 10 Algebra" + "Not √5!"
Pair 1 beat pair 3 because its title holds the exact formula people search for ("x^2+y^2+z^2=1 max"), and the trap goes to the thumb, so the two don't repeat each other.
