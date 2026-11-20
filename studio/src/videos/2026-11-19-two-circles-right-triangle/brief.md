# Builder brief: 2026-11-19-two-circles-right-triangle

Question `amc_practice_amc8_geometry_template:c1-814` (no bank figure, so draw one). Answer **C = 120**
(big circle 169π → radius 13 → hypotenuse = diameter 26; small circle 16π → radius 4; tangent pieces → legs add to
26 + 8 = 34, perimeter 60; three slices of height 4 → area 2 × 60 = 120). The triangle is 10-24-26 (legs never said).
Variant (100π and 16π) answer **96** (12-16-20 triangle).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: **trap-first** (trap = choice E,
240, explained in `traps` L0–L1). `caption_digits: true` is set; `captions` already maps "… pi" to `169π`, `16π`, `100π`.

Choices (letters fixed): A `60`, B `104`, C `120`, D `136`, E `240`.
Prompt on screen: "A right triangle has a circle through its three corners with area 169π and a circle inside it,
touching all three sides, with area 16π. What is the area of the triangle?"

## Global rules
- **Never show 120 / "C" as a result before `sol1-area` L3** (sol2 shows 120 again at L5; fine). Never show 96 before
  `variant-answer` L2. No counters or sliders that sweep through choice values.
- Never write the legs 10 or 24, or the pieces 6 and 20, on screen: the narration never says them. Pieces are just `x`, `y`.
- Words on screen: "long side" (you may add a small "(hypotenuse)" tag), "leg", "radius", "diameter", "touch point",
  "slice". No "inradius/circumradius/semiperimeter/tangent", no [ABC] notation, no "r·s" formula card.
- Colors: big circle purple `#7b61ff` (stroke, faint fill), small circle primary `#0cc281`, triangle `#333` stroke, trap red
  `#ef4343`, success `#21c45d`. Equation rows on a right panel, one idea per row, KaTeX ≥ 48 px (`\dfrac`), rows end before
  x ≈ 1880, stage above y ≈ 860.
- Shown == said: the numbers listed per line must be on screen during that line, and nothing extra.

## Figures (maths coordinates, y up; scale to fit the left ~60% of the stage)
**OFF-SCALE figure F0** (intro, question, asked, try1, thumb): legs in ratio 3 : 2, NOT the true 24 : 10.
C = (0, 0) right angle bottom-left (draw the little square mark), B = (3, 0), A = (0, 2).
Small circle: center (0.6972, 0.6972), radius 0.6972. Big circle: center (1.5, 1) (midpoint of AB), radius 1.8028.
(verify.py checks: measuring F0 against the 4 or the 13 gives about 99 or 156, nearest 104 / 136, never 120.)
Labels: "area 169π" beside the big circle (outside, top-right), "area 16π" beside the small circle (leader line). No
lengths, no radii drawn.

**TRUE figure F1** (from `sol1-radii` on): C = (0, 0), B = (24, 0), A = (0, 10). Big circle center M = (12, 5), radius 13.
Small circle center I = (4, 4), radius 4. Touch points: P on CB = (4, 0), Q on CA = (0, 4), T on AB = (5.538, 7.692).
A = "top corner", B = "right corner" (the narration uses those words). It is a long, flat triangle: make it big.

