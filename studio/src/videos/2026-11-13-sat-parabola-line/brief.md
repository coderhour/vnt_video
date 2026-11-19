# Builder brief: 2026-11-13-sat-parabola-line (first SAT video)

Contract: `narration.json` + `verify.py` + `question.json` (bank sat_math_advanced_math_template:c1-095). Don't change any maths or meaning.
SAT, not AMC: on-screen marker "SAT-style" (never "AMC"); Thumb chip "SAT Math Practice". Never write "SAT" as a noun alone on screen
("SATs", "the SAT says"); "digital SAT" in narration is fine. Viewers are teens 14–17: same Vantee style, slightly less babyish visuals.

## THE ANSWER LEAK (most important)
The parabola y = x² − 4x + c crosses the y-axis AT c. So any numbered y-axis with the real touching parabola shows "6".
- No tick numbers on the axes before sol1b line 5 ("c equals six!"). Unlabelled axes (arrows only) in intro/question/asked/try1/sol1.
- Before the reveal, never draw the touching parabola (c = 6). Use a two-crossing one (e.g. c = 3) as "the" picture.
- `asked` line 2 "slides the U up or down": animate c only within 1 … 4 (always two crossings), never reach/past tangency.
- Variant: the line y = 4x + k crosses the y-axis at k = 4: no axis numbers and no tangent picture before variant-sol line 5.
- Thumb: parabola + line touching at one point, NO axis numbers, no "6", hook like "Touch only once?" or "Find c". Chip "SAT Math Practice".
- No readout of c or slider value passes 6 before the reveal.

## Graph
Maths coordinate plane, y up (see 2026-10-29-triangle-in-square). Good window: x ∈ [−1, 7], y ∈ [−4, 12]. Parabola primary green #0cc281,
line violet #7b61ff, touch point a gold/green dot. Plot from the same formula as verify.py (y = x² − 4x + c, y = 2x − 3). Graph on the left,
equation rows (KaTeX, ≥ 48 px, `\dfrac` if any) on a right panel. Keep stage above y ≈ 860.

## Scenes (key visuals per line)
- intro: graph from frame 0 (two-crossing parabola c=3 + line, no numbers). L1: chip "One tempting answer: 4" in red #ef4343. L2: big "✗".
- question: full prompt card + 4 choices A −2, B 4, C 6, D 12 (SAT uses A–D) by ~8 s. Keep the small graph visible.
- asked: L1 label "parabola" / "line" on the curves. L2 c slides 1 → 4 → 1 (see leak rules). L3 highlight "exactly one point" in the prompt.
- try1: PauseCard, Countdown seconds=5, question still visible.
- sol1: L1 row x² − 4x + c = 2x − 3. L2 (moved terms travel) in-between row x² − 4x + c − 2x + 3 = 0 (−2x, +3 highlighted).
  L3 x² − 6x + (c + 3) = 0. L4: each meeting point = a root (mark the two crossings of the c=3 picture, "2 roots → 2 points").
- sol1b: L1 "one solution ⇔ discriminant = 0". L2 NOTATION: write b² − 4a·(last term) (do NOT write b² − 4ac: the question's c clashes).
  L3 box "last term = c + 3" with c+3 highlighted. L4 (−6)² − 4(c + 3) = 0 — parentheses prominent, voice says "four times c plus three".
  L5 36 − 4c − 12 = 0 → 24 = 4c. L6 c = 6 reveal (Answer chip, chime at END of line; NOW axis numbers can appear, parabola morphs to c=6
  touching). L7 touch point (3, 3) labelled.
- sol2: rows: gap = (x² − 4x + c) − (2x − 3) → x² − 6x + (c + 3) → x² − 6x + 9 = (x − 3)² → gap = (x − 3)² + (c − 6). Small plot of the gap
  function y = (x−3)² + (c−6): L7 c−6 > 0 floats above axis, L8 below → two zeros, L9 touches at x=3. L10 two badges "fast: discriminant"
  "why: square".
- sol3: draw OUR OWN calculator-style panel (white card, "c = 5" slider bar) — not a Desmos screenshot/logo. L3 c=5: points (2,1),(4,5).
  L4 c=7: no meeting. L5 c=6: one point (3,3). L6 small note "5.99 looks the same → use algebra".
- traps: three cards in a row, each with a mini graph. "4": parabola alone x² − 4x + c, 16 − 4c = 0, mini graph touches the x-AXIS
  (c=4, vertex (2,0)), then show the line crossing it twice (x = 3 ± √2). "−2": wrong row x² − 2x + (c + 3) (the wrong sign highlighted red),
  mini graph c = −2 crosses twice. "12": wrong row x² − 6x + (c − 3), mini graph c = 12 floats above line. L8 rule card "crosses = → flip the sign".
- variant: prompt card y = x² + 2x + 5, y = 4x + k, exactly one point, k = ? (no numbered axes). try2 pause card seconds=5.
- variant-sol: x² + 2x + 5 = 4x + k → x² − 2x + (5 − k) = 0 (−k red highlight on L3) → 4 − 4(5 − k) = 0 → 5 − k = 1 → k = 4 (chime) →
  graph with touch point (1, 8); L6 small "got −4? sign slip".
- recap: 3 rule rows, then `<SignOff start={at(scene, 3, 0.1)} text="Now try the variant again!" />` on the last line.

## Packaging
meta.json exists (title, description, contest "SAT", tags, pinned_comment). Replace the literal "CHAPTERS" line in its description with the
tts.py chapter list. Leave no "status". `contest` "SAT" routes the footer to the College Board note (tools/youtube.py).
