# Build brief: 2026-12-24-twelve-dot-squares
AMC 8-style, `amc_practice_amc8_geometry_template:c1-903` (Level 4). Answer **10** (choice D, index 3). Variant (3 rows of 5 dots) **14**.
Real parent: `2026-10-29-dot-grid-squares` (TWIN: 4 rows of 5 dots, answer 30), NOT the listed `2026-11-16-tilted-rectangles-grid` (rectangles).
Closest scenes: `2026-12-24-twenty-dot-squares` and `2026-12-24-five-by-five-dot-squares` (same scene ids; `Slide`, `boxSquare`, `BigBox`, `Row` from `lib/grid.tsx`).
Lines are 0-based per scene, as in `at(scene, i)`.

Prompt (verbatim): "A grid has 3 rows of 4 dots, equally spaced. How many squares have all four corners at these dots? (The squares may be tilted.)"
Choices, in order: A 6, B 8, C 9, D 10, E 12.

## The maths
Coordinates (column, row), row 0 at the TOP; `boxSquare(bx, by, k, a)`, a = 0 is the box itself.
- 1×1 boxes: 3 across × 2 down = 6, one square each. 2×2 boxes: at (0,0) and (1,0), two squares each: the box and the diamond (a = 1). Total 6 + 4 = 10: 8 upright, 2 tilted.
- Diamonds: (1,0) (2,1) (1,2) (0,1) and (2,0) (3,1) (2,2) (1,1).
- Variant, 3 rows × 5: 4 × 2 = 8 small boxes, 3 × 1 = 3 bigger ones, 8 + 6 = 14.

## Scenes
- **intro** (new line): the 3 × 4 dots, big, from frame 0; "?" beside them. No square drawn.
- **question**: L0 name clip. L1 prompt card, "3 rows", "4 dots". L2 highlight "(The squares may be tilted.)", nothing drawn on the dots. L3 choice chips.
- **asked**: L0 rings on four dots, then a 1×1 square at (0,1). L1 checks "none missed", "none twice".
- **try1**: pause, Countdown 5 s, grid and prompt.
- **upright**: L0 pill "Upright squares". L1 brackets "3 across", "2 down". L2 six tiles one by one, `3 × 2 = 6`. L3 the 2×2 at (0,0), then (1,0), `2`. L4 a 3×3 outline sticking out below, red, "2 units tall". L5 `6 + 2 = 8`.
- **tilted**: L0 "Upright 8". L1 left diamond, brackets "1" across, "1" down. L2 its dashed 2×2 box, corners at the middles of the sides. L3 left box + diamond, then right box + diamond, one at a time, `2`.
  L4 a dashed 3×3 box that doesn't fit, red. L5 `8 + 2` with no result. L6 `= 10`, Answer "10 D", chime.
- **boxtrick**: L0 pill "The box trick". L1 a 1×1 square and a diamond, each in its box. L2 1×1 box = 1 square. L3 2×2 box: the box, then the diamond, `2`. L4 `6 × 1 = 6`. L5 `2 × 2 = 4`. L6 `6 + 4 = 10`. L7 nothing new.
- **traps**, cards in choice order: A 6 (six small tiles); B 8 (upright only); C 9 (left diamond found, right one greyed); E 12 (L3 `8 + 2 + 2`; L4 the diamond flips in a mirror and lands on itself, "same 4 dots").
- **variant**, **try2**: 3 rows of 5 dots. Label "15 dots".
- **variant-answer**: L0 `4 × 2 = 8`; L1 `3 × 2 = 6`, the box steps through 3 spots with its diamond; L2 3×3 outline sticking out, red; L3 `8 + 6` with no result; L4 `= 14`, badge "14", chime.
- **recap**: L0 the two box types; L1 "Never forget the tilted ones!"; L2 `<SignOff text="Bye for now!" />`.

## Traps
A 6: smallest upright only. B 8: upright only. C 9: one tilted square missed. E 12: each tilted square counted twice.

## Not on screen before
- 10 as a count: tilted L6 (its chip is fine). A tilted square on the grid: tilted L1. 14, or any square on the variant grid: variant-answer.
- No smooth turning or sliding: squares jump from dot to dot, because an in-between square does not count.

## Thumb
Chip "AMC 8 Practice", hook **"Spot every one"**. Figure: the plain 3 × 4 dots with one green 1×1 square at (0,0). No tilted square, no number.
