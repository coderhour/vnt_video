# Build brief: 2026-12-24-second-after-removal
AMC 8-style, `amc_practice_amc8_mixed_template:c1-194` (Level 4). Answer **21** (choice C, index 2): only list 1, 2, 4, 21, 22. Variant answer **9**: 1, 2, 3, 5, 9, 10.
Nearest video (NEAR, layout ideas only): `2026-12-14-drop-any-number`. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Five different positive whole numbers have mean \(10\). When the largest is removed, the mean of the other four is \(7\). What is the greatest possible value of the second-largest number?"
Choices, in order: A 19, B 20, C 21, D 22, E 25.

## Shared visual
A row of five equal tiles, small to large, all "?". Tile 5 (largest) violet `#7b61ff`, tile 4 (second-largest, the goal) amber, tiles 1–3 grey.
## Global rules
- No figure, nothing to scale: tiles are ALL the same size (never sized by value), so nothing can be measured.
- One equation per row, numbers >= 48 px, a number appears when it is said. Reveals: one strong beat, chime at line end.
- Traps red `#ef4343`, correct chip green `#21c45d`. Lines are 1-based per scene. Traps marked "what you'd get if" are not from the bank: keep that wording.
## Not on screen early
- Before the pause: totals 50 / 28, the 22 in tile 5, any filled tile. 21 only as chip C until sol1-squeeze L5.
- Variant: 30, 20, 10 and filled tiles only in variant-answer; 9 not before its L4. variant / try2 show no choices.
## Scenes
- **intro**: five "?" tiles, tag "mean 10"; tile 5 lifts out, the tag drops to "mean 7".
- **question**: prompt card + chips on L1; L2 marks "different" and "mean 10"; L3 "removed", "mean 7"; L4 the goal (tile 4 pulses); L5 chips pulse.
- **asked**: L1 chips "no repeats", "1 or more"; L2 tile 5 dims, amber arrow up on tile 4. **try1**: pause card, prompt + chips.
- **sol1-totals**: L1 `5 × 10 = 50`; L2 tile 5 leaves, `4 × 7 = 28`; L3 `50 − 28 = 22`, 22 locks in tile 5.
- **sol1-squeeze**: L1 bracket "28" over tiles 1–4, arrows down on 1–3; L2 1, 2, 3 drop in, `1 + 2 + 3 = 6`; L3 `28 − 6 = 22`, a ghost 22 tries tile 4 and
  bounces off the 22 in tile 5, "no repeats"; L4 tag "below 22"; L5 21 in tile 4, chip C ✓.
- **sol1-check**: L1 `28 − 21 = 7`; L2 the 3 flips to 4, full list 1 2 4 21 22, ticks "different", "total 50".
- **sol2**: choice column. L2 chips 25 and 22 crossed ("must be below 22"); L3 chip 21: `28 − 21 = 7`, 1, 2, 4; L4 ✓; L5 pill "asks for the greatest? test from the top".
- **variant / try2**: card, six "?" tiles, "mean 5", "largest out → mean 4".
- **variant-answer**: L1 `6 × 5 = 30`, `5 × 4 = 20`, `30 − 20 = 10`; L2 `1 + 2 + 3 + 4 = 10`; L3 `20 − 10 = 10`, ghost 10 bounces; L4 9; L5 list 1 2 3 5 9 10.
- **recap**: L1 "mean → total"; L2 "others small, then check every clue"; L3 `<SignOff text="Keep an eye on second place!" />`.
## Traps
- D 22 (L1–2): the largest itself; also 28 − 6: list 1, 2, 3, 22, 22 has a repeat. E 25 (L3–4): 28 − 1 − 2, third small number missing.
- B 20 (L5): 1, 3, 4, 20, 22 is valid. A 19 (L6): 2, 3, 4, 19, 22 is valid. L7: neither is the greatest.
## Thumb
Hook **"Who's Runner-Up?"** (red "Runner-Up?"). Five equal "?" tiles, tile 5 lifting out, tile 4 glowing amber, tags "mean 10 → 7". No number in a tile (22 and 21 are a trap and the answer).
