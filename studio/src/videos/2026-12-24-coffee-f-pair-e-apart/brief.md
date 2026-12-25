# Build brief: 2026-12-24-coffee-f-pair-e-apart

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-237` (difficulty 4). Answer **36 (choice B, index 1)**. Variant answer **240 (BALLOON: L's together, O's apart)**.
Parent: 2026-12-14-notebook-os-apart (NEAR: gap arrows and letter tiles only; the maths here is glue + take away).
`narration.json` and `verify.py` are the contract.

Prompt (verbatim): "In how many arrangements of the letters in the word COFFEE are the two F's next to each other but the two E's not next to each other?"
Choices, in order: (A) 24 (B) 36 (C) 48 (D) 60 (E) 96

## Global rules
- No figure and nothing drawn to scale (letter tiles only), so there is no off-scale concern.
- Letter TILES are big white rounded squares (about 110 px); choice chips are pills "(B) 36". The word shares letters with the
  choice labels, so never put a lone choice letter near the tiles.
- Good = green #0cc281 / success #21c45d, bad = red #ef4343, the highlighted letters = purple #7b61ff.
- Line numbers are 1-based within each scene. A number appears on screen when it is said, not before. Never chain equations;
  one product per row. No factorial sign, no binomial symbol. Math at 48 px or more.
- Prompt card and choice row on screen by about 8 s; chips light up as they are read. The pause scenes keep the question visible.
- TTS: single letters must sound like letter names ("O's" = ohs, "A's" = ays). If a capital word is spelled out, write it in lowercase in
  the spoken text and keep the capitals with a `captions` override.

## Not on screen before its line
- 36 or a tick on chip B before sol1-total L2. Pre-pause scenes show no glue, no blocks, no gap arrows.
- 240 before variant-answer L5; the variant and try2 cards show only the question.

## Scenes
- **intro**: tiles C O F F E E; the F's lean together, the E's push apart. No numbers beyond the tiles.
- **question**: tiles shrink to the top; prompt card. L3 highlights both halves of the rule in turn, L4 the chips.
- **asked**: L1 sort the tiles into C, O, FF, EE. L2 two rule cards: "F's touch" (green link), "E's don't touch" (red bar).
  L3 COFFEE: link on FF gets a tick, EE gets a red cross.
- **sol1-glue**: L2 tape wraps FF into one wide tile; five pieces FF, C, O, E, E. L3 `5 × 4 × 3 × 2 × 1`, L4 `= 120`.
  L5 tint the E's differently, swap them, tints fade: "same row". L6 `120 ÷ 2 = 60`, a box "60 rows, F's touch".
- **sol1-bad**: L1 inside the 60 box a red part "E's touch too". L2 tape EE. L3 four pieces FF, EE, C, O. L4 `4 × 3 × 2 × 1 = 24`.
- **sol1-total**: L1 `60 − 24 =` with the red part leaving the box; L2 `36`, strong beat, chip B ticks.
- **sol2-gaps**: L1 E's lift to a tray. L2 row FF, C, O; `3 × 2 × 1 = 6`. L3 arrows: 2 inside, then 2 at the ends, "4 spots".
  L4 E's drop into two different arrows, e.g. E FF C E O; the piece between them glows.
- **sol2-total**: L1 `4 × 3 = 12`, `12 ÷ 2 = 6`; L2 `6 × 6 = 36`; L3 "when to pick it" card.
- **traps**: card D 60 (L1), card A 24 (L2), card C `24 ÷ 2 = 12`, `60 − 12 = 48` (L3) with the pieces FF, EE, C, O all different (L4),
  card E `120 − 24 = 96` (L5-L6).
- **variant / try2**: tiles B A L L O O N, rule cards "L's touch", "O's don't touch".
- **variant-answer**: L1 pieces LL, B, A, N, O, O. L2 `6 × 5 × 4 × 3 × 2 × 1 = 720`, `720 ÷ 2 = 360`. L3 pieces LL, OO, B, A, N, `120`.
  L4 `360 − 120 =`; L5 `240`.
- **recap**: L1 tape on the first pair; L2 the bad part leaves the box; L3 SignOff "Enjoy the puzzle!".

## Traps
A 24: the rows where the E's do touch. C 48: halved the overlap (60 − 12). D 60: E rule forgotten. E 96: never halved (120 − 24).

## Thumb
Chip "AMC 8 Practice". Hook "Stick or Split?". Figure: tiles C O F F E E, a green link over FF and a red zigzag between the E's. No tape block, no gap arrows, no numbers.
