# Build brief: 2026-12-28-fourteen-gon-center-odds

Question `amc_practice_amc10_counting_template:c5-041` (level 4). Answer **A = 5/26** (index 0; 70 of 364). Variant (regular 10-gon) answer **1/6** (20 of 120).
Parent: `2026-10-30-polygon-center` (4 of 13 vertices, how many quadrilaterals). Reuse its polygon, arc and gap drawing.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Three of the \(14\) vertices of a regular \(14\)-gon are chosen at random, with every choice equally likely. What is the probability that the center of the \(14\)-gon is strictly inside the triangle?"
Choices: A \(\frac{5}{26}\), B \(\frac{3}{13}\), C \(\frac{1}{4}\), D \(\frac{5}{13}\), E \(\frac{11}{26}\). Use `\dfrac`.

## What differs from the parent
- 14 vertices, not 13; a triangle, not a quadrilateral; a probability, not a count.
- 14 is EVEN: opposite vertices exist, so the center CAN sit on a side (a diameter). That is a miss. The parent says it never happens: do not copy that, nor "6.5 steps", "next six", "seventh is past halfway".
- A miss = one empty arc of 7 steps OR MORE (parent: more than half). The half shown holds the first vertex + the next 7, both ends of a diameter included.
- Solution 2 is new (fix one vertex, list the gaps, 15 of 78). All traps and the variant are new.

## Figure
Vertex k (k = 0 at the top, clockwise): x = 480 + 300 sin(2 pi k / 14), y = 440 - 300 cos(2 pi k / 14). Center dot (480, 440), always visible. Draw the polygon sides and a faint circle.
k: 0 (480,140) · 1 (610,170) · 2 (715,253) · 3 (772,373) · 4 (772,507) · 5 (715,627) · 6 (610,710) · 7 (480,740) · 8 (350,710) · 9 (245,627) · 10 (188,507) · 11 (188,373) · 12 (245,253) · 13 (350,170).
Right panel x 1000-1860. Example triangles (checked in verify.py):
- hit (0, 5, 9), arcs 5, 4, 5; hit (1, 6, 10) for the intro
- miss, center outside (0, 2, 5), arcs 2, 3, 9 (the big arc runs 5 -> 0)
- miss, center on a side (0, 3, 7), arcs 3, 4, 7; side 0-7 passes exactly through the center dot
Variant: 10-gon, same center and radius, k = 0 at the top, angle step 36 degrees.
Triangles jump from vertex to vertex; never tween a corner between vertices.

## Not on screen too early
- 364, 294, 70: not before count L6, L3, L7. 5/26 as a result or a tick on A: not before count L9 (L8 shows `70/364 = (70 / 14)/(364 / 14) = ?`).
- 15 not before gaps L8. 84 and 154 only in traps L1, L2.
- No "misses" count, half-circle shading or big-arc highlight before the miss scene.
- 120, 100, 20: not before variant-answer L0, L3, L4. 1/6 not before L5 (L4 shows `20/120 = ?`).

## Scenes
- **intro**: polygon and center dot from frame 0; triangle (1, 6, 10), then a jump to (0, 2, 5); a "?" pill. No fraction.
- **question**: L0 badge and card slide in. L1 card text; three vertices light up. L2 "strictly inside the triangle" marked. L3 choices A, B, C as read. L4 choices D, E.
- **asked**: L0 (0, 5, 9), green "hit". L1 (0, 2, 5), red "miss". L2 (0, 3, 7), center dot on side 0-7, red "miss: on a side".
- **try1**: question card and choices, countdown.
- **miss**: L0 `hits = all - misses`. L1 (0, 5, 9): side 0-5 and its arc highlighted, vertices 1-4 grey. L2 that arc against a dashed half circle ("5 steps < 7" is not said yet: label it "less than half").
  L3 (0, 2, 5): arc 5 -> 0 amber, "more than half". L4 (0, 3, 7): arc 7 -> 0 amber, "exactly half", side 0-7 labelled diameter. L5 shaded half disc from 0 clockwise to 7 holding 0, 3, 7, then 0, 2, 5; both end dots included.
  L6 step ticks 1 to 14 around, `14 / 2 = 7`; first vertex 0 purple, vertices 1-7 lit.
