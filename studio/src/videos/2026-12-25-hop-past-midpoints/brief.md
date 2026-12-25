# Builder brief: 2026-12-25-hop-past-midpoints

Question `amc_practice_amc10_geometry_template:c5-107` (AMC 10, level 4).
Prompt: Convex quadrilateral ABCD has area 18, and P is a point inside it. For each side, the reflection of P through the midpoint of
that side is marked: the midpoint is halfway between P and the new point. What is the area of the quadrilateral whose corners are the
four new points?
Choices A 9, B 18, C 27, D 36, E 72. Answer **36 (D)**. `verify.py` asserts every number and coordinate below.
Core trick: the new shape is the midpoint parallelogram (area 9) enlarged by 2 from P, so 4 × 9.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **real-world setup** (a frog in a garden hops over its fences). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
55 lines; `caption_digits` + a `captions` map are already in narration.json.
In meta.json, replace the placeholder line `CHAPTERS` with the chapter lines from tts.py.

## Title / thumb pairs considered
1. "A Frog Hops 4 Fences: How Much Area? | AMC 10 Geometry" + **"Think It's 72?"** <- chosen: a picture you can imagine, the thumb adds the trap, no shared key word.
2. "4 Midpoints, 4 Reflections: What Area? | AMC 10 Geometry" + "Not 18!" (runner-up: better search words, but it reads like homework; the description carries them)
3. "Move the Frog, Same Area! | AMC 10 Geometry" + "Does P Matter?" (gives Solution 2 away)
4. "How Big Is the Dashed Shape? | AMC 10 Area Problem" + "Double or More?"
5. "Reflect P 4 Times: Find the Area | AMC 10 Geometry" + "9? 18? 72?"

## Main figure (screen px, y DOWN; same garden as the bank figure, but P moved)
In the bank figure P lies exactly on diagonal AC. That would mislead once AC is drawn, so use the P below. (question shows this figure too.)
Units to px: (272 + 32x, 672 − 32y).
- Garden: A (272, 672), B (720, 672), C (784, 352), D (368, 384). P (560, 576): off both diagonals.
- Midpoints: M1 of AB (496, 672), M2 of BC (752, 512), M3 of CD (576, 368), M4 of DA (320, 528).
- New points: N1 (432, 768), N2 (944, 448), N3 (592, 160), N4 (80, 480). Order N1 N2 N3 N4 is the new shape.
- Diagonals cross at X (526, 513.3). It is close to P but not P: never let the two dots be confused; X gets no dot or label before `sol2-twins`.
- With P off the diagonals, corners A and B poke out of the new shape a little. That is correct; don't "fix" it. Draw the garden outline on top.
- AB and CD are nearly but NOT parallel, no two sides are equal, and the diagonals are not perpendicular: no tick, arrow or right-angle marks on them.
- "Area 18" is a label, not a pixel measurement: the figure is to scale in shape only. Never draw a grid behind it.
- Colors: garden outline dark `#333` with a pale green fill; P and hops amber; midpoints and midpoint shape purple `#7b61ff`; new shape
  dashed green `#0cc281`, solid once revealed; traps `#ef4343`.
- Labels ≥ 48 px. A left-below, B right-below, C right, D above-left; P right of its dot. No M or N names on screen (the voice never says them).
  Panel x 1040–1880; stage above y ≈ 860.
- Frog: a small flat SVG top view (green blob, two eyes), about 60 px, only in intro, question, `sol2-slide` and Thumb. Elsewhere a plain P dot.
  The view is from above, so hops are STRAIGHT lines through the midpoints; a hop may scale the frog up mid-way, never curve its path.

## Global rules
- Never show 36 as the area, or highlight choice D, before `sol1-enlarge` line 4. (The neutral choice row may show 36.) "4 × 9" alone at line 3.
- The midpoint shape isn't drawn before `sol1-midpoints` line 0; "9" as its area not before `sol1-corners` line 6.
- Before `sol1-enlarge` line 2, no copies, grid or split inside the new shape. No live area readouts anywhere.
- Never call the midpoint shape a parallelogram on screen unless you must; the script says "midpoint shape".
- Variant: 5 not before `variant-answer` line 1, 20 as the NEW area (and the word "same") not before line 3.
- Chimes at the END of `sol1-enlarge` line 4 and `variant-answer` line 3.

## Scenes (line numbers are 0-based)
**intro** (≤ 8 s): from frame 0 the garden as a fence, frog at P, faint dashed hop lines through the four midpoints. L0: the frog hops over
AB to N1 and is back at P. L1: four landing dots pop, the dashed new shape draws itself with a "?" inside.

**question**: full question card (KaTeX, bank wording) in the panel by about 8 s, figure left. L0: ABCD outline glows, "area 18" label, P pulses.
L1: slow demo on side AB only: P → M1 with one tick, M1 → N1 with a matching tick. L2: other three hops, then the dashed shape joins up.
L3: new shape glows, "?". L4: five choice pills pop as each is spoken. L5: name line, hold.

**asked**: L0: hop P–M1–N1 with equal ticks, chip "reflection of P: midpoint is halfway". L1: chips "garden = 18" and "dashed shape = ?".
L2: a "P = ?" chip; P pulses in place (do not move it yet).

