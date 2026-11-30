# Build brief: 2026-11-29-squares-hug-triangle

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-538` (difficulty 5). Answer **12 + 4√3**
(choice D, index 3). Variant (squares outward on the 4 sides of a square with side 2, octagon through the 8 outer
corners) answer **28**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; every line with "root three" has an explicit `captions` entry with √3.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Squares are built outward on the three sides of an equilateral triangle with
side length \(2\). The six outer corners of the squares are joined to make a hexagon, as shown. What is the area of the
hexagon?"
Choices (in this order, lettered A–E): \(12+\sqrt{3}\), \(12+2\sqrt{3}\), \(12+3\sqrt{3}\), \(12+4\sqrt{3}\), \(12+7\sqrt{3}\).

Hook pattern: **real-world setup / question with a person** ("Nadia tapes a square on each side of this triangle. What's
the hexagon's area?"). No size claim, no method named, no choice ruled out, the word "gap" is never used before the pause.

**Timing: the full question card AND the A–E choice row must be on screen by ~8 s** (bring both in on question L1,
"Hi, I'm Vantee."; L2–L4 only highlight parts of them).

## Figure (redraw; do not reuse the bank SVG)
Kept **to scale on purpose**: the shape is fully fixed by the statement (equilateral triangle + true squares), so any
"off-scale" version would draw non-square squares or unequal sides, a false figure. verify.py checked the ruler risk:
hexagon ≈ 4.73 squares, choices/4 = 3.43, 3.87, 4.30, **4.73**, 6.03; long hexagon edge : square side = √3. Mitigations
(hard rules before try1 ends): no grid or dot background, no label except the single "2" on the triangle's base, hexagon
edges dashed and unlabelled, gap triangles NOT shaded, outlined or named, no 120°, no heights, no √3 anywhere except
inside the choice row.

Full-size coordinates (triangle side s = 260 px; 1 unit = 130 px), hexagon bbox 710 × 615, centred on (960, 470):
- Triangle T: P0 = (830, 518), P1 = (1090, 518), P2 = (960, 292) (apex up). Label "2" under/inside the base P0P1.
- Bottom square on P0P1: P0, P1, (1090, 778), (830, 778).
- Right square on P1P2: P1, P2, (1185, 162), (1315, 388).
- Left square on P2P0: P2, P0, (605, 388), (735, 162).
- Hexagon (dashed segments join neighbouring squares' outer corners): (830, 778)–(605, 388), (735, 162)–(1185, 162),
  (1315, 388)–(1090, 778). The hexagon's other three edges are the squares' outer sides.
- Gap triangles: G0 at P0 = P0, (830, 778), (605, 388); G1 at P1 = P1, (1090, 778), (1315, 388);
  G2 at P2 = P2, (735, 162), (1185, 162). Each has 120° at the triangle corner and long side 2√3 (450 px).
Side-panel version (question/asked/solutions): same drawing in a `<g>` scaled 0.72 about its centre, moved to centre
(520, 480). Colours: triangle stroke `#333`, squares light teal fill `#0cc281` @ 15 %, outline `#333`; hexagon dashed `#333`.

## Global rules
- Never show 12 + 4√3 outside the choice row, a ✓ on D, "4 copies", "1 + 3" or "4√3" before sol1-total L3.
- Never show the variant answer 28, "8" (gap total) or the 90° gap angle before variant-answer.
- The pre-pause scenes (intro, question, asked, try1) obey the figure mitigations above.
- Shown == said: the numbers per line listed below are the full set of NEW numbers for that line.
- Math rows ≥ 56 px KaTeX, numbers ≥ 48 px, longest row ends before x ≈ 1880. Use `\tfrac12` for ½ in rows.
- Gap heights: the three gaps sit at different rotations, so draw the height from the 120° corner perpendicular to that
  gap's long side (don't assume vertical). Use G2 (top, long side horizontal) for all single-gap close-ups: there the
  height IS vertical, from P2 (960, 292) up to (960, 162), length 1 unit = 130 px.
- Answer reveals (sol1-total L3, variant-answer L5): one strong motion beat + chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the full-size figure, centred, the "2" label, dashed hexagon edges. On "hexagon's area" the dashed hexagon
outline gently pulses (whole outline, no fill), and a "?" chip appears beside it. Numbers: 2 (label only).

