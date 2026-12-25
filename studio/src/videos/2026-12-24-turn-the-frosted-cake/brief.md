# Build brief: 2026-12-24-turn-the-frosted-cake

AMC 8-style, question `amc_practice_amc8_counting_template:c1-748` (difficulty 4). Answer **6** (choice C, index 2). Variant answer **24 (4 colors)**.
Nearest video: `2026-12-15-turn-the-painted-cube` (NEAR: other question, no scene to copy).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. No lengths in this
question, so nothing to draw off-scale. Text at least 48 px, one equation per row, a number appears when it is said.
Colors: red `#f2555a`, yellow `#f5b82e`, blue `#4a7cf6`, green `#2fb36b`, purple `#7b61ff`; put a small letter (R/Y/B/G/P) in each colored part.
Traps use error `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "A round cake top is cut into \(4\) equal parts, as shown. Each part is frosted red, blue or green. Regions that share a border must be different colors. Regions that meet at only one point may be the same color. Not every color has to be used. Two cakes count as the same if one can be turned to look like the other. How many different cakes are there?"
Choices: A 3, B 4, C 6, D 9, E 18.

Turning only: a cake top is never flipped.

## Not on screen before its line
- 6 as a count or a tick on C: sol1-total L2. "3 cakes": sol1-two L5 and sol1-three L5. 18: sol2 L4. 24: variant-answer L5.
- Before the pause: no pair of matching colored cakes other than the example in asked L2, no "2 colors / 3 colors" split.

## Shared visual
Bank SVG: center (110,110), r 90, two cuts on the diagonals, so the parts are top, right, bottom, left. Scale x3 on the question; small cakes r 110 in the lists.
Draw it as a cake top on a plate. A turn rotates the whole cake in quarter steps, letters stay upright; show the still start and end of each turn.

## Scenes
- intro: empty cake on a turning plate, three frosting bags. question: prompt card, cake, choices; L3 a border glows "not equal"; L4 the center point glows; L5 plate turns.
- asked: L1 one part lit, its two borders glow, a dot at the center for the part across. L2 one cake (R top, B right, R bottom, G left) and its quarter turn, "same cake".
- sol1-two: L1 two panels "2 colors", "3 colors". L2 a "1 color" chip struck. L3 R, B, R, B round the cake, equal parts linked. L4 three cakes: RB, RG, BG.
  L5 the RB cake turns a quarter, B and R trade places, "same"; "3 cakes".
- sol1-three: L1 four empty parts, one color marked "twice". L2 the two parts linked across. L3 three cakes with the twice color R, B, G; R lit.
  L4 B right and G left, swap = half turn, "same". L5 "3 cakes".
- sol1-total: L1 `3 + 3 = ?`. L2 all six cakes in a row, `6`, chip C green.
- sol2: L1 cake with a pin, "can't turn". L2 `3 x 2 x 2 = 12`. L3 `3 x 2 = 6`. L4 `12 + 6 = 18`. L5 six two-color colorings, `3 x 2 = 6`. L6 they pair up, 3 groups of 2.
  L7 twelve three-color colorings in 3 groups of 4. L8 `3 + 3 = 6`.
- traps: one card per choice (below). variant: empty cake, four frostings (add yellow).
- variant-answer: L1 six two-color cakes. L2 `4 x 3 = 12`. L3 red turned to the top, `3 x 2 x 1 = 6`. L4 `6 + 12 + 6 = ?`. L5 `24`.
- recap: L1 one group of four turns shrinks to one cake. L2 a group of 2 beside a group of 4, then SignOff "Enjoy your cake!".

## Traps
- 3 (A): only the cakes with both opposite pairs matching. 18 (E): every coloring, turns not grouped.
- 9 (D): 18 / 2, but three-color cakes appear 4 times. 4 (B): 18 / 4 rounded down, but two-color cakes have only 2 looks.

## Thumb
Hook "Same Cake Twice?" (chip "AMC 8 Practice"). Figure: the cake, top red, right blue, the other parts white with "?", a turn arrow round it. No numbers.
