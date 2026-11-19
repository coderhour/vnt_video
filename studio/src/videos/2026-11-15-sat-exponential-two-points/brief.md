# Builder brief: 2026-11-15-sat-exponential-two-points

Contract: `narration.json` + `verify.py` + `question.json` (bank sat_math_advanced_math_template:c1-197). Don't change any maths or meaning.
SAT, not AMC: on-screen marker "SAT-style" (never "AMC"); Thumb chip "SAT Math Practice". Never write "SAT" as a bare noun on screen
("SATs", "the SAT says"); "digital SAT" in narration is fine. Choices lettered A–D: A −294, B 2, C 3, D 6. Viewers are teens 14–17.
Sign-off: `<SignOff start={at("recap", 3, 0.1)} text="Keep exploring!" />` on the last recap line.

## THE ANSWER LEAK (most important)
f(0) = a = 2 is the curve's y-intercept, so anything that shows the curve at x = 0, the table cell under x = 0, or a/“a =” readout leaks it.
- Before sol1b line 4 ("six divided by three is two"): never draw the true curve y = 2·3^x left of x = 2. Draw it only on x ∈ [2, 5]
  (dashed or fading out at x = 2), with a gold "?" at the y-axis. No y-axis tick numbers at all before the reveal (only the two labelled
  points (2, 18) and (5, 486) as point labels).
- Table in sol1: cells for x = 0 and x = 1 show "?" until sol1b L3 (f(1) = 6 fills) and sol1b L4 (f(0) = 2 fills). Cells for x = 3, 4
  stay "?" until sol1b L1 (54, 162 fill as they're said).
- "b = 3" (choice C) is fine to show from sol1 L6; it's not the answer.
- Desmos panel in sol3 comes after the reveal, so a = 2 there is fine.
- The intro/thumbnail may show the WRONG straight line hitting −294 (it's the trap, labelled in red). Never show "2" as a value before
  the reveal.
- Variant: g(0) = 320 is g's y-intercept. Variant prompt card has no graph with a numbered axis; the halving table (320, 160, 80, 40, 20)
  only appears in variant-sol, with "?" at x = 0, 1 until L4/L5.
- Thumb: the two points (2, 18) and (5, 486) on the curve segment x ∈ [2, 5], the red dashed straight line through them diving below the
  x-axis, a big gold "?" on the y-axis. Hook in red: "Think it's −294?" Chip "SAT Math Practice". No "2", no y-axis numbers.

## Graph
Maths coordinate plane, y up (see 2026-10-29-triangle-in-square). The numbers span −294 … 486, so use a NON-square window:
x ∈ [−0.6, 5.6], y ∈ [−340, 520]. At this scale y = 2 at x = 0 is visually on the x-axis, which is good (no readable intercept even
after the reveal; after the reveal, label the point "(0, 2)" with a callout). Exponential curve primary green #0cc281, plotted from
y = 2·3^x (same formula as verify.py), drawn on [2, 5] before the reveal and on [−0.6, 5.6] after. Trap straight line red #ef4343
dashed: y = 156x − 294 (through (2, 18) and (5, 486), y-intercept −294 — verify.py). Points (2, 18), (5, 486) as gold dots with
labels. Graph on the left, equation rows (KaTeX, ≥ 48 px) on a right panel. Keep the stage above y ≈ 860 (captions).

## Scenes (key visuals per line)
- intro: graph from frame 0: the two gold points + the green curve segment [2, 5]. L1: the red dashed line draws through both points
  and keeps going down to the y-axis; chip "−294" at its y-intercept, red. L2: big red "✗" on the −294 chip; "?" appears on the y-axis.
- question: full prompt card (KaTeX: f(x) = a · b^x, a and b positive constants, f(2) = 18, f(5) = 486, f(0) = ?) + 4 choices
  A −294, B 2, C 3, D 6, all on screen by ~8 s. Small graph stays visible (curve segment only).
- asked: L1 a row of arrows "×b ×b ×b" under x = 0 … 5 labels. L2 highlight "f(2) = 18" and "f(5) = 486" in the prompt (gold points pulse).
  L3 highlight "f(0)" and pulse the "?" on the y-axis.
- try1: PauseCard, Countdown seconds=5, question still visible.
- sol1: table with header x = 0 1 2 3 4 5 and output row ? ? 18 ? ? 486 (big, ≥ 52 px). L2 "×b" arrows between neighbouring cells.
  L3 bracket over x = 2 … 5 labelled "3 steps". L4 row 18 · b · b · b = 486. L5 b³ = 486 ÷ 18 = 27. L6 b = 3 (3³ = 27), arrows relabel "×3".
- sol1b: L1 cells for x = 3, 4 fill 54, 162 in time with the voice, then a green check on 486. L2 arrows flip to point left, relabel "÷3".
  L3 18 ÷ 3 = 6 fills the x = 1 cell ("f(1) = 6"). L4 6 ÷ 3 = 2 fills the x = 0 cell. L5 Answer chip "f(0) = 2  (B)" (chime at END of
  L5); NOW the green curve extends left to x = −0.6 and the "?" on the y-axis becomes the point (0, 2) with a callout.
- sol2: equation rows: ① a·b² = 18, ② a·b⁵ = 486 (L2). L3 the fraction (a·b⁵)/(a·b²) = b³ with the two a's struck through
  (`\dfrac`). L4 b³ = 486/18 = 27 → b = 3. L5 a · 9 = 18 → a = 2. L6 f(0) = a · b⁰ = a · 1 = 2 (b⁰ = 1 highlighted). L7 two badges
  "near x's: table" / "far apart: divide".
- sol3: draw OUR OWN calculator-style panel (white card, no Desmos screenshot/logo). L2 a 2-row table x₁ | y₁: 2 | 18, 5 | 486.
  L3 typed expression line y₁ ~ a·b^{x₁} (the "~" highlighted, small note "~ = fit"). L4 result box "a = 2, b = 3". L5 expression
  y = 2·3^x, mini graph through both points and crossing the y-axis at (0, 2).
- traps: three cards in a row. Card "−294" (red): L2 the big graph with the red dashed line; L3 "+156 +156 +156" over the three steps
  from 18 to 486 (468 ÷ 3 = 156); L4 18 − 2·156 = 18 − 312 = −294; L5 the curve stays above the x-axis, note "a, b > 0 → f(x) > 0",
  −294 struck out. Card "3": L6 "b = 3 is the growth factor, not f(0)". Card "6": L7 18 ÷ 3 = 6 = f(1), then "2 steps back: ÷3 ÷3"
  arrow from x = 2 to x = 0. L8 rule card "exponential: × not +  ·  count the steps".
- variant: prompt card g(x) = a·b^x, a, b > 0, g(2) = 80, g(4) = 20, g(0) = ? (no graph with numbers). try2 pause card seconds=5.
- variant-sol: L1 (a·b⁴)/(a·b²) = b² = 20/80. L2 b² = 1/4 → b = 1/2 (a small "−1/2" struck out, "b > 0"). L3 table x = 0 … 4,
  arrows "×½" to the right, "×2" to the left. L4 160 fills x = 1. L5 320 fills x = 0, Answer chip "g(0) = 320" (chime). L6 small
  note "got 140? straight-line slip" (80 + 2·30 = 140).
- recap: 3 rule rows (× b per step · divide to cancel a · walk back to x = 0, f(0) = a), then the SignOff on line 4.

## Packaging
meta.json exists (title, description, contest "SAT", tags, pinned_comment, short.challenge 2). Replace the literal "CHAPTERS" line in its
description with the tts.py chapter list. Leave no "status". Fill the rest of `short` later (math-short).