### question, 4 lines
L1 ("Hi, I'm Vantee."): figure shrinks to the side-panel version; the question card (verbatim prompt, with a chip
"AMC 8-style · Level 5" in its corner) and the A–E choice
row fly in on the right together. Both on screen by ~8 s.
- L2: highlight "outward on the three sides of an equilateral triangle with side length 2". Numbers: 2 (already shown).
- L3: highlight "six outer corners" and the question sentence; the six outer corners blink once as dots. Numbers: 6.
- L4: choice chips pulse one by one as spoken (√3, 2√3, 3√3, 4√3, 7√3); "12 +" common part briefly underlined across all.

### asked, 2 lines
"What we know" panel under the card.
- L1: row "equilateral: sides 2, 2, 2; angles 60°, 60°, 60°"; the triangle's sides tick, the three 60° arcs appear in the
  triangle's own corners (inside the triangle only). Numbers: 3, 2, 60.
- L2: row "square: 4 sides of 2, 4 right angles"; small right-angle marks in the squares' inner corners on P0P1's square
  only. Then "Goal: area of the whole hexagon" with the hexagon outline highlighted. Numbers: 4, 2.

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, the card + choice row + figure still visible, calm.

### sol1-pieces (chapter "Solution 1: cut it into pieces"), 4 lines
Figure back to full size, shifted left (centre ≈ (700, 470)); math rows on the right (x ≥ 1150).
- L1: pieces outline in turn. No numbers.
- L2: the triangle fills purple `#7b61ff` @ 25 %, the three squares fill teal, then the three gap triangles fill amber
  one by one (G0, G1, G2) with a "gap" tag. Numbers: 3, 3.
- L3: on G2, the two sides from P2 glow and get "2" labels (they are square sides). Numbers: 2.
- L4: row `2 × 2 = 4` with "4" in each square, then `3 × 4 = 12`. Numbers: 2, 4, 3, 12.

### sol1-center, 2 lines
- L1: the triangle's height from P2 down to the base midpoint (960, 518), base halves labelled "1" and "1"; row
  `1² + h² = 2²`. Numbers: 1, 2.
- L2: rows `h = √3`, `½ × 2 × √3 = √3`; "√3" written inside the triangle. Numbers: √3, ½, 2.

### sol1-angle, 3 lines
Zoom on corner P1 (1090, 518).
- L1: a small circle around P1; four angle arcs appear (triangle, two squares, gap). No numbers.
- L2: arcs labelled 60° (triangle), 90°, 90° (squares); then a full-circle ring "360°". Numbers: 60, 90, 90, 360.
- L3: row `360° − 60° − 90° − 90° = 120°`, the gap's arc labelled 120° (amber). Copy "120°" into G0 and G2 too.
  Numbers: 360, 60, 90, 120.