**Variant figure F2** (variant, try2): draw it in the 24 : 10 shape of F1 (OFF-scale for the variant's 12-16-20), labels
"area 100π" and "area 16π". (verify.py: measuring gives about 120 or 71, far from 96.)

## intro (1 line, chapter "The question")
- L0 (frame 0): F0 big, both circles drawn; a choice chip "E 240" pops in with a soft red glow and a "?" → at "It's not."
  a red strike through the chip (strike the chip as a whole). Shown: E, 240.

## question (3 lines): full prompt + choices on screen by ~8 s
- L0: prompt card appears in full at the START of L0; F0 shrinks left. Mark-sweep "circle through its three corners",
  "169π"; the big circle pulses. Shown: 169π.
- L1: mark-sweep "circle inside it, touching all three sides", "16π"; small circle pulses. Shown: 16π.
- L2: mark "What is the area of the triangle?"; the triangle fills faintly. **At the END of L2 the choices row pops in**
  (A 60, B 104, C 120, D 136, E 240). Not read.

## asked (3 lines)
- L0: name line (shared clip). Prompt card shrinks to the top.
- L1: chips "big circle: 169π", "small circle: 16π" (green ticks) and "sides: ?" ×3 on F0's three sides. Shown: 169π, 16π.
- L2: goal strip: "circles → lengths → area = ?". Shown: nothing numeric.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices + F0 visible.

## sol1-radii, Solution 1: circles to lengths (7 lines). F0 morphs into F1 at L0.
- L0: row `\text{area} = \pi \times r \times r`. Shown: (π only).
- L1: row `169 = 13 \times 13` → big radius drawn M→(any point on the big circle, e.g. up to (12, 18)) labelled 13.
  Shown: 169, 13.
- L2: row `16 = 4 \times 4` → small radius I→(4, 8) labelled 4. Shown: 16, 4.
- L3: copy of the triangle spins half a turn about M into C' = (24, 10): rectangle C B C' A (copy in light purple).
- L4: both diagonals AB and C C' drawn; equal ticks on the four half-diagonals; they cross at M.
- L5: three equal segments M→A, M→B, M→C flash (same color); M labelled "center". Big circle redraws through A, B, C.
- L6: AB highlighted as the diameter; row `2 \times 13 = 26`; label 26 on AB. Remove the spun copy. Shown: 13, 26.

## sol1-tangent (7 lines). F1, big circle faded to 20%.
- L0: radii I→P, I→Q, I→T drawn, each with a right-angle mark at the touch point.
- L1: square C P I Q shaded green, sides labelled 4 (on CP and CQ). Shown: 4.
- L2: pieces CP and CQ glow, each labelled 4. Shown: 4.
- L3: from A: pieces A→Q and A→T glow purple with equal ticks; dashed mirror line A→I (then the same at B: B→P, B→T in
  orange with ticks, dashed B→I).
- L4: label `x` on AQ and AT, `y` on BP and BT. Row `x + y = 26` under AB's 26. Shown: x, y, 26.
- L5: legs labelled `x + 4` (CA) and `y + 4` (CB). Row `(x+4) + (y+4) = 26 + 8 = 34`. Shown: 4, 26, 8, 34.
- L6: row `34 + 26 = 60`, chip "perimeter = 60". Shown: 34, 26, 60.

## sol1-area, Solution 1: three slices (4 lines). F1 with the small circle.
- L0: segments I→A, I→B, I→C drawn; the three slices tint three soft colors (IBC, ICA, IAB).
- L1: in each slice, its base side glows and its height (the radius I→P, I→Q, I→T) is labelled 4. Shown: 4.
- L2: row `\tfrac12 \times 4 \times \text{base} = 2 \times \text{base}` (use `\dfrac{1}{2}`). Shown: 1/2, 4, 2.
- L3: row `2 \times 60 = 120`; at the END of L3 answer badge "120 — choice C" + chime; choice C chip glows green.
  Shown: 2, 60, 120, C.

## sol2, Solution 2: the big square (7 lines). New stage: square, maths coords (0,0)–(34,34).
- L0: square outline, each side split into 24 + 10 pieces but labelled ONLY as "34" per side (do not label 24, 10).
  Shown: 34.
- L1: four copies of the triangle slide in one by one (corners (0,0),(24,0),(0,10); (24,0),(34,0),(34,24);
  (34,24),(34,34),(10,34); (10,34),(0,34),(0,10)), each tinted the same. The hole (24,0),(34,24),(10,34),(0,10) shades
  purple, each side labelled 26. Shown: 26.
- L2: row `34 \times 34 = 1156` (big square outline glows). Shown: 34, 1156.
- L3: row `26 \times 26 = 676` (hole glows). Shown: 26, 676.
- L4: row `1156 - 676 = 480` (four triangles glow). Shown: 1156, 676, 480.
- L5: row `480 \div 4 = 120` ✓ green. Shown: 480, 4, 120.
- L6: chip "know: long side + legs' total". Shown: nothing numeric.

## traps, Common traps (6 lines). Trap cards in red, one per choice, F1 small at the side.
- L0: card E: `4 \times 60 = 240`. Shown: E, 240, 4, 60.
- L1: under it: `\dfrac{1}{2} \times \text{base} \times \text{height}`, the ½ circled green; a tag "no ½ → twice as big".
  Then strike the whole E row, result included, with a red tag "not the area". Shown: ½.
- L2: card B: `4 \times 26 = 104`, AB glows on the mini figure; red tag "only the long side". Shown: B, 104, 4, 26.
- L3: card D: `4 \times 34 = 136`, both legs glow; tag "only the legs". Shown: D, 136, 4, 34.
- L4: card A: `\text{perimeter} = 60` with tag "not the area". Shown: A, 60.
- L5: card: "long side = 13" struck red → "radius 13, diameter 26" green. Shown: 13 (26 may show with "diameter").

## variant, Your turn: a new big circle (2 lines). F2 with labels.
- L0: card "big circle: area 100π". Shown: 100π.
- L1: card "small circle: area 16π" + "area of the triangle = ?". Shown: 16π.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant card + F2 visible.

## variant-answer, New big circle: the answer (5 lines). Equation rows; F2 → redraw to true 12-16-20 shape at L0
(C=(0,0), B=(16,0), A=(0,12); small circle center (4,4) r 4; big circle center (8,6) r 10). No leg labels 12/16.
- L0: rows `100 = 10 \times 10`, `2 \times 10 = 20`; label 20 on the long side. Shown: 100, 10, 20.
- L1: radius 4 on the small circle; row `20 + 8 = 28` ("legs"). Shown: 4, 20, 8, 28.
- L2: rows `28 + 20 = 48` (perimeter), `2 \times 48 = 96`; at the END of L2 answer badge "96" + chime. Shown: 28, 20, 48,
  2, 96.
- L3: mini square picture (side 28, hole 20): rows `28 \times 28 = 784`, `20 \times 20 = 400`. Shown: 28, 784, 20, 400.
- L4: rows `784 - 400 = 384`, `384 \div 4 = 96` ✓. Shown: 384, 4, 96.

## recap, Recap (3 lines)
- L0: F1 with the big circle; the long side glows as the diameter; card "corners on a circle → long side = diameter".
- L1: F1 with the three slices; card `\text{area} = \dfrac{1}{2} \times \text{radius} \times \text{perimeter}`
  (radius of the circle inside). Shown: ½.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook at 96 px: **"Two Circles, Zero Sides"**; F0 (OFF-scale, 3 : 2) big, with "169π" and "16π"
labels on the circles and a "?" inside the triangle. No answer, no choices, no 240.

## meta.json (`videos/2026-11-19-two-circles-right-triangle/meta.json`)
- created `2026-11-19`, question_id `amc_practice_amc8_geometry_template:c1-814`, posts `[]`, `"mp4": "pending"` if app-first.
- title (62 chars): `Two Circles, Zero Side Lengths: Find the Area | AMC 8 Geometry`
- description:
```
A right triangle sits inside a circle of area 169π and around a circle of area 16π. No side lengths given: can you find its area?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on a right triangle with a circle through its corners and a circle inside it, solved with the diameter fact, matching touch-point pieces, three slices, and a four-triangle square picture. (Level 5 of 5)
One answer choice looks perfect but is a trap. Can you spot it before the solution?
Then try a new big circle on your own.

<chapter lines from tts.py>

Sound effects: Freesound (CC0).
```
- pinned_comment: `A right triangle has a circle through its three corners with area 169π, and a circle inside it, touching all three sides, with area 16π. What is the area of the triangle? Comment your answer before you watch the solution!`
