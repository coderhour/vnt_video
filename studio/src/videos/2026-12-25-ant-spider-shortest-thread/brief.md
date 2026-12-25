# Builder brief: 2026-12-25-ant-spider-shortest-thread

Question: `amc_practice_amc10_geometry_template:c2-024` (AMC 10, level 4)
Prompt: Cube \(ABCDEFGH\) has edge length \(6\). Face \(ABCD\) is the bottom and face \(EFGH\) is the top, and \(E\), \(F\), \(G\), \(H\) are directly above \(A\), \(B\), \(C\), \(D\). Let \(d\) be the shortest distance between a point on line \(AC\) and a point on line \(BG\). What is \(d^2\)?
Choices: A 8, B 9, **C 12 (correct, index 2)**, D 18, E 36. Variant (edge 9, lines AC and DE) → **27**.
Core trick: the thread's three gaps (right, forward, up) always add to 6, so equal gaps 2, 2, 2 are best. Second way: distance from B to the plane ACH, which is parallel to BG (skew lines), by pyramid volume.
Related, not duplicate: `2026-12-25-diagonals-that-never-meet` (space diagonal AG and BD, which are perpendicular; solved on one flat wall).

App-first (`"mp4": "pending"`): build Composition + Thumb, check stills, do NOT render video.mp4. Replace "CHAPTERS" in meta.json with the tts.py chapter lines.
`verify.py` asserts every number; `--figs` prints the coordinates below. 60 lines; line numbers are 0-based within a scene (L0 = first line).
Hook pattern: **real-world setup** (assigned). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Captions with letters and roots are overridden in `narration.json` `"captions"`; if a line is reworded for TTS, move its key too.

## Packaging
Title: "An Ant, a Spider, a Cube: How Close? | AMC 10 Geometry". Thumb hook: **"Shortest Thread?"**
Pairs considered (title hook / thumb hook):
1. An Ant, a Spider, a Cube: How Close? / Shortest Thread? (chosen)
2. Two Cube Diagonals That Never Touch / How Near?
3. The Ant and Spider Thread Puzzle / How Close?
4. 9 or 12? The Closest Two Cube Lines Get / Ant vs Spider
5. Can You Find the Shortest Thread? / Floor to Wall
1 beats 2: it tells the story and asks the question at once, and 2 is close to a sibling's title. 4 narrows the answer to two values.
Query test: "shortest distance between skew lines in a cube", "distance between face diagonals of a cube", "AMC 10 geometry cube problem": covered by the title and the first description lines.

## Global rules
- 12 as a result: not before `sol1-equal` L1 (outside the choices row). C highlighted and called the answer: only at `sol1-answer` L1, chime at the END of that line.
- The best thread (ant at 4, spider at 2) is not drawn before `sol1-answer` L0. In intro and asked, the thread is only a wavy dashed line with "?", from about (1.5, 1.5, 0) to (6, 4.5, 4.5).
- No gaps, x or y before `sol1-spot`; no line AH, sheet or pyramid before Solution 2. Thumb: none of these.
- Variant: no 27 and no 3, 3, 3 before their lines; no choices row.
- **On screen the two diagonals seem to cross** (near (665, 671) in the cube view), but they don't meet. BG is in front: draw it over AC with a white halo about 14 px wide so AC visibly passes behind. Never put a dot at that spot.
- Small d is always lowercase italic `d`; corner D is an upright capital.
- Slanted view: right angles and depth lengths are not true to scale. Always label the gaps, and draw right-angle marks there as projected parallelograms.
- Colours: ant and AC green `#0cc281`; spider and BG purple `#7b61ff`; thread amber `#f5a524`; gaps right blue `#3b82f6`, forward teal `#14b8a6`, up pink `#ec4899`; sheet light amber (opacity about 0.25). Red `#ef4343` only for traps.
- Maths ≥ 48 px, `\dfrac`, stage above y ≈ 860, right-hand rows x 960–1860. Ant and spider are small simple icons (round body, legs), about 44 px, no faces needed.

