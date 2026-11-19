# Builder brief: 2026-11-15-sat-difference-quotient

Contract: `narration.json` + `verify.py` + `question.json` (bank sat_math_advanced_math_template:c2-3316). Don't change any maths or meaning.
SAT, not AMC: on-screen marker "SAT-style" (never "AMC"); Thumb chip "SAT Math Practice". Never write "SAT" as a bare noun on screen;
"digital SAT" in narration is fine. Viewers are teens 14–17: same Vantee style, slightly less babyish visuals. Choices lettered A–D.
Hook pattern: surprise. Sign-off: last line "See you at the next one!" with `<SignOff start={at("recap", 3, 0.1)} text="See you at the next one!" />`.

## Spoken ↔ shown convention (read this before every equation row)
The voice says "the quantity" wherever the screen has parentheses: "x times the quantity x plus h" = `x(x+h)`,
"one over the quantity x plus h" = `\dfrac{1}{x+h}`, "f of the quantity x plus h" = `f(x+h)`. Show EXACTLY those parentheses,
no more, no fewer. All fractions as KaTeX `\dfrac`, ≥ 48 px. Answer-family colour: the surviving h inside (x + h) is gold #f5b301
whenever the voice talks about "the h that survives".

## THE ANSWER LEAK (most important)
- The expression `-\dfrac{1}{x(x+h)}` must not appear anywhere outside the question's choice card (C) until sol1b line 3
  ("That's choice C!"). No highlight, tick or glow on choice C before that line; the hook must not cross out any choice.
- No `-h/(x(x+h))` row as a result before sol1 line 6 (it is choice B's text; fine inside the choice card).
- Intro/asked graph of y = 1/x with the secant: show it with NO slope value, NO numeric readout, NO axis tick numbers, no
  "negative" label (the downward tilt is just the picture). Numbers on that graph first appear in sol2.
- Desmos panel (sol3) only appears after the reveal, so the overlay is fine there. The pick-numbers value −1/3 first appears in sol2 line 4.
- Thumb: hook text + the expression `\dfrac{f(x+h)-f(x)}{h}` with `f(x)=\dfrac1x`, or the 1/x secant figure. NO answer, no choice row,
  no "−1/3". Hook suggestion: "Where does h go?" (red "h"). Chip "SAT Math Practice".

## Graph
Maths coordinate plane, y up (see 2026-10-29-triangle-in-square). y = 1/x for x > 0 only (plot from x = 0.2), window x ∈ [0, 6],
y ∈ [0, 4], primary green #0cc281. Secant (violet #7b61ff) through P = (x, 1/x) and Q = (x + h, 1/(x + h)); use x = 1, h = 2 as the
drawn positions (P = (1, 1), Q = (3, 1/3)) everywhere so sol2's numbers match the picture. Run bracket "h" (horizontal, under the
segment, from 1 to 3), rise bracket labelled `f(x+h) − f(x)` (vertical, at x = 3, from 1/3 up to 1; it's a DROP, draw the bracket
downward-pointing arrow). Points labelled with letters "x" and "x + h" on the x-axis (no numbers before sol2). Graph on the left,
equation rows on a right panel. Keep stage above y ≈ 860.

## Scenes (key visuals per line)
- intro: graph from frame 0 (1/x + secant, no numbers). L1: big expression `\dfrac{f(x+h)-f(x)}{h}`, the "÷ h" gets a gold sweep, then
  a chip "h still in the answer?!" with a "?!" pop. L2: chip settles; no choice shown yet.
- question: full prompt card (`f(x)=\dfrac1x`, `x>0`, `h>0`, the quotient) + 4 choices A `-\dfrac{1}{x^2}`, B `-\dfrac{h}{x(x+h)}`,
  C `-\dfrac{1}{x(x+h)}`, D `\dfrac{1}{x(x+h)}` all on screen by ~8 s (prompt can appear at L1, choices at L2 latest). L4 highlights A then B
  as read, L5 C then D (neutral highlight, same colour for all four). Keep the small graph visible.
- asked: L1 row `f(x+h) = \dfrac{1}{x+h}` (x+h travels into the slot of x). L2 graph grows big: P and Q dots, secant, run bracket "h",
  rise bracket "f(x+h) − f(x)", label "slope = rise ÷ run". L3 small goal chip "→ one simple fraction, match a choice".
