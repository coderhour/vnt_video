# Builder brief: 2026-12-28-three-areas-from-random-point

Question `amc_practice_amc10_counting_template:c2-003` (AMC 10-style, level 4, no bank figure). App-only repeat.
Prompt (verbatim): A point \(P\) is chosen at random inside triangle \(ABC\). What is the probability that the areas of triangles \(PAB\), \(PBC\) and \(PCA\) can be the side lengths of a triangle? (A triangle needs each side shorter than the sum of the other two.)
Choices: A 1/8 | **B 1/4** (correct_index 1) | C 1/3 | D 1/2 | E 3/4. Variant (one area more than three times the other two together): **3/16**.
Core trick: the three areas always add to the whole area, so each must be under half; that leaves the middle (midpoint) triangle, 1/4 of the area.
Contract: `narration.json` + `verify.py` (asserts every number and coordinate below). Lines are 0-based (L0 = first line of a scene).

## Parent: `2026-12-25-dart-three-distances`. What differs
- Sticks are the three AREAS, not distances. **No perpendiculars, no feet, no right-angle marks, no sticks inside the figure**: the three small triangles are tinted and carry their area numbers; sticks exist only on the right-hand bench.
- The triangle is a general one (scalene, acute), not equilateral. 12 = the whole AREA, not the height. Never write "height 12".
- `sol1-sum` is just "three pieces fill the whole" (no ½ × base × height proof).
- Solution 2 SPINS each corner by a half turn instead of folding it (a fold does not fit in a scalene triangle). The winner's partners are therefore different: 9, 2, 1 · 3, 8, 1 · 3, 2, 7.
- Letters: answer B; E is 3/4 (losing chance); no 1/6 choice; C is 1/3, D is 1/2. Variant border is 9, not 8; answer 3/16.

## Global rules
- Before `sol1-cut` L1: no halfway line, midpoints, middle triangle or shaded winning region. Before `sol1-cut` L3: no 1/4 outside the choices row; B is not highlighted before `sol1-cut` L7.
- No "= 12" sum beside the examples before `sol1-sum` L1.
- Intro: the dot wanders and the pieces change size, but show no numbers, win/lose colours or tally.
- Variant: no line at 9, no 1/16 and no 3/16 before `variant-answer`.
- Colours everywhere, piece and stick alike: PBC (bottom) green `#0cc281`, PAB (left) purple `#7b61ff`, PCA (right) blue `#2f8fe8`. Losing regions light red (`#ef4343` at 18 %), winning region light green (`#21c45d` at 25 %). Drop the piece tints whenever regions are shaded.
- Areas are listed (PBC, PAB, PCA). PAB is big near corner C; PCA is big near corner B.
- Maths >= 48 px, `\dfrac`, stage above y = 860. Badge "AMC 10-style · Level 4". Chime at the END of both reveal lines, ticks on both countdowns.

## Main figure (screen px, y down)
A (480, 180) top, B (240, 780) bottom left, C (1000, 780) bottom right (sides about 646, 760, 794). Right panel x 1080-1860; the label C sits at y > 790 or left of x = 1060.
P for areas (b, l, r), b + l + r = 12: `P = (b·A + r·B + l·C) / 12` (y = 780 − 50b). Note r goes with B and l with C.

| dot | areas PBC, PAB, PCA | P | number spots (centroids): PBC, PAB, PCA |
|---|---|---|---|
| loser | 2, 3, 7 | (470, 680) | (570, 746.7), (396.7, 546.7), (650, 546.7) |
| winner | 3, 4, 5 | (553.3, 630) | (597.8, 730), (424.4, 530), (677.8, 530) |
| middle | 4, 4, 4 | (573.3, 580) | (604.4, 713.3), (431.1, 513.3), (684.4, 513.3) |
| near a corner | 11.4, 0.3, 0.3 | (487, 210) | (575.7, 590), others outside |
| border | 6, 2, 4 | (486.7, 480) | (575.6, 680), (402.2, 480), (655.6, 480) |
| partner, top | 9, 2, 1 | (546.7, 330) | (595.6, 630), others outside |
| partner, corner C | 3, 8, 1 | (806.7, 630) | (682.2, 730), (508.9, 530), PCA outside |
| partner, corner B | 3, 2, 7 | (426.7, 630) | (555.6, 730), PAB outside, (635.6, 530) |
| variant example | 10, 1, 1 | (503.3, 280) | (581.1, 613.3), others outside |