**try1**: pause card, `<Countdown seconds={5}>`, question, figure, choices visible.

**sol1-midpoints**: the new shape and hops dim to ~15 %. L0: midpoint dots, then M1M2M3M4 draws in purple. L1: garden fill vs purple fill, "how much?".
L2: the four corner triangles A, B, C, D shade amber one by one.

**sol1-corners**: hide P and the hops. L0: draw AC; corner triangle M1–B–M2 shaded. L1: big triangle ABC outlined; one tick on BM1 and M1A, two ticks on
BM2 and M2C (different tick counts: BA ≠ BC). L2: triangle ABC splits into 4 equal pieces by joining M1, M2 and the midpoint of AC (528, 512), row "corner B = ¼ of ABC". Use this split only here.
(The midpoint of AC is NOT X; remove its lines afterwards.)
L3: same for D: triangle ACD, "corner D = ¼ of ACD". L4: both big triangles glow as the garden; row "corner B + corner D = ¼ of the garden".
L5: AC fades, BD draws; triangles ABD and BCD outline; corners A and C shade; row "corner A + corner C = ¼ of the garden".
L6: rows "corners = ½ × 18 = 9", then "midpoint shape = 18 − 9 = 9"; purple shape gets the label 9.

**sol1-enlarge** (the main motion beat): P and hops return. L0: on each hop, ticks show P→midpoint = midpoint→landing point; chip "×2 from P".
L1: a copy of the midpoint shape scales from 1 to 2 about P (true scaling: point = P + s·(M − P)), ending exactly on N1N2N3N4.
L2: four copies tile the new shape exactly. Copy shape M1M2M3M4 and translate it: first copy's M1 on N1, the others at N1 + (256, −160),
N1 + (−176, −144), N1 + (80, −304) px. Lay them ONE at a time with a ×1…×4 counter; adjacent copies share edges, no overlaps.
L3: "new area = 4 × 9". L4: "= 36", choice D green, chime, small confetti.

**sol2-slide**: reset to garden, frog at P, hops, dashed new shape. L0: frog wiggles, a "what if?" chip. L1: side N1N2 thick green, segment M1M2
thick purple, triangle P–N1–N2 lightly shaded; row "new side = 2 × midpoint segment". L2: draw AC in the same green; row "midpoint segment = ½ × AC", then "new side = AC";
matching parallel arrows on M1M2, AC and N1N2. L3: N3N4 pairs with AC, N2N3 and N4N1 pair with BD (second colour, double arrows); small list
"2 sides match AC, 2 sides match BD". L4: P moves in straight steps (560, 576) → (608, 528) → (512, 608) → (560, 576); recompute
hops and new shape every frame from N = 2M − P, the shape only slides. Chip "same shape, same size". These stops keep it in frame.

**sol2-twins**: L0: P glides to X (526, 513.3), both diagonals solid. The new shape is now (466, 830.7), (978, 510.7), (626, 222.7), (114, 542.7).
The label P sits right of the dot, off the diagonals. L1: the four triangles ABP, BCP, CDP, DAP in four soft tints.
L2: a copy of ABP rotates 180° about M1 (true rotation, over ~1.2 s). L3: its P corner lands on (466, 830.7); twin keeps the same tint, "equal areas" chip.
L4: the other three twins rotate out about M2, M3, M4, one after another; then all edges of the new shape glow. At each garden corner the outer edge is straight
(it runs parallel to a diagonal): show this at A for a moment with the edge and BD both glowing.
L5: "18 inside + 18 outside = 36". L6: two small icons: zoom / move P.

**traps**: one card at a time, choice pill red with ✗, figure at left (original P).
- L0 A 9: only the purple midpoint shape filled, "before the zoom".
- L1 B 18: "2 × 9 = 18" with 2 crossed out, "lengths × 2 → area × 4" beside it; a square turning into a 2 × 2 of squares.
- L2 C 27: "18 + 9 = 27" ✗ (worded "what you'd get if").
- L3–L4 E 72: "4 × 18 = 72" ✗: L3 the garden glows with "zoom this?"; L4 the midpoint shape glows with "zoom THIS: 9".

**variant**: triangle garden A (180, 675), B (860, 675), C (420, 205), P (480, 535). Midpoints: AB (520, 675), BC (640, 440), CA (300, 440).
New points: (560, 815), (800, 345), (120, 345). Not isosceles: no tick marks between different sides. L0: triangle, "area 20", P.
L1: three hops, then the new dashed triangle. L2: "?" on it. Labels A, B, C are not spoken, so leave them off.
**try2**: pause card, `<Countdown seconds={5}>`, variant figure + question.
**variant-answer**: L0: midpoint triangle draws; the four matching triangles tint one by one. L1: "20 ÷ 4 = 5" on the middle one.
L2: it scales ×2 about P onto the new points; chip "area × 4". L3: "4 × 5 = 20", green badge, "same area as the garden", chime.

**recap**: L0: main figure, midpoint shape scales ×2 about P. L1: "lengths × 2 → area × 4". L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Think It's 72?"** at 96 px with "72" in red. Right: main figure big: garden (pale green, thick outline, "18"),
frog at P, four straight hop lines with landing dots, thick dashed green new shape with a big "?" in an empty part of it. No midpoint shape, no 36, no 9, no choices.
Check at 0.25 scale.
