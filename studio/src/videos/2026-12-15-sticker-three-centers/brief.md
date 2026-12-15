# Build brief: 2026-12-15-sticker-three-centers

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-030` (difficulty 5). Answer **1/16**
(third choice, index 2). Variant (AB = 17, BC = 28, CA = 25, BC on the bottom) answer **11/2**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different.** Same topic as `2026-12-15-orthocenter-aoh-area` (O and H on a coordinate grid,
slopes, AH = 2·OM, blue/green style). Same 13-14-15 triangle as `2026-12-01-touch-point-triangle` and
`2026-11-07-incircle-cevians`. Here: H comes from **similar triangles** (no slopes), the area from the **cross-multiply
trick measured from H**, Solution 2 from the **centroid + Euler line**. Use the color code below, not theirs.

Bank prompt (verbatim on the question card): "Triangle \(ABC\) has \(AB=13\), \(BC=14\) and \(CA=15\). Let \(O\) be its
circumcenter, \(I\) its incenter and \(H\) its orthocenter. What is the area of triangle \(OIH\)?"
Choices (in this order): \(\dfrac{1}{48}\), \(\dfrac{1}{32}\), \(\dfrac{1}{16}\), \(\dfrac{1}{8}\), \(\dfrac{1}{4}\).

Hook pattern: **real-world setup** (Jasmine dots three famous centers on her triangle sticker. Connect them: what area?).
No size claim, no method named, no choice ruled out.

## LETTER COLLISION
Vertices are A, B, C, and the choices are normally lettered A–E. The narration NEVER says "choice A/C". Show the five
choice chips **without letters** (values only). The reveals highlight the **1/16** chip by value.

## Color code (every scene)
- O (circumcenter) = violet `#7b61ff` (with its circle through A, B, C when drawn: thin violet).
- I (incenter) = primary green `#0cc281` (incircle thin green, radius 4).
- H (orthocenter) = orange `#f59e0b` (altitudes dashed orange).
- G (centroid, Solution 2 only) = dark grey `#333333` hollow dot.
- Triangle OIH fill: pale blue `#3b82f6` at 25 % with a 3 px blue outline. Traps red `#ef4343`, correct `#21c45d`.
Dots 16 px diameter in the main figure, 20 px in the zoom inset; labels 48 px.

## TTS notes
- "point I" is deliberate (a bare "I" reads as the pronoun). In captions/screen it is the letter *I* (italic, green).
- "triangle O I H", "I G O", "H B D", "C A D", "H D B", "C D A": letters read one by one. If `--check` hears "oh I", "eye",
  "high", that's fine; if a letter drops, reword minimally ("the point I") and list it.
- "y squared" / "twenty-four y": if TTS says "why", that's the letter y, fine; if it drops, write "the height y".
- No line starts with a bare letter. Never write `\tfrac`; fractions as `\dfrac` or `1/2`.

## Global rules
- Never show 1/16 on screen as a result, the ✓ on the 1/16 chip, the zoomed true-scale OIH triangle, the grid
  coordinates of I, O, H, or G before the pause ends (`sol1-grid` L1).
- `sol1-area` L4 is the first time 1/16 appears as a result (chime at END of the line). "1/48" first appears as a
  result in `sol2` L5 (it is NOT the answer; show it grey, not green, and not on the choice chip).
- Never show the variant answer 11/2, or the variant's I, O, H coordinates, before `variant-answer`. The variant and try2
  cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s (keep each found coordinate pinned next to its dot for the rest of sol1).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. One equation per row, never chained (no `a = b = c` with
  different steps; split into two rows).
- Answer reveals (`sol1-area` L4, `sol2` L8, `variant-answer` L6): chime at the end of the line.

## Figures

