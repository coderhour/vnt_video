# 2026-12-24-two-cuts-folded-square
Question `amc_practice_amc8_geometry_template:c1-965`. Answer **B = 13** (index 1). Variant answer **10**. Parent `2026-11-18-folded-square-paper` (style and flap-unfold device only; different folds, cuts, question and script).
Prompt (verbatim): "A \(12\) by \(12\) square of paper is folded in half, in half again, and then along a diagonal, to make the triangle \(OEK\) shown. \(O\) is the center of the square, and \(OE = EK = 6\). Two straight cuts are made through all the layers: one from \(P\) to \(Q\), and one from \(S\) straight up to \(R\), where \(OP = PS = SE = 2\) and \(EQ = 4\). After unfolding, how many pieces are there?"
Choices (fixed order): A 9, B 13, C 16, D 17, E 25. Line numbers are 0-indexed. 49 lines.

## Coordinates (math units, y up; convert y_screen = y0 − y·k)
- Folded triangle O(0,0), E(6,0), K(6,6), right angle at E. P(2,0), S(4,0), Q(6,4), R(4,4). Cut 1 PQ: y = x − 2. Cut 2 SR: x = 4. They cross at **X(4,2)**.
- Folds: **OE** and **OK**: solid like the bank figure until sol2 L2, dashed grey from there on. **EK is the open paper edge**: never dash it.
- Four parts: **center** O,P,X,R (touches OE and OK) · **PS part** P,S,X (OE only) · **E part** S,E,Q,X (OE only) · **K part** R,X,Q,K (OK only).
- Unfolded square: −6…6 both ways, 8 copies = all sign changes and x↔y swap. Triangle copies meet on the two midlines and the two diagonals.
  SR → square of side 8, corners (±4,±4). PQ → four V's with tips (±2,0), (0,±2); e.g. tip (2,0), arms to (6,4) and (6,−4), crossing the square at (4,±2).
- 13 pieces: center star 1; triangles (2,0),(4,2),(4,−2) and its 3 turns = 4; frame: 4 side pieces (E part copies) + 4 corner pieces (K part copies) = 8.
- Scale: 80 px/unit folded (480 px), 48 px/unit flat (576 px).
The figure is to scale as in the bank; its lengths (2, 2, 2, 4, 6) can't measure a count of pieces. Before the pause show only the folded triangle.

## Colors
Paper cream, folds dashed grey, PQ violet `#7b61ff`, SR blue `#3c83f6`. Parts: center `#0cc281`, PS part amber `#f5a524`, E part sky, K part violet tint. The same tints for their copies when unfolded. Traps `#ef4343`.

## Must not be on screen
- Before sol1: "4 parts", "8 copies", any part tint, any unfolded cut, "OE/OK are folds".
- 13 (except its chip) before sol1-count L5; no running total over 8 + 5. 10 before variant-answer L5; 1 + 4 + 4 + 1 only at L4.

## Scenes
- **intro**: flat square folds in half, in half, then on the diagonal (3 quick flaps); two scissor strokes on "two cuts"; "? pieces". No lengths.
- **question** (parent card layout): full prompt + choices up at L0. L1 inset: 12 by 12 folds twice into the quarter with O at a corner. L2 diagonal fold → main figure; O, E, K, `6`, `6`.
  L3 PQ draws, then SR draws upward. L4 `2 2 2` under OE, `4` beside EQ. L5 chips pulse.
- **asked**: L0 the 8 layers drawn as a loose stack, scissors through it (no number). L1 "How many pieces?" tag.
- **try1**: parent.
- **sol1** (parent's flap device): L1 layer counter 2 → 4 → 8 beside the three folds; right: flat square with its 8 triangles. L2 flap about OK → quarter square (0..6)². L3 flap across each midline → full square, O at the center.
- **sol1-lines** (key visual, cuts on the flat square): L0 the 8 copies of SR draw → blue square around O. L1 copies of PQ draw pair by pair → four violet V's, dots on the four P copies. L2 one V traced from its tip through the blue square to the edge.
- **sol1-count**: L0 the 4 inside triangles light one by one (1…4). L1 center star lights; `4 + 1 = 5`. L2 frame shaded, 8 crossings on the frame get ticks 1…8. L3 the 8 frame pieces slide apart a little, counter 1…8.
  L4 `5 + 8`. L5 `= 13`, all pieces drift apart, chip B green, chime at line end.
- **sol2** (folded triangle big): L0 four parts get tints. L1 eight copies fan out; two mirror copies glue at a fold. L2 OE and OK pulse dashed, EK solid "paper edge".
  L3 center part → star, 1. L4 PS part → 8 copies into 4 pairs, `8 ÷ 2 = 4`. L5 E part → 4, K part → 4. L6 `1 + 3 × 4 = 13`. L7 tip card "Which folds does each part touch?".
- **traps** (red cards): L0 **A 9** one four-piece part greyed, `1 + 4 + 4 = 9`. L1 **C 16** `4 × 4 = 16`. L2 star shown whole, "1 piece". L3 **D 17** `4 × 4 + 1 = 17`. L4 **E 25** `1 + 3 × 8 = 25`. L5 two copies join at a fold, 8 → 4.
- **variant**: 16 by 16, folded triangle O(0,0) E(8,0) K(8,8). Cut 1 from (2,0) to (6,6); cut 2 from (4,0) to (4,4) straight up; they cross at (4,3). Label only `16 by 16`, O, E, K; no lengths needed (the answer is the same for any two such cuts).
- **try2**: parent.
- **variant-answer**: L0 four tints. L1 part (0,0),(2,0),(4,3),(4,4) → 1. L2 (2,0),(4,0),(4,3) on OE → 4; (4,3),(6,6),(4,4) on OK → 4. L3 (4,0),E,K,(6,6),(4,3) → ring, 1. L4 `1 + 4 + 4 + 1`. L5 `= 10`, chime.
- **recap**: L0 parent L0. L1 rule card "one fold → 4 pieces · both folds → 1 piece" (true for this 8-layer fold). L2 `<SignOff text="Happy folding!" />`.

## Traps in one line each
A 9 = missed one four-piece part. C 16 = center opened into 4 (bank). D 17 = four parts × 4, plus a center. E 25 = one-fold parts opened into 8 (bank).

## Thumb
Chip "AMC 8 Practice". Hook **"Snip, Snip… Open!"** (last word red). Folded triangle with both cuts and a scissors icon, ghost flat square behind. No unfolded cuts, no numbers.
Title pick: `Three Folds, Two Cuts: How Many Pieces? | AMC 8 Geometry`.
