# Build brief: 2026-12-24-twelve-dot-triangles
AMC 8-style, `amc_practice_amc8_counting_template:c1-565` (level 5). Answer **200** (choice B, index 1).
Variant (3 rows of 5 dots) answer **412**.
Parent: `2026-12-14-garden-stake-triangles`. Same grid, same choices in the same order, same maths. Every line except the intro is the
parent's word for word (47 lines + caption overrides), so its Composition is reused almost whole. Lines are 1-based per scene.

Prompt (verbatim): "The figure shows 12 points in 3 rows of 4, 1 unit apart. How many triangles have all three vertices among these points?"
Choices, in order: A 196, B 200, C 204, D 208, E 220.

## What changes from the parent
- **No garden**: no stakes, rope, green ground patch or "Hal" anywhere (intro, question, thumb). Plain dark dots from frame 0.
- **intro** (new line "Twelve dots, one unit apart. Guess: how many triangles can they make?"): the 3 × 4 dot grid, big, centred.
  On "one unit apart" two brackets "1", one between two neighbours across and one between two neighbours down. On "how many
  triangles" ONE green triangle draws: (col0,row0), (col3,row0), (col1,row2). No other line.
- **question**: the prompt card shows THIS prompt. L2 highlights "12 points in 3 rows of 4, 1 unit apart" (said: "equally spaced"; keep the
  two small "1" brackets on the grid). L3 highlights "all three vertices among these points" with a small tag "vertices = corners".
  L4 the five chips.
- **asked** onwards: as the parent, scene for scene (sol1-all, sol1-rows, sol1-slant, sol1-total, sol2, traps, variant, try2,
  variant-answer, recap). Drop the "1" brackets after try1.
- Caption changes only: sol1-all L3, sol2 L7, variant-answer L5 (overrides in narration.json).

## Key visuals by line (parent's)
- asked L1 a green triangle; L2 one flat example on the top row (the only flat group before the pause).
- sol1-all L2 `12 × 11 × 10`; L3 over 6, `= 220`. sol1-rows L1 ×4; L2 `3 × 4 = 12`, then 4 columns.
- sol1-slant L1 one slanted line, its dot in each row ringed; L3 the 4 slanted lines, one at a time; L4 a step of 2 across lands off the grid. sol1-total L1 `12 + 4 + 4 = 20`,
  L2 `220 − 20`, L3 `= 200`, chip B ✓, chime.
- sol2 L4 shows where each count comes from: "3 rows", `(4 × 3)/2 = 6`, "8 dots in the other 2 rows"; L5 `3 × 6 × 8 = 144`; L6 `4 × 4 × 4 = 64`; L7 `64 − 8 = 56`, `144 + 56 = 200`.
- variant-answer L1 455; L2 10; L3 30; L4 5; L5 6; L6 2 (the 2-across lines now fit); L7 43; L8 `455 − 43`; L9 `= 412`, chime.

## Traps (each wrong choice)
- E 220: no flat group removed. D 208: only the 12 row groups removed. C 204: slanted lines forgotten.
- A 196: the slanted lines removed twice (8, not 4): two slants for every top dot, though each has room for only one.

## Not on screen before
- 220 (as a count of groups): sol1-all L3 (it is choice E, so its chip is fine). Slanted flat lines: sol1-slant L1. 20: sol1-total L1.
  200 as the answer / ✓: sol1-total L3. 455, 43, 412 and any flat line on the 3 × 5 grid: variant-answer.
- The grid is drawn with equal spacing both ways, as the prompt says; no other length is labelled, so nothing on it measures the answer.

## Thumb
Chip "AMC 8 Practice", hook **"Join Any Three?"** (red "Three?"). Figure: the plain 3 × 4 dot grid, big, no garden, with two overlapping
triangles, green (0,0)-(3,1)-(1,2) and violet (3,0)-(0,1)-(2,2) as (col,row). No flat or slanted line through three dots, no numbers.
