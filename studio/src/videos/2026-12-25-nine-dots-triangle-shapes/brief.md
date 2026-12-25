# Builder brief: 2026-12-25-nine-dots-triangle-shapes

Question `amc_practice_amc10_counting_template:c5-105` (AMC 10, level 4).
Prompt: The 9 points (x, y) with x and y each in {0, 1, 2} are marked. Two triangles count as the same if they have the same shape and size (one can be moved, turned or flipped onto the other). How many different triangles have all three corners among the marked points?
Choices: (A) 8 (B) 11 (C) 35 (D) 76 (E) 84. Answer **A, 8**. Variant (regular hexagon + center, 7 dots): **4**. `verify.py` asserts every number below.
Core trick: a triangle's shape = its list of three side lengths (its "tag"); count different tags, not placements.
Hook pattern: trap-first (76). Sign-off "You have got this!". Line refs L0, L1… are 0-based within a scene.

## Title + thumb hook pairs
1. **"9 Dots: How Many Different Triangles? | AMC 10 Counting" + "Same or New?"** (chosen)
2. "Flip It, Turn It: Same Triangle? | AMC 10 Counting" + "Count Shapes"
3. "8 or 11? Triangles on 9 Dots | AMC 10 Counting" + "Flip It First"
4. "The Mirror Trap: Triangles on 9 Dots | AMC 10 Counting" + "Same or New?"
5. "It Looks Easy: Triangles on 9 Dots | AMC 10 Counting" + "Spot Them All"
Pair 1 beats the runner-up (2): it states the whole puzzle with its number and object, and the thumb adds the twist the title leaves out.

## Visual language
- **Board, to scale, y up:** dot (x, y) → px (220 + 220x, 700 − 220y). Column px 220, 440, 660; row px 700, 480, 260. Dots r = 13, ink. Right panel from x px 840. Everything above y ≈ 860.
- Triangle: purple `#7b61ff` stroke, light fill. Fixed side under study: thick orange `#f59e0b`. Third dot being tried: green ring. Rejected dot: red ✗ `#ef4343`. Good `#21c45d`. Maths ≥ 48 px.
- **Tag** = pill with three numbers, smallest first, e.g. `1 · 1 · 2`. A side's number sits beside the side's midpoint, outside the triangle. The heading "side length²" stays above every tag list: the numbers are SQUARED lengths, never lengths.
- **Shape shelf** (right panel, sol1 onward): 8 slots, 2 rows of 4, slot width ~250 px. Each new shape lands once as a small true-scale drawing (unit 60 px) with its tag under it. Do not number the slots or draw empty ones: that would give away 8.
- Only one triangle on the board at a time (plus a faint ghost). A corner steps from dot to dot, it never tweens between dots.

Shapes (tag: example corners, number of places on the board):
| tag | corners | places |
|---|---|---|
| 1·1·2 | (0,0) (1,0) (0,1) | 16 |
| 1·2·5 | (0,0) (1,0) (2,1) | 16 |
| 1·4·5 | (0,0) (1,0) (0,2) | 16 |
| 1·5·8 | (0,0) (1,0) (2,2) | 8 |
| 2·2·4 | (0,0) (1,1) (2,0) | 8 |
| 2·5·5 | (1,0) (0,1) (2,2) | 4 |
| 4·4·8 | (0,0) (2,0) (0,2) | 4 |
| 4·5·5 | (0,0) (2,0) (1,2) | 4 |

## Scenes
**intro**: board from frame 0. L0 the small 1·1·2 triangle steps through several places leaving faint outlines; big "76 triangles" on the right, then "answer = 76?". L1 a red "trap" stamp on 76.

**question**: L0 the full question card is already up beside the board. L1 the 9 dots pulse, x and y labels 0, 1, 2 on the axes. L2 "same shape and size: move, turn, flip" marked. L3 "How many different triangles" marked, then the five choices.

**asked**: L0 triangle P = (0,0) (1,0) (2,1) and copy Q = (2,2) (1,2) (0,1) (P turned 180°). A cut-out of Q lifts off, turns, slides onto P: exact match, "= 1 triangle". L1 replace Q by the mirror image M = (2,0) (1,0) (0,1); its cut-out flips over and lands on P; tag line "shapes, not places".

**try1** (pause, hold 5): question card and choices, `<Countdown seconds={5}>`.

**sol1-tag**: board left, distance table on the right (build one row per number).
- L0 two copies of one triangle with matching tick marks on matching sides, "3 sides match → same triangle". L1 heading "side length²".
- L2 segment (0,0)–(1,0): `1² = 1`; then (0,0)–(2,0): `2² = 4`. L3 segment (0,0)–(1,1) with its right-angle legs dashed: `1² + 1² = 2`.
- L4 (0,0)–(2,1): `2² + 1² = 5`; then (0,0)–(2,2): `2² + 2² = 8`. L5 row `1, 2, 4, 5, 8`; then the triangle 1·2·5 with its sides numbered and the pill `1 · 2 · 5` labelled "tag".

**sol1-one**: heading "smallest number: 1".
- L0 heading. L1 orange side (0,0)–(1,0); the other 7 dots get rings; small note "any other outside step looks the same after a turn or flip of the grid".
- L2 third dot (2,0): line, red ✗. L3 (0,1) then (1,1): both 1·1·2 (one shelf entry, "×2" flash "same!"), then (2,1): 1·2·5.
- L4 (0,2) then (1,2): both 1·4·5, "same!"; then (2,2): 1·5·8.
- L5 orange side (1,0)–(1,1). (0,0), (2,0), (0,1), (2,1) → 1·1·2; (0,2), (2,2) → 1·2·5; (1,2) line ✗. Shelf pulses the two old tags. "4 so far".

