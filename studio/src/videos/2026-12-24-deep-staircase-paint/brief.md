# Build brief: 2026-12-24-deep-staircase-paint

Question `amc_practice_amc8_counting_template:c1-774` (level 5). Answer **8** (choice C, index 2). Variant (columns 5, 4, 3, 2, 1, two deep) answer **12**.
Parent: `2026-11-29-painted-cube-staircase` (TWIN: columns 1, 2, 3, 4 and THREE deep there). `narration.json` and `verify.py` are the contract.
Line numbers are 1-based within a scene (`at()` is 0-based). Copy the parent's helpers from its Composition.tsx, change the data; numbers ≥ 48 px, stage above y ≈ 860.

Prompt (verbatim): "The staircase shown is made of \(20\) unit cubes. Its columns are \(4\), \(3\), \(2\) and \(1\) cubes tall, and it is \(2\) cubes deep.
The whole outside, including the bottom, is painted. Then the cubes are pulled apart. How many of the unit cubes have exactly two painted faces?"
Choices: A 4, B 6, C 8, D 10, E 12.

## Big changes from the parent
- **Mirror image: the tall column is on the LEFT**, the stairs go DOWN to the right (like the bank figure). Every left/right in the parent flips.
- **Two slices only, front and back. There is no middle slice**: remove every "middle" label, tally and style; `depth = 2`, `H4 = [4, 3, 2, 1]`.
- 3-D figure: the parent's projection hides the right-hand risers of this staircase. Easiest: keep the parent's `Stair` with heights [1, 2, 3, 4], depth 2, and
  mirror the whole SVG with `scaleX(-1)` (no text inside it; mirror colour callbacks too: x → 3 − x). Then depth recedes up-RIGHT and the front profile, all steps
  and the right risers show; the painted left wall, back and bottom are hidden (show the bottom rim in violet, tag "bottom: painted too").
- `SideMap` takes heights [4, 3, 2, 1] directly (not mirrored, it has numbers). "Left / right / top / bottom" in the voice = screen directions on this map.
- Column labels left → right 4, 3, 2, 1; depth bracket "2". Colours as in the parent: paint violet, two-face cubes green, red on trap cards only.
- Figure is counted, not measured: equal cubes drawn true; no length labels.

Open sides, (column, row from the bottom), both 1-based: (1,4)=3; (1,3)=1; (1,2)=1; (1,1)=2; (2,3)=2; (2,2)=0; (2,1)=1; (3,2)=2; (3,1)=1; (4,1)=3.
Two-face cubes: map squares with **1** (not the 2s, as in the parent's middle slice), i.e. (1,3), (1,2), (2,1), (3,1) in BOTH slices.

## Not on screen too early
- Before the pause: no slices, no side-view map, no per-cube counts, no colouring by paint count.
- 8 as a result or ✓ on C: not before sol1-total L2. "4 + 4" lands on L1 (no "= 8"). Variant's 12, "6 each": not before variant-answer L5 / L6.

## Scenes
- **intro** (1): parent Intro. Grey staircase at frame 0, paint washes over on "Paint", a few cubes drift apart on "pull it apart" and settle back, tag "2 painted faces?".
- **question** (4): parent Question. Prompt card + five choices from L1. L2 column labels 4, 3, 2, 1. L3 depth bracket 2, bottom rim flashes. L4 mark "exactly two", then the chips pulse as read.
- **asked** (3): parent Asked. L1 `4 + 3 + 2 + 1 = 10`, `10 × 2 = 20 cubes`. L2 NEW: two cube icons slide together, seam marked "glued". L3 the parent's glued / open cube icon.
- **try1**: parent Pause.
- **sol1-slices** (2): parent Slices, two slices pull apart along the depth; labels "front", "back", "10 cubes" each, "twins".
- **sol1-front** (10): parent Outer L1 inset, then parent Middle's map walk, front slice highlighted.
  L1 inset cube: back face grey "glued", front violet "open". L2 `1 + 1 = 2` ("front + one more"). L3 empty map + legend "thick violet edge = open".
  L4 (1,4) → 3. L5 (1,3), (1,2) → 1 each. L6 (1,1) → 2. L7 (2,3) → 2, (2,2) → 0. L8 (2,1) → 1. L9 (3,2) → 2, (3,1) → 1. L10 (4,1) → 3.
  Do NOT turn the 2-squares green here (the parent does).
- **sol1-ones** (3): parent Outer L3–L5. L1 the four 1-squares glow. L2 they turn green, "+1 → 2" each; same cubes green on the front slice; tally "front: 4".
  L3 back slice's four turn green, "back: 4".
- **sol1-total** (2): parent Total. L1 `4 + 4`. L2 `= 8`, C chip ✓, chime at line END.
- **sol2** (6): parent Sol2. L1 `6 − 2 = 4 glued`. L2 two-cube icon, "1 glued". L3 `1 + 3 = 4`. L4 neighbour counts (4 − open sides): (1,4)=1, (1,3)=3, (1,2)=3, (1,1)=2,
  (2,3)=2, (2,2)=4, (2,1)=3, (3,2)=2, (3,1)=3, (4,1)=1; circle the four 3s. L5 `4 + 4 = 8`. L6 when-to-use pill.
- **traps** (6), one card per wrong choice:
  - L1–L2 A 4: only the tall column's middle cubes green, `2 + 2 = 4`; L2 the bottom cubes of columns 2 and 3 light up, "missed!".
  - L3 B 6: bottom rim goes grey, counter 6 (three per slice: the lowest three of the tall column); rim turns violet again.
  - L4–L5 D 10: `8 + 2 = 10`, bottom cube of the tall column "2?" in red; L5 its left, bottom, front edges thick, "3, not 2".
  - L6 E 12: `3 × 4 = 12`, a ghost third slice in red, "only 2 deep".
- **variant** (2): parent Variant with heights 5, 4, 3, 2, 1 (mirrored figure), depth 2. No choices, no counts.
- **try2**: parent Pause2.
- **variant-answer** (6): map of 15 squares. L1 "1 open side" goal chip. L2 column 1 rows 2–4 → 1, green. L3 row 1 columns 2–4 → 1, green. L4 the other squares: corner 2,
  step cubes 2 (ends 3), inside 0, all dim. L5 `2 × 6`. L6 `= 12` badge, chime at line END.
- **recap** (3): parent Recap cards; L2 card "Two deep: every cube gets +1 (front or back)". L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy painting!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Count the Paint?"** (last word red). Figure: this mirrored, two-deep staircase in violet with one cube lifted out and a "?" on it.
Take the lifted cube from the TOP of the second column. Show no face count, no green cubes, no slices, no choice numbers.

## Built (Composition.tsx)
- The 3-D figure is drawn directly with depth up and to the right (no CSS mirror); callbacks use verify.py's x (0 = tall column).
- Trap cards A, B, D use small side-view maps; E shows a red ghost third slice.
