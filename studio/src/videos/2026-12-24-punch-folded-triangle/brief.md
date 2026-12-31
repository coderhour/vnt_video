# Build brief: 2026-12-24-punch-folded-triangle
AMC 8-style · Level 4, question `amc_practice_amc8_geometry_template:c1-975`. Answer **8** (choice D, index 3). Variant (two diagonal folds, 3 punches) **12**.
Nearest: `2026-11-18-folded-square-paper` (NEAR: diagonal folds, a cut, area; its fold/unfold flips can be borrowed). Sibling topic: `2026-12-24-two-folds-two-punches` (uneven folds on a grid): no grid or coordinates here. Line numbers are 1-based in each scene.

Prompt (verbatim): "A square sheet of paper is folded in half to make a rectangle, then in half again to make a small square. Then it is folded along a diagonal of the small square to make a triangle. One hole is punched through all layers, away from every fold and edge. How many holes are in the sheet when it is unfolded?"
Choices: A 3, B 4, C 6, D 8, E 16.

## Global
- Badge "AMC 8-style · Level 4". No lengths, so no ruler.
- Before the pause: folded shapes are solid (no layer edges, no layer counter); never show an unfolded sheet with holes or creases.
- Not on screen before: "2 layers" sol1 L2, 4 L3, `4 x 2` (no result) L5, 8 and a tick on D L6.
  Variant: 4 layers not before variant-answer L1; 12 not before variant-answer L4. No choices on the variant card.
## Figures (screen y down)
- Sheet units 0-8, 70 px per unit = 560 px square, top-left (1040, 170): screen x = 1040 + 70x, y = 730 - 70y.
- Folds: right half onto left (crease x = 4); top onto bottom (crease y = 4); small square [0,4]^2 folded along y = x, keeping the triangle (0,0), (4,0), (4,4). (4,4) is the sheet's centre.
- The hole is at (3, 1), radius 0.25 unit. After the diagonal opens: (3,1), (1,3). Rectangle [0,4] x [0,8]: also (3,7), (1,5). Full sheet: also (5,1), (7,3), (5,7), (7,5).
- Creases on the open sheet: x = 4, y = 4 and both diagonals (each quarter's diagonal goes through the centre). Purple = first fold, teal = second, amber = diagonal.
## Scenes
- intro: small solid triangle, hole punch above it, name tag "Nora". No numbers.
- question: card + choice row by L2; L2 fold to a rectangle; L3 fold to the small square, then along its diagonal (tag "diagonal of the small square"); L4 punch: one hole on the triangle; L5 chips pulse.
- asked: L1 order strip "fold, fold, fold, punch"; L2 goal pill. try1: PauseCard 5 s.
- sol1: L1 side view of a short stack with a hole through each sheet (3 dots, no count); L2 counter 2; L3 `2 x 2 = 4`; L4 the diagonal splits the small square, one triangle flips; L5 `4 x 2`; L6 `8 holes`, D green (chime at line end); L7 the punch and the three fold sides, small gap highlighted.
- sol2: flips on the stage. L1 mirror icon on the last crease; L2 counter 1, 2; L3 4; L4 8 on the full sheet; L5 four quarters tinted, `4 x 2 = 8`; L6 "Pick it when" card.
- traps: red cards. L1 A three fold icons vs 2 layers; L2-3 B small square with 4, then the diagonal flips; L4 C `2 + 2 + 2 = 6`; L5 rows "2, 4, 8" green and "2, 4, 6" red; L6 E `8 x 2 = 16`; L7 the three shapes numbered 1-3; L8 habit card.
- variant: L1 square folded along a diagonal; L2 the big triangle folded in half, equal sides meeting; L3 three holes punched in the small triangle; L4 question. try2 5 s.
- variant-answer: units as above, creases y = x and x + y = 8, holes (4,1), (2,1), (5,2) in triangle (0,0), (8,0), (4,4). L1 counter 2, 4; L2 one hole with its 4 copies; L3 `3 x 4`; L4 `12 holes` on the open sheet (chime); L5 "fold: doubles layers" and "punch: 1 hole per layer" cards.
- recap: rule cards; SignOff "Enjoy the surprise!".
## Traps
A counts folds · B no diagonal fold · C adds 2 per fold · E one doubling too many.
## Thumb
Chip "AMC 8 Practice", hook "Open It Up!". The small solid triangle with one hole and a big "?"; no open sheet, no layers, no numbers.

## As built
- Composition.tsx: `Fig` builds the paper from one leaf triangle; each fold level adds a mirrored copy carried by a flip (`buildFold`), one outline filter round the whole shape (no seams before the pause). sol1 and sol2 are single scenes (no sub-scenes); sol1 L1 side-stack, L2-L4 folds on the left, rows at x 820; sol2 sheet at (1040, 730). Variant folds: diagonal first, then the bisector x + y = 8 (holes (4,1), (2,1), (5,2)).
- Question/asked/try cards are 48 px (card at x 40, 1110 wide), so the sheet/triangle sits right of the card.
- verify.py checks 8 and 12 by reflecting the holes back out. Thumb: "Open It Up!", triangle with one hole and a red "?".
