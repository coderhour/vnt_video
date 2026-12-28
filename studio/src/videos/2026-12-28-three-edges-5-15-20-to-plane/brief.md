# Build brief: 2026-12-28-three-edges-5-15-20-to-plane

Question `amc_practice_amc10_geometry_template:c2-025` (AMC 10, level 4). Answer **C = 60/13** (index 2). Variant (18, 30, 40) answer **72/5**.
Prompt: "Segments \(\overline{PA}\), \(\overline{PB}\) and \(\overline{PC}\) are perpendicular to each other, with \(PA=5\), \(PB=15\) and \(PC=20\). What is the distance from \(P\) to the plane through \(A\), \(B\) and \(C\)? The figure is not drawn to scale."
Choices: A \(\frac{60}{19}\), B \(\frac{60}{17}\), C \(\frac{60}{13}\), D \(\frac{60}{11}\), E \(\frac{60}{7}\).
`narration.json` (58 lines) and `verify.py` (`--figs` prints coordinates) are the contract. Lines are 0-indexed (L0 = first line of a scene).
App-first (`"mp4": "pending"`): Composition + Thumb + stills, no video.mp4. Replace "CHAPTERS" in meta.json with the tts.py chapter lines.
Badge "AMC 10-style · Level 4". Both pauses `<Countdown seconds={5}>`. Chime at the END of each reveal line. Sign-off `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Parent and what differs
Parent (adapt its helpers): `2026-12-25-corner-cut-one-two-three` (corner piece 1, 2, 3 of a cube).
- **No cube here.** Drop the cube, its edge 6, and the "lift the piece out" motion. Three segments meet at a point; joining their tips makes the pyramid.
- **Names moved.** The corner is **P** (parent: O). The tips are **A, B, C** (parent: P, Q, R). The foot on the floor is F, the foot on the slice's longest side is H. No O, Q or R anywhere.
- Solution 1 first divides every length by 5 (1, 3, 4) and multiplies back by 5 at the end. New step, not in the parent.
- Solution 2 uses real lengths and a **different floor**: PBC (15, 20, 25), with PA = 5 standing up. No square roots.
- Only D and E fail the size check (parent: all four wrong choices). Every trap story is new. The variant is solved the slice way.

## Not on screen too early
- 60/13 is only a plain choice until sol1-solve L4. 12/13 not before sol1-solve L3. The distance is "?" or `h` until then. All five chips look the same.
- 1, 3, 4 not before sol1-plan L3. No side lengths of the slanted face before sol1-sides L1. No 13/2 before sol1-grid L5.
- F, 25 and 12 not before sol2-fact L3 / L4. A, F, 13 not before sol2-slice L1. H not before sol2-slice L2.
- "distance ≤ 5" not before traps L0; never draw a ruler on the distance.
- Variant: no 50, 24, slice side 30, or 72/5 before the line that says it.
- Colours everywhere: easy floor orange, slanted face ABC purple `#7b61ff` (light fill), distance green `#0cc281`, slice APF light blue, traps red `#ef4343`, correct `#21c45d`.
- Maths >= 48 px, `\dfrac`, everything above y = 860. A chip "every length ÷ 5" stays on screen from sol1-plan L3 to sol1-solve L3, so 1, 3, 4 never look like the real lengths.

