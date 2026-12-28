# Build brief: 2026-12-28-cube-lines-shortest-bridge

Question `amc_practice_amc10_mock_test_template:c1-948` (AMC 10, level 4). Answer **D = √6** (index 3). Variant (6 × 6 bottom, height 12) answer **2√3**.
Prompt (verbatim): "The cube shown has edge length \(6\). What is the distance between the line through \(A\) and \(G\) and the line through \(B\) and \(D\)?"
Choices: A `\sqrt2`, B `\sqrt3`, C `2`, **D `\sqrt6`**, E `3`.
Parent (TWIN): `2026-12-25-diagonals-that-never-meet` (edge 12). `narration.json` and `verify.py` are the contract. Lines are 0-based within a scene (L0 = first).
1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`, badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>`, chime at the END of each reveal line.
App-only (`"mp4": "pending"`): no video.mp4. Replace "CHAPTERS" in meta.json with the tts.py chapter lines.

## What differs from the parent (copying its Composition.tsx leaves these behind)
- Every length is half: edge 6 (not 12), AC `6\sqrt2`, AG `6\sqrt3`, h `2\sqrt6`, answer `\sqrt6`, BD/2 `3\sqrt2`, E's height `3\sqrt6`, intro's red segment **3** (not 6).
- 3D points halve (B = (6,0,0), M = (3,3,0), P = (2,2,2), N = (3,3,3)) and px per unit double, so the cube, wall and look-along pixels stay the same.
- The correct choice is **D**, not A (choice row `hot`, badges, trap cards). Prompt text and all choices are new.
- `2\sqrt6` was the parent's ANSWER. Here it is only h, C's distance: never green, no chime on it.
- **traps** is rewritten: four new stories, all in the wall view, with a new point (the floor spot straight below P). Drop the parent's trap drawings.
- **variant** is a tall box (height 12, not 3) with its own projection; **variant-solve** is new. Sign-off "Keep exploring!".
- The bank's figure has all 8 letters and "6" under AB: `question` and `try1` show them all.

## Not on screen too early
- `\sqrt6` is only an un-highlighted choice until sol1-half L3; the bridge is "?" until then. No decimals.
- M, the wall and "right angle to BD" from sol1-wall. P only from sol1-half L1; never draw MP before that.
- `2\sqrt6` as a result only from sol1-big L6.
- Variant: no wall, M, `6\sqrt6`, `4\sqrt3` or `2\sqrt3` in `variant` / `try2`; each value only on its own line.

