# Builder brief: 2026-12-25-root-two-steps-to-fifty

Question `amc_practice_amc10_number_theory_template:c1-973` (AMC 10, level 4)
Prompt: How many of the integers \(1, 2, 3, \ldots, 50\) equal \(\lfloor k\sqrt{2} \rfloor\) for some positive integer \(k\)? Here \(\lfloor t \rfloor\) is the greatest integer less than or equal to \(t\).
Core trick: steps of length √2 > 1 never land in the same unit box twice, so count k with k√2 < 51 (not 50).

Choices A 25, B 34, C 35, D 36, E 37. Answer **D, 36**. Variant with √3 → **29**.
`verify.py` asserts everything. Hook: trap-first (assigned). Sign-off "Now go try the variant again without me!".
Line numbers are 0-based within a scene.

## Packaging
Title: "How Many Numbers Does ⌊k√2⌋ Hit? | AMC 10 Floor Function". Thumb hook: **"Think It's 35?"** (red).
Pairs considered (title hook / thumb hook):
1. "How Many Numbers Does ⌊k√2⌋ Hit?" / "Think It's 35?" (chosen)
2. "⌊k√2⌋ Up to 50: Don't Stop at 50!" / "Think It's 35?"
3. "Walk to 50 in Steps of √2" / "Which Get Skipped?"
4. "√2, 2√2, 3√2… Round Them All Down" / "3 Is Missing!"
5. "Think It's 35? Rounding Down k√2" / "One Step Short"
1 beats 2 because it asks the actual question and leaves the fix (51, not 50) for the video.
Searches it should match: "AMC 10 floor function problem", "floor of k root 2", "AMC 10 number theory floor".

## Global rules
- Never highlight 36, D, or "36 steps" before `sol1-solve` L3 (36² test); the answer badge comes only at the end of `sol1-solve` L5.
  Before that, no picture may show the landings near 50 with their k labels (sol1-bound shows box 50 empty).
- Do not say or show how many numbers are skipped in 1 to 50.
- Variant: no 29 before `variant-solve` L4; the 29 badge comes at L5.
- Decimals are never spoken. On screen only as small "≈" side notes where listed below.
- Colours: steps and landings purple #7b61ff, hit boxes green #0cc281, skipped boxes grey, false things red #ef4343. Maths ≥ 48 px.
- A box is half-open: draw its left edge solid with a filled dot, its right edge with an open dot, whenever one box is shown alone.

## The number-line figure (used all through; always compute it from k√2, never by eye)
Line from 0 to 9, 180 px per unit, 0 at screen x = 120 (9 at x = 1740). Unit boxes sit on the line; box n covers n to n + 1, with
its label n in the middle of the box. The tick numbers go under the ticks, smaller, so "box 3" is not confused with "tick 3".
Landings k√2: 1.414, 2.828, 4.243, 5.657, 7.071, 8.485 → boxes 1, 2, 4, 5, 7, 8. Skipped: 3 and 6.
Steps are equal arcs above the line, each 254.6 px wide. The walk starts at 0; box 0 is drawn dim, because it is not on our list.
Note 7.071 is just past tick 7 (13 px): keep the dot small enough (radius ≤ 9) that it visibly lies inside box 7.

Edge zoom (sol2-edge, traps): 48 to 53, 300 px per unit. Landings: k = 34 at 48.083, 35 at 49.497, 36 at 50.912, 37 at 52.326.
Boxes 48, 49, 50, 52 are hit and 51 is skipped. Only show the landings a line talks about.

## Scenes
**intro**: number-line figure from frame 0, with ⌊k√2⌋ big above it; the arcs hop to the landings. Red chip "35?" on "thirty-five", struck on "wrong".

**question** L0: full question card with all five choices, complete from the first frame of the scene. L1: definition row "⌊t⌋ = greatest integer ≤ t".
L2: name line, nothing new.

**asked** L0: row k = 1: √1 < √2 < √4, so 1 < √2 < 2, ⌊√2⌋ = 1. L1: k = 2: 2√2 = √8, √4 < √8 < √9, floor 2.
L2: k = 3: 3√2 = √18, √16 < √18 < √25, floor 4; then the list 1, 2, _, 4 with a grey "3 skipped". L3: goal pill "How many of 1 to 50 get hit?".

**try1**: pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-walk** L0: the bare line, arcs hop from 0, each labelled √2. L1: boxes appear; box 1 is outlined with the filled dot at 1 and the open dot at 2, "1 ≤ position < 2".
L2: hit boxes 1, 2, 4, 5, 7, 8 turn green as their landing drops in; 3 and 6 stay grey. Line continues with "…" to 50.

