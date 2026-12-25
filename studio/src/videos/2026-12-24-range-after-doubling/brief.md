# Build brief: 2026-12-24-range-after-doubling
AMC 8-style, `amc_practice_amc8_mixed_template:c1-195` (Level 4). Answer **24** (choice D, index 3): two lists, 1, 3, 10, 11, 25 and 1, 2, 10, 12, 25. Variant answer **19**: 1, 3, 5, 6, 20 and 1, 2, 5, 7, 20.
Nearest video (NEAR, layout ideas only): `2026-11-17-mean-median-up-2`. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Five different positive whole numbers have median \(10\) and mean \(10\). When the largest number is doubled, the mean becomes \(15\). What is the range of the original five numbers?"
Choices, in order: A 14, B 15, C 23, D 24, E 25.

## Shared visual
Five equal tiles, small to large, all "?". Tile 3 (median) violet `#7b61ff`, tile 5 (doubled) green `#0cc281`, tile 1 amber, tiles 2 and 4 grey. A bracket from tile 1 to tile 5 = "range".
## Global rules
- No figure, nothing to scale: tiles are ALL the same size (never sized by value), so nothing can be measured.
- One equation per row, numbers >= 48 px, a number appears when it is said. Reveals: one strong beat, chime at line end.
- Traps red `#ef4343`, correct chip green `#21c45d`. Lines are 1-based per scene. Traps marked "what you'd get if" are not from the bank: keep that wording.
## Not on screen early
- Before the pause: totals 50 / 75, 25 or 1 in a tile (asked L1 may put 10 in tile 3). 24 only as chip D until sol1-range L2.
- Two lists fit: never label one of them "the list". Variant: 35, 55, 20 and filled tiles only in variant-answer; 19 not before its L5. No choices on variant / try2.
## Scenes
- **intro**: five "?" tiles, tag "mean 10", a "?" bracket from tile 1 to tile 5.
- **question**: prompt card + chips on L1; L2 "median 10", "mean 10"; L3 "×2", "mean 15"; L4 the goal (range bracket); L5 chips pulse.
- **asked**: L1 10 in tile 3, "median"; L2 range bracket, tiles 1 and 5 pulse. **try1**: pause card, prompt + chips.
- **sol1-largest**: L1 `5 × 10 = 50`; L2 `5 × 15 = 75`; L3 a copy of tile 5 slides out, `75 − 50 = 25`, 25 locks in tile 5.
- **sol1-smallest**: L1 `50 − 10 − 25 = 15`, bracket "15" linking tiles 1, 2, 4; L2 tag "11 or more" on tile 4; L3 `15 − 11 = 4`, bracket "at most 4" on tiles 1–2;
  L4 ghost 2 and 3, `2 + 3 = 5` red ✗; L5 1 locks in tile 1.
- **sol1-range**: L1 `25 − 1 = ?`; L2 24, chip D ✓; L3 1 3 10 11 25, total 50 ✓, middle 10 ✓.
- **sol2**: table "fourth | first two". L2 bracket 15; L3 11 → 4 → 1, 3; L4 12 → 3 → 1, 2; L5 13 → 2 → 1, 1 red "repeat", rows below fade; L6 both lists side by side,
  `25 − 1 = 24` under each; L7 pill "be sure every list agrees".
- **variant / try2**: card, five "?" tiles, "median 5", "mean 7", "×2 → mean 11".
- **variant-answer**: L1 `5 × 7 = 35`, `5 × 11 = 55`, `55 − 35 = 20`; L2 `35 − 5 − 20 = 10`; L3 "6 or more", `10 − 6 = 4`; L4 `2 + 3 = 5` ✗, 1 locks, `20 − 1 = ?`; L5 19.
- **recap**: L1 "change in total = the doubled number"; L2 "median + leftover → smallest"; L3 `<SignOff text="Keep exploring!" />`.
## Traps
- E 25 (L1): the largest, not the range. C 23 (L2–3): smallest 2, but 2 + 3 + 11 = 16 > 15. B 15 (L4): first + second + fourth.
- A 14 (L5–6): 25 − 11, largest minus second-largest of 1, 3, 10, 11, 25.
## Thumb
Hook **"How Spread Out?"** (red "Out?"). Five equal tiles, 10 in the middle, the rest "?", "×2" on the last, a bracket with "?" across all five. No 25, no 1.
