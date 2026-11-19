# Builder brief: 2026-11-15-sat-lines-quadrant

Contract: `narration.json` + `verify.py` + `question.json` (bank sat_math_algebra_template:c1-094). Don't change any maths or meaning.
SAT, not AMC: on-screen marker "SAT-style" (never "AMC"); Thumb chip "SAT Math Practice". Never write "SAT" as a bare noun on screen.
Teens 14–17: same Vantee style as `2026-11-13-sat-parabola-line`, slightly less babyish visuals. Choices lettered A–D:
A −2, B −1, C 1, D 3 (correct: A, −2).

## SAT notes
- Fractions on screen as KaTeX fractions (`\dfrac{5}{2}`, `-\dfrac{6}{5}`, `\dfrac{8}{3}`, `\dfrac{1}{3}`), NEVER decimals
  (no 2.5, −1.2, 2.67, 0.33), also inside our Desmos-style panel and on point labels.
- The voice says "k x" (spaced for TTS); on screen write `kx`.
- "Bottom right" = quadrant IV in a maths plane with y UP. You may add a small "Quadrant IV" label next to the shaded region.

## THE ANSWER LEAK (most important)
The answer is k = −2, i.e. the line of slope −2 through (0, 3), meeting y = 2x − 5 at (2, −1).
- Before sol1b line 8 ("It's negative two!"): never draw a line of slope −2, never show the point (2, −1), no slider or readout at k = −2.
- Before the reveal, do NOT draw all four choice lines at once (the one landing in quadrant IV gives it away). The only k-line allowed
  pre-reveal is the trap line k = −1 (meeting at (8/3, 1/3), just above the x-axis), as the intro/question picture.
- `asked` L1 ("different first line"): spin the line through (0, 3) only over k ∈ [−1, 1/2] (meeting point from (8/3, 1/3) to (16/3, 17/3):
  always above the x-axis, never inside quadrant IV, stays in the window). No k readout.
- No numbered axes needed before the reveal; if you mark points, only (0, 3), (0, −5), (5/2, 0) and the trap point (8/3, 1/3). The
  value −6/5 appears only once sol1b L8 derives it.
- Variant: answer −3 (line through (0, 2) with slope −3, meeting at (4/3, −2)). No slope −3 line or point (4/3, −2) before
  variant-sol L6 ("It's negative three!").
- Thumb: the two lines with the k = −1 trap line meeting just ABOVE the x-axis near the shaded quadrant IV, red hook "Think it's −1?"
  (or "Which k?"), chip "SAT Math Practice". No −2, no slope −2 line, no choice row.

