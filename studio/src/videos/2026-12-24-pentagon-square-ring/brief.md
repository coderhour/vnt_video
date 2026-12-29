# Brief: 2026-12-24-pentagon-square-ring (script only; Composition not built yet)
Question `amc_practice_amc8_geometry_template:c1-129` (Level 4). Answer **144°** (choice D, index 3). Variant (hexagon + 6 squares) answer **150°**.
Prompt (verbatim): "A square is drawn outward on each side of a regular pentagon. The \(10\) outer corners of the squares are joined to make a ten-sided shape, as shown. What is each interior angle of the ten-sided shape?"
Choices: A 108°, B 126°, C 135°, D 144°, E 162°.
Relation: NEAR (no parent scenes to copy; nearest is `2026-11-29-squares-hug-triangle`, the same idea with an area question). Lines are 1-based per scene. Text >= 48 px, KaTeX >= 56 px, stage y < 860.
Every number spoken is on screen at that moment, and nothing else. Badge "AMC 8-style · Level 4". Traps in red #ef4343, correct in green #0cc281.

## Figures
- **Figure P** = the bank SVG geometry x 2.2 (542 x 516 px, corner to corner). Bank coordinates: pentagon (98.2,174.4) (168.2,174.4) (189.8,107.8) (133.2,66.6) (76.6,107.8);
  ten outer corners (98.2,244.4) (168.2,244.4) (234.8,196) (256.4,129.4) (231,51.1) (174.4,10) (92.1,10) (35.4,51.1) (10,129.4) (31.6,196).
  Ten-sided outline dashed (5 edges are the squares' own outer sides, 5 are new). Squares light grey, pentagon white.
- It must be true to scale: the prompt fixes every angle, and any stretch would make the squares wrong. So before the pause: no angle arcs, no degree
  numbers on the figure (only a "?" at one outer corner), no shaded gap.
- **Close-up G**: the pentagon corner (168.2,174.4), the bottom square and the lower right square, and the gap triangle (168.2,174.4) (168.2,244.4) (234.8,196), x 5.
- **Figure H** (variant): regular hexagon with six outward squares; compute from the hexagon, side 105 px. The six gaps are equilateral: do not shade or mark them before the answer.

## Never before it is spoken
The gap highlighted (sol1-corner L1), 72 (sol1-gap L3), 54 (sol1-base L3), 144 except as choice D (sol1-answer L3), a tick on D (sol1-answer L4),
150 (variant-answer L4). The gap's 60 is new in variant-answer L2.

## Scenes
- **intro** L1: Figure P builds: pentagon, five squares pop out, dashed outline draws. **question**: card with the prompt; the ten corners pulse at L3, "?" arc at one corner at L4, choices pulse at L5.
- **asked** L1: equal tick marks on the five sides and on the squares. L2: the "?" corner glows, drawn inside the outline. **try1**: pause card, countdown 5.
- **sol1-corner** L1: all five gaps tint violet, one is picked. L2: two diagonals from one pentagon corner make 3 triangles. L3: "3 x 180 = 540", "540 / 5 = 108".
- **sol1-gap** L1: zoom to Close-up G, a dot at the pentagon corner. L2: arcs 108, 90, 90, and "?" on the gap. L3: "360 - 108 - 90 - 90 = 72".
- **sol1-base** L1: tick marks on the two equal sides, equal arcs on the other two angles. L2: "180 - 72 = 108". L3: "108 / 2 = 54" in both arcs.
- **sol1-answer** L1: at the outer corner (168.2,244.4) the 90 (square) and 54 (gap) arcs. L2: "90 + 54". L3: "= 144", chime. L4: tick on D.
- **sol2** L1: Figure P turns by exactly 72° about its center and lands on itself (do not print 72 there). L2: mirror flip about the vertical axis. L3: all ten corners get equal arcs.
  L4: seven diagonals from one outer corner make 8 triangles. L5: "8 x 180 = 1440". L6: "1440 / 10 = 144". L7: pill "all angles equal? share the total".
- **variant**: Figure H with "?". **try2**: same, countdown 5. **variant-answer**: L1 "4 x 180 = 720", "720 / 6 = 120"; L2 "360 - 120 - 90 - 90 = 60"; L3 "120 / 2 = 60", "90 + 60"; L4 150, chime.
- **recap**: L1 "360 around a point"; L2 "gap angles, then + 90"; L3 SignOff "See you next time!".

## Traps (one card per choice, Close-up G on the left)
- A 108 (L1; bank note): the pentagon's own corner lights up inside. C 135 (L2-3; bank note): "45 + 90"; then the gap's 72 beside a 90 corner.
- B 126 (L4): "72 / 2 = 36", "90 + 36". E 162 (L5): "90 + 72". L6: the 72 is at the pentagon corner, the 54 at the outer corner.

## Thumb
Hook "Find This Corner" + Figure P with one big "?" at an outer corner. No degrees, no shaded gap.

## As built (Composition.tsx)
- Own geometry (`geom(n, side, cx, cy)`, true to scale); no parent scenes. Question/asked/pause: card + choices (3+2 rows) left, figure right (pause: small figure + countdown at x 1640).
- Solution 1 uses the Close-up (corner P0 at (420,470), side 308 px) from sol1-gap on; sol1-corner and sol2 use the whole figure on the left. All equations are text rows on the right (x centre 1390), unicode signs, 66 px.
- `traps` is ONE scene (6 lines, one red card at x 900–1860): A (L1), C (L2–3), B (L4), E (L5), L6 wrong corner 72 vs outer corner 54. Hexagon: side 150 px, 12-gon, answer 150°.
- Sol2: 72° turn (violet marked square + dashed ghost), left-right flip, swap dots on the bottom square, 10 equal arcs, 7 diagonals / 8 tinted triangles from one outer corner, 8×180=1440, 1440÷10=144.
- Thumb: "Find This Corner" + figure with a red "?" in the bottom square at its outer corner.
- After review: "Work it out, don't measure!" above the figure before both pauses (the figure must stay true, so no "not drawn to scale"). Choices B and E share one trap card; the 72 is
  cut into two 36s. The variant answer uses the close-up of the hexagon's corner (HU) from L2 on; the variant card shows both sentences from the start. The flip is about the vertical axis.
