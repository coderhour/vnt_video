# 2026-12-24-fold-cut-biggest-piece (amc_practice_amc8_geometry_template:c1-947)
Answer **32**, choice C (index 2). Variant (24 by 5 folded to 12 by 5) answer **50**.
Parent: 2026-12-21-quarter-fold-cut (NEAR): there two folds and all pieces, here ONE fold and one piece. Its fold/flip helper may be reused; its edge tally is not.
Prompt: "A \(12\) by \(8\) rectangle of paper is folded in half to make the \(6\) by \(8\) rectangle shown, with the fold along its left side. A straight cut is made from the top of the fold to the bottom right corner. After unfolding, what is the perimeter of the largest piece?"
Choices: (A) 24 (B) 28 (C) 32 (D) 36 (E) 48

## Global
- Line numbers are 0-based inside each scene. Colours: main shape #0cc281, second colour #7b61ff, traps #ef4343, correct #21c45d. Numbers ≥ 48 px.
- Prompt card and all five choices up by about 8 s. Shown == said. One equation per row. "Not to scale" tag on every pre-pause figure.
- Label every spoken result and keep it up ≥ 2 s. try1 / try2: `<Countdown seconds={5}>` with the question card (try2: variant card, no choices).

## Figure
- Pre-pause (intro to try1, Thumb): folded rectangle OFF-scale, 360 × 360 px, labels 6 (bottom), 8 (right), "fold" on the left (thick grey dashed). Purple cut
  from the top left corner to the bottom right corner, scissors at the end. No length on the cut. Rulers land on 28 or 36 (asserted). The bank figure is to scale: don't copy its proportions.
- From sol1-cut:0 true scale: 6 by 8 = 330 × 440 px (55 px/unit); open sheet 12 by 8 = 660 × 440, fold in the middle.
- Unit coordinates, y up, fold on x = 0: big piece (−6,0), (6,0), (0,8); loose pieces (0,8), (6,8), (6,0) and the mirror (0,8), (−6,8), (−6,0).
  The loose pieces touch the fold only at the point (0,8), where the cut starts.
## Scenes
- intro:0 folded paper, scissors run along the cut, "?" on it. Don't open it.
- question:1 12 by 8 sheet folds over; :2 labels 6, 8, fold; :3 the cut draws; :4 "largest piece: perimeter = ?"; :5 chips pulse.
- asked:0 two thin offset layers with the scissors through both; :1 text "biggest piece, all the way around". No opened shape.
- sol1-cut:0 true scale, triangle by the fold lights up, legs 6 and 8, right angle at the bottom left; :1 36 + 64 = 100; :2 √100 = 10, "10" on the cut.
- sol1-open:0 two layers of the fold triangle fan slightly; :1 they flip open across the fold into the big triangle; :2 the two others slide away left and right;
  :3 four equal triangles outlined, 2 in the big piece, 1 in each small one.
- sol1-add:0 both slanted edges light up, 10 and 10; :1 bottom 6 + 6 = 12; :2 10 + 10 + 12 = ?; :3 reveal 32, chip C green.
- sol2:0 folded again, one layer; :1 fold side greyed out; :2 10 + 6 = 16; :3 mirror layer, 16 + 16 = ?; :4 32; :5 text card.
- traps:0 A, small triangle 6 + 8 + 10 = 24; :1 B, folded rectangle outlined, 28; :2 D, triangle flipped across its bottom side, 36; :3 base 8 + 8 = 16, sides 10, 10, then ✗;
  :4 E, the big piece's two layers, 24 + 24 = 48; :5 both copies of the fold side flash red.
- variant:0 folded 12 by 5, labels 12 and 5, small 24 by 5 ghost; :1 cut draws; :2 "perimeter = ?".
- variant-answer:0 144 + 25; :1 = 169 = 13², cut 13; :2 opened triangle 13, 13, 24; :3 26 + 24 = ?; :4 reveal 50.
- recap:0 big piece with its outline lit, fold faint; :1 `<SignOff text="Happy snipping!" />`.
## Not on screen before
10: sol1-cut:2. Opened piece: sol1-open:1. Base 12 of the piece: sol1-add:1. 32: sol1-add:3. 13: variant-answer:1. 50: variant-answer:4.
## Traps
A 24 one small triangle. B 28 folded rectangle's perimeter. D 36 opened across the bottom side (10 + 10 + 16). E 48 two triangles, fold counted twice.
## Thumb
Chip "AMC 8 Practice", hook **"Biggest Piece?"**, the off-scale folded rectangle with the cut and scissors. No opened shape, no 32.