## Figures (screen px, y down; compute from the formulas)
Space: x right, y back, z up. A(0,0,0) B(6,0,0) C(6,6,0) D(0,6,0), E F G H above them.
**Cube** (same view as the bank's SVG): `S(x,y,z) = (150 + 80(x + 0.393y), 790 − 80(z + 0.321y))` (55/140 and 45/140).
A(150,790) B(630,790) C(819,636) D(339,636) E(150,310) F(630,310) G(819,156) H(339,156). Hidden edges AD, DC, DH dashed.
Example: ant (3,3,0) → (484,713); corner (6,3,0) → (724,713); corner (6,2,0) → (693,739); spider (6,2,2) → (693,579).
Best: ant P (4,4,0) → (596,687); corner (6,4,0) → (756,687); corner (6,2,0) → (693,739); spider Q (6,2,2) → (693,579). The spider's spot is the same in both; only the ant moves. Don't write the letters P and Q.
**Floor from above** (inset, true size, 55 px per unit, back is UP): `T(x,y) = (1100 + 55x, 800 − 55y)`: A(1100,800) B(1430,800) C(1430,470) D(1100,470); example ant (1265,635), corner (1430,635), spider's floor spot (1430,690).
**Looking straight at the sheet** (true size, seen from B's side): A(180,660) C(774,660) H(477,146) = equilateral triangle; B(477,831) G(774,317); the paths cross at (576,660), which is the best ant spot (two thirds of the way from A to C) and, in front of it, the best spider spot (one third of the way from B to G). AH and BG are parallel here: check it on a still. B is below the triangle, so shift this figure up 40 px if the captions get close.
**Variant** (edge 9): same screen cube, `80 → 53.33`. Ant (3,3,0) → (373,739); (0,3,0) → (213,739); (0,6,0) → (276,687); spider (0,6,3) → (276,527). DE runs D(339,636) → E(150,310), on the left wall: tint that wall and draw DE solid. AC and DE do not seem to cross here.

## Scenes
**intro**: cube as a room from frame 0, floor light green, right wall light purple. L0: ant walks from A along AC (stop by about x = 2), spider climbs from B along BG (on up to about y = 4.5). L1: wavy "?" thread between the paths.
**question**: full prompt card and five chips from its first frame, cube on the left. L0: label 6 pulses, ABCD tints. L1: E, F, G, H pulse with short up arrows from A, B, C, D. L2: AC, then BG glow; `d` = shortest distance. L3: `d^2 = ?`. L4–L5: chips light neutrally as read.
**asked** L0: name only, figure stays. L1: ant on AC, floor tint; spider on BG, right wall tint. L2: the cube sways slightly about the vertical axis so the gap at the false crossing shows, then the "?" thread; `d = \text{shortest thread}`.
**try1**: `<Countdown seconds={5}>`, question, choices and cube visible.

**sol1-spot** L0: clean cube with both paths. L1: small compass (right, back, up arrows). Ant slides to (3,3,0); blue "3 right", teal "3 back" along the floor. L2: spider slides to (6,2,2); "2 back", "2 up" along the right wall.
**sol1-gaps** L0: the other labels fade; blue segment from the ant to the wall, "3". L1: teal segment "1", `3 - 2 = 1`; pink segment "2". L2: floor inset; right triangle with legs 3 and 1, `3^2 + 1^2 = 10`. L3: standing right triangle (floor slant, up 2, amber thread), `10 + 2^2 = 14`. L4: `3^2 + 1^2 + 2^2 = 14`; "< 14?".
**sol1-sum** L0: the three coloured gap bars line up end to end against a bar of 6, in the voice's order 3 + 1 + 2 = 6. L1: ant "x right, x back", spider "y back, y up" (labels on the figure). L2: rows `\text{right: } 6 - x`, `\text{forward: } x - y`, `\text{up: } y`, each in its gap colour; ant's 3 → x, spider's 2 → y. L3: `(6 - x) + (x - y) + y = 6`; both x terms struck together, then both y terms.
**sol1-equal** (rows on a full-width panel, cube small or gone) L0: `a + b + c = 6`, `a^2 + b^2 + c^2 = \text{smallest?}`. L1: three equal bars of 2, `4 + 4 + 4 = 12`. L2: `2 + p,\; 2 + q,\; 2 + r` with `p + q + r = 0`; example chip "3, 1, 2 → changes +1, −1, 0". L3: `(2 + p)^2 = 4 + 4p + p^2`, same rows for q and r below it, columns aligned. L4: middle column boxed, `4(p + q + r) = 0`, column fades. L5: `12 + p^2 + q^2 + r^2`, "each ≥ 0", then `\ge 12`.
**sol1-answer** L0: ant slides from 3 to 4, spider stays at 2; blue 2, teal 2, pink 2 appear with the last sentence. L1: amber thread draws, `d^2 = 2^2 + 2^2 + 2^2 = 12`, chip C green, one strong beat.

**sol2-sheet** L0: left wall tints, AH draws dashed amber, parallel arrow marks on AH and BG. L1: triangle ACH fills as the sheet, edges a little extended. L2: three short equal dashed arrows from BG toward the sheet at a right angle to it: direction (−1, 1, −1), foot = start + (−2, 2, −2); use starts (6,2,2), (6,3,3), (6,4,4), whose feet (4,4,0), (4,5,1), (4,6,2) stay inside the cube. No length label. L3: cut to the straight-at-the-sheet view; paths cross at (576,660), label "looks like a crossing"; small ring there. L4: back to the cube; arrow from B(6,0,0) to its foot (4,2,−2), which lies just BELOW the floor: the sheet goes on past AC there, so extend the sheet a little below the floor. Label `d`.
**sol2-volume** (cube left, rows right) L0: pyramid ABCH outlined: edges AB, BC, AC, AH, CH, BH. L1: ABC tints, `\dfrac12 \cdot 6 \cdot 6 = 18`; pink height HD = 6 (H is above corner D, outside triangle ABC: extend the floor lightly). L2: `V = \dfrac13 \cdot 18 \cdot 6 = 36`. L3: ACH tints, `6\sqrt2` on each side, `\sqrt{6^2 + 6^2} = 6\sqrt2`. L4: `\text{side}^2 = 72`, `\dfrac{\sqrt3}{4} \cdot 72 = 18\sqrt3`. L5: `\dfrac13 \cdot 18\sqrt3 \cdot d = 36`, then `6\sqrt3 \cdot d = 36`. L6: `d = \dfrac{6}{\sqrt3}`, `d^2 = \dfrac{36}{3} = 12`, tick, soft chime at the end. L7: two cards "gaps add to one fixed number → make them equal" / "any two lines that never meet and aren't parallel → sheet". Clear L1–L2 rows before L5 if tight.

**traps** (cube left, red cards right, narration order) L0: E, thread AB red, `6^2 + 0^2 + 0^2 = 36`. L1: D, ant at (3,3,0), spider at B, gaps 3 and 3, `3^2 + 3^2 + 0^2 = 18`. L2: B, `3^2 = 9`, "smallest is 12". L3: A, best thread's floor part only, from (4,4,0) to (6,2,0), `2^2 + 2^2 = 8`, missing pink `+ 2^2`. Small green "C 12" chip stays.
**variant**: cube, label 9, AC green, DE purple on the tinted left wall. Text: "Edge 9. Shortest distance between lines AC and DE, squared = ?". **try2**: `<Countdown seconds={5}>`, same card.
**variant-answer** L0: general ant "x right, x back", spider "y up". L1: spider's distance back measured along the left wall's bottom edge from A: `9 - y`. L2: gaps `x`, `9 - y - x`, `y` in blue, teal, pink (path: left to the wall, back, up). L3: `x + (9 - y - x) + y = 9`, then `3, 3, 3` with ant (3,3,0), spider (0,6,3). L4: `9 + 9 + 9 = 27`, chime at the END.
**recap** L0: best thread with its three coloured gaps (cube of edge 6). L1: three unequal bars slide to equal, total length fixed. L2: SignOff.

## Trap sums
E 36 = 6² + 0² + 0²; D 18 = 3² + 3² + 0²; B 9 = 3²; A 8 = 2² + 2².

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Shortest" / "Thread?" with "Thread?" in red. Figure, big, right half: the cube room with thick green AC and purple BG (halo as above), an ant on AC and a spider on BG, the wavy "?" thread, label 6. No gaps, no sheet, no best spots, no choices.
