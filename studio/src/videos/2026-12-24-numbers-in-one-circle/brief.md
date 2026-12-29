# Build brief: 2026-12-24-numbers-in-one-circle

Question `amc_practice_amc8_counting_template:c1-438` (Level 4). Answer **28 (index 4, E)**. Variant answer **40**. Parent: none to copy (NEAR; nearest by wording: 2026-11-15-exactly-two-of-2-3-5: same circles, but it asks for exactly TWO).

Prompt (verbatim): Each whole number from \(1\) to \(60\) is placed in the Venn diagram, in the circle for each of \(2\), \(3\) and \(5\) that divides it. How many numbers are inside exactly one circle?
Choices (in order): 2, 14, 16, 22, 28 (the bank figure is a three-circle Venn diagram in a box "1 to 60")

## Global rules
- Badge "AMC 8-style · Level 4". Numbers >= 48 px, one idea per row. Shown = said. Traps red #ef4343, correct green #21c45d. Stage above y ~ 860 (captions below).
- Line numbers are 1-based within a scene. `narration.json` and `verify.py` are the contract.
- Must not be on screen early: the count in any region before its line; the total 28 before sol1-rest L4; 40 in the variant before variant-answer L7. (28 as a list entry in sol2 L3 is after the reveal.)

## Scenes
### Shared figure
The bank's Venn diagram, redrawn big on the left: box "1 to 60", circles "Multiples of 2" (top left, teal #0cc281), "Multiples of 3" (top right, violet #7b61ff), "Multiples of 5" (bottom, amber #f5a524). No counts at the start. Region areas say nothing about counts.
### intro / question / asked / try1
- intro: the empty diagram; the three one-circle regions pulse. question L2: number tiles 1, 2, 3, … float in. L3: circle labels glow. L4: the three one-circle regions glow, `?`. L5: five chips.
- asked L1: tile 9 drops into 3 only, green tick. L2: tile 6 drops into the 2-and-3 overlap, grey cross. L3: tile 7 stays in the box outside the circles, grey cross. try1: Countdown 5.
### sol1-fill (chapter)
- L1: `60 ÷ 2 = 30` tag on circle 2. L2: 20 on circle 3, 12 on circle 5. L3: whole 2-and-3 lens (middle included) lights, 10. L4: 2-and-5 lens 6, 3-and-5 lens 4. L5: middle lights with tiles 30 and 60, tag 2.
### sol1-two
- L1: the 2-only region pulses. L2: `30 − 10 − 6`, each lens shaded red as it goes. L3: the middle is shaded twice (darker), then `+ 2` heals one layer. L4: `= 16` lands in the 2-only region.
### sol1-rest
- L1: `20 − 10 − 4 + 2 = 8`. L2: `12 − 6 − 4 + 2 = 4`. L3: the three regions glow, `16 + 8 + 4 =`. L4: 28, chip E green (chime).
### sol2 (chapter)
- Number grid 1 to 60, two rows of blocks (1-30, 31-60). L1: `2 × 3 × 5 = 30`. L2: block 1 slides over block 2, same colors.
- L3: 2, 4, 8, 14, 16, 22, 26, 28 light teal, `8`. L4: 3, 9, 21, 27 violet, `4`; 5, 25 amber, `2`. L5: `8 + 4 + 2 = 14`, second block 14, `28`. L6: "When?" pill.
### traps (one red card per wrong choice)
- 2 (L1): only the middle lit. 16 (L2): only the 2-only region lit. 22 (L3): `14 + 6 + 2`, the "+ 2" of each part struck out.
- 14 (L4-L5): the three exactly-two regions lit (8, 4, 2); then block 1 to 30 alone.
### variant, try2 (Countdown 5), variant-answer
- Same diagram, box "1 to 84", circles 2, 3, 7. No counts before the answer scene.
- L1: 42, 28, 12. L2: lenses 14, 6, 4 with labels ×6, ×14, ×21. L3: middle tiles 42 and 84. L4: 24. L5: 12, then 4. L6: `24 + 12 + 4 =`. L7: 40 (chime).
### recap
- L1: circle minus two lenses plus the middle, as an animation. L2: three regions glow. L3: `<SignOff … text="Until next time!" />`.

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook **"Just One Ring"** (last word red). The Venn diagram, big, with tiles 9, 6 and 7 still outside it. No region counts, no shaded regions.

## As built
- Circle 2 is blue (#3c83f6), not teal: teal would clash with the green used for regions that count. 3 violet, 5 amber (7 in the variant).
- Question, asked and pause scenes: question card on top, choices as a column (x 620), small Venn at the left (scale 0.62), scene content on the right. Asked: one tile row at a time, a dot flies into the region.
- Circle counts (30, 20, 12) are shown as rows `60 ÷ 2 = 30`, not as tags on the circles; the whole-lens counts 10, 6, 4 (14, 6, 4 in the variant) are tags outside the circles, tied to the lens tip, because they include the middle; only the middle 2 and the alone counts sit in regions.
- The traps scene is one red card per choice, spoken in the order A, C, B (two lines), D (moved last so its sum stays up). B's second line shows the 1 to 30 diagram: 8, 4, 2 alone.
- Sol2: two 3×10 blocks side by side, dashed frame slides block 1 over block 2.