- try1: PauseCard, Countdown seconds=5, question + choices still visible.
- sol1: L1 row `\dfrac{1}{x+h} - \dfrac{1}{x}`. L2 box "common denominator: `x(x+h)`". L3 row `\dfrac{x}{x(x+h)} - \dfrac{x+h}{x(x+h)}`
  (the two new tops pop in x, x+h). L4 row `\dfrac{x - (x+h)}{x(x+h)}` with the parentheses highlighted gold, "Keep them!" tag.
  L5 `x - x - h = -h` (x − x strikes out). L6 row `\dfrac{-h}{x(x+h)}` (this is "the top" of the big fraction: show it sitting in the
  numerator slot of the quotient).
- sol1b: L1 row `\dfrac{-h}{x(x+h)} \cdot \dfrac{1}{h}`. L2 the two h's strike out together (red slash), the h inside (x + h) is NOT struck.
  L3 `= -\dfrac{1}{x(x+h)}` + Answer chip "C" (chime at END of line), choice C now highlighted. L4 the h inside (x + h) glows gold, label
  "part of a sum → can't cancel"; small callback to the intro chip "h still in the answer ✓".
- sol2: L1 title "Pick numbers". L2 big "x = 1, h = 2" chips; small grey note "h = 1? B and C tie → avoid". NOW the graph shows numbers:
  P(1, 1), Q(3, 1/3), x-axis ticks 1 and 3. L3 `f(3) = \dfrac13`, `f(1) = 1`. L4 `\dfrac{\frac13 - 1}{2} = \dfrac{-\frac23}{2} = -\dfrac13`
  (target value boxed). L5–L7 a 4-row table A/B/C/D: A −1 (✗), B −2/3 (✗), C `-\dfrac{1}{1\cdot 3} = -\dfrac13` (✓ green), D +1/3 (✗, "wrong sign").
  Reveal each row on its line. L8 two badges "fast: algebra" "safe: pick numbers / double-check".
- sol3: draw OUR OWN calculator-style panel (white card, expression list on the left, graph on the right) — not a Desmos screenshot/logo.
  L2 list rows `f(x)=\dfrac1x`, `\dfrac{f(x+h)-f(x)}{h}` (green curve), slider "h = 2". L3 row `-\dfrac{1}{x(x+h)}` (dashed violet curve)
  lands exactly on the green one. L4 slider animates h 2 → 0.5 → 4 → 2; both curves move together (plot both from verify.py's formulas;
  x ∈ (0, 6]). L5 add `-\dfrac{1}{x^2}` (red curve), which stays still while the h slider moves; at h = 0.3 the green curve is near it,
  at h = 4 far from it.
- traps: three cards (A, B, D), each built on its line.
  A (L2–L4): wrong step `h → 0` turns `-\dfrac{1}{x(x+h)}` into `-\dfrac{1}{x^2}`; L3 note "calculus later: h → 0 — here h > 0"; L4 "x=1, h=2: −1 ≠ −1/3".
  B (L5–L6): `-\dfrac{h}{x(x+h)}` labelled "only the top — forgot ÷ h"; L6 "−2/3 = 2 × (−1/3)".
  D (L7–L9): L7 wrong row `\dfrac{1}{x} - \dfrac{1}{x+h}` with order arrows swapped (red); L8 wrong row `x - x + h = +h` (the missing
  parentheses marked red); L9 the secant on the mini 1/x graph tilts down, label "slope < 0", D's "+" gets a red ✗.
- variant: prompt card `g(x)=\dfrac{1}{x+3}`, `x>0`, `h>0`, `\dfrac{g(x+h)-g(x)}{h} = \;?` (no choices, no answer). try2 pause card seconds=5.
- variant-sol: L1 `g(x+h) = \dfrac{1}{x+h+3}`. L2 box "common denominator: `(x+3)(x+h+3)`". L3 `\dfrac{(x+3) - (x+h+3)}{(x+3)(x+h+3)}`,
  parentheses gold, top → `-h`. L4 h's cancel. L5 `-\dfrac{1}{(x+3)(x+h+3)}` (chime at end). L6 check row: `\dfrac{\frac16-\frac14}{2} = -\dfrac1{24}`
  and `-\dfrac{1}{4\cdot 6} = -\dfrac1{24}` ✓.
- recap: 3 rule rows (1 common denominator first, 2 keep the parentheses, 3 ÷ h cancels only the factor h: show `-h` top vs `x+h`),
  then SignOff on the last line (see top).

## Packaging
meta.json exists (title, description, contest "SAT", tags, pinned_comment, short.challenge 3). Replace the literal "CHAPTERS" line in its
description with the tts.py chapter list. Leave no "status". `contest` "SAT" routes the footer to the College Board note (tools/youtube.py).
Short (later): chip "SAT · Challenge #3", hook "SAT challenge! …", hashtags `#math #satmath #digitalsat`; keep the same leak rules.