## Figures (screen px, y down; `python3 verify.py --figs` prints them)
Space: A(0,0,0) B(6,0,0) C(6,6,0) D(0,6,0), E F G H above A B C D. M(3,3,0), N(3,3,3) = cube's center, P(2,2,2), Q(4,4,4) = foot from C, R(2,2,0) = floor point below P. Q and R are working names: no letter on screen.
- **Cube** (the bank's view) `S = (150 + 78x + 30.4y, 790 - 17.55y - 78z)`: A(150,790) B(618,790) C(800,685) D(332,685) E(150,322) F(618,322) G(800,217) H(332,217) M(475,737) N(475,503) P(367,599). Hidden edges AD, DC, DH dashed. AG and BD do not cross on screen.
- **Wall, true size** (84 px per unit): A(130,770) C(843,770) G(843,266) E(130,266) M(486,770) P(368,602) Q(605,434) N(486,518) R(368,770). BD is a single dot at M.
- **Look-along, true** (68 px per unit, eye beyond G): B(192,647) C(480,813) D(768,647) H(768,313) E(480,147) F(192,313); A, G, P, N all at (480,480); M(480,647). B is on the LEFT. G's edges solid, A's edges dashed.
- **Variant box** `V = (230 + 46x + 22y, 800 - 11y - 46z)`: A(230,800) B(506,800) C(638,734) D(362,734) E(230,248) F(506,248) G(638,182) H(362,182) M(434,767) P(298,697). AG and BD do not cross on screen. Keep the chapter pill clear of y 182.
- **Variant wall, true size** (50 px per unit): A(250,800) C(674,800) G(674,200) E(250,200) M(462,800) P(321,700) Q(391,600).
- Right-angle marks in the slanted views are projected parallelograms, never flat squares. Colours as the parent: AG amber, BD blue, wall purple, bridge MP green, h purple dashed, traps red.

## Scenes
- **intro**: cube with AG, BD and edge label 6 from frame 0. L0: red vertical segment (475,737)-(475,503), label 3, no letters M or N. L1: red cross on the 3, "?".
- **question**: full card (verbatim) and five identical chips from frame 0, cube with 8 letters. L0: the 6 pulses. L1: floor ABCD tints, then edge CG and G. L2: AG, then BD glow; "distance = ?". L3: calm.
- **asked**: L0 AG draws, then BD on the tinted floor. L1 the cube sways slightly, thin dashed extensions past the cube. L2 "?" floats between the lines, no segment.
- **try1**: pause with question, choices and cube.
- **sol1-wall**: L0 tag "find one flat wall". L1 AC draws, the wall rises from it, AG glows. L2 inset of the floor from above, both diagonals, right-angle mark, `BD \perp AC`. L3 CG pulses, `BD \perp CG`. L4 BD as a rod through the wall, dot and letter M.
- **sol1-why**: L0 X slides along BD, never onto M. L1 Y on AG at t = 0.7, (4.2,4.2,4.2); triangle XMY, right-angle mark at M, "XY: the longest side". L2 `MY < XY`, XY fades. L3 the wall lifts out and turns face on.
- **sol1-big** (true wall left, rows right): L0 triangle ACG, right-angle mark at C. L1 `AC^2 = 36 + 36 = 72`, `AC = \sqrt{36 \cdot 2} = 6\sqrt2`. L2 `AG^2 = 72 + 36 = 108`, `AG = \sqrt{36 \cdot 3} = 6\sqrt3`. L3 dashed height from C, label h.
  L4 `2 \times \text{area} = 6\sqrt2 \cdot 6 = 6\sqrt3 \cdot h`, each product lights its base and height. L5 `h = \dfrac{6\sqrt2 \cdot 6}{6\sqrt3} = \dfrac{6\sqrt2}{\sqrt3}`: strike one factor 6 on top and the 6 below. L6 `\dfrac{6\sqrt2 \cdot \sqrt3}{\sqrt3 \cdot \sqrt3} = \dfrac{6\sqrt6}{3} = 2\sqrt6`.
- **sol1-half**: L0 M, equal ticks on AM and MC. L1 green MP drops to AG, right-angle mark at P. L2 triangle AMP grows x2 from A onto the triangle A, C, foot of h: "x 1/2". L3 `\dfrac12 \cdot 2\sqrt6 = \sqrt6`, strong beat, chip D green, chime.
- **sol2-look**: L0 the cube turns until AG points at the viewer. L1 AG is one dot, "G (A behind)". L2 B, D, E pop, edges from A labelled 6. L3 triangle BDE, `6\sqrt2` on each side. L4 `A \to B, D, E: 6`, `G \to B, D, E: 6\sqrt2`. L5 "same distance from all 3 corners -> straight over the center"; tilted inset with AG as a rod; the dot becomes P.
- **sol2-third**: L0 green P to M, right-angle mark at M. L1 full height E to M dashed, `\dfrac{6\sqrt2}{2} = 3\sqrt2` on half of BD. L2 `(6\sqrt2)^2 - (3\sqrt2)^2 = 72 - 18 = 54`, `\sqrt{9 \cdot 6} = 3\sqrt6`. L3 PB, PD, PE, three tints, "1/3 area". L4 triangle PBD keeps base BD, its height beside the full one. L5 `\dfrac13 \cdot 3\sqrt6 = \sqrt6`, chime. L6 cards "cube -> look along the diagonal", "square-bottomed box -> the wall".
- **traps** (true wall left with A, C, G, M, P, green MP `\sqrt6`; red cards right, one red segment at a time):
  L0 card E: MN = 3, N labelled "cube's center", no right-angle mark at N; triangle MPN tints, right angle at P: `6 + 3 = 9`, so 3 is the longest side and the bridge a leg.
  L1 card B: PN on AG, `\sqrt3`. L2 card C: P straight down to (368,770), length 2, tag "on AC, not on BD" (small floor inset from above helps: the spot is on AC, away from BD).
  L3 card A: (368,770) to M(486,770) on the floor, `\sqrt2`; then `2^2 + (\sqrt2)^2 = 4 + 2 = 6` beside the green bridge, chip D green.
- **variant**: L0 tall box, labels 6, 6, 12. L1 letters A, B, C, D, G, then AG and BD. **try2**: pause, same figure, "distance = ?".
- **variant-solve**: L0 wall and M on the box, then the true wall; `AC = 6\sqrt2`. L1 `AG^2 = 72 + 144 = 216`, `AG = \sqrt{36 \cdot 6} = 6\sqrt6`. L2 dashed h from C, `h = \dfrac{6\sqrt2 \cdot 12}{6\sqrt6} = \dfrac{12}{\sqrt3}`, with the note `\sqrt6 = \sqrt2 \cdot \sqrt3` (strike 6 and `\sqrt2` top and bottom). L3 `\dfrac{12\sqrt3}{3} = 4\sqrt3`. L4 green MP, `\dfrac12 \cdot 4\sqrt3 = 2\sqrt3`, chime.
- **recap**: L0 cube with the wall, BD as a rod through it. L1 the true wall with only M, AG and the green bridge. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each (all measured in the wall)
A √2: along the floor from below P to M · B √3: along AG from P to the cube's center · C 2: P straight down to the floor, lands on AC · E 3: M straight up to the cube's center, slanted to AG.

## Thumb
Title: "How Close Do These 2 Cube Lines Get? | AMC 10 Geometry". Chip "AMC 10 Practice", hook **"Shortest Bridge?"** ("Bridge?" red). Figure: the cube, big, thick amber AG and blue BD, label 6, a "?" between the lines. No wall, no M, no bridge segment, no choices.

## Built (differences from the plan above)
- Trap cards order E, B, C, A (as narrated); extra true-size point R (floor spot below P) = `WR` in Composition.tsx; the traps figure shows `lands on AC` and the right triangle P, R, M for choice A.
- Variant box and wall are drawn 40 px higher than listed above (A at y 760) so the labels clear the captions.
- Reveals are keyed to words.json (`wf`); results use `EqGrow` (the equation without its result first).
- After review: the full question card and choices fade in on the intro's second line (up by frame 240); `asked` shows the question, choices and letters A, G, B, D; the variant rows clear once AC and AG are on the figure.
- Solution 2: the height comparison bar stands right of the hexagon (x 870); the tilted inset shows triangle BDE turned so the rod AG meets it only at P.
