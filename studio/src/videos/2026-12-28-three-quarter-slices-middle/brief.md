# Build brief: 2026-12-28-three-quarter-slices-middle

Question `amc_practice_amc10_geometry_template:c1-246` (AMC 10, level 4). Answer **C = 20** (index 2). Variant (area 105, all 1:4) answer **45**.
Parent: `2026-11-30-three-cevians-middle` (area 120, D a midpoint, E a third, F a quarter, answer 12). Same three-cevian figure, seesaw badges, piece tints, box-and-subtract.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "Triangle \(ABC\) has area \(65\). Points \(D\), \(E\) and \(F\) are on sides \(\overline{BC}\), \(\overline{CA}\) and \(\overline{AB}\) with \(BD : DC = CE : EA = AF : FB = 1 : 3\). Segments \(\overline{AD}\), \(\overline{BE}\) and \(\overline{CF}\) enclose a small triangle in the middle. What is its area?"
Choices: A \(13\), B \(15\), C \(20\), D \(25\), E \(26\).

## What differs from the parent (leftover check)
- All three ratios are 1:3. No midpoint, no thirds: every side gets quarter ticks, and D, E, F are each one quarter along (from B, from C, from A).
- The three outside pieces are EQUAL (15 each), and every seesaw splits 12:1 (parent: 48, 36, 24 and splits 4:1, 9:1, 4:1).
- Solution 2 is a 13 by 13 right triangle solved by walking grid steps. No line equations (parent: 10 by 20 with equations).
- No corner triangle AEF trap. Wrong choices have new stories. New hook, variant (1:4) and sign-off.

## Figures
**Main figure** (screen px, y down): A(520,120) B(180,740) C(1020,740); D(390,740) E(895,585) F(435,275).
Crossings P = AD∩BE (400,692.3), Q = BE∩CF (840,596.9), R = CF∩AD (480,310.8). Shaded triangle PQR. No angle within 5 degrees of 90 (asserted).
The bank SVG has AD exactly vertical, which looks like an altitude: use the coordinates above, not the SVG.
P is only 49 px from D and R/Q are close to F/E: put P's label below-right inside BC's strip only if it clears D's label (D below the line BC), Q's label right of Q above BE, R's label left-below F's line; use leader lines if they crowd.
Side marks: ticks dividing each side into quarters. Right panel for rows from x ~ 1090.

**Grid figure (Solution 2)**: maths plane, y up, 1 unit = 50 px, origin B at screen (150,790): px = (150+50x, 790-50y).
A(0,13)->(150,140), C(13,0)->(800,790), D(13/4,0)->(312.5,790), E(39/4,13/4)->(637.5,627.5), F(0,39/4)->(150,302.5),
P(3,1)->(300,740), Q(9,3)->(600,640), R(1,9)->(200,340). Light grid every unit, axis labels at 5, 10, 13.

**Variant figure**: A(820,130) B(200,740) C(1060,740); D(372,740) E(1012,618) F(696,252). Ticks divide each side into fifths. Crossings as printed by `verify.py`.

## Not on screen too early
- P, Q, R labels: not before sol1-plan L0. 12/13 not before sol1-seesaw L6. 15 (as an area) not before sol1-abp L2, tag on BCQ not before sol1-others L2, on CAR not before L3.
- 20 or a tick on C: not before sol1-answer L1 (L0 shows `65 - 15 - 15 - 15 = ?`).
- 26 not before sol2-box L1; 4/13 and 20 not before L3.
- 21 and 20/21 not before variant-answer L1, 20 (area) not before L2, 45 not before L3 (L3 shows `105 - 3 · 20 = ?` until the end).
- The choices row may show from question L4.

## Scenes
- **intro**: main figure from frame 0 with PQR shaded and "?" on it. L0 the three quarter slices flash one by one: ABD (cut by AD), BCE (cut by BE), CAF (cut by CF), each tagged `1/4`. L1 back to shaded PQR, "?" pulses. Do not write 1 - 3/4: the slices overlap.
- **question**: full card + figure by ~8 s. L1 "Area 65". L2 D and its ticks, `BD : DC = 1 : 3`. L3 E and F with ticks, `CE : EA = AF : FB = 1 : 3`. L4 the three segments redraw, PQR shades, choices row.
- **asked**: L0 an arrow walks B->C, C->A, A->B, stopping at D, E, F (one quarter each). L1 goal chip "Area of shaded = ?".
- **try1**: pause card.
- **sol1-plan**: L0 labels P, Q, R. L1 tint ABP (violet), BCQ (amber), CAR (blue) one by one. L2 with green PQR they tile ABC. L3 row `shaded = 65 - [ABP] - [BCQ] - [CAR]`.
- **sol1-seesaw**: L0 highlight ABP and P on AD. L1 small seesaw icon, heavier end nearer the pivot. L2 pivot at D: BD 1 piece, DC 3 pieces, `weight B = 3 × weight C`. L3 pivot at E: CE 1 piece, EA 3 pieces, `weight C = 3 × weight A`.
  L4 badges A = 1, C = 3, B = 9, then D = `9 + 3 = 12`. L5 seesaw along AD, `AP : PD = 12 : 1`. L6 AD cut into 13 equal ticks, P at the 12th, `AP = 12/13 AD`; small note `1 + 12 = 13` (total weight, used by trap A).
