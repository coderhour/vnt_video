# Builder brief: 2026-12-25-whole-area-third-corner

Question `amc_practice_amc10_geometry_template:c1-958` (AMC 10, level 4).
Prompt: Let A = (0,0) and B = (3,5). For how many points C = (x,y) with integers 0 ≤ x ≤ 9 and 0 ≤ y ≤ 9 is ABC a triangle with positive area whose area is a whole number?
Choices: (A) 45 (B) 48 (C) 49 (D) 50 (E) 52. Answer **B, 48**. Variant (B moved to (4,3), same grid): **47**. `verify.py` asserts every number below.
Core trick: area = ½|3y − 5x|; whole exactly when x + y is even (checkerboard, 50 dots), minus the 2 dots on line AB. Taught as a walk: each step right changes the area by 2.5, each step up by 1.5, so every step flips whole ↔ half.
Hook pattern: **surprise** (sides √34, √20, √10 are all irrational, yet the area is exactly 7). Line refs L0, L1… are 0-based within a scene.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Title + thumb hook pairs
1. **"100 Dots, 1 Missing Corner | AMC 10 Triangle Area" + "Think It's 50?"** (chosen)
2. "Is It Half of the Dots? Nope! | AMC 10 Triangle Area" + "Think It's 50?"
3. "Messy Sides, Area Exactly 7 | AMC 10 Geometry" + "Whole or Half?"
4. "One Step Flips the Area | AMC 10 Triangle Area" + "2½ or 5?"
5. "Which Dots Make It Whole? | AMC 10 Geometry" + "Not 50!"
Pair 1 beats the runner-up (2): the title states the puzzle and leaves the trap to the thumb, instead of both saying "not half".

## Global rules
- Never colour any dot by whole/half, and never show a checkerboard, before `sol1-count` L0. All dots are one grey before that (the walked dots in `sol1-walk` may carry their own number tags).
- Never show "50" before `sol1-count` L1, or highlight a choice before `sol1-count` L7. "48" appears only in the choice row before L7. Exception to both: the plain, unmarked choice row.
- Never show the formula |5x − 3y| before `sol2` L2. No stripes or "47" before `variant-answer` L3 / L6.
- Intro: "area = 7" is spoken, so show it. No other area until `asked`.
- C moves dot to dot in steps, never resting between dots. Never tween an area readout through in-between values: it jumps on landing.
- x and y scales are equal everywhere (areas must look right); y up.
- Half values on screen: 2.5 or 2½, one style through the whole video (use 2½). Maths ≥ 48 px, `\dfrac`. Stage above y ≈ 860. Pause cards: `<Countdown seconds={5}>`.

## Visual language and coordinates
- **Grid** P(x, y) → px (170 + 72x, 780 − 72y). x px 170…818, y px 780 (y = 0) … 132 (y = 9). Dots r = 10. Tick labels 0…9, 48 px: under the bottom row (centre y px 832) and left of the first column (centre x px 105). Right panel from x px 930 to 1880.
- A = px (170, 780), B = (386, 420), purple `#7b61ff` with letter labels (A below-left inside the tick gap or as a tag beside the dot, B up-left). C = orange `#f59e0b`. Side AB = thick purple. Triangle fill light orange.
- Line AB extended = dashed purple from A to the top edge of the plot: it leaves the grid between x = 5 and x = 6, passing (5.4, 9) = px (559, 132).
- **Hook triangle T**: C = (4, 2) = px (458, 636). Sides √34 = 5.830…, √10 = 3.162… (BC), √20 = 4.472… (AC). The angle at C is about 98°: never add a right-angle mark or call it right.
- Whole-area dot = `#21c45d`; half-area dot = light grey; flat dot = `#ef4343` ✗.
- Never draw height lines from C that look horizontal/vertical unless they are: the two single-step triangles below are the only ones with a base along a grid line.

## Scenes
**intro** (figure from frame 0): grid, A, B, T filled. L0 side tags 5.830…, 3.162…, 4.472… appear, then "area = 7" pops on "seven". L1 side tags and area leave; C hops (4,2) → (6,3) → (2,7) with the tag "area = ?". No values.

**question**: grid left, full question card + choice row right, all up from L0. L0 name line, no wordmark. L1 A, B pulse with (0, 0), (3, 5). L2 sweep "0 ≤ x ≤ 9 and 0 ≤ y ≤ 9"; all dots pulse once. L3 sweep "positive area" and "whole number". L4 choices light plainly in turn.

