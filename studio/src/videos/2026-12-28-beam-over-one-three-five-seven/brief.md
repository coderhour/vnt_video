# Build brief: 2026-12-28-beam-over-one-three-five-seven

Question `amc_practice_amc10_algebra_template:c6-059` (level 5). Answer **D = 24** (index 3). Variant answer **168**.
Parent: `2026-11-30-paired-factors-beam` ((x+1)(x+3)(x+5)(x+7) = k, also 24 = D). Copy its Composition.tsx and change what is listed below.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many integers \(k\) does the equation \((x-1)(x-3)(x-5)(x-7)=k\) have exactly four different real solutions?"
Choices: A \(9\), B \(16\), C \(23\), D \(24\), E \(25\).

## What differs from the parent (hunt for leftovers)
- Every bracket is x MINUS a number. Zeros 1, 3, 5, 7 (not -1 ... -7); mirror line x = 4 (not -4); t = x - 4 (not x + 4).
- u = x² - 8x + 11 = (x - 4)² - 5 (parent: +8x, (x + 4)²). At u = -5 the one x is 4. u² - 16 = k, the bound -5, the k range and 24 are the same.
- The t product is read left to right as (t + 3)(t + 1)(t - 1)(t - 3), the order of (x - 1)(x - 3)(x - 5)(x - 7).
- The question says "EXACTLY four different real solutions".
- sol2-beam has one line fewer (parent L0 + L1 are one line). Traps have 5 lines: choice B has a NEW story (stopping at k = 0), choice C is one line.
- New variant: x(x - 4)(x - 6)(x - 10) = k, answer 168 (parent: 99). New sign-off "Keep that pencil moving!".

## Maths (all in verify.py)
Outer (x-1)(x-7) = x² - 8x + 7 = u - 4; inner (x-3)(x-5) = x² - 8x + 15 = u + 4. Four x's <=> two different u's, both > -5 <=> 0 < k + 16 < 25 <=> k = -15 ... 8.
t = x - 4: (t² - 1)(t² - 9); hump t = 0: 9; dips t² = 5 (x = 4 ± √5, about 1.76 and 6.24): -16.
Crossings: k > 9: 2; k = 9: 3; -16 < k < 9: 4; k = -16: 2; k < -16: 0.
Variant: outer x(x-10) = x² - 10x = u - 12; inner (x-4)(x-6) = x² - 10x + 24 = u + 12; u = x² - 10x + 12 = (x-5)² - 13; u² - 144 = k; 0 < k + 144 < 169; k = -143 ... 24.

## Colours
Outer pair primary #0cc281, inner pair secondary #7b61ff, u amber #f5a524, traps #ef4343, success #21c45d, track #333, beam = purple plank, crossing dots green (merged hump dot amber).

## Figures
A. **Coaster graph** f(x) = (x-1)(x-3)(x-5)(x-7): `px = 160 + 112.5x`, `py = 420 - 14y`, x from 0.64 to 7.36 (|y| <= 24, ends at py 84). Same shape and pixels as the parent's.
   Zeros x = 1, 3, 5, 7 at px 272.5, 497.5, 722.5, 947.5 on the ground (py 420). Hump (610, 294). Dips (358, 644) and (862, 644). Mirror line x = 4 at px 610.
   Roots for a beam at height k: x = 4 ± √(5 ± √(k + 16)). The two axes have different scales: draw no slopes or angles.
B. **u number line**: `px = 1400 + 40u`, u from -10 to 10, y ~ 560, labels -5, 0, 5. Zone u < -5 red, red post at -5 (px 1200).
C. **Equation rows** on the right, one idea per row, x 1000 to 1880.
D. **Variant u line**: `px = 1400 + 30u`, u from -15 to 15, red zone below -13, post at px 1010, labels -13, 0.

## Not on screen too early
- No heights 9 or -16 on the graph, and no y-axis numbers, before sol2 L4 / sol2-beam L0. No zero labels before sol2 L0, no mirror line before sol2 L1.
- 24 as a total: not before sol1-count L6 (the strip at L5 shows no count). The D tick only at sol1-count L7.
- u, the pairs and the arcs: not before sol1-pair. Variant: 12 and u not before variant-answer L1, -13 not before L2, 168 only at L4. The variant card must not show arcs or a graph with heights.

## Scenes
- **intro**: figure A from frame 0, no numbers; a car rides the track, then the beam drops between hump and dips and 4 green dots pop.
- **question**: L1 card with the sentence. L2 the equation (KaTeX >= 56 px). L3 choices 9, 16, 23, 24, 25 as read. Small graph with the beam at the side, no labels.
- **asked**: L0 Mark on "integers k", tag "k can be negative". L1 Mark on "exactly four different real solutions", "not 3, not 2".
- **try1**: card, choices, countdown.
- **sol1-pair**: L0 equation, a messy expansion fades out. L1 outer brackets green, arc above, row `(x-1)(x-7) = x² - 8x + 7`. L2 inner purple, arc below, row `(x-3)(x-5) = x² - 8x + 15`.
  L3 amber sweep on `x² - 8x` in both rows, 7 and 15 ringed. L4 `7 - 11 - 15` strip with +4 arcs, box `u = x² - 8x + 11`. L5 rows become `u - 4` and `u + 4`; `(u - 4)(u + 4) = k`.
