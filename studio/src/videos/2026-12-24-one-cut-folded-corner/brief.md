# Build brief: 2026-12-24-one-cut-folded-corner (parent `2026-12-14-stepped-cut-unfold`, TWIN)

Question `amc_practice_amc8_geometry_template:c1-941`. Answer **3** (choice B, index 1). Variant answer **5**.
Prompt (verbatim): "A \(12\) by \(12\) square of paper is folded in half and then in half again to make the \(6\) by \(6\) square shown, with the
folds along its left and bottom sides. A straight cut is made through all the layers, from a point \(2\) up the left side to a point \(4\)
along the top side. After unfolding, how many pieces are there?"
Choices A–E: 2, 3, 4, 5, 8.
Reuse the parent's folded-square / unfold components, but: **no grid cells, no areas, one straight cut, count pieces**. Lines are 1-based.
px, y down. Pieces are told apart by colour: triangles violet #7b61ff at ~35 %, large piece green #0cc281 at ~20 %, folds dashed violet, cut 10 px near-black.
## Not on screen before
- 3 as a count, ✓ on B: sol1-rest L4. "4 layers": sol1-layers L2. Any second copy or open sheet: sol1-unfold L1.
- Before the pause only the folded square, its labels "2", "4", "fold", "fold". Don't tint the two parts differently before sol1-layers L3.
- Variant: no fold-touch hint, no copies, no 5 anywhere before variant-answer L4 (the labels are 6 and 3).
- No live piece counter anywhere.
## Figure A: folded 6 × 6 square
x 160→820, y 160→820 (110 px per unit; (gx, gy) → (160 + 110gx, 820 − 110gy)). Folds: left side x = 160, bottom side y = 820.
Cut (160, 600) → (600, 160). Label "2" with a bracket on the left side from y 820 to 600; "4" above the top side from x 160 to 600.
Snipped triangle: (160,600), (160,160), (600,160). The rest: (160,600), (600,160), (820,160), (820,820), (160,820).
Proportions are the bank figure's; the answer is a count of pieces, and no length on the figure equals 3 (asserted in verify.py).
## Figure B: open 12 × 12 sheet
60 px per unit, x 600→1320, y 110→830, center (960, 470). Folds: x = 960 and y = 470.
Top triangle (720,110), (1200,110), (960,350). Bottom triangle (720,830), (1200,830), (960,590). The rest is ONE piece, waist from y 350 to 590 at x = 960.
## Scenes
- **intro** (parent intro without Hedda): Figure A big, left; scissors run along the cut. "How many?" pill. No bubble with a number.
- **question** (parent question): L2 mini sheet: the BOTTOM half folds UP, then the LEFT half folds over to the RIGHT, so the
  top-right quarter stays put and becomes Figure A with its folds on the left and bottom. **Don't reuse the parent's `FoldSheet` as it is:** it keeps the
  bottom-left quarter (right half over left, top half down), which puts the folds on the right and top; L3 the two folds pulse; L4 the cut draws from
  the left side to the top side, labels 2 and 4 with their words; L5 chips A 2 · B 3 · C 4 · D 5 · E 8. Card + chips up by frame 240.
- **asked**: L1 left and bottom flash "fold"; top and right flash "open edge" (grey).
- **try1**: as parent.
- **sol1-layers** (parent sol1-layers L1–L3): L1 stack tilts, "?"; L2 "2 layers", then "4 layers"; L3 triangle fills violet on Figure A;
  L4 four small triangles, one per layer, side by side with a "?".
- **sol1-touch**: Figure A big. L1 the triangle's left side (160,160)–(160,600) glows; L2 tag "fold = still joined"; L3 gap from y 600 to 820 with "2", bottom fold greyed for the triangle.
- **sol1-unfold**: L1 left fold opens: Figure A's shape plus its mirror image, the hinge glowing; L2 four small triangles pair up into two bigger ones;
  L3 bottom fold opens: Figure B appears, one triangle on top, one at the bottom; L4 a ✗ link between the two triangles along y = 470.
- **sol1-rest**: L1 the rest fills green on Figure A, its two fold sides glow; L2 four copies join into the large piece of Figure B;
  L3 row "2 triangles + 1 large piece ="; L4 "3 pieces" + chime at line end; L5 chip B ✓.
- **sol2-open** (parent sol2-open, no grid count): L1 empty Figure B outline; L2 dot "center"; L3 cut (960,350)→(1200,110), label "2" from the center up;
  L4 mirror to the left: V, top triangle slides up 25 px; L5 mirror down: second V, bottom triangle slides down 25 px; L6 "2" above and "2" below the center;
  L7 large piece fills green, three name tags "top", "bottom", "bow tie" light with the words; L8 "3 pieces"; L9 tip card "fold = mirror".
- **traps** (red cards): L1 D 5: four loose triangles + large piece, `4 + 1 = 5`; L2 the pairs snap together. L3 A 2: Figure A, two parts, "still folded".
  L4 C 4: four whole squares, "layers, not pieces". L5 E 8: `4 × 2 = 8`; L6 Figure B with both folds cut apart (dashed red): eight parts.
- **variant**: 8 × 8 square, 80 px per unit, x 160→800, y 180→820, folds left and bottom, cut (640,180) → (800,580). L1 16 × 16 outline folds the same way as in `question` (bottom up, then left to right);
  L2 cut draws, label "6" on the top side from x 160 to 640, "3" on the right side from y 820 to 580; L3 "How many pieces?".
- **try2**: same figure, countdown.
- **variant-answer**: L1 top and right sides flash "open edge"; L2 open 16 × 16 sheet, 45 px per unit, center (960,470), half-side 360: corner triangles
  (1230,110), (1320,110), (1320,335) and its three mirror images slide off; L3 the rest fills green, row "4 + 1 ="; L4 "5 pieces", chime at line end.
- **recap** (parent recap): L1 "One cut, one copy per layer"; L2 "Joined by a crease → one piece"; L3 SignOff text "Enjoy the surprise!".

## Traps in one line each
A 2: the folded square's two parts, never unfolded · C 4: one per layer · D 5: 4 loose triangles + 1 (bank note) · E 8: 4 layers × 2 parts, nothing joined.

## Thumb
Chip "AMC 8 Practice", hook **"What Falls Out?"** (last word red). Figure A with the straight cut and small scissors, labels 2 and 4, folds dashed. No tinted parts,
no open sheet, no count. (The parent's thumb shows a stepped cut and "Think It's 9?": replace both.)

## As built
The unfold in sol1-unfold is drawn directly on the 60 px open sheet (top-right quarter, opening left, then down), not at 110 px.
Labels "4" and "6" sit just inside the folded square, under their brackets.