- **sol1-abp**: L0 outline ABP and ABD, shared tip B, bases on AD bold. L1 `[ABD] = 1/4 · 65 = 65/4`. L2 `[ABP] = 12/13 · 65/4 = 3 · 5 = 15` with the cancelling shown (12/4 = 3, 65/13 = 5); tag 15 on ABP.
- **sol1-others**: L0 clear the badges (new badge colour), highlight BCQ and BE. L1 badges B = 1, A = 3, C = 9 with the two reasons (F: `A = 3B`, E: `C = 3A`). L2 E = `3 + 9 = 12`, `BQ : QE = 12 : 1`, `[BCE] = 65/4`, `[BCQ] = 15`; tag.
  L3 fresh badges C = 1, B = 3 (D), A = 9 (F), F = `9 + 3 = 12`, `CR : RF = 12 : 1`, `[CAF] = 65/4`, `[CAR] = 15`; tag.
- **sol1-answer**: L0 `65 - 15 - 15 - 15 = ?`. L1 `= 20`, chip "C: 20", chime. Outside pieces fade, PQR glows.
- **sol2-shape**: L0 the main figure slants and stretches (affine: keep the same ratios and tints all the way). L1 same share note, `shaded / whole` unchanged. L2 the grid triangle, B(0,0), C(13,0), A(0,13).
- **sol2-walk**: L0 D at one quarter of BC, step staircase on AD "right 1, down 4". L1 dots pop at (1,9), (2,5), (3,1) on the words. L2 E (3/4 across, 1/4 up), staircase on BE "right 3, up 1". L3 dots (3,1), (6,2), (9,3).
  L4 F (3/4 up), staircase on CF "left 4, up 3". L5 dots (9,3), (5,6), (1,9). L6 the shared dots (3,1), (9,3), (1,9) ring and get labels P, Q, R; the single-visit dots (2,5), (6,2), (5,6) fade. Keep the three walks as three short lists on the right.
- **sol2-box**: L0 dashed square x 1..9, y 1..9, `8 × 8 = 64`. L1 tint the outside right triangles with their areas: R-(1,1)-P legs 8 and 2 -> 8; P-(9,1)-Q legs 6 and 2 -> 6; Q-(9,9)-R legs 8 and 6 -> 24; row `64 - 8 - 6 - 24 = 26`.
  L2 rows `whole = 13²/2 = 169/2`, then `26 / (169/2) = 52/169`. L3 `52/169 = 4/13` (÷ 13), `4/13 · 65 = 4 · 5 = 20`, chime. L4 card "seesaw: fast / grid: always works".
- **traps** (main figure): L0 card "B: 15", ABP outlined. L1 card "E: 26", grid triangle, note "grid whole = 169/2, not 65". L2 card "A: 13", seesaw AD with `1 + 12 = 13`, note "weight, not area". L3 card "D: 25", `65 - 25 = 40` against `15 + 15 + 15 = 45`.
- **variant**: L0 variant figure, "Area 105". L1 ticks in fifths, `BD : DC = CE : EA = AF : FB = 1 : 4`, PQR shaded with "?".
- **try2**: pause card.
- **variant-answer**: L0 badges A = 1, C = 4, B = 16, D = `16 + 4 = 20`. L1 `AP = 20/21 AD`, `[ABD] = 1/5 · 105 = 21`. L2 `[ABP] = 20/21 · 21 = 20`, tint ABP, then BCQ and CAR, each 20. L3 `105 - 3 · 20 = 45`, chime.
- **recap**: L0 key-idea card "seesaw weights -> where the lines cut -> areas". L1 `<SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
A 13: the total weight on the AD seesaw, 1 + 12 · B 15: one outside triangle · D 25: outside pieces would have to total 40 · E 26: the grid triangle's middle area, not scaled to 65.

## Thumb
Chip "AMC 10 Practice", hook **"Guess the Middle"** ("Middle" red). Main figure, big, three segments, PQR shaded, quarter ticks, "65" near A. No P/Q/R labels, no weights, no choices.
Title: "Three Slices of a Triangle: What's Left? | AMC 10 Geometry" (no key word shared).

## As built (differences from the plan above)
- Figures moved down 36 px (chapter pill clears A); A's label sits right of A. Grid triangle uses 46 px per unit (origin B at (150,780)), no axis labels, "13" marks on the legs at sol2-box L2.
- Intro: P, Q, R labels are off; "Middle piece = ?" chip on the right. Choices row shows from the start of `question` (before frame 240).
- sol1-seesaw / sol1-others rows start at x 1170 / 1160 so the C badge never touches them. sol1-others L3 is reworded "Last, line C to F." (TTS misheard "C F").
- Traps: B, E, A, D cards stack on the right; the three outside pieces tint red with 15 on the D card.
- Variant figure has no "105" label in the triangle (row and pause text carry it). Thumb: "Guess the Middle", "65" near A, no labels on D/E/F.
- Review pass: choices column on `asked` and try1; grid A label left of A, Q below right; box "8" above the box; `[BCE]`, `[CAF]` rows and the leg products of the box triangles added; P labelled in `variant-answer`.