**sol1-distinct** L0: one box, enlarged, with two dots inside and a bracket "less than 1 apart". L1: a √2 arc drawn above that box, to the same scale: it sticks out
past the box. Row "√2 > 1, because 2 > 1". L2: "landings ↔ boxes": arrows one to one, pill "count boxes = count steps".

**sol1-bound** L0: box 1 with the first landing at √2 ≈ 1.41. L1: box 50 alone, filled dot at 50, open dot at 51, label "floor is 50 everywhere in here"; no landing drawn.
L2: "k√2 < 51" boxed, next to a red struck "k√2 < 50". The boxed row stays for sol1-solve.

**sol1-solve**: rows on the panel: L0 (k√2)² = k² · 2 = 2k² (left side only, right side 51²). L1: 51² = 2601, 2k² < 2601. L2: k² < 1300½ (note: 2601 ÷ 2).
L3: 36² = 1296 ✓ "< 1300½". L4: 37² = 1369 ✗ "> 1300½". L5: k = 1, 2, …, 36 → "36 different numbers"; choice D green, chime at the END of the line.

**sol2-block** L0: five √2 arcs grouped by one bracket "1 block = 5 steps". L1: 5√2 = √(25 · 2) = √50. L2: √49 = 7; bar 7 units plus a small orange sliver "extra".
To scale the sliver is about 1% of the bar: draw it to scale and add a magnifier with it enlarged.

**sol2-extra** L0: (7 + 1/14)² . L1: 7² + 2 · 7 · (1/14) + (1/14)² = 49 + 1 + 1/196, each part appearing on its words ("crumb" = 1/196); then "> 50".
An area picture works well: 7 × 7 square, two 7 × 1/14 strips (½ each, together 1), and the corner crumb; label it "not to scale".
L2: compare (7 + extra)² = 50 with (7 + 1/14)² > 50 → "extra < 1/14".

**sol2-edge** L0: seven block bars in a row: 7 × 7 = 49, plus 7 extras; "7 × 5 = 35 steps". L1: 7 × extra < 7/14 = ½, so 49 < 35√2 < 49½; the edge zoom shows landing 35 in box 49.
L2: 1 < √2 < 1½, with side note "1½² = 2¼ > 2". L3: two sums: 49 + 1 = 50 and 49½ + 1½ = 51, so 50 < 36√2 < 51; landing 36 drops into box 50, green.
L4: 36 steps ↔ 36 boxes, D again, quiet tick mark. L5: "When to pick it" card: "check the edge, small numbers only".

**traps**: red cards, each with its sum.
- L0: card C "35": k√2 < 50 → 2k² < 2500 → k² < 1250; 35² = 1225 ✓, 36² = 1296 ✗. L1: edge zoom, landing 36 in box 50 (≈ 50.91), "⌊36√2⌋ = 50 counts".
- L2: card E "37": k = 0, 1, …, 36 is 37 values; ⌊0 · √2⌋ = 0, "0 is not in 1 to 50", the 0 struck.
- L3: card B "34": edge zoom, landing 34 in box 48. L4: landings 35 and 36 in boxes 49 and 50: 34 + 2 = 36.
- L5: card A "25": steps of 2: 2, 4, 6, …, 50, and 50 ÷ 2 = 25. L6: √2 arc under a 2 arc, to scale.
B and A are "what you'd get if" stories (the bank explains only C and E): don't label them as common mistakes.

**variant** L0: ⌊k√2⌋ → ⌊k√3⌋, the changed 3 highlighted. L1: full variant card, "how many of 1 to 50?". **try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-solve** L0: √3 > 1, "every landing has its own box". L1: box 50 from 50 to 51, k√3 < 51. L2: 3k² < 2601. L3: k² < 867 (2601 ÷ 3).
L4: 29² = 841 ✓, 30² = 900 ✗. L5: badge 29, chime at the end; small note "cutoff 50 instead of 51 would give 28".

**recap** L0: the walk figure, pill "step > 1 → no box hit twice". L1: box 50 with the filled dot at 50 and the open dot at 51, "cutoff 51".
L2: `<SignOff text="Now go try the variant again without me!" />` at 0.1 into the line.

## Thumb
Chip "AMC 10 Practice". Hook "Think It's 35?" at 96 px, red. Figure: the number line cropped to boxes 1 to 5, big, with thick purple √2 arcs from 0 landing at 1.414, 2.828,
4.243 and 5.657, boxes 1, 2, 4 and 5 green and box 3 grey, and a big ⌊k√2⌋. No landing near 50, no 36.
