# Build brief: 2026-12-24-six-tiles-distance-around

Question `amc_practice_amc8_geometry_template:c1-217`. Answer **3** (choice B, index 1). Variant answer **4**.
Nearest video by wording: `2026-11-29-longest-grid-outline` (NEAR: new script; only stock lines shared).

Prompt (verbatim): "Six \(1\) by \(1\) squares are joined edge to edge, with full sides touching, to make one flat shape. How many different values can the perimeter of the shape have?"
Choices: A 2, B 3, C 4, D 5, E 6

## Global
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based inside each scene. Badge "AMC 8-style · Level 4", never a real-contest label.
- Pause cards: Countdown 5. Question card + choice row visible from question L2 on; choice chips light up as spoken in the last question line.
- Answer reveals get their own beat (chime at line end). Stage above y = 860; numbers at least 48 px.
- Traps: one red (#ef4343) card per wrong choice, headed letter + value; the spoken card is bright, the others dim.
- Variant card shows only the variant question: no choices, no hint, no answer before the reveal line.

## Scenes (unit square = 110 px, green fill, dark outline; shared sides purple #7b61ff)
- **intro**: six LOOSE tiles that jostle, never joined into a finished shape. No numbers.
- **question / asked / try1**: loose tiles left (rounded gaps, touching nothing), card right. asked L1: a dashed path runs around one single tile only. No joined six-square shape and no perimeter value before sol1.
- **sol1-share** L1: tiles in a 3 × 2 loose layout, 4 ticks each, row `6 × 4 = 24`. L2: two tiles click together, both touching sides turn purple and vanish from the outline. L3: `perimeter = 24 − 2 × shared sides`.
- **sol1-few** L2: tiles 2 to 6 attach one at a time to a straight row, purple counter 1…5. L3: `24 − 10 = 14`, card "14".
- **sol1-most** L1: 3 × 2 block. L2: 4 purple sides inside the rows, then 3 between the rows, counter 7. L3: `24 − 14 = 10`, card "10".
- **sol1-limit** L1: `24 − 16 = 8` with "?". L2: any joined shape; marks on the left/right end of each row and top/bottom of each column. L3: 2 × 2 and 1 × 3 empty frames. L4: 4 tiles fill the 2 × 2, two left over; cap "shared ≤ 7".
- **sol1-answer** L1: 2 × 2 block at (0,0)-(1,1) plus tail (2,0), (3,0); 4 + 2 purple sides, counter 6. L2: `24 − 12 = 12`; cards 14, 12, 10 side by side. L3: badge **3**. L4: chip B green.
- **sol2** L1–L2: a dot walks around the tail shape; arrows sorted into right/left and up/down piles of equal size. L3: `4 + 5 × 2 = 14`. L4: line 10 · 11 · 12 · 13 · 14 with 11 and 13 struck. L5: the tail shape again, under 12.
- **traps** A row + block only. C (L2–L3): a tile hanging on by a corner point, "16" struck. D: 10 to 14 with 11, 13 struck. E (L5–L6): list 4, 6, 8, 10, 12, 14; the first three grey ("fewer than 6 squares").
- **variant / try2**: eight loose tiles. **variant-answer** L1: row of 8, `32 − 14 = 18`. L2: 4 × 2 block, 12. L3: a 3 × 2 frame, full with 6. L4: 12, 14, 16, 18, odd numbers struck (a shape for each: 14 = 3 × 2 block + tail of 2; 16 = 2 × 2 block + tail of 4). L5: badge **4**.
- **recap** L1 formula; L2 sign-off "Happy building!".

## Must not appear early
The values 14, 12, 10 before sol1; "3" as a count and chip B before sol1-answer L3; "even perimeter" before sol2 L2.
With six squares no hole is possible (verify.py), so "around the outside" is the whole perimeter.

## Thumb
Hook "Same Outline?"; six loose tiles, two of them just about to click together. No finished six-tile shape, no number.
