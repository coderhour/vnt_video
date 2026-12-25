# Builder brief: 2026-12-25-coin-misses-the-corners

Question `amc_practice_amc10_geometry_template:c5-051` (AMC 10, level 4): A coin of radius \(1\) rolls around the inside of an equilateral triangle with side length \(12\). It always touches at least one side, and it goes all the way around. What is the area of the part of the triangle that the coin never covers?
Choices: A 3√3 − π · B 48√3 − 72 · **C 51√3 − 72 − π (correct, ≈ 13.19)** · D 51√3 − 72 − π/2 · E 51√3 − 72. Variant: side 6√3 → **6√3 − π**. `verify.py` asserts every number (grid brute force included).
Core trick: follow the center (1 from the walls); missed = small middle triangle + three corner scraps (kite minus 120° slice).
60 lines. Line refs = `scene[i]`, 0-based. Hook pattern: **surprise** (the three corner scraps fit exactly around the coin; paid off in sol2-hug). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

Title + thumb pairs considered:
1. **"Coin Rolls in a Triangle: What's Missed? | AMC 10 Geometry" + "Can't Reach!"** (chosen)
2. "What Does a Rolling Coin Never Touch? | AMC 10 Geometry" + "4 Bare Spots"
3. "Coin in a Triangle: Don't Forget the Middle! | AMC 10" + "Only 3 Gaps?"
4. "3 Corner Scraps Hug a Coin | AMC 10 Triangle Area" + "Perfect Fit!"
5. "Radius 1 Coin, Side 12 Triangle | AMC 10 Geometry" + "How Much Is Left?"
Chosen over #2 because it has both searched objects (coin/circle, triangle) in the first 40 characters, and the thumb shares no word with it.

## Global rules
- "Scrap" = the uncovered corner piece = kite minus slice. "Kite" = the whole four-sided piece. Never swap the two labels.
- Before `sol1-map[2]`: never shade or outline the middle triangle or say how many patches there are. In intro, question, asked and try1 the rolling coin leaves NO paint trail in the middle of the stage: show the coin moving, no swept area.
- No area value before its line: kite √3 on `sol1-corner[6]`, slice π/3 on `sol1-slice[2]`, 3√3 − π on `sol1-slice[3]`, 12 − 4√3 on `sol1-hole[4]`, 48√3 − 72 on `sol1-total[3]`, the total on `sol1-total[5]`. The choices row is the only earlier place they appear; never highlight C before `sol1-total[5]`.
- Variant: no 3√3 middle, 2√3 side or 6√3 − π before `variant-a`.
- The coin always touches a wall and never crosses one: its center moves only along the center path (corner to corner in straight lines), stops snug in each corner, then turns.
- Colours: walls `#333`, coin primary `#0cc281` (light fill), missed pieces secondary `#7b61ff`, kite outline amber, traps `#ef4343`, answer `#21c45d`.
- Maths in KaTeX, ≥ 48 px, `\dfrac`. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.
- Captions: `narration.json` has hand-set `captions` for lines with roots and π. If a line is reworded for the voice, update its key there too.