### Pre-pause (intro, question, asked, try1): NOT to scale for O, I, H
Main triangle at 34 px/unit: `B (260, 760)`, `C (736, 760)`, `A (430, 352)` (that's B=(0,0), C=(14,0), A=(5,12)).
Side labels 13 (AB), 14 (BC), 15 (CA) at the side midpoints, outside. Light sticker look: pale yellow fill `#fff7d6`,
rounded 3 px dark outline, a tiny corner "peel" curl at C (decoration only).
Do NOT draw O, I, H inside the main triangle before the pause. Draw a dashed magnifier ring (r = 44 px) centered at
`(464, 622)` (the true cluster) with a thin connector to a **schematic bubble** (white rounded panel with a small grey
"not to scale" tag) holding a fat triangle: `H (1220, 650)`, `I (1400, 470)`, `O (1580, 600)` (dots in their colors,
pale-blue fill, labels). `verify.py` checks this shape implies ≈ 24 square units at the main scale (nearest choice 1/4,
far from 1/16) and keeps the true orientation (H left, O right, I above line HO). If you must move/scale the bubble, keep
its shape (uniform scale ≥ 0.3, any translation).
No grid, no coordinates, no circles before the pause.

### Solution figure (sol1-grid … sol2): true scale
Grid figure on the left at 40 px/unit, px = (150 + 40x, 830 − 40y): `B (150, 830)`, `C (710, 830)`, `A (350, 350)`,
`D (350, 830)`. Light grid lines every unit (x 0..14, y 0..12), axis numbers 0, 5, 14 and 12 only (48 px).
True centers in the main grid: `I (390, 670)`, `O (430, 665)`, `H (350, 680)`, `G (403, 670)`. They overlap: in the main
figure draw them as one small cluster ring and do the reading in the zoom inset.
**Zoom inset** (from `sol1-area` L1 on): white panel x 860–1760, y 100–520, with a dashed rectangle on the main figure
around x 4.7..7.3, y 3.6..4.2 and two connector lines. The inset is **stretched ×3 up-down** (300 px per unit across,
900 px per unit up; show a small grey tag "stretched ×3 up-down" in the panel corner), otherwise the triangle reads as a
line. Inset map: X = 1000 + 300(x − 5), Y = 520 − 900(y − 3.70):
`H (1000, 475)`, `I (1300, 250)`, `O (1600, 138)`, `G (1400, 250)`. Faint guides only at x = 5, 6, 7 and y = 4 (light
grey, labelled small 5 / 6 / 7 / 4). Equation rows go UNDER the inset: x 800–1860, y 560–850 (max 3 rows at a time; fade
older rows). Pinned coordinates of I, O, H sit next to their inset dots once the inset is open.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the sticker triangle with 13/14/15 labels, the magnifier ring and the schematic bubble (O, I, H with letters).
On "Connect them" the three bubble sides draw in, the fill fades in, and a "? area" tag appears inside. Numbers on screen:
13, 14, 15. Jasmine is just named (no avatar needed; optional small name tag "Jasmine's sticker").

### question, 5 lines
L1 ("Hi, I'm Vantee."): full prompt card fades in top-right (x 900–1860, y 40–300) AND the five choice chips (no letters)
in one row under it (y 320–400). Bubble shrinks to ~0.6 and moves to x 1100–1700, y 480–820. Full question + choices on
screen by ~8 s. L2 highlights 13, 14, 15 on the card. L3: O / I / H on the card tint in their colors as they're named,
the bubble letters pulse in sync. L4: "area of triangle OIH" underlines. L5: chips pulse left to right.

### asked, 2 lines
Nothing is constructed on the labelled 13-14-15 sticker. Three small definition icons appear in a row (x 900–1860,
y 430–700, the bubble may slide down/shrink to make room), each on a GENERIC unlabelled triangle that is visibly not
13-14-15 (e.g. a near-isosceles tall one), no numbers: L1: violet circle through its 3 corners + violet center dot,
pill "circumcenter O". L2: green circle touching its 3 sides + green dot, pill "incenter I"; then 3 dashed orange
altitudes meeting at an orange dot, pill "orthocenter H". Still no numbers besides 13/14/15, no grid.

### try1 (pause, hold 5): `<Countdown seconds={5}>`, card + chips + sticker still visible, calm.

### sol1-grid (chapter "Solution 1: find each center"), 2 lines
Switch to the solution grid figure. L1: axes, B (0, 0) and C (14, 0) labels. L2: from A draw the altitude to D (dashed
grey); the left piece shows "5, 12, 13" right triangle shaded pale, the right "9, 12, 15"; "5 + 9 = 14" under BC; A label
"(5, 12)". Numbers: 5, 12, 13, 9, 15, (5, 12).

### sol1-i, 4 lines
L1: area row `\dfrac{1}{2} × 14 × 12 = 84`. L2: three slices from the green dot (drawn at its true spot, (390, 670)) to A,
B, C, each tinted, with a green radius segment ⊥ to each side marked r. L3: rows `13 + 14 + 15 = 42`, then
`84 = 21 × r` (separate row), then `r = 4` (green box). L4: tangent length on BC: bracket from B to the touch point
(6, 0) labelled `\dfrac{13 + 14 − 15}{2} = 6`, then a vertical green arrow up 4 to the dot; label "I (6, 4)" (pin it).

### sol1-o, 3 lines
L1: dashed violet perpendicular bisector x = 7 rising from the middle of BC (7, 0); "7 across". L2: violet segments O–B
and O–A (O as a hollow violet dot sliding on x = 7 to its spot), row `49 + y^2 = 4 + (12 − y)^2` (49 = 7², 4 = 2² shown
as small grey notes next to the two right triangles). L3: rows `24y = 99`, then `O = (7, \dfrac{33}{8})` (pin it).

### sol1-h, 3 lines
L1: dashed orange altitude A → D, "D (5, 0)". L2: shade triangle H D B (orange) and triangle C D A (pale violet), tag "similar", mark the
right angles at D and the matching angles at B and A with the same arc, label "90° − C". L3: row
`\dfrac{HD}{5} = \dfrac{9}{12}`, then `HD = \dfrac{15}{4}` and `H = (5, \dfrac{15}{4})` (pin it). Numbers: 5, 9, 12,
15/4.

### sol1-area, 4 lines (hold 1.2)
L1: zoom inset opens (coordinates above). Measure from H: green arrow H → I as "1 right, \dfrac{1}{4} up", violet arrow
H → O as "2 right, \dfrac{3}{8} up" (draw the right/up legs as thin dashed lines in the inset). L2: formula card
`\text{Area} = \dfrac{1}{2}\,|x_1 y_2 − x_2 y_1|` with x₁, y₁ = O's (2, 3/8), x₂, y₂ = I's (1, 1/4); show the two products
as rows `2 × \dfrac{1}{4} = \dfrac{1}{2}` and `1 × \dfrac{3}{8} = \dfrac{3}{8}`. L3: row `\dfrac{1}{2} − \dfrac{3}{8} = \dfrac{1}{8}`, then a
"× 1/2" hint arrow (no result yet). L4: big `\dfrac{1}{16}` reveal, OIH fill flashes, the 1/16 chip gets ✓ green.
Strong motion beat here (shotcraft card OK).

### sol2 (chapter "Solution 2: the Euler line"), 8 lines (hold 1.0)
Keep the grid + inset. L1: pill "skip H": H and its altitudes fade to 30 %. L2: G as hollow grey dot, medians faint grey,
row `G = (\dfrac{0+14+5}{3}, \dfrac{0+0+12}{3})` then `G = (\dfrac{19}{3}, 4)`. L3: horizontal dashed line y = 4 through I
and G in the inset, bracket IG labelled `\dfrac{1}{3}`. L4: vertical bracket from that line up to O, labelled
`\dfrac{1}{8}`; shade triangle IGO pale grey; row `\dfrac{1}{2} × \dfrac{1}{3} × \dfrac{1}{8}`. L5: `= \dfrac{1}{48}` (grey
result, own row). L6: H returns; draw the line O–H (the Euler line, dark grey) through G, tick marks: OG one part, GH two
parts; label "OG : GH = 1 : 2". L7: triangle OIH outlined, same tip I highlighted, base OH bracketed as 3 × OG, "× 3" tag; row
`3 × \dfrac{1}{48}`. L8: `\dfrac{1}{16}` reveal again (green), chime.

### traps (chapter "Common traps"), 4 lines
Four red trap cards in a column, each with the value chip and one short formula:
L1 `\dfrac{1}{48}`: "stopped at △IGO, forgot × 3". L2 `\dfrac{1}{32}`: `\dfrac{1}{8} × \dfrac{1}{2} × \dfrac{1}{2}`.
L3 `\dfrac{1}{8}`: "no ½". L4 `\dfrac{1}{4}`: `\dfrac{1}{8} × 2`. Each card shakes in on its line; the correct 1/16 chip
stays green at the top.

### variant (chapter "Your turn: sides 17, 25, 28"), 2 lines
New card: "Triangle ABC has AB = 17, BC = 28, CA = 25. O, I, H as before. Area of triangle OIH?" No choices.
Small sketch of the triangle (not to scale is fine; NO centers drawn, no grid). L1 numbers 17, 28, 25.

### try2 (pause, hold 5): countdown, the variant card visible.

### variant-answer (chapter "Sides 17, 25, 28: the answer"), 6 lines (hold 1.0)
Grid at 26 px/unit, px = (180 + 26x, 800 − 26y): B (180, 800), C (908, 800), A (388, 410). L1: C (28, 0), altitude to
(8, 0), shaded "8, 15, 17" and "20, 15, 25", A (8, 15). L2: rows `\text{area} = 210`, `s = 35`, `r = 6`, then
`I = (10, 6)`. L3: `O = (14, \dfrac{13}{6})`, `H = (8, \dfrac{32}{3})` (dots in their colors; true points in the main
figure are I (440, 644), O (544, 744), H (388, 523)). L4: arrows from I: to O "4 right, \dfrac{23}{6} down", to H
"2 left, \dfrac{14}{3} up". L5: rows `4 × \dfrac{14}{3} = \dfrac{56}{3}`, `2 × \dfrac{23}{6} = \dfrac{23}{3}`,
`\dfrac{56}{3} − \dfrac{23}{3} = 11`. L6: `\dfrac{11}{2}` reveal, chime.

### recap (chapter "Recap"), 2 lines (hold 1.5)
L1: key-idea card: "Corners on whole numbers? → coordinates → each center from its own definition" with three mini icons
(violet circle O, green incircle I, orange altitudes H). L2: `<SignOff start={at(scene, 1, 0.1)} text="Cut out a paper
triangle tonight and mark all three of its centers. Enjoy the hunt!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Three Famous Centers"** with "Centers" in violet. Figure: the sticker triangle
(13/14/15 labels) big on the right, with a magnifier bubble showing the schematic fat O/I/H triangle (colored dots,
pale-blue fill, a "?" inside). No answer, no choices, no grid.

## Title / thumb pairs (picked #1)
1. "13-14-15: Area Between O, I and H? | AMC 10 Geometry" / "Three Famous Centers"  ← picked
2. "Circumcenter, Incenter, Orthocenter: Area? | AMC 10 Geometry" / "13-14-15 Secret"
3. "Connect O, I and H: How Much Room? | AMC 10 Geometry" / "Sticker Puzzle"
4. "Three Centers of a 13-14-15 Triangle | AMC 10 Geometry" / "What Area?"
5. "Inside the 13-14-15 Triangle: O, I, H | AMC 10 Geometry" / "Find the Area?"
#1 beats #2: the 13-14-15 triangle is what this audience searches and recognizes, and the hook reads in ~35 chars; #2
fills 60 chars with jargon and pushes "AMC 10 Geometry" to the cut-off edge. The three center names go in description
line 1 for search.
