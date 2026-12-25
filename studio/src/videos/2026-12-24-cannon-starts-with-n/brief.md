# Build brief: 2026-12-24-cannon-starts-with-n

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-249` (difficulty 4). Answer **18 (choice C, index 2)**. Variant answer **144 (BELIEVE: starts with E, no two E's touching)**.
Parent: 2026-12-14-notebook-os-apart (NEAR: its gap arrows fit sol2; here one end gap is forced).
`narration.json` and `verify.py` are the contract.

Prompt (verbatim): "How many arrangements of the letters in the word CANNON start with N and have no two N's next to each other?"
Choices, in order: (A) 6 (B) 12 (C) 18 (D) 24 (E) 36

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
- 18 or a tick on chip C before sol1-total L4. "3 pairs" not before sol1-pairs L3. Pre-pause scenes show no spots or arrows.
- 144 before variant-answer L5.

## Scenes
- **intro**: tiles C A N N O N; one N hops to the front of a row, the other two show "?".
- **question**: prompt card; L3 highlights "start with N", then "no two N's next to each other"; L4 chips.
- **asked**: L1 NNN purple, C, A, O neutral. L2 two rule cards. L3 CANNON: first tile C gets a red cross, then the N N pair.
- **sol1-spots**: L2 six numbered spots, N locks into spot 1. L3 spot 2 greys out; 3, 4, 5, 6 glow. L4 an empty list titled "pairs that don't touch".
- **sol1-pairs**: L1 N at 3, last N at 5 then 6; list `3 and 5`, `3 and 6`. L2 `4 and 6` (5 flashes red). L3 N at 5, 6 flashes red; "3 pairs".
- **sol1-total**: L1 row N _ N _ N _, C, A, O drop in. L2 `3 × 2 × 1 = 6`. L3 `3 × 6 =`; L4 `18`, strong beat, chip C ticks.
- **sol2**: L1 row C A O, `6 rows`. L2 arrows: 2 inside, 2 ends, "4 places". L3 two N's try one arrow and bounce. L4 front arrow locks with an N.
  L5 the other three arrows, one dark at a time, `3 ways`. L6 `6 × 3 = 18`. L7 "when to pick it" card.
- **traps**: L1 E `36`; L2 `6 × 6 = 36`, the six pairs with 3-4, 4-5, 5-6 in red. L3 D `24`, front arrow unlocked; L4 `4 × 6 = 24`.
  L5 B `2 × 6 = 12`, one list row crossed out. L6 A `6`, only `3 and 5` kept.
- **variant / try2**: tiles B E L I E V E.
- **variant-answer**: L1 row B L I V, `4 × 3 × 2 × 1 = 24`. L2 five arrows (3 inside, 2 ends), front one locks with an E. L3 `4 × 3 = 12`.
  L4 `12 ÷ 2 = 6`, `24 × 6 =`; L5 `144`.
- **recap**: L1 locked front tile. L2 twins with a neighbor between. L3 SignOff "Catch you next time!".

## Traps
A 6: one pair of spots only. B 12: two of the three pairs. D 24: "starts with N" forgotten. E 36: the other N's may touch.

## Thumb
Chip "AMC 8 Practice". Hook "Where Can They Hide?". Figure: an N tile at the front, two purple N tiles with "?" floating above the letters C A O. No numbered spots, no arrows, no valid finished row.
