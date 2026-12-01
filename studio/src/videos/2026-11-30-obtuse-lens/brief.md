# Build brief: 2026-11-30-obtuse-lens

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-018` (difficulty 5). Answer
**16π/3 − 8√3** (choice B, index 1). Variant (AB = 8, BC = 4√2) answer **8π − 16** (not a main-question choice).
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). Captions use the `captions` overrides already in narration.json (π, √, AB, APB…).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame
(y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Rectangle \(ABCD\) has \(AB=8\) and \(BC=4\sqrt3\). Point \(P\) is
inside the rectangle. What is the area of the region of all points \(P\) for which \(\angle APB\) and \(\angle CPD\)
are both obtuse?"
Choices (in this order, A–E): A `\dfrac{8\pi}{3}-4\sqrt3`, B `\dfrac{16\pi}{3}-8\sqrt3`, C `\dfrac{8\pi}{3}`,
D `\dfrac{16\pi}{3}-4\sqrt3`, E `\dfrac{16\pi}{3}`.

Hook pattern: **trap-first** (as assigned): "The tempting answer here is sixteen pi over three. It's wrong, and here's
the trap." 16π/3 is choice E (two 60° slices, nothing taken away).

**Timing: the full question card AND the choice row are on screen by ~8 s** (card in on question L1 "Hi, I'm Vantee." at
the latest).

## Global rules
- Never show the answer 16π/3 − 8√3, a ✓ on B, or the lens area before sol1-lens L14 ("Sixteen pi over three, minus
  eight root three. Choice B!"). sol1-lens L13 shows `2 × ( 8π/3 − 4√3 ) =` with an empty box only.
- Pre-pause scenes (intro, question, asked, try1) must NOT show the circles, the lens, the word "circle", or 60°.
  Only the rectangle, P and the two angle wedges.
- Never show the variant answer 8π − 16 before variant-answer L6. variant / try2 cards show only the variant question
  (rectangle 8 × 4√2, no choices). variant-answer L5 shows `2 × (4π − 8) =` with an empty box.
- Shown == said. No decimals anywhere (none are spoken). No degree readouts other than 90°, 60°, 45° as said.
- Maths ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac`, longest row ends before x ≈ 1880.
- Colours: circle on AB + its slice/segment = primary `#0cc281`; circle on CD + its slice/segment = secondary `#7b61ff`;
  lens fill = gold/amber blend or 50/50 overlap of both (must read as "both"); traps red `#ef4343`; correct `#21c45d`.
- Answer reveals (sol1-lens L14, variant-answer L6): soft chime at the END of the line.

## Shared figure (to scale, 90 px per unit, left half)
Maths coords (A at origin, y up) → screen: x_s = 140 + 90·x, y_s = 820 − 90·y.
- A (140, 820), B (860, 820), C (860, 196.5), D (140, 196.5). Labels A/B/C/D outside the corners. Side labels "8"
  under AB, "4√3" right of BC (≥ 48 px).
- Rectangle is 8 × 6.93: visibly NOT a square. Good; keep it.
- Circle on AB: centre M1 = midpoint of AB (500, 820), r = 360 px. Only the upper half lies in the rectangle; draw the
  lower half faint/dashed (outside the rectangle) or clip to the rectangle. Same for circle on CD: centre M2 (500, 196.5),
  r = 360 px (upper half outside the rectangle).
- Common chord: y = 508.25 (maths y = 2√3, exactly halfway), endpoints X (320, 508.25) and Y (680, 508.25).
- Lens: between the two arcs, x 320–680, y from 460 (top of circle 1) to 556.5 (bottom of circle 2). It is only ~96 px
  tall, so for sol1-lens and sol2 use a ZOOM INSET (×2.5 around the lens, right half of the frame, or zoom the whole
  figure) so segments and triangles are readable.
- The 60° triangles: M1–X–Y (lower, green) and M2–X–Y (upper, purple), both equilateral side 4 (360 px). The rhombus
  M1–X–M2–Y (diagonals: M1M2 = 4√3 vertical, XY = 4 horizontal).
- Sample P for intro/question/asked: P0 = rectangle centre (500, 508) (angles are about 98°, both obtuse; don't print
  the value). Draw segments PA, PB (green wedge at P for angle APB) and PC, PD (purple wedge for angle CPD).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure, big, with P0 and the two angle wedges, each with a "?" and the word "obtuse?". A red trap tag
"16π/3 ?" slides in on "sixteen pi over three", then gets a red ✗ on "It's wrong". Numbers: 16π/3.

