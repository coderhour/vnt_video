# Build brief: 2026-12-24-below-2026-in-rows

Question `amc_practice_amc8_mock_test_template:c2-753` (Level 4). Answer **2090 (index 2, C)**. Variant answer **1045**. Parent: none to copy (NEAR; nearest by wording: 2026-12-15-erase-two-to-ten, unrelated).

Prompt (verbatim): The whole numbers are written in rows, as shown: row 1 has 1 number, row 2 has 2 numbers, row 3 has 3 numbers, and so on, with each row starting at the left. What number is directly below \(2026\)?
Choices (in order): 2088, 2089, 2090, 2091, 2154 (the bank figure shows rows 1 to 5, left-aligned)

## Global rules
- Badge "AMC 8-style · Level 4". Numbers >= 48 px, one idea per row. Shown = said. Traps red #ef4343, correct green #21c45d. Stage above y ~ 860 (captions below).
- Line numbers are 1-based within a scene. `narration.json` and `verify.py` are the contract.
- Must not be on screen early: "row 64" or +64 before sol1-row L5; 2090 (except on its chip) before sol1-row L7; row 45 before variant-answer L2 and 1045 before variant-answer L4.

## Scenes
### Shared figure
Rows 1 to 5 as in the bank figure, left-aligned in columns, "Row 1" … "Row 5" on the left, then "⋮". Tiles ~ 90 px. Below it a zoomed strip: tile 2026 with an empty `?` tile straight under it, no neighbors and no row number shown.
### intro / question / asked / try1
- intro: the rows build, then tile 2026 with `?` under it. question L2-L3: row labels light one by one; on L3 the count 1, 2, 3, … runs through the tiles. L4: 2026 and `?`. L5: five chips.
- asked L1: tile 5, arrow straight down to 8. L2: the ⋮ stretches down to 2026. try1: Countdown 5.
### sol1-jump (chapter)
- L1: arrows 4→7, 5→8, 6→9. L2: each tagged `+3`; row 4: 7→11, 8→12, `+4`. L3: a hopper on 8 hops to 9, 10 (violet). L4: hops 11, 12 (amber); `2 + 2 = 4`; it now sits right under 8.
- L5: violet part (rest of the row) and amber part (start of the next) slide together into one full row. L6: rule card "jump down = length of your row".
### sol1-row
- L1: last tiles 1, 3, 6, 10, 15 glow. L2: the staircase of dots and its turned copy make a rectangle, `row × next`. L3: `60 × 61 ÷ 2 = 1830`. L4: `63 × 64 ÷ 2 = 2016`.
- L5: strip "row 64: 2017 … 2080" with 2026 inside it (show 2080; 2017 may stay unlabelled). L6: `2026 + 64 =` EMPTY. L7: 2090 under 2026, chip C green (chime).
### sol2 (chapter)
- Two strips, row 64 and row 65, left-aligned. L2: end of row 63 is 2016; count to place 10 = 2026. L3: place 10 in row 65 pulses. L4: end of row 64 is 2080, `2080 + 10 = 2090`. L5: "double check" pill.
### traps (one red card per wrong choice)
- 2089 (L1): `2026 + 63`, row 63 tagged. 2091 (L2): `2026 + 65`, row 65 tagged. L3: small rows again, `5 + 3 = 8`, green tick.
- 2154 (L4-L5): `2026 + 64 + 64`; row 65 ends at 2145, 2154 falls off its end. 2088 (L6): row 65 strip, 2088 two places left of the right spot, under 2024.
### variant, try2 (Countdown 5), variant-answer
- Tile 1000 with `?` under it. L1: `44 × 45 ÷ 2 = 990`. L2: row 45 ends at 1035, 1000 inside. L3: `+45`. L4: 1045 (chime).
### recap
- L1: hopper replay on 8→12. L2: "find the row → know the jump". L3: `<SignOff … text="Bye for now!" />`.

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook **"One Row Down"** (last word red). Rows 1 to 5 fading out, a big 2026 tile with `?` under it. No row number, no jump arrow.
