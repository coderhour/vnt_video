# Build brief: 2026-12-24-stair-squares-outline

Question `amc_practice_amc8_geometry_template:c1-216` (Level 4). Answer **10 (index 2, C)**. Variant answer **12**. Parent: none to copy (NEAR; nearest by wording: 2026-11-19-squares-in-a-row, whose squares-on-a-line drawing helper can be reused).

Prompt (verbatim): Squares with sides \(1, 2, 3, \ldots, n\) are placed in a row from smallest to largest, with their bottoms on one line and each touching the next. The perimeter of the whole shape is \(130\). What is \(n\)?
Choices (in order): 8, 9, 10, 11, 13

## Global rules
- Badge "AMC 8-style · Level 4". Numbers >= 48 px, one idea per row. Shown = said. Traps red #ef4343, correct green #21c45d. Stage above y ~ 860 (captions below).
- Line numbers are 1-based within a scene. `narration.json` and `verify.py` are the contract.
- Must not be on screen early: n = 10 before sol1-find L4 (L3 shows 110 + 20 = 130 without n); never draw a full row of ten squares before sol1-find L4; 12 in the variant before variant-answer L4 (156 + 24 on L3 without n).

## Scenes
### Shared figure (before the pause: OFF-SCALE, asserted in verify.py)
Squares of side 1, 2, 3 drawn to scale with each other, then a torn gap with "…", then one big square labelled n, drawn only 5.5 units high. A small label "not to scale". Bottoms on one line.
Unit ~ 80 px: the 1, 2, 3 squares, a 200 px gap, the n square 440 px. Outline teal #0cc281 6 px, inner touching sides grey dashed.
### intro / question / asked / try1
- intro: a dot walks once around the outline. question L2-L3: labels 1, 2, 3, …, n appear as said; bottom line glows. L4: "perimeter = 130", "n = ?". L5: five chips.
- asked L1: inner touching sides fade to grey dashes, outline stays. L2: n glows on the big square's side, then a bracket "n squares" under the row. try1: Countdown 5.
### sol1-flat (chapter)
- L2: bottom highlighted violet, `1 + 2 + 3 + … + n`. L3: tops slide down onto the bottom, same sum. L4: the sum in two rows, second row reversed. L5: columns 1 over n, 2 over n − 1, each boxed `n + 1`. L6: `flat = n × (n + 1)`.
### sol1-walls
- L1: first wall amber "1". L2: each rise lights, "+1", they stack beside the big square up to height n. L3: right wall "n"; `walls = 2n`; `n × (n + 1) + 2n = 130`.
### sol1-find
- Table with columns n / flat / walls / total. L1: 8, `8 × 9 = 72`, 16, 88. L2: 9, 90, 18, 108. L3: ?, 110, 20, 130. L4: `?` flips to 10, chip C green (chime). L5: arrow "longer" down the table.
### sol2 (chapter)
- Real scale now, unit ~ 16 px. L1: side-1 square, `4`. L2: side-2 square lands; bottom +2, tops +2. L3: rise +1, last wall +1, `+6`. L4: `+8`, `+10`. L5: squares land one by one, each with its running total 4, 10, 18, 28, 40, 54, 70, 88, 108, 130. L6: counter to 10.
### traps (one red card per wrong choice)
- 13 (L1-L2): the paired-sum columns of sol1-flat, each `n + 1`, get `+ 2` from the walls = `n + 3`; total `n × (n + 3)`, `10 × 13 = 130`; 10 tagged n, 13 tagged n + 3.
- 11 (L3-L4): walls struck out, `11 × 12 = 132`; then `132 + 22 = 154`.
- 9 (L5): ten squares, the nine touching places marked. 8 (L6): total 88, short of 130.
### variant, try2 (Countdown 5), variant-answer
- The shared off-scale figure, "perimeter = 180". L1: `n × (n + 1) + 2n = 180`. L2: rows 10 → 130, 11 → 154. L3: ? → 156 + 24 = 180. L4: 12 (chime).
### recap
- L1: tops drop to the bottom, rises slide to the right wall. L2: dashed box around the whole row, same perimeter. L3: `<SignOff … text="See you soon!" />`.

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook **"Walk Around It"** (last word red). The shared figure (with its torn gap), a walking dot and `n = ?`. No box around the shape, no totals.