**sol1-two**: heading "smallest number: 2".
- L0 a one-step pair flashes red ✗. L1 orange side (0,0)–(1,1). The four edge middles are ✗ ("1 step from the middle"), (2,2) is ✗ ("line"). (2,0) and (0,2) work: 2·2·4 to the shelf once.
- L2 orange side (1,0)–(0,1). (0,0), (1,1), (2,0), (0,2) are ✗ ("1 step away"). (2,1), (1,2) → 2·2·4 "same!"; (2,2) → 2·5·5 to the shelf. L3 `4 + 2 = 6`.

**sol1-four**: heading "smallest number: 4".
- L0 middle dot ✗, with its distances 1 and 2 shown to an edge middle and a corner. L1 side (1,0)–(1,2): every other dot flashes ✗ (1 or 2 from one end; the middle dot is on the line).
- L2 orange side (0,0)–(2,0); bottom and middle rows ✗, the far edge y = 2 rings green. L3 (0,2) and (2,2) → 4·4·8 (once), (1,2) → 4·5·5.
- L4 "smallest number 5?": from corner (0,0), the dots at 5 or 8 are (2,1), (1,2), (2,2), which are only 1, 1 and 2 apart; then from (1,0), the dots at 5 are (0,2), (2,2), only 4 apart; the middle dot has none. Red ✗.
- L5 shelf groups bracketed 4, 2, 2: `4 + 2 + 2 = ?`. L6 **8** (`Answer`, chime at the END of the line), choice A green.

**sol2**: clear the shelf; board left, three box columns on the right.
- L0 dashed box around 1·2·5 = (0,0) (1,0) (2,1): a 2 by 1 box. L1 empty boxes 1×1, 2×1, 2×2; a standing 1×2 box turns into the 2×1.
- L2 same triangle: box sides light up as touched; the corner (0,0) touches two sides at once, ringed.
- L3 1×1: 1·1·2, "1". L4 2×1, one after another as spoken: 1·4·5 = (0,0) (2,0) (0,1); 2·2·4 = (0,0) (2,0) (1,1); 1·2·5 = (0,0) (1,0) (2,1); "3".
- L5 (0,0) and (2,2) fixed: (2,0) → 4·4·8, then (1,0) → 1·5·8; the other dots off the diagonal repeat these two.
- L6 (2,2) greyed out. Right side (2,0) or (2,1) with top (0,2) or (1,2): (2,0)+(0,2) → 4·4·8 "same!"; (2,0)+(1,2) and (2,1)+(0,2) → 4·5·5; (2,1)+(1,2) → 2·5·5. "4".
- L7 all eight tags in one row, then `1 + 3 + 4 = 8 ✓`. L8 tip card "Small grid → few boxes".

**traps** (one red card per wrong choice):
- L0 "E 84", `(9 × 8 × 7) ÷ 6 = 84`. L1 the 8 lines draw one group at a time: 3 rows, 3 columns, 2 diagonals; "D 76", `84 − 8 = 76`.
- L2 1·1·2 steps through its places with a ×n counter: 4 small squares × 4 corners = 16. L3 "C 35", lists such as `1 · 1 · 1`, `2 · 4 · 8`, `5 · 5 · 8` scroll by, "35 lists".
- L4 list `1 · 1 · 8`: long segment (0,0)–(2,2) with a unit side at each end, a gap between them.
- L5 "B 11", `8 + 3 = 11`; 1·2·5, 1·4·5, 1·5·8 each beside a mirror image, red ✗ on the mirror copies.

**variant**: regular hexagon + center. Center px (440, 480), R = 230: corners (670,480), (555,281), (325,281), (210,480), (325,679), (555,679). Name them V0…V5 in that order (names are for this brief, not on screen). Card with the full variant question, including "Two triangles are the same if one can be moved, turned or flipped onto the other."
**try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.

**variant-answer**: S green, M orange, L purple; tag pills use the letters S, M, L with a legend "S short, M medium, L long".
- L0 V0–V1 (S), V0–V2 (M), V0–V3 (L). L1 six spokes in S colour (a spoke equals a side), then center V0 V1 → S·S·S.
- L2 center V0 V2 → S·S·M; then center V0 V3 line ✗. L3 V0 V1 V2 → S·S·M, "same!", its cut-out lands on center V0 V2.
- L4 V0 V2 V4 → M·M·M; then V0 V1 V3 → S·M·L. L5 the four different tags in a row, "= ?". L6 **4** + chime at the end of the line.

**recap**: L0 a triangle moves, turns and flips while its tag `1 · 2 · 5` stays put. L1 card "3 side lengths = the tag → count different tags". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Global rules
- 8 as an answer never shows before sol1-four L6, and choice A is not tinted before it. The 8 in tags (from sol1-tag L4) is a squared length: always under the "side length²" heading or inside a tag pill. No shelf count beyond the spoken totals (4, then 6).
- 4 as the variant's answer never shows before variant-answer L6; don't number the tags.
- 16, 35, 84, 11 have no explanation before their trap card. In the intro, 76 is a true count of places, only the "answer = 76" part is stamped.
- Every spoken number is on screen on its line. Captions stay at 2 lines.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"Same or New?"** at 96 px (last word red). Figure: the 3 × 3 dot board (unit ~210 px, big dots) with P = (0,0) (1,0) (2,1) in purple and Q = (2,2) (1,2) (0,1) in orange, light fills, a big "?" beside the board. No side numbers, no tags, no choice row.