### sol1-gap, 4 lines
Close-up of G2 (top gap, long side horizontal), enlarged ~1.6× on the right.
- L1: height from P2 up to the long side's midpoint; 120° arc splits into 60° + 60°. Numbers: 60, 60.
- L2: one half lifts out and lays beside a copy of half the middle triangle (P2, (960, 518), P0's half) rotated to match:
  both marked 30°, 60°, 90°, hypotenuse "2". Numbers: 30, 60, 90, 2.
- L3: labels height "1", half-base "√3", then the full long side "2√3". Numbers: 1, √3, 2√3.
- L4: row `½ × 2√3 × 1 = √3`; "√3" written in all three gaps. Numbers: ½, 2√3, 1, √3.

### sol1-total, 3 lines
- L1: row `12` under the squares, `+ √3` (middle). Numbers: 12, √3.
- L2: `+ √3 + √3 + √3` (one per gap, each gap flashes as its term appears). No sum yet. Numbers: 3, √3.
- L3: row collapses to `12 + 4√3`, the D chip turns green with ✓ (strong beat), chime at line end. Numbers: 12, 4√3.

### sol2 (chapter "Solution 2: same base, same height"), 6 lines
Figure with G2 and the middle triangle highlighted.
- L1: take G2's side P2→(735, 162) as base (bold), extend the line beyond P2 as a dashed ray. Numbers: 2.
- L2: 120° arc at P2, then the outside angle between the ray and side P2→(1185, 162): "60°". Numbers: 120, 60.
- L3: drop a perpendicular from (1185, 162) to the extended ray (G2's height on that base); beside it the middle triangle's
  height with its 60° base angle; both side-of-2 + 60° tilts glow in the same colour. Numbers: 2, 60.
- L4: rows "base 2 = base 2", "height = height" → `gap = triangle`. Numbers: 2.
- L5: four triangle icons (1 middle + 3 gaps) + 3 square icons: "3 squares + 4 triangles". Numbers: 3, 4.
- L6: "When to use it" pill: "gap angle + triangle angle = 180°" with `120° + 60° = 180°`. Numbers: 180 (120, 60 shown
  earlier).

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by letter + value; the voiced card full opacity, others dimmed. Mini figure
on each card with the pieces it counts filled.
- L1 (A, 12 + √3): squares + middle filled, gaps outlined red "missing". Numbers: 12, √3, 3.
- L2 (C, 12 + 3√3): squares + middle + only G0, G1 filled; G2 red. Numbers: 12, 3√3, 2, 3.
- L3 (C again): all three gaps filled, middle triangle red. Numbers: 3.
- L4 (B, 12 + 2√3): squares + middle + G0 only. Numbers: 12, 2√3.
- L5 (E, 12 + 7√3): G2 close-up with the slanted side "2" wrongly marked as height (red dashed). Numbers: 12, 7√3, 2.
- L6: row `½ × 2√3 × 2 = 2√3` (red), `3 × 2√3 = 6√3`. Numbers: ½, 2√3, 2, 3, 6√3.
- L7: `6√3 + √3 = 7√3`, then strike the slanted-height mark and show the true height "1" in green. Numbers: √3, 1.

### variant (chapter "Your turn: squares around a square"), 2 lines
Variant figure (1 unit = 90 px, centred on (960, 450)), to scale for the same reason (only label: "2" on the middle
square's bottom side):
- Middle square (870, 360)–(1050, 540). Outer squares: top (870, 180)–(1050, 360), bottom (870, 540)–(1050, 720),
  left (690, 360)–(870, 540), right (1050, 360)–(1230, 540).
- Octagon (dashed joins): (870, 720)–(690, 540), (690, 360)–(870, 180), (1050, 180)–(1230, 360), (1230, 540)–(1050, 720).
- L1: middle square + four outer squares drawn. Numbers: 4, 2. L2: dashed joins + "?" chip. Numbers: 8.
No gap shading, no 90° marks at the gaps, no choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Squares around a square: the answer"), 5 lines
- L1: "4" in the middle square, "4" in each outer square, row `4 × 4 = 16`. Numbers: 4, 16.
- L2: at corner (1050, 540): arcs 90° ×3 then the gap's arc; row `360° − 90° − 90° − 90° = 90°`. Numbers: 360, 90.
- L3: gaps fill amber with right-angle marks, legs "2", "2"; row `½ × 2 × 2 = 2`. Numbers: 2, ½.
- L4: `4 × 2 = 8`, then `4 + 16 + 8` (no sum). Numbers: 4, 8, 16.
- L5: `= 28`, green badge, chime at line end. Numbers: 28.

### recap (chapter "Recap"), 3 lines
- L1: card "Cut it into known pieces. Get each gap from two sides and the angle between them." (main figure mini with
  pieces coloured). No numbers.
- L2: card "Angles around a point add to 360°" with the P1 corner arcs. Numbers: 360.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun crafting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Join the Corners?"** (no word shared with the title). Figure: the main figure big,
squares teal, dashed hexagon edges, the "2" label, a "?" inside the hexagon outline. No gap shading, no √3, no choice row.

## Title + thumb pairs (picked #1)
1. `3 Squares Around a Triangle: Hexagon Area? | AMC 8 Geometry` (59) / "Join the Corners?"
2. `Squares on a Side-2 Triangle: Hexagon Area? | AMC 8 Geometry` (60) / "Join the Corners?"
3. `Nadia's Hexagon: 3 Squares, 1 Triangle | AMC 8 Geometry` (55) / "How Big Is It?"
4. `Squares Hug an Equilateral Triangle: Area? | AMC 8 Geometry` (59) / "Hexagon = ?"
5. `Join the Square Corners: Hexagon Area? | AMC 8 Geometry` (55) / "How Big?"
#1 beat #2: same search words (squares, triangle, hexagon area) but the hook reads faster at feed size and has a number.
Query test: "AMC 8 hexagon area problem", "squares on sides of equilateral triangle area" → title + description line 1.

## meta.json: see videos/2026-11-29-squares-hug-triangle/meta.json (chapters left for the builder).
