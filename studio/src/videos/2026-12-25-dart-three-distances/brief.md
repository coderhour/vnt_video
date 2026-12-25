# Builder brief: 2026-12-25-dart-three-distances

Question `amc_practice_amc10_mixed_template:c1-522` (AMC 10-style, level 4, no bank figure).
Prompt: Point \(P\) is chosen at random inside an equilateral triangle. What is the probability that the three distances from \(P\) to the sides of the triangle can be the side lengths of a triangle?
Choices A 1/8 | B 1/6 | **C 1/4** (correct_index 2) | D 1/3 | E 1/2.
Core trick: the three distances always add to the height h, so each must be under h/2; that leaves the middle (midpoint) triangle, 1/4 of the area.
Variant: one distance is more than twice the other two put together → **1/3**.
Hook pattern: which is bigger / guess first (paid off in `sol2-fold` L5).
Not duplicates: the broken-stick videos (`2026-12-21-stick-triangle-tenth`, `2026-12-22-stick-cut-left-quarter`) cut a stick; `2026-11-18-point-in-equilateral` gives the distances and asks for a length.
Contract: `narration.json` + `verify.py` (asserts every number and coordinate below). Lines are 0-based (L0 = first line of a scene).

Title: "Random Dot, Three Distances: Triangle? | AMC 10 Probability". **Thumb hook: "Will They Fit?"** It beat the runner-up because it makes a parent look at the three sticks, and shares no word with the title.
Other pairs: "3 Sticks From a Random Dot | AMC 10 Probability" + "Triangle or Not?" (runner-up; loses the search word "distances"); "Can These Three Distances Make a Triangle? | AMC 10" + "Yes or No?"; "One Random Dot, Three Paths | AMC 10 Probability" + "What Are the Odds?"; "Mostly Yes or Mostly No? | AMC 10 Probability" + "Guess First" (says nothing about the problem).
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Before `sol1-cut` L0: no halfway line, no midpoints, no middle triangle, no shaded winning region. Before `sol1-cut` L2: no 1/4 outside the choices row; C is not highlighted before `sol1-cut` L6.
- Before `sol1-sum` L0: never write a sum of three sticks (no "= 12") beside the examples.
- Intro: the dot wanders with its sticks, but shows no lengths and no win/lose colours or tally.
- Variant: no line at 8, no 1/9 and no 1/3 before `variant-answer`.
- Stick colours everywhere: bottom = green `#0cc281`, left = purple `#7b61ff`, right = blue `#2f8fe8`. Losing regions = light red (`#ef4343` at 18 %), winning region = light green (`#21c45d` at 25 %). Every stick has a small right-angle mark at its foot.
- Sticks are listed (bottom, left, right). "Left stick" = the stick to the left SIDE of the triangle; when it's the long one, the dot is in the RIGHT corner.
- Maths ≥ 48 px, `\dfrac` for fractions, stage above y = 860. Badge "AMC 10-style". Chime at the END of both reveal lines, ticks on both countdowns.

## Main figure (screen px, y down, 50 px per unit, height 12 = 600 px)
A (620, 180) top, B (273.6, 780) bottom left, C (966.4, 780) bottom right. Right panel x 1080–1860 for text and equations.
P for sticks (b, l, r), b + l + r = 12: `x = 620 + (l − r)/12 · 346.4`, `y = 780 − 50b`.
Feet: bottom `(x, 780)`; left side `(x − 43.3l, y − 25l)`; right side `(x + 43.3r, y − 25r)`.

| dot | sticks b, l, r | P | feet: bottom, left, right |
|---|---|---|---|
| loser | 2, 3, 7 | (504.5, 680) | (504.5, 780), (374.6, 605), (807.6, 505) |
| winner | 3, 4, 5 | (591.1, 630) | (591.1, 780), (417.9, 530), (807.6, 505) |
| centre | 4, 4, 4 | (620, 580) | (620, 780), (446.8, 480), (793.2, 480) |
| near a corner | 11.4, 0.3, 0.3 | (620, 210) | (620, 780), (607, 202.5), (633, 202.5) |
| border | 6, 2, 4 | (562.3, 480) | (562.3, 780), (475.7, 430), (735.5, 380) |
| mirror, top | 9, 1, 2 | (591.1, 330) | (591.1, 780), (547.8, 305), (677.7, 280) |
| mirror, right corner | 1, 8, 3 | (764.3, 730) | (764.3, 780), (417.9, 530), (894.2, 655) |
| mirror, left corner | 2, 3, 7 (= the loser) | (504.5, 680) | as above |

Midpoints: AB (446.8, 480), BC (620, 780), CA (793.2, 480). Short sticks (≤ 2 units = 100 px) take their number beside the stick, not on it.
"Stick bench" (right panel): the same sticks at 50 px per unit, laid out as two short ones end to end above the longest one, so the comparison is to scale; a winner then folds up into its triangle.

## Scenes
**intro** (chapter "The question"): main figure from frame 0. L0 the three sticks grow from the dot on "three sticks", then lift off to the right panel towards a dashed triangle outline with "?" on "triangle". L1 pills "Mostly yes?" / "Mostly no?".
**question**: full question text and the choices row up by about 8 s, figure small. L0 Mark "chosen at random" and "equilateral triangle"; P drops in. L1 the three sticks draw, Mark "side lengths of a triangle". L2 name line, no wordmark.
**asked**: main figure. L0 a slanted path to the bottom side swings to the perpendicular one, right-angle mark appears; then all three sticks. L1 height bracket "12" beside the triangle. L2 loser dot, numbers 2, 3, 7; bench `2 + 3 = 5 < 7`, red cross, visible gap. L3 dot slides to the winner spot, 3, 4, 5; bench `3 + 4 = 7 > 5`, folds into a triangle, green check. L4 rule card "longest < other two together"; goal chip "winning share of the area = probability".
**try1**: pause card with the question, `<Countdown seconds={5}>`.

