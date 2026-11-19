# Builder brief: 2026-11-15-sat-no-solution-system

Contract: `narration.json` + `verify.py` + `question.json` (bank sat_math_algebra_template:c1-093). Don't change any maths or meaning.
SAT, not AMC: on-screen marker "SAT-style" (never "AMC"); Thumb chip "SAT Math Practice". Never write "SAT" as a bare noun on screen.
Viewers are teens 14–17: same Vantee style, slightly less babyish visuals. Model to copy for layout/style: `2026-11-13-sat-parabola-line`.

Answer: a = −2 (choice B). Choices lettered A −6, B −2, C 2, D 6.

TTS watch-out: the variable "a" is written as plain "a" ("a x", "a over three"), as in the shipped `2026-11-12-quadratic-formula`.
Listen in `tts.py --check` that it is voiced "ay", not "uh"; if it isn't, report to the main session rather than rewriting lines.

## THE ANSWER LEAK (most important)
- The answer picture is two PARALLEL lines y = x/2 + 5/2 and y = x/2 − 5/6 (a = −2). Do not draw parallel lines, and never show a slider
  or readout at a = −2, before sol1b line 10 ("So a equals negative two!"). sol1b line 9 (intercept −5/6) is the setup; the Answer chip
  + chime land on line 10 (chime at END of line 10's first sentence or end of line).
- The intro hook deliberately names both candidates "6" and "−2" (which-is-it hook). Show them as two equal neutral chips with a "?"
  between, same colour, same size: NO tick, cross, highlight or ordering that favours either one. Don't mark 6 as wrong in the intro.
- Before the reveal, "the" picture is the generic crossing pair at a = 1: y = −x/4 + 5/2 and y = x − 5/3, crossing at (10/3, 5/3).
- `asked` line 2 ("tilts and slides"): animate a only within 0.5 … 3 (always one crossing; verify.py checks this). Never go near 4
  (second line goes vertical) or near −2 / 6. No numeric readout of a during this animation (just the lines moving).
- No slope numbers on screen before sol1b line 10. Slope "1/2" appears only on line 10.
- Variant: answer k = 4. No variant graph at all, and no "k = 4" or "k = ±4" on screen before variant-sol line 2.
- Thumb: system card + two lines, NO value of a, no "−2", no parallel-lines-with-a=−2 label, no choice row. Hook like "No solution?"
  or "Which a works?" (96 px). Showing two parallel lines with no numbers is OK (it's the concept, not the value), but don't label them.
- Title/description don't contain the answer (checked).

## Graph
Maths coordinate plane, y up (see 2026-10-29-triangle-in-square). Window x ∈ [−6, 6], y ∈ [−4, 6]. Light grid; axis tick numbers are OK
(no axis value encodes the answer), but keep them small. Line 1 (ax + 4y = 10) primary green #0cc281, line 2 (3x + (a−4)y = 5) violet
#7b61ff. Plot from the formulas (same as verify.py): line 1 y = (10 − a·x)/4; line 2 y = (5 − 3x)/(a − 4) (a ≠ 4).
Specific pictures (all checked in verify.py):
- a = 1: crossing at (10/3, 5/3) (generic, pre-reveal).
- a = 6: both are y = −3x/2 + 5/2. Draw line 1 thick translucent green, line 2 dashed violet on top, so viewers see ONE line made of two.
- a = −2: y = x/2 + 5/2 and y = x/2 − 5/6, parallel; shade or bracket the vertical gap. Intercept dots (0, 5/2) and (0, −5/6).
- a = −6: y = 3x/2 + 5/2 and y = 3x/10 − 1/2, cross at (−5/2, −5/4).
- a = 2: y = −x/2 + 5/2 and y = 3x/2 − 5/2, cross at (5/2, 5/4).
Crossing points: draw a dot only, no coordinate labels (narration never says them).
Graph on the left, equation rows (KaTeX, ≥ 48 px, `\dfrac` for every fraction) on a right panel. Keep stage above y ≈ 860.

## Scenes (key visuals per line)
- intro: graph from frame 0 (a = 1 pair) + the system card (ax + 4y = 10, 3x + (a − 4)y = 5). L1: two neutral chips "a = 6" and
  "a = −2" pop in. L2: a big "?" between them, "Guess!" (no verdict).
- question: full prompt card (both equations, "For which value of a does the system have no solution?") + 4 choices A −6, B −2, C 2, D 6
  by ~8 s. Keep the small graph visible. L6 "Hi, I'm Vantee." — no extra visual.
- asked: L1 label the curves "line 1" / "line 2", a dot at their crossing with "solution = shared point". L2 a slides 0.5 → 3 → 0.5
  (no readout): line 1 pivots about (0, 5/2), line 2 tilts and its intercept moves. L3 highlight "no solution" in the prompt.
- try1: PauseCard, Countdown seconds=5, question still visible.
- sol1: L1 rule chip "no solution ⇔ parallel". L2 "same slope, different y-intercept". L3 row y = −a/4·x + 5/2 (render
  y = -\dfrac{a}{4}x + \dfrac{5}{2}); highlight slope part green, intercept part gold. L4 row y = -\dfrac{3}{a-4}x + \dfrac{5}{a-4}, same
  colouring.
- sol1b: L1 \dfrac{a}{4} = \dfrac{3}{a-4} (show the two minus signs striking out first). L2 a(a − 4) = 12 with cross-multiply arrows.
  L3 a² − 4a − 12 = 0. L4 small factor-pair box: (−6)(2) = −12, −6 + 2 = −4. L5 (a − 6)(a + 2) = 0 → two candidate chips a = 6, a = −2.
  L6 "parallel isn't enough: intercepts must differ". L7 a = 6: intercept \dfrac{5}{6-4} = \dfrac{5}{2} next to the first 5/2, "same!",
  graph morphs to the a = 6 coincident picture. L8 "same line → infinitely many solutions" badge; candidate chip 6 greyed. L9 a = −2:
  intercept \dfrac{5}{-2-4} = -\dfrac{5}{6}, "different!". L10 REVEAL: Answer chip "a = −2 (B)" with chime; NOW graph morphs to the a = −2
  parallel pair, gap bracketed, small labels "slope 1/2" on both.
- sol2: L1 title "coefficient ratios". L2 the two equations stacked, columns aligned (x column, y column, constant column), a fraction
  bar drawn under each column. L3 the three ratios \dfrac{a}{3}, \dfrac{4}{a-4}, \dfrac{10}{5} = 2 appear left to right. L4 rule card
  \dfrac{a}{3} = \dfrac{4}{a-4} \ne \dfrac{10}{5}. L5 → a² − 4a − 12 = 0 → a = 6 or −2. L6 a = 6: three ratio chips "2, 2, 2" all green
  + row "6x + 4y = 10 is 2 × (3x + 2y = 5)". L7 a = −2: chips "−2/3, −2/3" green and "2" red, "no solution ✓". L8 two badges
  "slopes: always works" / "ratios: fast in standard form".
- sol3: draw OUR OWN calculator-style panel (white card, two equation rows exactly as written, slider "a = …"). Not a Desmos screenshot
  or logo. L2 slider appears. L3 a = −6: lines cross (dot); then a = 2: cross (dot). L4 a = 6: one line (coincident style). L5 a = −2:
  parallel, gap shaded, green check.
- traps: two cards. Card "6" (D): "stopped early", a = 6 coincident mini graph, "∞ solutions, not 0". Card "−6 and 2" (A, C): wrong row
  (a + 6)(a − 2) = a² + 4a − 12 with the "+4a" highlighted red next to the real "−4a"; mini graphs at −6 and at 2, each crossing once
  (dot). L6 under the second card: "slopes differ → cross once". L7 rule card "match slopes → check constants → multiply factors back".
- variant: prompt card kx + 2y = 5, 8x + ky = −10, "no solution: k = ?" (no graph, no readouts). try2 PauseCard seconds=5.
- variant-sol: L1 \dfrac{k}{8} = \dfrac{2}{k} → k² = 16. L2 k = 4 or k = −4; constant ratio \dfrac{5}{-10} = -\dfrac{1}{2}. L3 k = −4:
  chips "−1/2, −1/2, −1/2" all equal → "same line (trap!)". L4 k = 4: chips "1/2, 1/2" green, "−1/2" red → Answer chip "k = 4" (chime at
  end of line). No variant graph: keep it to rows and chips.
- recap: 2 rule rows ("no solution = same slope, different intercept"; "candidates → check constants → drop the same line"), then
  `<SignOff start={at(scene, 2, 0.1)} text="Find the parallel lines!" />` on the last line.

## Packaging
meta.json exists (title, description, contest "SAT", tags, pinned_comment, short.challenge 4). Replace the literal "CHAPTERS" line in its
description with the tts.py chapter list. Leave no "status". Short: chip "SAT · Challenge #4", hook "SAT challenge! …", the best visual is
the a = 6 "one line made of two" vs a = −2 parallel reveal; the trap hook is "Think it's 6?". Hashtags `#math #satmath #digitalsat`.