### question, 6 lines
Figure shrinks to the left (scale ~0.75), question card on the right on L1, choice row (A–E chips, KaTeX) under the
card, all up by ~8 s.
- L2: highlight AB = 8 and BC = 4√3 in the card and on the figure sides. Numbers: 10 (AMC 10, in the chip only), 8, 4√3.
- L3: highlight "inside" and "both obtuse"; wedges at P pulse.
- L4: highlight "area of the region".
- L5: chips A and B pulse as read. L6: chips C, D, E pulse as read.

### asked, 2 lines
- L1: "obtuse = more than 90°" row; the green wedge APB opens wide. Numbers: 90°.
- L2: the purple wedge CPD opens wide; row "both at once → area?". P0 can wiggle a little to suggest "all spots"
  (stay inside the rectangle, keep both wedges obtuse: stay within 40 px of P0).

### try1 (pause, hold 5), 1 line
Countdown 5 with question card and figure visible.

### sol1-circle (chapter "Solution 1: two circles"), 10 lines
- L1: P0 removed; P moves to the top of circle 1: (500, 460); show right-angle box at P for angle APB, "90°".
- L2: draw circle on AB (green, centre M1, r 360), diameter AB thick. P steps (dot to dot, not a smooth sweep) to two
  more points ON the circle: (788, 604) and (212, 604) (= angles 37° and 143° from M1, r 360), each with a right-angle
  box. Numbers: none new.
- L3: label "Thales: angle in a semicircle = 90°".
- L4: P jumps inside to (500, 640) (maths (4, 2)); wedge turns wide, tag "> 90° obtuse" (green). Numbers: 90.
- L5: P jumps outside to (500, 280) (maths (4, 6)); wedge narrow, tag "< 90°" (grey). Numbers: 90.
- L6: shade the inside of circle 1 (within the rectangle) light green, label "angle APB obtuse".
- L7: draw circle on CD (purple, centre M2), shade its inside light purple; the overlap glows. "inside BOTH".
- L8: mark M1, M2 (midpoints) and radius arrows "4" in each circle. Numbers: 4, 8.
- L9: vertical segment M1M2 labelled 4√3; side row `4 + 4 = 8 > 4\sqrt3`. Numbers: 4√3, 8.
- L10: lens fills gold, label "lens", strobe once.

### sol1-lens, 14 lines (zoom inset on the lens from L1)
- L1: draw the chord XY (dashed). 
- L2: tick mark at the chord's middle; height from M1 to chord labelled 2√3. Numbers: 2√3.
- L3: draw M1→Y (radius) labelled 4. Right-angle box at the chord midpoint (500, 508.25).
- L4: row `4^2 - (2\sqrt3)^2 = 16 - 12 = 4`. Numbers: 4, 2√3, 16, 12, 4.
- L5: half chord labelled 2, then whole XY labelled 4.
- L6: triangle M1XY outlined green, all three sides "4", "equilateral!".
- L7: angle mark at M1 "60°".
- L8: lens splits into its two halves along XY: upper half (between chord and circle-1 arc, green) and lower half
  (between chord and circle-2 arc, purple). Label each "segment". NB: the upper half belongs to circle 1 (centre M1
  below), the lower half to circle 2.
- L9: "slice − triangle" picture: green 60° sector M1-X-Y (pizza slice) minus triangle M1XY = segment.
- L10: row `\dfrac{60}{360}\cdot 16\pi = \dfrac{16\pi}{6} = \dfrac{8\pi}{3}`. Numbers: 60°, 16π/6, 8π/3 (and 360,
  16π on screen in the same row; acceptable as the working of "one sixth of the circle").
  Builder: if strict shown==said is needed, write the row as `\tfrac16 \text{ of } 16\pi = \dfrac{16\pi}{6} = \dfrac{8\pi}{3}`.
- L11: row `\dfrac{\sqrt3}{4}\cdot 16 = 4\sqrt3`. Numbers: √3/4, 16, 4√3.
- L12: row `\text{segment} = \dfrac{8\pi}{3} - 4\sqrt3`.
- L13: row `2 \times \left(\dfrac{8\pi}{3} - 4\sqrt3\right) =` + empty box.
- L14: box fills `\dfrac{16\pi}{3} - 8\sqrt3`; chip B turns green ✓; chime at end.