**asked**: L0 column ticks, then row ticks, sweep; panel `10 × 10 = 100 dots`. L1 two cards: `area 3½ ✗`, `area 0 ✗` (cards only; don't point at a dot).

**try1** (pause, hold 5): question card, choices, grid, countdown.

**sol1-steps**:
- L0 C as a walking token beside the grid. L1 C lands on A, `area = 0`.
- L2 C steps to (1, 0). Triangle (0,0), (1,0), (3,5): base on the bottom row tagged 1; height = dashed vertical from B down to (3, 0), tagged 5 (it falls outside the triangle: extend the base with a thin dotted line to (3, 0), right-angle mark at (3, 0)). L3 `½ × 1 × 5 = 2½`.
- L4 AB pulses as the fixed base. C at (1,0), (2,0), (3,0) with a short perpendicular from each to the extended AB line (feet at (9/34, 15/34) × 1, 2, 3; all on segment AB): lengths 1×, 2×, 3× the first. Tag each new piece "+ same height" and `+2½`.
- L5 back to A, step to (0, 1). Triangle (0,0), (0,1), (3,5): base on the left column tagged 1; height = horizontal from B to (0, 5), tagged 3, base extended with a dotted line up to (0, 5). `½ × 1 × 3 = 1½`.
- L6 two summary chips, kept on screen to the end of sol1: `→ step: 2½`, `↑ step: 1½`.

**sol1-walk**:
- L0 C walks (1,0), (2,0), (3,0), (4,0), each dot left with its tag 2½, 5, 7½, 10 as spoken; triangle redraws at each landing. L1 (4,1), (4,2): 8½, 7, with arrow "toward AB".
- L2 the row `0 | 2½ | 5 | 7½ | 10 | 8½ | 7` in the panel, words half / whole alternate under it (0 = whole, unlit until L5). L3 `whole ± (… + ½) → half`, `half ± (… + ½) → whole`.
- L4 clear; dot (1, 3) on the other side of AB: C goes up (0,1), (0,2), (0,3), then right (1,3), tags 1½, 3, 4½, 2. Small note "→ now pulls back 2½". (Right-first below AB and up-first above AB mean a walk never crosses AB.)
- L5 `start: 0 (whole)`, `even number of steps → whole`; count 6 steps on the first walk, 4 on this one.

**sol1-count**:
- L0 the 50 dots with x + y even turn green in diagonal waves from A. L1 one row boxed, `5 green`, then `10 × 5 = 50`. L2 choice D pulses with "?", not marked right or wrong.
- L3 a flat triangle on AB (C hops onto B), `area = 0`. L4 dashed line AB extended; `y = 5/3 · x`; `x = 0, 3, 6, …`. L5 ring A, ring B, then a ghost dot at (6, 10), px (602, 60), above the grid's top edge with ✗ "off the grid".
- L6 red ✗ on A and B; `50 − 2 = ?`. L7 **48** (`Answer`, chime at the END of the line), choice B green.

**sol2** (small grid left, rows on the right, one idea per row):
- L0 title "odd and even". L1 `→ 2½ × 2 = 5`, `↑ 1½ × 2 = 3`. L2 opposite arrows `5x` and `3y`, then `2 × area = gap between 5x and 3y`, i.e. `|5x − 3y|`.
- L3 dot (4,2): `5 × 4 = 20`, `3 × 2 = 6`, `20 − 6 = 14`. L4 `14 ÷ 2 = 7 ✓` with the small T from the hook.
- L5 `even − even = even`, `odd − odd = even`. L6 `5x ~ x`, `3y ~ y` as odd/even tags; `x, y both even or both odd`.
- L7 evens 0 2 4 6 8 × evens → `25` in one green; odds 1 3 5 7 9 × odds → `25` in a second green; `25 + 25 = 50`. L8 A: `0 − 0 = 0`, B: `15 − 15 = 0`; `50 − 2 = 48`, chime at the end.
- L9 pill: "big grid → odd and even".

**traps** (one card at a time, small checkerboard left):
- L0 D: `50`, A and B ringed red "area 0". L1 C: `50 − 1 = 49`, A ✗, B ringed "forgot me!". L2 E: `50 + 2 = 52`, the + in red. L3 A: `90 ÷ 2 = 45`, column x = 0 greyed out, B ringed red "still flat".

**variant**: same grid, B at (4, 3) = px (458, 564), dots all grey. Card: "A = (0, 0), B = (4, 3). For how many points C = (x, y) with integers 0 ≤ x ≤ 9 and 0 ≤ y ≤ 9 is ABC a triangle with positive area whose area is a whole number?" up from L0.

**try2** (pause, hold 5): card and grid visible, countdown.

**variant-answer**:
- L0 triangle (0,0), (1,0), (4,3): base 1, height 3 (dashed from B to (4, 0)); `½ × 1 × 3 = 1½  flips`. L1 triangle (0,0), (0,1), (4,3): base 1, height 4 (dashed from B to (0, 3)); `½ × 1 × 4 = 2  no flip`.
- L2 columns x = 0, 2, 4, 6, 8 get brackets, dots still grey. L3 those columns turn green as stripes, `5 × 10 = 50`. L4 line AB extended; rings on A, B, then arrows "4 right, 3 up" from B to (8, 6) = px (746, 348).
- L5 red ✗ on the three, `50 − 3 = ?`. L6 **47** (`Answer`, chime at the END).

**recap**: L0 the main grid, C takes one step, area tag jumps 5 → 7½ (from (2,0) to (3,0)). L1 checkerboard with A and B crossed out. L2 `SignOff`.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think It's **50**?" (96 px, "50" in red). Figure right, big: a crop of the grid (x 0…5, y 0…5), large dots all one grey, side AB thick purple with A and B, T's other two sides dashed orange to C = (4, 2) with a "?" on C. No checkerboard, no 48, no choices.
