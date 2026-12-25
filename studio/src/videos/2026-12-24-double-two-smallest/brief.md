# Build brief: 2026-12-24-double-two-smallest
AMC 8-style, `amc_practice_amc8_mixed_template:c1-206` (Level 4). Answer **35** (choice C, index 2): only list 4, 6, 7, 8, 35. Variant answer **41**: 7, 8, 9, 10, 41.
Nearest video (NEAR, layout ideas only): `2026-12-14-drop-any-number`. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Five different positive whole numbers have mean \(12\). When each of the two smallest numbers is doubled, the mean becomes \(14\). What is the greatest possible value of the largest number?"
Choices, in order: A 33, B 34, C 35, D 37, E 40.

## Shared visual
Five equal tiles, small to large, all "?". Tiles 1–2 (the doubled pair) secondary violet `#7b61ff`, tiles 3–4 grey, tile 5 (the goal) amber.
## Global rules
- No figure, nothing to scale: tiles are ALL the same size (never sized by value), so nothing can be measured.
- One equation per row, numbers >= 48 px, a number appears when it is said. Reveals: one strong beat, chime at line end.
- Traps red `#ef4343`, correct chip green `#21c45d`. Lines are 1-based per scene. Traps marked "what you'd get if" are not from the bank: keep that wording.
## Not on screen early
- Before the pause: totals 60 / 70, "10", any filled tile. 35 only as chip C until sol1-total L3.
- Variant: 75, 90, 15 as a sum and filled tiles only in variant-answer; 41 not before its L5. variant / try2 show no choices.
## Scenes
- **intro**: five "?" tiles; tile 5 gets a "?" arrow up. No numbers.
- **question**: prompt card + chips on L1; L2 "mean 12"; L3 tiles 1–2 get "×2" stamps, "mean 14"; L4 the goal; L5 chips pulse.
- **asked**: L1 order arrow, "×2" on tiles 1–2 only; L2 "all different", arrow up on tile 5. **try1**: pause card, prompt + chips.
- **sol1-totals**: L1 `5 × 12 = 60`; L2 `5 × 14 = 70`, `70 − 60 = 10`; L3 tiles 1–2 each slide out an identical copy; bracket over the two copies "10", then over the pair "10".
- **sol1-pair**: L1 bar "60", arrows down on tiles 1–4; L2 pair bracket "10", arrow "must come after tile 2"; L3 a 10-block bar with a sliding cut;
  L4 5 | 5 flashes red "match", the cut moves to 4 | 6, both lock in; L5 7 and 8 lock in.
- **sol1-total**: L1 `4 + 6 + 7 + 8 = 25`; L2 `60 − 25 = ?`; L3 35, chip C ✓; L4 `8 + 12 + 7 + 8 + 35 = 70` ✓.
- **sol2**: table "two smallest | next two | largest". L2 pairs 1·9, 2·8, 3·7, 4·6 (5·5 crossed); L3 10, 11 → 29; L4 9, 10 → 31, then 8, 9 → 33; L5 7, 8 → 35 glows; L6 pill "few pairs? list them all".
- **variant / try2**: card, five "?" tiles, "×2" on the first two, "mean 15 → 18".
- **variant-answer**: L1 `5 × 15 = 75`, `5 × 18 = 90`; L2 `90 − 75 = 15`, 7 | 8; L3 9, 10, `7 + 8 + 9 + 10 = 34`; L4 `75 − 34 = ?`; L5 41.
- **recap**: L1 "×2 = one more copy → the total grows by that much"; L2 "others small → the largest gets the rest"; L3 `<SignOff text="Happy number hunting!" />`.
## Traps
- D 37 (L1–2): 5, 5, 6, 7, 37 has a repeat. E 40 (L3–4): leaves 20, so 10 for the third and fourth, which need at least 7 + 8 = 15.
- B 34 (L5): 4, 6, 7, 9, 34 is valid. A 33 (L6): 3, 7, 8, 9, 33 is valid. L7: neither is the greatest.
## Thumb
Hook **"Top Number?"** (red "Number?"). Five equal "?" tiles, "×2" stamps on the first two, arrow up on the last. No number in a tile, no 5 | 5 or 4 | 6.