**sol1-sum** (chapter "Solution 1: Cut off the corners"):
 L0 `2 + 3 + 7 = 12`, `3 + 4 + 5 = 12`, height bracket 12 pulses, "luck?". Keep the winner dot on the figure. L1 PA, PB, PC draw; the three triangles PBC, PAB, PCA tint in the colour of their stick. L2 in each, base (side of the big triangle, labelled s) and stick pulse. L3 `\tfrac12 s\cdot b + \tfrac12 s\cdot l + \tfrac12 s\cdot r`, then `= \tfrac12 s\,(b + l + r)` with coloured letters (use coloured stick icons if letters look busy). L4 `\tfrac12 s \cdot 12` under it, both joined by "=": "same area". L5 card `three sticks = height = 12`; the dot glides around and the bench always fills a bar of length 12 exactly.
**sol1-rule**: a bar of length 12 with a tick at 6.
 L0 one stick covers 6 or more ("≥ 6"). L1 the rest is "≤ 6": it can't reach past the long stick, red cross. L2 all three under 6: any two cover `12 − (under 6) > 6`, check. L3 rule card "every stick < 6", tag "half of 12".
**sol1-cut**: main figure.
 L0 halfway line (446.8, 480)–(793.2, 480) with a "6" bracket from the base; the dot rises above it, bottom stick turns red. L1 top corner shades red; tags "½ base", "½ height" (the corner's base is the halfway line). L2 `\dfrac12 \times \dfrac12 = \dfrac14`, 1/4 in the corner. L3 on "right corner" draw (793.2, 480)–(620, 780) and shade the right corner; on "left corner" draw (446.8, 480)–(620, 780) and shade the left one. L4 1/4 in both; the three touching points (the midpoints) pulse. L5 `\dfrac34` lost, `1 - \dfrac34 = \dfrac14`; the middle turns green. L6 dots rain (seeded, uniform in the triangle), badge "C  1/4" after the pause, chime at line end.

**sol2-spots** (chapter "Solution 2: Test and fold"): clean figure, no shading, chip "sticks = 12".
 L0 a small piece of folded paper as an icon. L1 centre dot, 4, 4, 4, small equilateral triangle, check. L2 dot slides to the near-corner spot, labels "almost 12", "tiny", "tiny", cross. L3 border dot, `6` and `2 + 4 = 6`, bench squashed flat. L4 the dot slides along the horizontal line (bottom stick stays 6), leaving it drawn; then the other two lines draw, midpoints marked.
**sol2-fold**:
 L0 the top flap folds about the line y = 480 (scaleY 1 → −1 about that line, darker paper back); tip A lands on (620, 780); hold, then unfold. L1 the right flap folds over (793.2, 480)–(620, 780), tip C onto (446.8, 480); the left one over (446.8, 480)–(620, 780), tip B onto (793.2, 480). One flap at a time, then `4 equal triangles`. L2 winner dot 3, 4, 5; the top flap is down with the dot marked through it, unfolds, mirror dot at (591.1, 330); dashed link between the two. L3 its sticks 9, 1, 2, cross. L4 the other two mirror dots (table), one green and three red dots, "1 out of 4" and 1/4. L5 pills from the intro: "Mostly no" lights up; `\dfrac34` vs `\dfrac14`, "3 times". L6 card "a few special spots show the border → use this".
**traps** (chapter "Common traps"): one card per choice, figure on the left with the four parts.
 L0 E `\dfrac12`: bracket "6 of 12". L1 the area ABOVE the halfway line shows only 1/4 of the whole ("half the height, not half the area"), then all three lines. L2 D `\dfrac13`: 1 green against 3 red, crossed out → `\dfrac14` with all 4 parts outlined. L3 A `\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18`. L4 one line only: below it is `\dfrac34`; then chip "linked: sum is always 12". L5 B `\dfrac16`: the four-part lines leave; the three heights (each corner to the opposite midpoint) cut six equal pieces, one lit. L6 one piece tagged "shortest, middle, longest"; the middle triangle overlays faintly, so each piece shows green and red.
**variant** (chapter "Your turn"): clean figure, height 12. L0 "New test". L1 card "one distance > 2 × (the other two together)". L2 dot 9, 1, 2 with `1 + 2 = 3`, `2 \times 3 = 6`, `9 > 6`, check. No choices.
**try2**: pause card with the test visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 bar of 12 split `8 | 4`. L1 `2 × 4 = 8` "border", then "long stick > 8". L2 line at height 8: y = 380, from (504.5, 380) to (735.5, 380); top corner shades GREEN (these dots win here); brackets 8 and 4. L3 `\dfrac{4}{12} = \dfrac13`, `\dfrac13 \times \dfrac13 = \dfrac19`. L4 `8 + 8 = 16 > 12`; the other two corners shade: right corner cut (850.9, 580)–(735.5, 780), left corner cut (389.1, 580)–(504.5, 780). L5 `3 \times \dfrac19 = \dfrac39 = \dfrac13`, chime at line end.
**recap** (chapter "Recap"): L0 bar of 12 → the three halfway lines. L1 middle turns green, "winners / whole". L2 `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Will They" / "Fit?" at 96 px, "Fit?" in red. Figure on the right, about 600 px wide: the equilateral triangle, a big dot at sticks (4.5, 2.7, 4.8) = main-figure (559.4, 555), feet (559.4, 780), (442.5, 487.5), (767.2, 435), three thick coloured sticks with right-angle marks, and a "?" on the dot. No lengths, no midpoint lines, no shading, no choices.