- **sol1-u**: L0 `u² + 4u - 4u - 16`, both middle terms struck. L1 box `u² - 16 = k`. L2 tag "one u: how many x?". L3 `x² - 8x + 16 = (x - 4)²`, then `u = (x - 4)² - 5`.
  L4 figure B with the red zone, `(x - 4)² >= 0`, `u >= -5`. L5 dot right of -5: "2 x's". L6 dot ON -5: "1 x: x = 4"; then a dot in the red zone: "0 x". Step, don't slide.
- **sol1-count**: L0 goal pill "2 different u's, both > -5". L1 `u² = k + 16`, `u = ±√(k + 16)`, two dots mirrored about 0. L2 `k + 16 > 0`, `k > -16`; dots merged at 0 = one u, crossed.
  L3 right dot ticked; left dot steps -3, -4, -5, crossed on the post. L4 `√(k + 16) < 5`, `k + 16 < 25`. L5 `k < 9`, chips -15 ... 8, no total. L6 15 negative chips purple, 0 grey, 8 positive green; `15 + 1 + 8 = 24`. L7 Answer "24, D".
- **sol2**: L0 figure A large, zeros labelled 1, 3, 5, 7. L1 gaps of 2, dashed mirror line x = 4, `t = x - 4`, zeros relabelled t = -3, -1, 1, 3. L2 `(t + 3)(t + 1)(t - 1)(t - 3)`. L3 `(t² - 1)(t² - 9)` in the pair colours. L4 `(-1)(-9) = 9`, hump labelled 9.
- **sol2-beam**: L0 two dots 8 apart (t² - 9 left, t² - 1 right) step through `(-1)(7) = -7`, `(-3)(5) = -15`, `(-4)(4) = -16` (green), `(-5)(3) = -15`. L1 `t² = 5`, both dips labelled -16. L2 beam at y = 12, 2 dots. L3 beam at 9, 3 dots, hump dot amber.
  L4 beam at 0 then -10, 4 dots each, green band between 9 and -16. L5 beam at -16, 2 dots; then -19, none. L6 chips -15 ... 8, "24 integers". L7 pill "evenly spaced factors: mirror graph".
- **traps** (chips -15 ... 8 on every count card): L0 card A 9: chips 0 ... 8 lit, then the 15 negatives turn green "these work too". L1 card B 16: chips -15 ... 0 lit, `15 + 1 = 16`, then 1 ... 8 turn green "these work too".
  L2 card C 23: `8 - (-15) = 23`, both end chips ringed, `23 + 1 = 24`. L3 card E 25: `24 + 1 = 25`, the +1 is k = 9. L4 mini graph, beam at 9: 3 dots, "3 solutions, not 4".
- **variant**: L0 `x(x - 4)(x - 6)(x - 10) = k`. L1 "How many integers k give 4 different real solutions?". **try2**: the same card, countdown.
- **variant-answer**: L0 arcs over x and (x - 10) (green), (x - 4) and (x - 6) (purple); rows `x² - 10x`, `x² - 10x + 24`. L1 `0 - 12 - 24` strip, `u = x² - 10x + 12`. L2 `(u - 12)(u + 12) = k`, `u² - 144 = k`, `u = (x - 5)² - 13`.
  L3 figure D, left dot right of the post; `√(k + 144) < 13`, `k + 144 < 169`. L4 `-144 < k < 25`, `k = -143 ... 24`, `143 + 1 + 24 = 168`.
- **recap**: L0 (x-1)(x-3)(x-5)(x-7) with both arcs. L1 `u² - 16 = k`. L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 9: only k = 0 ... 8 · B 16: only k = -15 ... 0 · C 23: `8 - (-15)`, one end not counted · E 25: k = 9 included, where two solutions merge at x = 4.

## Thumb
Chip "AMC 10 Practice", hook **"How Many k?"** ("k?" red). Figure: the W graph with the purple beam at about y = 3 and 4 green dots, `(x-1)(x-3)(x-5)(x-7) = k` above it. No heights, no choices, no answer.
Title: "When Does This Equation Have 4 Solutions? | AMC 10 Algebra" (shares no word with the hook).

## As built
Composition.tsx = the parent's scenes re-keyed to words.json (`wf`). Question scene: card, equation and choices are all up from the scene start (frame 240 of the video falls inside it).
sol2-beam: L0 holds the 8-apart stepping (parent L0+L1), so every later line is one index lower than the parent. Traps: one shared 24-chip grid per card (A, B, C), graph only from L4.
variant-answer: the equation row with arcs (`Eq4 items=`), `0 - 12 - 24` strip, figure D (post at -13), results at the left.
Review: u dots always mirrored; sol2-beam ends with the beam at k = 3; variant-answer L4 also shows `k + 144 > 0 => k > -144`.
