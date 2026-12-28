# Review
Re-solved blind: G(xy - 1) = 45, coprime splits 2 + 1 + 2 + 2 + 1 + 1 = 9 (C). Variant 6. verify.py passes; every number, label and choice letter on screen is right, no parent leftovers.

1. NICE sol2 L3: the voice says "whole to x or whole to y", but the 16 block only ever goes into x. Move it on to y on "y", then break it.
2. NICE question: the prompt re-wraps ("minus" jumps to line 2) when the highlight turns bold. Fixed line break in the wide card.
3. NICE sol1-cases / sol1-reveal / variant-answer: the split chips nearly touch (5 px). Widen the step.
4. NICE sol1-reveal L2: the "9" badge touches the (45, 90) chip. Move it down.
5. NICE sol1-cases, traps E: strikes sit above the middle of the crossed-out text. Lower them.
6. MUST sol2 L3: the red chip "x and y would share a 2" is on screen for only 18 frames (0.6 s). Show it from the second "x" to the end of the line.

## Fixed
1. The block goes into x, moves whole to y, then breaks across both homes and bounces back.
2. Line break before "minus" in the wide prompt card: no re-wrap.
3. Split chips are 198 px apart.
4. Badge and confetti 30 px lower.
5. Strikes lowered to the middle.
6. The chip now stays about 2.6 s.