## Figures (maths coordinates, y up, to scale)
- **Big triangle**: A (0, 0), B (12, 0), C (6, 6√3 ≈ 10.392). **View 1**: x' = 100 + 60x, y' = 780 − 60y → A (100, 780), B (820, 780), C (460, 156.5); coin radius 60 px.
- **Center path** corners: O_A (√3, 1), O_B (12 − √3, 1), O_C (6, 6√3 − 2 ≈ 8.392) → (204, 720), (716, 720), (460, 276.5).
- **Middle triangle** corners: (2√3, 2), (12 − 2√3, 2), (6, 6√3 − 4 ≈ 6.392) → (308, 660), (612, 660), (460, 396.5). Side 12 − 4√3 ≈ 5.07 (304 px).
- **Corner kite at A**: A (0, 0), P (√3, 0), O (√3, 1), Q (√3/2, 3/2). Right angles at P and Q, 60° at A, 120° at O. AP = AQ = √3, OP = OQ = 1, AO = 2.
- **View 2, corner zoom**: x' = 120 + 300x, y' = 760 − 300y → A (120, 760), P (640, 760), O (640, 460), Q (380, 310), coin radius 300 px (its right edge is x' = 940). The walls run off the zoom; crop them at x' = 960 and y' = 130.
- **Hug triangle** (coin center at 0): corners (−√3, −1), (√3, −1), (0, 2); touch points (0, −1), (√3/2, 1/2), (−√3/2, 1/2). Side 2√3, half side √3, inside radius 1. Each kite gets there by SLIDING only (no turning): move it so its O lands on (0, 0). Draw at 170 px per unit around (480, 540): corners (186, 710), (774, 710), (480, 200).
- **Variant**: A (0, 0), B (6√3, 0), C (3√3, 9); x' = 100 + 68x, y' = 780 − 68y → B (807, 780), C (453, 168). Coin radius 68 px. Middle triangle (2√3, 2), (4√3, 2), (3√3, 5) → (336, 644), (571, 644), (453, 440).
- Right panel for equations x 980–1880.

## Scenes
- **intro** (View 1, centered): from frame 0 the triangle with the coin rolling along the bottom wall. [0] the coin goes snug into A, then B, then C (skip along the path with quick cuts if short on time; no trail); the three scraps flash violet. [1] coin moves to an empty spot on the right, the three scraps (curved pieces only, not kites) slide to it and close around it into the hug triangle. No numbers.
- **question** (View 1 left, card + choices row right, full from the first frame of the scene): [0] name line, no wordmark. [1] label 12 under the bottom side. [2] label 1 on the coin's radius, touch point pulses. [3] one full lap of the coin, then "area never covered = ?", choices row lights up as a whole.
- **asked**: [0] coin rolls along the bottom wall only, painting a band behind it (stop well before a corner; do not show the band's upper edge as a line). [1] pill "Goal: unpainted area".
- **try1**: pause card; question, choices and View 1 visible.
- **sol1-map** (View 1): [0] coin on the bottom wall, radius from center down to the wall "1"; then the dashed center path draws itself. [1] a vertical bar from the wall to the far edge: "1 + 1 = 2"; paint band of height 2. [2] full swept area fills in green; the middle triangle and three scraps stay bare, then turn violet. Label "middle" and "corner scrap ×3".
- **sol1-corner** (View 2, zoom into A): [0] coin slides in until it touches both walls. [1] O–P and O–Q with label 1 and right-angle marks at P and Q. [2] kite A-P-O-Q outlined, the four corners pulse as they are named. [3] cut A–O; fold one half onto the other to show they match; 60° at A becomes 30° + 30°. [4] half A-P-O pulled out with 30°, 60°, 90°; ghost mirror copy across A–P completes an equilateral triangle of side 2. [5] AO = 2, OP = 1, then "2² − 1² = 3", AP = √3. [6] "½ · 1 · √3 = √3/2", then "2 × √3/2 = √3" with the kite filled.
- **sol1-slice** (View 2): [0] the green slice inside the kite pulses, "?°" at O. [1] angle marks 90°, 90°, 60°, then "360 − 90 − 90 − 60 = 120". [2] three such slices make the coin: "120/360 = 1/3", "slice = π/3" (whole coin labelled π). [3] "scrap = √3 − π/3", then "× 3 = 3√3 − π" (boxed, keep for sol1-total).
- **sol1-hole** (View 1): [0] middle triangle violet, distance 2 marked from its edge to each wall. [1] three parallel-edge pairs highlighted, "side = ?". [2] drop from its left tip (2√3, 2) to the bottom wall (2√3, 0), and to the left wall, both labelled 2; right triangle (0, 0), (2√3, 0), (2√3, 2) with the zoomed 1-√3-2 triangle beside it and "× 2". [3] legs 2 and 2√3; bottom side splits as "2√3 | ? | 2√3". [4] "12 − 2√3 − 2√3 = 12 − 4√3" on the middle part; small note "≈ 5.07".
- **sol1-total** (rows right, middle triangle left): [0] "Area = (√3/4) · side²". [1] "(12 − 4√3)² = 144 − 2·12·4√3 + (4√3)²", then "= 144 − 96√3 + 48". [2] "= 192 − 96√3". [3] two small products "192 · √3/4 = 48√3", "96√3 · √3/4 = 96 · 3/4 = 72", then "middle = 48√3 − 72". [4] "+ 3√3 − π" from the scraps box. [5] "51√3 − 72 − π", badge C at the END of the line with the chime.
- **sol2-hug**: [0] the three kites (each with its green slice) lift off View 1 and slide, without turning, to the shared center. [1] 120° ×3 around the center, "= 360°". [2] 90° + 90° at each touch point = straight; outline the triangle. [3] "3 × √3 = 3√3", then the coin lifts out "− π", scraps left: "3√3 − π".
- **sol2-scale** (hug triangle small, middle and big triangles, each with its snug circle; do not draw them at one shared scale without the labels): [0] three similar triangles, same colour circles. [1] hug: radius 1, half side √3, "× √3" arrow from radius to half side. [2] big: half side 6 = 12/2, "6 ÷ √3 = 6√3/3 = 2√3". [3] big and middle nested around the shared center, gap 2 on each wall: "2√3 − 2". [4] "(2√3 − 2)² = 12 − 8√3 + 4 = 16 − 8√3"; pill "radius × k → area × k²; radius 1 → area 3√3". [5] "3√3 · (16 − 8√3) = 48√3 − 72 ✓" with "8√3 · 3√3 = 72" beside it. [6] pill "scaled copies → one area gives the other".
- **traps** (View 1 left, card right): [0] A: only the scraps violet, middle hatched red "forgotten". [1] B: only the middle violet, scraps hatched red. [2] D: "3 × π/6 = π/2", kite with a too-thin 60° slice in red. [3] same kite: 60° at A in grey, 120° at O in green, "3 × π/3 = π". [4] E: whole kites filled, "48√3 − 72 + 3√3 = 51√3 − 72", the slices blink green "covered!".
- **variant-q**: variant figure + card "Coin radius 1, equilateral triangle, side 6√3. Area never covered = ?". Do not shade the missed parts.
- **try2**: pause card with the card and figure.
- **variant-a**: [0] scraps violet, "3√3 − π". [1] "6√3 − 2√3 − 2√3 = 6√3 − 4√3 = 2√3" on the middle triangle's side. [2] "(2√3)² = 12", "12 · √3/4 = 3√3". [3] "3√3 + 3√3 − π = 6√3 − π", chime at the end.
- **recap** (View 1): [0] center path + radius 1. [1] corners pulse, then the middle. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "**Can't** Reach!" (96 px, "Can't" in red). Big figure right: View 1 triangle with thick walls, the swept band pale green, the four bare pieces solid violet, the coin snug in the bottom left corner. No numbers, no choices, no answer.
