# Build brief: 2026-12-24-half-half-again-snip
AMC 8-style · Level 4, question `amc_practice_amc8_geometry_template:c1-920`. Answer **5** (choice B, index 1). Variant (four half folds, one cut) **17**.
Parent (TWIN): `2026-12-14-letter-fold-snip` (letter fold + half fold; there 6 layers, 7 pieces). Line numbers are 1-based in each scene.

Prompt (verbatim): "A long strip of paper is folded in half, and then folded in half again. Then one straight cut is made across the folded strip, through all the layers. How many pieces are there after unfolding?"
Choices: A 4, B 5, C 6, D 8, E 9.

## Global
- Badge "AMC 8-style · Level 4". No lengths anywhere, so there is no ruler to leak. Reuse the parent's scenes; every "thirds"/six becomes halves/four.
- Before the pause: the folded packet is ONE solid block (no layer lines); the open strip has no creases and no marks.
- Not on screen before: "4 layers" sol1-layers L3; 4 cut marks sol1-marks L1; 5, `4 + 1 = 5`, a tick on B: sol1-marks L5 (L4 shows only `4 + 1`).
  Variant: 16 layers variant-answer L1, 17 not before variant-answer L4. No choices on the variant card.
## Figures
- Open strip x 210-1710 (1500 px), four panels of 375 px. Creases x 585, 960, 1335 (first fold 960 purple; second fold 585 and 1335 teal).
- Cut at 0.3 of the packet from the loose-end side: marks x = 322.5, 847.5, 1072.5, 1597.5 (112.5 px from each strip end and from the 960 crease).
  Pieces 112.5, 525, 225, 525, 112.5 px.
- Side-view stack: 1, then 2, then 4 thick lines joined by bends; the loose ends and the first crease are at the SAME end, the two second-fold bends at the other.
## Scenes
- intro: folded solid packet, scissors above it, name tag "Milo". No numbers.
- question: prompt card + choice row by L2; L2 animates two half folds (1500 -> 750 -> 375 px); L3 one straight cut on the solid block; L4 pulses the chips.
- asked: parent scene; the strip shrinks 1500 -> 750 -> 375. try1: parent PauseCard, 5 s.
- sol1-layers: counter "layers": L2 = 2, L3 row `2 x 2 = 4`, L4 dots where the cut crosses the 4 lines.
- sol1-marks: L1 dots travel to the four marks; L2 panels light 1-4; L3 ribbon "1 cut, 2 pieces"; L4 `4 + 1`; L5 `4 + 1 = 5`, B turns green, pieces separate (chime at line end); L6 "2 ends" amber, "3 middles" green.
- sol2: L2 crease 960; L3 inset: a 2-layer stack bending, creases 585 and 1335 appear; L4 four panels + one mark each; L5 one crease pulses inside each middle piece; L6 `3 + 2 = 5`; L7 "Pick it when" card.
- traps: one red card per wrong choice. L1-2 A `4 marks` vs 5 numbered pieces; L3-4 C `4 + 2 = 6`, ends flash inside the count of 5; L5-6 D `4 x 2 = 8`, bits rejoin at the bends; L7-8 E `8 + 1 = 9` with a 3-fold stack struck out, then 2, 4; L9 habit card.
- variant: L1 four fold arrows, solid packet (no layer count); L2 one cut + "How many pieces?". try2: 5 s.
- variant-answer: L1 counter 2, 4, 8, 16; L2 16 panels with 16 marks; L3 `16 + 1`; L4 `17 pieces` (chime); L5 creases 1, 2, 4, 8, sum 15; L6 `15 + 2 = 17`.
- recap: parent rule card "one cut: pieces = layers + 1"; SignOff "See you soon!".
## Traps
A counts marks, no extra piece · C layers plus two ends · D each layer in two · E eight layers, as for three folds.
## Thumb
Chip "AMC 8 Practice", hook "What Falls Out?". A solid folded block with scissors; no layer count, no open pieces, no numbers. (The parent's visible layer edges would give the count: leave them out.)

## As built (differs from the plan above)
- intro: the open strip folds twice, then the snip, then "What falls out?" (solid paper, no numbers). Front-view packets stay centred.
- asked: question card, choices, folding strip + three notes. Side views: 4 layer colours = 4 panel colours, bends drawn as arcs.
- sol1-marks L4: `+1 cut -> +1 piece` before `4 cuts -> 4 + 1`; L6 numbers the pieces 1-5, "2 ends" / "3 in between".
- sol2 L3: `1 + 2 = 3 creases`. Traps: one red card, its content changes; D ends on the unfolded 5 pieces; E: 3 folds: 8 layers (struck), 1 fold: 2, 2 folds: 4.
- variant-answer: `16 + 1 = 17 pieces`, `1 + 2 + 4 + 8 = 15 creases`, `15 middles + 2 ends = 17` stay up together.
- After review: trap E stays until "stack" (line 9), then the habit card; trap D unfolds on "together"; sol2 `1 + 2 = 3 creases` stays until "four equal parts", the "Pick it when" card waits for the second "When"; sol1-marks `1 cut -> 2 pieces` has its own row.