- **count**: L0 vertex 0 purple "first", amber arc behind it (counterclockwise side). L1 vertices 1-7 lit, `(7 x 6)/2 = 21`. L2 the purple vertex and its lit seven step round all 14 spots. L3 `14 x 21 = 294 misses`.
  L4 (0, 2, 5) with its one amber arc. L5 `7 + 7 = 14`, third arc `0`, crossed. L6 `(14 x 13 x 12)/6 = 364`, small note `6 = 3 x 2 x 1 orders`. L7 `364 - 294 = 70 hits`. L8 `70/364`, both divided by 14, `= ?`. L9 `= 5/26`, A green.
- **gaps**: L0 vertex 0 pinned purple; a quick turn of the whole polygon shows it looks the same. L1 the other 13 lit, `(13 x 12)/2 = 78`. L2 (0, 5, 9) with arcs 5, 4, 5, `5 + 4 + 5 = 14`. L3 `each gap <= 6`.
  Table "first gap | other two | ways". L4 `1 | 13 > 6 + 6 = 12 | 0`, crossed. L5 `2 | (6,6) | 1`. L6 `3 | (5,6) (6,5) | 2`. L7 `4 | (4,6) (5,5) (6,4) | 3`, `5 | (3,6) (4,5) (5,4) (6,3) | 4`, `6 | (2,6) (3,5) (4,4) (5,3) (6,2) | 5`.
  L8 `1 + 2 + 3 + 4 + 5 = 15`. L9 `15/78 = 5/26` with both divided by 3. L10 two chips: "misses: fastest", "gap list: see the hits". Built: from L4 each row also draws one example triangle with its gaps, (1,6,7) red, then (2,6,6) (3,5,6) (4,5,5) (5,5,4) (6,4,4).
- **traps**: small polygon on the left, one card at a time. L0 card E, triangle (0, 3, 7). L1 the 7 diameters appear, `7 x 12 = 84`. L2 `70 + 84 = 154`, `154/364 = 11/26`, crossed.
  L3 card B `84/364 = 3/13`, crossed. L4 card D, one hit (0, 5, 9) with its other two corners numbered 1, 2 and then 2, 1. L5 `30/78 = 5/13`, crossed. L6 card C, a plain circle with three points anywhere and no vertices. L7 back to the 14 dots with (0, 3, 7), `5/26 < 1/4`.
- **variant**: L0 10-gon with center dot. L1 question card. **try2**: card and countdown.
- **variant-answer**: L0 `(10 x 9 x 8)/6 = 120`. L1 vertices 0-5 lit, vertex 5 directly across from 0. L2 `(5 x 4)/2 = 10`. L3 `10 x 10 = 100 misses`. L4 `120 - 100 = 20`, `20/120 = ?`. L5 `= 1/6`, small confetti.
- **recap**: L0 `hits = all - misses`. L1 the 14-gon with first vertex purple and the half shaded. L2 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
E 11/26: keeps the 84 with the center on a side · B 3/13: only those 84 · C 1/4: three points anywhere on a full circle (true value there) · D 5/13: 30 ordered hits over 78 unordered pairs.
C and D stories are "what you'd get", not from the bank (its only note is E).

## Thumb
Chip "AMC 10 Practice", hook **"Hit or Miss?"** ("Miss?" red). Figure: 14-gon, center dot and triangle (1, 6, 10), big. No arcs, no shaded half, no diameter, no fraction.

## As built
Geometry cx 480, cy 490, R 285 (labels never above y 130). Gap table uses "a+b" pairs (6+6, 5+6 6+5 ...) instead of tuples. Question/try1 show the card and all five choices from the start (each chip pulses as read); asked shows the choices in two rows.
Trap cards strike only the chip (the fractions on screen are true equations). Count L9 badge "A" + chime at the end of the line. Step numbers 1-14 appear only in miss L6.