### sol2 (chapter "Solution 2: slices minus a rhombus"), 7 lines (same zoom)
- L1: green slice from M1 (60°, between rays M1X and M1Y) and purple slice from M2 (between M2X and M2Y), semi-transparent.
- L2: outline the rhombus M1–X–M2–Y (dark). Its corners dot one by one.
- L3: the overlap of the slices (the lens) darkens: "counted twice".
- L4: row `\text{slice} + \text{slice} = \text{rhombus} + \text{lens}`.
- L5: rhombus splits into triangles M1XY + M2XY, row `2 \times 4\sqrt3 = 8\sqrt3`. Numbers: 8√3 (4√3 shown as the
  working, said earlier).
- L6: row `\text{lens} = \dfrac{16\pi}{3} - 8\sqrt3`, green ✓ "same answer".
- L7: small card "overlap? add, then subtract what they cover together".

### traps (chapter "Common traps"), 5 lines; each trap card red, with its picture
- L1–2 (E, 16π/3): card `\dfrac{8\pi}{3} + \dfrac{8\pi}{3} = \dfrac{16\pi}{3}`, picture: both slices shaded = whole
  rhombus plus lens (shade the rhombus region); on L2 highlight the two triangles inside "not lens!".
- L3 (C, 8π/3): one green slice only. Card `\dfrac{8\pi}{3}`.
- L4 (D, 16π/3 − 4√3): both slices, only triangle M1XY removed (M2XY still shaded red). Card
  `\dfrac{16\pi}{3} - 4\sqrt3`.
- L5 (A, 8π/3 − 4√3): only the upper half of the lens shaded; the lower half dashed "missing". Card
  `\dfrac{8\pi}{3} - 4\sqrt3 = \text{one segment}`.

### variant (chapter "Your turn: height 4 root 2"), 2 lines
New rectangle 8 × 4√2, same 90 px/unit: A (140, 760), B (860, 760), C (860, 250.9), D (140, 250.9). Labels "8", "4√2".
Point P at centre (500, 505.5) with both wedges "?". No circles. Card with the variant question.

### try2 (pause, hold 5), 1 line

### variant-answer (chapter "Height 4 root 2: the answer"), 6 lines
- L1: circles (r 360) on AB (centre (500, 760)) and CD (centre (500, 250.9)); centres 4√2 apart (label).
- L2: chord at y = 505.45, ends (245.4, 505.45) and (754.6, 505.45) (half chord 2√2 = 254.6 px). Row
  `16 - 8 = 8,\ \sqrt8 = 2\sqrt2`. Numbers: 2√2, 16, 8, 8, 2√2.
- L3: right isosceles half-triangle (legs 2√2, 2√2), angle "45°", then centre angle "90°" with right-angle box at the
  centre (the slice is a quarter circle).
- L4: rows `\tfrac14 \cdot 16\pi = 4\pi` and `\tfrac12 \cdot 4 \cdot 4 = 8`. Numbers: 4π, 4, 4, 8 (16π and ¼ as working).
- L5: `2 \times (4\pi - 8) =` + empty box.
- L6: box fills `8\pi - 16`, green, chime at end.
Check: here the rhombus is a square of side 4 (area 16); optional ghost to echo Solution 2.

### recap (chapter "Recap"), 3 lines
- L1: figure with circle on AB, rule card "angle APB obtuse ⇔ P inside circle on diameter AB".
- L2: both circles, lens gold; row "lens = 2 × (slice − triangle)".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, lib/Thumb.tsx ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): "Think It's 16π/3?" with "16π/3" in red `#ef4343`.
- Figure: the rectangle ABCD (8 × 4√3 to scale, labels 8 and 4√3), point P near the centre, green wedge APB and purple
  wedge CPD each with a "?" — NO circles, NO lens, NO answer.

## Title + thumb options (picked #1)
1. "Where Are Both Angles Obtuse? | AMC 10 Geometry Area" + thumb "Think It's 16π/3?"  ← picked
2. "Two Obtuse Angles in a Rectangle: Not 16π/3! | AMC 10 Geometry" + "Find the Region?" (over 60 chars)
3. "Both Angles Obtuse: Find the Area | AMC 10 Geometry" + "Hidden Circles?" (thumb hints the method)
4. "Obtuse Angle Region in a Rectangle | AMC 10 Geometry" + "Think It's 16π/3?" (flat, no question hook)
5. "The Hidden Lens in an 8 by 4√3 Rectangle | AMC 10 Geometry" + "Both Obtuse?" (gives away the lens)
#1 beats #4: it opens with the puzzle as a question kids would ask, keeps "obtuse" + "AMC 10 Geometry" for search, and the
trap thumb shares no word with the title.