## Figures
**Bank figure** (viewBox 0 0 260 250, y down): P (70, 190), A (210, 190) right, B (70, 50) up, C (22, 232) front left; PA, PB, PC solid, triangle ABC dashed; labels 5, 15, 20. It is NOT to scale: keep the note "not to scale" wherever it is shown (intro, question, asked, try1). Right-angle marks at P.
**True-shape pyramids** (orthographic, azimuth 65°, elevation 28°, Y up; same `proj` as the parent). Floor axes x, y, height z: `X = -x sin65° + y cos65°`, `Y = -sin28° (x cos65° + y sin65°) + z cos28°`. P = (0, 0) and is BEHIND the slanted face: PA, PB, PC dashed, AB, BC, CA solid.
- Floor PAB, lengths 1, 3, 4 (x = PA, y = PB, z = PC): A (-0.906, -0.198), B (1.268, -1.276), C (0, 3.532). About 150 px per unit.
- Floor PBC, real lengths (x = PB, y = PC, z = PA): B (-13.595, -2.976), C (8.452, -8.510), A (0, 4.415), F (-5.658, -4.968), H (-0.837, 3.027). About 45 px per unit. H sits near A: true, not a drawing error.
- Both are real turns of the bank's figure (same handedness). Tween the rotation, not the points.
**Dot grid** (5 × 5 dots, y up): start dot **A (3, 0)**, B (0, 1), C (4, 4). AB = 3 left, 1 up; AC = 1 right, 4 up; BC = 4 across, 3 up. Box (0,0) to (4,4).
Extra corners: (0,0)(3,0)(0,1) area 1½; (3,0)(4,0)(4,4) area 2; (0,1)(0,4)(4,4) area 6.
**Resting on the slanted face** (sol1-plan L1, sol1-solve L0): floor = these grid coordinates, P above the foot (36/13, 4/13) = (2.769, 0.308) at height 12/13. The foot is inside the triangle, close to A. Label the height `h` / "distance", no number.
**Floor PBC, true size**: P (0, 0), B (15, 0), C (0, 20), F (9.6, 7.2), right-angle marks at P and F. F is NOT the midpoint of BC (BF = 9, FC = 16; don't label these).
**Slice, true size**: P (0, 0), F (12, 0), A (0, 5), H (1.775, 4.260), right-angle marks at P and H.
**Variant pyramid**, floor 30 × 40, 18 upright: ends 18 (0, 15.893), 30 (-27.189, -5.952), 40 (16.905, -17.019), foot (-11.315, -9.936). About 20 px per unit. Tips have no letters.

## Scenes
**intro**: bank-style figure from frame 0, segments as three sticks with 5, 15, 20. L0: a light purple sheet stretches over the three tips. L1: dashed green line from P into the sheet, "?".
**question**: full card, five chips and bank figure from the first frame. L0: the three segments pulse with right-angle marks. L1: labels 5, 15, 20 on their words. L2: triangle ABC fills purple, dashed green "distance = ?". L3: calm.
**asked** L0: a faint box corner behind the segments, right-angle marks pulse. L1: two slanted grey segments from P to the plane, then the green one with a right-angle mark, "shortest = right angle".
**try1**: pause, question, choices, figure and countdown.

**sol1-plan** L0: tips joined, 4 faces pulse once each, count 1 to 4. L1: it rolls onto ABC (purple floor), green height from P, `h = distance`. L2: two cards "1. easy base → volume", "2. slanted base → height". L3: labels `5 → 1`, `15 → 3`, `20 → 4`, chip "every length ÷ 5"; same shape.
**sol1-volume** L0: floor PAB orange, `\dfrac12 \cdot 1 \cdot 3 = 1\tfrac12`. L1: PC pulses, "height = 4". L2: `\text{volume} = \dfrac13 \cdot \text{base} \cdot \text{height}`, then `\dfrac13 \cdot 1\tfrac12 \cdot 4 = \dfrac13 \cdot 6 = 2`.
**sol1-sides** L0: slanted face purple; triangles PAB, PAC, PBC light up in turn, longest side bold. L1: `AB^2 = 1^2 + 3^2 = 10`. L2: `AC^2 = 1^2 + 4^2 = 17`, `BC^2 = 3^2 + 4^2 = 25`. L3: labels √10, √17, 5; the dot grid fades in.
**sol1-grid** L0: dot A pulses, step arrows, AB with √10. L1: AC with √17. L2: B to C, `4^2 + 3^2 = 16 + 9 = 25`, BC with 5. L3: the 3D face beside the grid, matching sides pulse in pairs; box, `4 \times 4 = 16`.
L4: corners in light red with `\tfrac12 \cdot 3 \cdot 1 = 1\tfrac12`, `\tfrac12 \cdot 1 \cdot 4 = 2`, `\tfrac12 \cdot 3 \cdot 4 = 6`; `1\tfrac12 + 2 + 6 = 9\tfrac12`. L5: `16 - 9\tfrac12 = 6\tfrac12 = \dfrac{13}{2}`, the triangle flashes purple.
**sol1-solve** L0: rolls onto ABC again, tag "volume = 2" travels along. L1: `\dfrac13 \cdot \dfrac{13}{2} \cdot h = 2`. L2: `\dfrac{13}{2} \cdot h = 6`. L3: `h = 6 \div \dfrac{13}{2} = 6 \cdot \dfrac{2}{13} = \dfrac{12}{13}`. L4: the chip flips to "× 5", labels return to 5, 15, 20, `5 \cdot \dfrac{12}{13} = \dfrac{60}{13}`; strong beat, choice C green, chime.

**sol2-fact** L0: a plain right triangle, legs a, b, longest side c, height h onto c. L1: `a \cdot b = 2 \times \text{area}`, `c \cdot h = 2 \times \text{area}`. L2: `h = \dfrac{a \cdot b}{c}` boxed; it stays as a small card to the end of sol2. L3: pyramid on floor PBC (orange), then the true-size floor; `15^2 + 20^2 = 225 + 400 = 625 = 25^2`. L4: drop PF, right-angle mark, `PF = \dfrac{15 \cdot 20}{25} = \dfrac{300}{25} = 12`.
**sol2-slice** L0: 3D pyramid, slice APF fills light blue. L1: it lifts out flat at true size, note "PA stands straight up → right angle at P"; `5^2 + 12^2 = 25 + 144 = 169 = 13^2`. L2: green PH, right-angle mark at H. L3: `PH = \dfrac{5 \cdot 12}{13} = \dfrac{60}{13}`, chime.
L4: back on the 3D pyramid, right-angle mark between PH and AF. L5: BC bold; "BC ⟂ PF" and "BC ⟂ PA" → "BC ⟂ the whole slice" → "BC ⟂ PH"; then "right angle to two crossing lines in the plane → right angle to the plane". L6: two cards: "15, 20, 25 floor → slice", "square roots → volume way".

**traps**: red cards, each with its sum. L0: pyramid with PA = 5 bold. L1: green distance beside PA, "distance ≤ 5"; D (`\dfrac{60}{11} > 5`) and E (`\dfrac{60}{7} > 5`) get red crosses; A, B, C stay.
L2 (A): with the ÷ 5 lengths, "other three faces: `1\tfrac12 + 2 + 6 = 9\tfrac12`", `5 \cdot \dfrac{3 \cdot 2}{9\frac12} = \dfrac{60}{19}`, beside the right one `5 \cdot \dfrac{3 \cdot 2}{6\frac12} = \dfrac{60}{13}`. (The three face areas equal the three extra corners on the dot paper; that is true, don't comment on it.)
L3 (B): the slice with longest side `5 + 12 = 17` struck, `\dfrac{5 \cdot 12}{17} = \dfrac{60}{17}`. L4 (D): `5 \cdot \dfrac{3 \cdot 2}{5\frac12} = \dfrac{60}{11}`. L5 (E): `12 - 5 = 7` struck, `\dfrac{5 \cdot 12}{7} = \dfrac{60}{7}`. The bank only explains A; B, D and E are "what you'd get if…".

**variant**: the variant pyramid as three segments, labels 18, 30, 40 on their words, right-angle marks. **try2**: pause, same figure, "distance = ?".
**variant-solve** L0: orange floor, `30^2 + 40^2 = 2500 = 50^2`. L1: `\dfrac{30 \cdot 40}{50} = 24`. L2: slice lifts out, `18^2 + 24^2 = 324 + 576 = 900 = 30^2`. L3: `\dfrac{18 \cdot 24}{30} = \dfrac{432}{30} = \dfrac{72}{5}`, chime. (The slice's 30 is not the segment of length 30: colour it light blue, not orange.)
**recap** L0: pyramid standing (orange base) and resting (purple base), "same volume" between them. L1: "main: 60/13 ≤ 5 ✓", "variant: 72/5 ≤ 18 ✓". L2: SignOff.

## Packaging
Title: "Edges of 5, 15, 20: How Far Is the Plane? | AMC 10 Geometry" (59). Thumb hook: **"Shortest Way Down?"** ("Down?" red).
Thumb (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice". Figure: the three segments with 5, 15, 20, purple sheet over the tips, green dashed "?" from P. No 60/13, no choices, no 12 or 13, no slice.

## As built (differences from the plan above)
- Intro shows the sticks and sheet without the numbers 5, 15, 20 (they appear on their words in `question`). Piece rest pose: P is the apex, centred left; the `every length ÷ 5` chip sits top centre from sol1-plan L3 to sol1-solve L3 (flips to `× 5` on "multiply").
- sol1-solve: the five choice chips sit bottom left, the equations are in the right column; label `h` / `12/13` / `60/13` beside P.
- sol2-fact L3: the 3D pyramid cross-fades into the true-size floor at "so BC is 25"; the `h = a·b/c` card replaces the boxed formula from L3. sol2-slice L5 drops the card to make room.
- traps: the pyramid is only there for L0-L1 (size check); from L2 the rows fill the left of the screen (A with its green "right one", B and D side by side, E), choices at the bottom. Struck cards strike only the false claim `AF = 5 + 12 = 17` / `AF = 12 - 5 = 7`.
- Variant figure: three sticks (no tip letters), the floor orange, the slice light blue.
- After review: card + choices already fade in during intro L1; sol1-solve L4 lists the real lengths in a line under the figure; trap sums read `5 · 3 · 2 ÷ 9½`; variant-solve L3 draws the height on the slice.
