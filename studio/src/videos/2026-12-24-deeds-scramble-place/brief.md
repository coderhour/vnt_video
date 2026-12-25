# Build brief: 2026-12-24-deeds-scramble-place

Question `amc_practice_amc8_counting_template:c1-252` (level 4). Answer **C = 18** (index 2). Variant (position of TEETH among its own arrangements) answer **20**.
NEAR `2026-11-19-pepper-word-40` (it asks for the word at a place; here we find the place of a word). Its group bars and letter tiles can be adapted; every number differs.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime on both reveals.

Prompt (verbatim): "All arrangements of the letters in DEEDS are listed in alphabetical order, starting with DDEES. In which position is EDSED?"
Choices: A 16, B 17, C 18, D 19, E 24.

## Look
Letter tiles: D green, E violet, S orange. The list is one tall ladder of numbered places, with whole groups drawn as labelled bars (D words, ED, EE, ES, S words). The target EDSED has a gold outline.

## Not on screen too early
- 18 as a place, "12 + 6", or ✓ on C: not before sol1-second L6. At L5 the row under EDSDE shows EDSED with "?" as its number.
- No numbered ladder and no total 30 before the pause. 30 first appears in sol2 L3.
- Variant 20: not before variant-answer L5 (L4 shows "?").
- No figure to scale.

## Scenes
- **intro**: five DEEDS tiles shuffle through a few real arrangements.
- **question**: L1 prompt card, DDEES with a "1" tag; L2 EDSED tiles, gold; L3 choice row.
- **asked**: L0 tiles sorted D D E E S with "D < E < S". L1 DDEES sits in place 1 of an empty ladder, no other number.
- **try1**: pause card, question and choices visible.
- **sol1-first**: L0 three bars by first letter, D / E / S, no counts. L1 D fixed, four empty slots, tiles D E E S. L2 the S slides through 4 slots, then D through 3; E E drop in. L3 `4 × 3 = 12`, the D bar gets "1–12".
- **sol1-second**: L0 the E bar opens: ED, EE, ES; ED glows. L1 E D fixed, tiles D E S. L2 rows 13 EDDES, 14 EDDSE. L3 rows 15 EDEDS, 16 EDESD. L4 row 17 EDSDE. L5 row "?" EDSED gold. L6 the "?" turns into 18, ✓ on C.
- **sol2**: L0 the ladder flips, arrow from the bottom. L1 five slots, S in 5, the D pair in the 4 left. L2 `4 × 3 ÷ 2 = 6`. L3 `5 × 6 = 30`. L4 S E D tagged "backward order"; EDSED closes the ED bar. L5 EE bar 3 (EEDDS, EEDSD, EESDD). L6 ES bar 3 (ESDDE, ESDED, ESEDD). L7 S bar `4 × 3 ÷ 2 = 6`. L8 `3 + 3 + 6 = 12`, `30 − 12 = 18`.
- **traps** (red cards): L0 B 17 = words in front only. L1 E 24 = 12 + 12, the six after ours fade red. L2 A 16 = stops at EDESD. L3 D 19 = 18 + 1, place 19 is EEDDS.
- **variant**: L0 TEETH tiles; L1 TEETH gold with "?". **try2**: pause.
- **variant-answer**: L0 sorted E E H T T. L1 `4 × 3 = 12`. L2 `4 × 3 ÷ 2 = 6`. L3 `12 + 6 = 18`, TEE opens. L4 19 TEEHT, "?" TEETH. L5 20.
- **recap**: L0 the bars in front of EDSED. L1 "+ 1". L2 `<SignOff start={at(scene, 2, 0.5)} text="Happy sorting!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"What Number Is It?"** (last word red). Figure: a short word list fading out, DDEES tagged "1", and gold EDSED tagged "?". No other place numbers, no groups.
