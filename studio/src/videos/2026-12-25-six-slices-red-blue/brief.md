# Builder brief: 2026-12-25-six-slices-red-blue

Question `amc_practice_amc10_counting_template:c1-643` (AMC 10, level 4, counting, bank figure: hexagon with its center joined to the six corners).
"The regular hexagon shown is cut into six triangles. Each triangle is colored red or blue. Two colorings count as the same if one can be turned to match the other. (Flipping over is not allowed.) How many different colorings are there?"
Choices A 10 / B 11 / C 13 / **D 14** (correct_index 3) / E 64.
Core trick: group 64 looks by turning; sort by number of reds, or average the fixed counts over the six turns.
Contract: `narration.json` (lines counted by verify.py) + `verify.py` (asserts every number and every drawn look). Variant: pentagon, five slices → **8**.
Hook pattern: **surprise** (assigned; true: at least 50 of the 64 colorings repeat another one). Sign-off: `SignOff text="Keep that pencil moving!"`.
Nearest siblings (different problems): `2026-12-24-four-shaded-tile-turns` (3×3 tile, same tick table: reuse its table code), `2026-12-15-hexagon-bead-bracelet` (3 colors, neighbors differ, flips allowed).

## Packaging
Title (56 chars): **64 Red-Blue Hexagons: Most Are Repeats | AMC 10 Counting**. **Thumb hook: "Just Turned?"** (no word shared with the title).
Pairs considered: (1, chosen) "64 Red-Blue Hexagons: Most Are Repeats" / "Just Turned?"; (2) "Color 6 Slices Red or Blue: It's Not 64!" / "Same Hexagon?"; (3) "64 ÷ 6 Isn't Whole. Now What?" / "Can't Divide!"; (4) "Two Hexagons That No Turn Can Match" / "Mirror Twins?"; (5) "Spin the Hexagon: How Many Are Left?" / "Count It Once!".
(1) beats (2): it opens a curiosity gap with the problem's own number, and "It's Not N!" is already used by both nearest siblings.
Query test: "hexagon coloring red blue rotation", "AMC 10 counting colorings", "Burnside lemma hexagon": covered by title + first description lines.
Thumb (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice"; lines "Just", "Turned?" at 96 px ("Turned?" red #ef4343). Figure in the 660×660 right area: hexagon {1,2,4} (radius 165) upper left, its one-step turn {2,3,5} (radius 165) lower right, a thick orange clockwise curved arrow between them. No numbers, no choices.

## Figure (one shared `Hex` component: `n` slices, set of red slices, center, radius, turn angle)
- Same orientation as the bank figure: flat top and bottom. Corners at screen angles 0°, 60°, … (y down): (cx + R cos θ, cy + R sin θ).
- Slices are numbered 1–6 CLOCKWISE from the top: 1 top, 2 upper right, 3 lower right, 4 bottom, 5 lower left, 6 upper left. Slice i is centered at screen angle −90° + 60°(i − 1). A look = the set of red slices. Numbers are for this brief only; don't print them.
- Red slice #ef4343, blue slice #3b82f6, uncolored = white; dark 4 px lines. Here red is a figure color, so mark traps by a card header "Trap" and a ✗, not by red alone. Give red slices a small white dot at the centroid so the two colors also differ without color vision.
- Big hexagon: center (480, 460), R 240 → x 240–720, y 252–668. Medium R 100, mini R 52. Right panel: x 900–1860, y 110–830.
- Turns: always clockwise, a rigid rotation of the whole hexagon by 60° per step (slice i → i + 1, 6 → 1). Never cross-fade colors to show a turn. **Turn marker:** a small orange dot just outside the middle of the top side (480, 222), turning with the hexagon, so a turn is visible even when the look doesn't change. First use (asked line 0): tag "the dot tracks the turn, it is not part of the look".
- Pentagon (variant): one corner up, corners at −90° + 72°k; slices 1–5 clockwise starting right of the top corner (slice i centered at −54° + 72°(i − 1)); turns are 72° steps.

## The designs (one drawn look each, all checked)
| reds | looks |
|---|---|
| 0 | {} |
| 1 | {1} |
| 2 | {1,2}, {1,3}, {1,4} (0, 1, 2 blue slices passed) |
| 3 | {1,2,3}; {1,3,5}; twins T1 = {1,2,4} and T2 = {1,2,5} |
| 4 | {3,4,5,6}, {2,4,5,6}, {2,3,5,6} = the color swaps of the 2-red row, in order |
| 5 | {2,3,4,5,6} |
| 6 | all red |

## Scenes (line indices 0-based)
- **intro** (0–1): line 0: big hexagon with its six cuts from frame 0; slices get colored one by one into T1; on "sixty-four", a dim 8×8 wall of mini hexagons (all 64 looks, R ≈ 38, about 110 px apart across and 78 px down) fills the right panel with "64 colorings". Line 1: the big hexagon turns one step; the looks in the wall that are turns of {1,2,4} (6 of them) light up together with "repeats!". Don't thin the wall to its distinct designs and don't count what is left.
- **question** (0–4): full bank wording on a card at the right from line 0, hexagon at the left. Line 0: underline "cut into six triangles", "red or blue". Line 1: {1,2,4} turns one step to {2,3,5}; highlight "turned to match". Line 2: highlight "Flipping over is not allowed" with a small crossed-out flip icon, then the goal. Line 3: choices A 10, B 11, C 13, D 14, E 64, one row, neutral, each on its word. Line 4 = shared name line.
- **asked** (0–1): line 0: chips "look = what you see right now", "design = a look with all its turns". Line 1: six medium looks of {1,2}: {1,2} → {2,3} → {3,4} → {4,5} → {5,6} → {1,6}, turn arrows between, a bracket "6 looks = 1 design"; goal chip "How many designs?".
- **try1**: `<Countdown seconds={5}>`, question card visible.
- **sol1-small** (0–3): line 0: {1,2,4} turns, tag "3 red slices, still 3 red slices". Line 1: build a table that stays through sol1-total: seven columns headed 0 1 2 3 4 5 6 ("red slices"), a slot for mini looks, and a bottom row "designs" (empty). Line 2: {} drops into column 0, bottom row 1. Line 3: big hexagon with one red at slice 3 turns until it is at the top (4 steps clockwise); {1} drops in column 1, bottom row 1.
- **sol1-two** (0–1): line 0: big {1,3}: orange walk arrow from slice 1 to slice 3 the short way; tag "short way around". Line 1: {1,2}, {1,3}, {1,4} appear on "zero", "one", "two", passed blue slices glowing, labels 0, 1, 2; for {1,4} show that both ways pass 2. They drop into column 2; bottom row 3.
- **sol1-three** (0–4): line 0: {1,2,3} → column 3. Line 1: {1,3,5} → column 3. Line 2: big hexagon with the pair {1,2} red, slices 3 and 6 marked with a grey ✗ "would touch", slices 4 and 5 pulsing "2 spots"; then T1 (4 red) and T2 (5 red) as two medium hexagons side by side. Line 3: T1's pair gets a bracket; a ghost of T1 turns one full round over T2, stepping: only zero steps puts the pair on the pair, and there slice 4 ≠ slice 5 (✗). Line 4: dashed mirror line between T1 and T2 with "mirror twins" (draw T2 as the left-right mirror of T1 by turning both the same amount: T1 rotated −30° and T2 rotated −30°, so the pair sits symmetric about the vertical), both get a ✓; then both drop into column 3; bottom row 4.
- **sol1-rest** (0–1): line 0: the three 2-red minis copy over to column 4 and swap red ↔ blue in place (this is a color swap, labeled "swap the colors", not a turn); bottom row 3. Line 1: columns 5 and 6 fill from columns 1 and 0 the same way; bottom row 1, 1.
- **sol1-total** (0–1): line 0: bottom row numbers light one by one: 1 + 1 + 3 + 4 + 3 + 1 + 1 = 14 (14 lands on the word). Line 1: Answer badge, choice D green #21c45d, chime at the END.
- **sol2-divide** (0–2): line 0: six slices each with a "×2" tag, 2·2·2·2·2·2 = 2^6 = 64, chip "64 looks". Line 1: "64 ÷ 6 = ?" then "not a whole number" (don't show the decimal, 10 or 11 here; they belong to the traps scene). Line 2: {1,3,5} turns: one step → {2,4,6}, two steps → back; bracket "only 2 looks".
- **sol2-ticks** (0–6): line 0: one look with an empty tick box, the rule card "tick = a turn that leaves this look unchanged". Line 1: six column headers 0 1 2 3 4 5 ("steps"), column 0 tagged "stay put". Line 2: block of the six {1,2} looks, a tick only in column 0 for each, "6 × 1 = 6". Line 3: block {1,4}, {2,5}, {3,6}, ticks in columns 0 and 3, "3 × 2 = 6". Line 4: block {1,3,5}, {2,4,6}, ticks in columns 0, 2, 4, "2 × 3 = 6"; then all red, ticks in all six columns, "1 × 6 = 6". Line 5: four strips of six slices split into repeating blocks of 1, 2, 3 and 6; a block of 4 leaves a gap (✗), so does 5. Line 6: big rule card "every design = exactly 6 ticks". Swap blocks one at a time; row height ≤ 90.
- **sol2-count** (0–6): totals table with six columns (steps 0–5) under one big hexagon with link arrows. Line 0: 64. Line 1: arrows 1→2→3→4→5→6→1 in one color ("1 loop"), minis all red + all blue, 2. Line 2: arrows 1→3→5→1 (orange) and 2→4→6→2 (green-teal) "2 loops", 2 × 2 = 4, minis {}, {1,3,5}, {2,4,6}, all. Line 3: double arrows 1–4, 2–5, 3–6, "3 pairs", 2 × 2 × 2 = 8. Line 4: icons "4 steps ↻ = 2 steps ↺", then 4; "5 steps ↻ = 1 step ↺", then 2. Line 5: 64 + 2 + 4 + 8 + 4 + 2 = 84, then 84 ÷ 6 = 14, chime at END. Line 6: tip card "Too many designs to list? Count ticks."; small grey note "This is called Burnside's lemma".
- **traps** (0–3), one card at a time: line 0, E 64: the six {1,2} looks with "1 design, counted 6 times". Line 1: 64 ÷ 6 with 60 ÷ 6 = 10 and 66 ÷ 6 = 11 on either side of it on a number line; arrow down "A: 10 (round down)", arrow up "B: 11 (round up)". Line 2: {1,3,5} with "2 looks", {1,4} with "3 looks", all red with "1 look". Line 3, C 13: T1 and T2 merge across the dashed mirror line, "14 − 1 = 13"; tag "flips are NOT allowed here".
- **variant** (0–1): pentagon with five cuts, example look {1,2}; card "A regular pentagon is cut into five triangles, each colored red or blue. Turns count as the same. Flips are not allowed. How many different colorings?"
- **try2**: `<Countdown seconds={5}>`, variant card visible, no numbers.
- **variant-sol** (0–5): five-column totals table (steps 0–4). Line 0: 2^5 = 32. Line 1: step-2 arrows 1→3→5→2→4→1 as the example ("1 loop"), minis all red + all blue; 2 lands in the four other columns. Line 2: 4 × 2 = 8, 32 + 8 = 40. Line 3: left block: five looks of {1,2} with one tick each (5 × 1 = 5); right block: all red with five ticks (1 × 5 = 5). Line 4: 40 ÷ 5 = 8, chime at END. Line 5: minis by reds: {} | {1} | {1,2}, {1,3} | {3,4,5}, {2,4,5} | {2,3,4,5} | all; 1 + 1 + 2 + 2 + 1 + 1 = 8.
- **recap** (0–2): line 0: "(64 + 2 + 4 + 8 + 4 + 2) ÷ 6" with the plus terms labeled "unchanged looks" and 6 labeled "turns". Line 1: the "stay put" 64 glows. Line 2: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Global rules
- Before sol1-total line 0, 14 appears only in the neutral choices row; no highlight on D before sol1-total line 1; no running total of designs before that.
- 13 (as a count) only in the choices row and traps line 3; 10 and 11 (except the choices row) only from traps line 1.
- 84 not before sol2-count line 5. 8 as the variant answer, 32 and 40 not before variant-sol; 8 designs only on line 4.
- "Look" and "design" exactly as defined in `asked`; never label 64 "designs".
- Mirrored looks appear side by side only in sol1-three lines 2–4 and traps line 3 (they may of course sit in the intro wall and the table).
- Every number the voice says is on screen at that moment. Maths ≥ 48 px. Stage above y ≈ 860.
- Chapters: The question / Solution 1: sort by reds / Solution 2: count the ticks / Common traps / Your turn: a pentagon / Recap. Put their times at the CHAPTERS line in meta.json.