## Graph
Maths coordinate plane, y up (see 2026-10-29-triangle-in-square / 2026-11-13-sat-parabola-line). Window x ∈ [−2, 6], y ∈ [−7, 6]
(fits (0, 3), (0, −5), (5/2, 0), (8/3, 1/3), (2, −1)). Quadrant IV softly shaded (pale green). Fixed line y = 2x − 5 violet #7b61ff;
the k-line y = kx + 3 primary green #0cc281, always through the pivot dot (0, 3). The "good piece" of y = 2x − 5 inside quadrant IV,
from (0, −5) to (5/2, 0), drawn thicker/gold with OPEN (hollow) end dots (ends don't count). Plot from the same formulas as verify.py
(x = 8/(2 − k), y = 2x − 5). Graph on the left, equation rows (KaTeX, ≥ 48 px) on a right panel. Keep stage above y ≈ 860.
For the variant use y = kx + 2 and y = 3x − 6, good piece (0, −6) to (2, 0); window x ∈ [−2, 5], y ∈ [−8, 5].

## Scenes (key visuals per line)
- intro: graph from frame 0: y = 2x − 5, shaded quadrant IV, k-line at k = −1, meeting dot at (8/3, 1/3) (no label yet).
  L1: chip "Tempting: k = −1" (red #ef4343), the dot pulses; arrow "x > 0 ✓". L2: zoom on the dot sitting just above the x-axis, big red "✗".
- question: full prompt card (KaTeX `y = kx + 3`, `y = 2x - 5`, "x is positive and y is negative") + 4 choices A −2, B −1, C 1, D 3
  on screen by ~8 s. Keep the small graph visible (k = −1 picture).
- asked: L1 k-line spins through (0, 3) over k ∈ [−1, 1/2] (see leak rules); meeting dot follows. L2 highlight "x positive" and
  "y negative" in the prompt; tag the shaded region "x > 0, y < 0".
- try1: PauseCard, Countdown seconds=5, question still visible.
- sol1: L1 row `kx + 3 = 2x - 5`. L2 moved terms travel (−kx, +5 highlighted) → L3 row `8 = 2x - kx`. L4 `8 = x(2 - k)` then
  `x = \dfrac{8}{2 - k}` (boxed, keep it pinned at the top of the panel for sol1b).
- sol1b: L1 highlight `y = 2x - 5` with tag "no k". L2 `2x - 5 < 0` → `x < \dfrac{5}{2}`; on the graph mark (5/2, 0) where the line
  crosses the x-axis. L3 condition 1: `\dfrac{8}{2-k} > 0` → `2 - k > 0` (tag "8 > 0"). L4 condition 2: `\dfrac{8}{2-k} < \dfrac{5}{2}`.
  L5 `\times\, 2(2-k)`, badge "positive → sign stays". L6 `16 < 5(2 - k) = 10 - 5k` → `5k < -6`. L7 `k < -\dfrac{6}{5}`, small
  number line: −2, −6/5, −1 marked (−6/5 just left of −1). L8 choices row: A −2 lights green, B/C/D grey; Answer chip "A: −2",
  chime at the END of the line. NOW the k = −2 line may appear. L9 point (2, −1) labelled, inside the shaded quadrant, "✓ bottom right".
- sol2: L1 pivot dot (0, 3) labelled. L2 the line spins (any k now; reveal is past). L3 the gold good piece from (0, −5) to (5/2, 0)
  glows, end labels. L4 hollow end dots, tag "ends don't count". L5 line aimed at (5/2, 0): rise/run triangle "down 3", "run 5/2",
  then `-3 \div \dfrac{5}{2} = -\dfrac{6}{5}`. L6 fan of lines falling faster (e.g. k = −2, −4, −10) all hit the piece (green
  dots); L7 less negative ones (k = −1, −1/2, 1) miss (red dots above the axis), then `k < -\dfrac{6}{5}`, k = −2 line highlighted.
  L8 two badges "exact: algebra", "why: picture".
- sol3: OUR OWN calculator-style panel (white card, typed rows `y = kx + 3`, `y = 2x - 5`, a "k = …" slider bar) — not a Desmos
  screenshot or logo. L2 slider appears. L3 k = −2: intersection label (2, −1) in quadrant IV, ✓. L4 slider wiggles through the
  choices, tag "plug in each choice".
- traps: three cards in a row, each with a mini graph and its meeting point:
  B −1: L2 `x = \dfrac{8}{3}` "x > 0 ✓", L3 `y = 2 \cdot \dfrac{8}{3} - 5 = \dfrac{1}{3}` "y < 0 ✗", dot just above the axis.
  C 1: L4 (8, 11) "x ✓ y ✗" (mini graph may clip; just show the point label and an up-arrow).
  D 3: L5 (−8, −21) "y ✓ x ✗" (off to the bottom left; label + arrow).
  L6 rule card "Check BOTH: x > 0 and y < 0". L7 small note "0 is neither positive nor negative".
- variant: prompt card `y = kx + 2`, `y = 3x - 6`, "x positive, y negative", choices A −3, B −1, C 0, D 4. No graph with k-lines
  (or just y = 3x − 6 + shaded quadrant IV). try2 pause card seconds=5.
- variant-sol: L1 `kx + 2 = 3x - 6` → `8 = x(3 - k)` → `x = \dfrac{8}{3 - k}`. L2 `3x - 6 < 0` → `x < 2`. L3 `3 - k > 0`,
  `\dfrac{8}{3-k} < 2`. L4 `8 < 2(3 - k) = 6 - 2k`. L5 `2k < -2` → `k < -1`. L6 A −3 lights green (chime at END); now draw the
  k = −3 line through (0, 2) meeting at (4/3, −2). L7 B −1 card: point (2, 0) on the x-axis, "y = 0 ✗".
- recap: 3 rule rows ("Solve for the meeting point in terms of k" / "Every condition → an inequality, all at once" / "One condition
  only = trap"), then `<SignOff start={at(scene, 3, 0.1)} text="Good luck on test day!" />` on the last line.

## Packaging
meta.json exists (title, description, contest "SAT", tags, pinned_comment, `short.challenge` 6). Replace the literal "CHAPTERS" line
in its description with the tts.py chapter list. Leave no "status". The short (later): hook "SAT challenge! Think it's −1?",
chip "SAT · Challenge #6".