Pieces of area 1 or 2 are slivers: put the number outside the triangle next to that side, with a short leader. The loser's PBC (area 2, 100 px tall at most) also gets its number below BC.
Midpoints: AB (360, 480), BC (620, 780), CA (740, 480).
Stick bench (right panel): 50 px per unit, two shorter sticks end to end above the longest one, to scale; a winner folds up into its triangle.

## Scenes
**intro** (chapter "The question"): main figure from frame 0 with P joined to A, B, C. L0 the three pieces tint; on "sides of a triangle" three sticks fly to a dashed triangle outline with "?" on the right. L1 pills "Mostly yes?" / "Mostly no?".
**question**: full prompt (including the bracketed hint) and the choices row up by about 8 s, figure small. L0 Mark "at random"; P drops in. L1 PA, PB, PC draw, each piece lights as it is named. L2 Mark "areas" and "side lengths of a triangle". L3 name line, no wordmark.
**asked**: main figure. L0 each piece sends out a stick of its colour (labels "area of PBC" etc., no numbers). L1 tag "whole area = 12". L2 loser dot, 2, 3, 7; bench `2 + 3 = 5 < 7`, red cross, visible gap. L3 dot slides to the winner spot, 3, 4, 5; bench `3 + 4 = 7 > 5`, folds into a triangle, green check. L4 rule card "longest < other two together".
**try1**: pause card with the question, `<Countdown seconds={5}>`.

**sol1-sum** (chapter "Solution 1: Cut off the corners"): winner dot. L0 pieces lift apart slightly and drop back, filling ABC. L1 the dot glides around; the three sticks laid end to end always fill a bar of length 12; card `PBC + PAB + PCA = 12`.
**sol1-rule**: a bar of length 12 with a tick at 6. L0 one stick covers 6 or more ("≥ 6"). L1 the rest is "≤ 6": it can't reach past the long stick, red cross. L2 all three under 6: any two cover `12 − (under 6) > 6`, check. L3 rule card "every stick < 6", tag "half of 12".
**sol1-cut**: main figure.
 L0 piece PBC only; base BC thick, dashed height from P. L1 `½ area → ½ height`; halfway line (360, 480)-(740, 480); dot rises onto it (6), then above, piece turns red. L2 top corner shades red; tags "½ base", "½ height". L3 `\dfrac12 \times \dfrac12 = \dfrac14`, 1/4 in the corner. L4 on "corner C" draw (740, 480)-(620, 780) and shade corner C; on "corner B" draw (360, 480)-(620, 780) and shade corner B. L5 1/4 in both; the three midpoints pulse. L6 `\dfrac34` lost, `1 - \dfrac34 = \dfrac14`; the middle turns green. L7 dots rain (seeded, uniform in the triangle), badge "B  1/4" after the pause, chime at line end.

**sol2-spots** (chapter "Solution 2: Test and spin"): clean figure, no shading, chip "sticks = 12".
 L0 small paper triangle icon with a turn arrow. L1 middle dot, 4, 4, 4, small equilateral stick triangle, check. L2 dot slides to the near-corner spot, "almost 12", "tiny", "tiny", cross. L3 border dot, `6` and `2 + 4 = 6`, bench squashed flat. L4 the dot slides along the horizontal line (PBC stays 6), leaving it drawn; then the other two lines draw, midpoints marked.
