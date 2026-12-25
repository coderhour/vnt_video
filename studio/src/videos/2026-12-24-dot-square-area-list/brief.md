# Build brief: 2026-12-24-dot-square-area-list

Question `amc_practice_amc8_geometry_template:c1-397`. Answer **8** (choice D, index 3). Variant answer **11**.
Nearest video by wording: `2026-11-29-eight-dot-right-triangles` (NEAR: new script; only stock lines shared).

Prompt (verbatim): "A grid has \(5\) rows of \(5\) dots, \(1\) unit apart. Squares are drawn with all four corners on these dots. How many different areas can such a square have?"
Choices: A 4, B 6, C 7, D 8, E 10

## Global
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based inside each scene. Badge "AMC 8-style · Level 4", never a real-contest label.
- Pause cards: Countdown 5. Question card + choice row visible from question L2 on; choice chips light up as spoken in the last question line.
- Answer reveals get their own beat (chime at line end). Stage above y = 860; numbers at least 48 px.
- Traps: one red (#ef4343) card per wrong choice, headed letter + value; the spoken card is bright, the others dim.
- Variant card shows only the variant question: no choices, no hint, no answer before the reveal line.

## Figure
5 × 5 dots, spacing 130 px, bottom-left dot at (220, 760) (y up). True grid, no labels. Before the pause show the dots ONLY, or one 1 × 1 square: never a tilted square and no area number.

## Scenes
- **intro**: dots, a loose rubber band hovers beside the grid, not yet on dots. **question / asked / try1**: dots left, card right. asked L1: two 1 × 1 squares in different spots, "counts once". L2: a corner snaps onto a dot.
- **sol1-flat** L1: ruler along the bottom row, 4 units. L2: squares of side 1, 2, 3, 4 from one corner; area cards 1, 4, 9, 16 (green).
- **sol1-tilt** L1: side (1,0) → (3,1) in grid steps, drawn as steps across + up, then the square (1,0), (3,1), (2,3), (0,2). L2: next side: 1 across, 2 up, steps swap. L3: its 3 × 3 snug box, bottom edge split 1 + 2. L4: `across + up ≤ 4`.
- **sol1-area** L1–L2: the right triangle under the side; `area = across² + up²`. L3: (1,1) → 2. L4: (2,1) → 5. L5: (3,1) → 10. L6: (2,2) → 8. L7: mirror twin of (2,1), same area; list closed. Cards 2, 5, 10, 8 purple. Step squares corner to corner by dots, no smooth tween through invalid positions.
- **sol1-answer** L1: 4 green + 4 purple cards, sorted 1, 2, 4, 5, 8, 9, 10, 16. L2: badge **8**. L3: chip D green.
- **sol2** L2: four corner triangles slide together into two rectangles. L3: box 1: 1. L4: box 2: 4, `4 − 2 = 2`. L5: box 3: 9, `9 − 4 = 5`. L6: box 4: 16, `16 − 6 = 10`, `16 − 8 = 8`. L7: `1 + 2 + 2 + 3`.
- **traps** A: the 4 tilted cards, then the 4 straight cards. B: 1, 4, 9, 16, 2, 8, with 5 and 10 missing. C: the 10 missing. E (L4–L5): twins (2,1)/(1,2) and (3,1)/(1,3) side by side, "same area".
- **variant / try2**: 6 × 6 dots, spacing 105 px. **variant-answer** L1: the 8 old cards. L2: 25, then (4,1) → 17. L3: (3,2) → 13. L4: badge **11**.
- **recap** L1 formula over a tilted square; L2 sign-off "Happy tilting!".

## Must not appear early
Any tilted square or the word "tilted" before sol1-tilt L1. The area 8 is spoken at sol1-area L6 as an AREA: show it as a card like the others, no highlight; the count 8 and chip D only from sol1-answer L2.

## Thumb
Hook "Any Area You Like?"; the 5 × 5 dots with one plain 1 × 1 square. No tilted square, no list of areas.
