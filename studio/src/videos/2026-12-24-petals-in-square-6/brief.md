# 2026-12-24-petals-in-square-6

Question `amc_practice_amc8_mixed_template:c1-812` (AMC 8-style, level 5). Answer: **18π − 36**, choice B (index 1).
Variant (side 8): **32π − 64**.

Prompt: "Inside a square with side length \(6\), a semicircle is drawn inward on each side, as shown. The semicircles overlap in four
petals. What is the total area of the four shaded petals?"
Choices: A 9π − 18, B 18π − 36, C 18π − 18, D 36π − 72, E 36π − 36.

## Scenes
- Intro and question: the square with four half circles, petals shaded violet, side 6, the five choices.
- Asked: each side is a diameter (6), radius 3, a petal is the overlap of two half circles; then a pause.
- Solution 1: cut into four 3 by 3 squares, one petal each. One slice = quarter circle − triangle = 9π/4 − 9/2.
  A petal is 9π/2 − 9, four petals are 18π − 36 (about 20.5, 57% of 36).
- Solution 2: the four half circles add to 18π. They cover the whole square and overlap only two at a time, on the petals.
  So 18π = square + petals, and petals = 18π − 36.
- Variant: side 8, radius 4, 4 × 8π − 64 = 32π − 64.
- Recap: overlap = areas added up − area covered.

## Traps
- A 9π − 18: only one slice of each petal.
- C 18π − 18: takes away only half of the square.
- D 36π − 72: the petals doubled at the end.
- E 36π − 36: four full circles instead of half circles.
- C, D and E are larger than the square's area, 36.

## Parent
`2026-10-30-half-circle-petals` (twin): side 4 there, and it asks for the area outside the petals. Here the petals are asked for.