**sol2-spin**: half turns in the plane (rotate 180° about the pivot, never a flip).
 L0 top corner lifts and turns about (550, 480); tip A lands on (620, 780). L1 corner C turns about (680, 630), tip C onto (360, 480); then corner B about (490, 630), tip B onto (740, 480). One at a time, each turned back before the next; then `4 equal triangles`. L2 winner dot 3, 4, 5; the turned top corner lies on it with the dot marked through; it spins back, dot lands at (546.7, 330); faint dashed link through the pivot. L3 its sticks 9, 2, 1, cross. L4 the other two partners (table): one green dot and three red, "1 out of 4". L5 pills from the intro: "Mostly no" lights up; `\dfrac34` vs `\dfrac14`, "3 times". L6 card "a few special spots show the border → use this".
**traps** (chapter "Common traps"): figure on the left with the four parts, one card per choice.
 L0 E: `\dfrac34`, three red corners, tag "losing". L1 `1 - \dfrac34 = \dfrac14`, middle lights. L2 D `\dfrac12`: bar with "6 of 12". L3 one line only: the part below it is `\dfrac34`, not half; then all three lines appear. L4 C `\dfrac13`: 1 green against 3 red, crossed out → `\dfrac14` with all 4 parts outlined. L5 A `\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18`. L6 one line only, below it `\dfrac34`; chip "linked: sum is always 12".
**variant** (chapter "Your turn"): clean figure, tag "whole area = 12". L0 "New test". L1 card "one area > 3 × (the other two together)". L2 dot 10, 1, 1 with `1 + 1 = 2`, `3 \times 2 = 6`, `10 > 6`, check. No choices.
**try2**: pause card with the test visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 bar of 12 split `9 | 3`. L1 `3 × 3 = 9` "border", then "long stick > 9". L2 `9 = \dfrac34 \cdot 12`; line at y = 330 from (420, 330) to (610, 330); top corner shades GREEN (these dots win here). L3 tags "¼ base", "¼ height", `\dfrac14 \times \dfrac14 = \dfrac1{16}`. L4 `9 + 9 = 18 > 12`; the other corners shade: corner C cut (870, 630)-(810, 780), corner B cut (300, 630)-(430, 780). L5 `3 \times \dfrac1{16} = \dfrac3{16}`, chime at line end.
**recap** (chapter "Recap"): L0 bar of 12, each stick under 6. L1 the three halfway lines, middle turns green, "winners / whole". L2 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 1/8: (1/2)³, as if independent with chance 1/2 each (really 3/4, and linked) · C 1/3: winning part to losing parts · D 1/2: reads "under half the total" as half the dots · E 3/4: chance of losing (bank note).

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Title: "Can These 3 Areas Make a Triangle? | AMC 10 Probability". Chip "AMC 10 Practice". Hook "What Are" / "the Odds?", "Odds?" in red (no word shared with the title). Figure right, about 600 px wide: the scalene triangle, a big dot at areas (4.5, 2.7, 4.8) = main-figure (501, 555), three tinted pieces, "?" on the dot. No numbers, midpoint lines, shading or choices.
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Built (as shipped)
Composition.tsx follows the scenes above with these differences: vertex letters A, B, C are drawn on every figure; `sol1-cut` has no height bracket (just the dashed height from P and a thick base BC); area numbers are written outside their side when the piece is 2.5 or smaller; `traps` L3 shades the part below the halfway line (`\dfrac34`) and adds the other two lines on "three limits"; `sol1-sum` L1 shows the live bar of 12 and card `PBC + PAB + PCA = 12`; try cards show the question and choices (try1) or the test (try2). All reveals are keyed to words.json (`wf`, throws on a missing phrase). Thumb: hook "What Are / the Odds?", tinted pieces and a "?" on the dot.

After review: `intro` L0 is "Can these three areas be the sides of a triangle?" (intro 7.6 s); `asked` L0 sticks have true lengths 2, 3, 7; `sol1-rule` L1 lays the other two sticks (5.2) above the long one (6.8); `sol2-spots` L3 shows the flat case as two equal rows, tag "flat: no triangle"; `sol2-spin` L2 draws the winner's pieces until the corner spins back; `traps` C has no cross: figure shaded, `1/(1+3) = 1/4` held 2 s; one-limit region (3/4) is green.
