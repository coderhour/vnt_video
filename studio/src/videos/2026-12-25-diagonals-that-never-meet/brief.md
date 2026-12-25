# Builder brief: 2026-12-25-diagonals-that-never-meet

Question: `amc_practice_amc10_geometry_template:c5-110` (AMC 10, level 4)
Prompt: A cube has edge length \(12\). In the figure, \(ABCD\) is the bottom face and \(G\) is the top corner directly above \(C\). What is the distance between line \(AG\) and line \(BD\)?
Choices: **A `2\sqrt6` (correct, index 0)**, B `6`, C `4\sqrt3`, D `6\sqrt2`, E `4\sqrt6`.
Core trick: the wall (rectangle ACGE) holds AG, and BD crosses it at a right angle at M, so the distance between the skew lines is the flat distance from M to AG.
Variant: 6 × 6 square bottom, height 3, same letters → **√2**.

App-first (`"mp4": "pending"`): build Composition + Thumb, check stills, do NOT render video.mp4. Replace "CHAPTERS" in meta.json with the tts.py chapter lines.
`verify.py` asserts every number (`--figs` prints the coordinates below). 59 lines; line numbers are 0-based within a scene.
Hook pattern: **trap-first** (assigned). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.
Captions with letters and roots are in `narration.json` `"captions"`; if a line is reworded for TTS, move its key too.

## Packaging
Title: "Two Diagonals in a Cube: How Far Apart? | AMC 10 Geometry" (57). Thumb hook: **"Mind the Gap!"**
Pairs considered (title hook / thumb hook):
1. Two Diagonals in a Cube: How Far Apart? / Mind the Gap! (chosen)
2. These Cube Lines Never Meet: How Close? / Find the Bridge
3. 6 or 2√6? The Gap Between Two Lines / Straight Up?
4. The Look-Along Trick for a Cube / Two Lines, One Dot
5. A Cube, Two Lines, No Crossing / So Near?
1 beats 2: it names both objects in search words, and "gap" adds the idea that they miss each other. 3 shows the answer among only two values; 4 gives the method away.
Searches: "AMC 10 cube diagonal distance", "distance between skew lines cube", "AMC 10 3D geometry problem".

## Global rules (never show X before Y)
- `2\sqrt6` is only an un-highlighted choice until sol1-half L3. The bridge is "?" until then. No decimal and no ruler on it.
- Letter M, the wall and the statement "right angle to BD" appear only from sol1-wall. P only from sol1-half L1. Never draw the true bridge MP before sol1-half L1 (in `asked`, only a "?" floating between the lines).
- `4\sqrt6` is a result only from sol1-big L6. Letter E on the cube only from sol2-look L2 (the wall's fourth corner stays unlabelled in Solution 1).
- Variant: no 9, `6\sqrt2`, `2\sqrt2` or `\sqrt2` before its line; no wall or M in `variant` / `try2`.
- Colours everywhere: AG amber `#f5a524`, BD blue, wall purple `#7b61ff` (light fill), bridge MP green `#0cc281`, C's height h purple dashed; traps `#ef4343`, correct `#21c45d`.
- The slanted cube view is not true shape: right-angle marks there must be drawn as projected parallelograms (project the two unit steps), never as flat squares. Lengths and plain right-angle marks belong on the face-on wall and the look-along view.
- Maths ≥ 48 px, `\dfrac`, everything above y ≈ 860, right-hand rows x 1000–1880.

## Figures (screen px, y down; all from formulas, don't place points by eye)
Space: A(0,0,0) B(12,0,0) C(12,12,0) D(0,12,0), E F G H above A B C D. M(6,6,0), N(6,6,6) = cube's center, P(4,4,4), Q(8,8,8) = foot from C.
**Cube** (same view as the bank's SVG): `S(x,y,z) = (150 + 39x + 15.2y, 790 − 8.775y − 39z)`.
A(150,790) B(618,790) C(800,685) D(332,685) E(150,322) F(618,322) G(800,217) H(332,217) M(475,737) N(475,503) P(367,599) Q(584,408). Hidden edges AD, DC, DH dashed.
AG and BD do not cross on screen in this view (checked). N is exactly above M on screen, as it should be. Wall = A, C, G, E.
**Wall, true size** (42 px per unit): A(130,770) C(843,770) G(843,266), fourth corner (130,266), M(486,770) P(368,602) Q(605,434) N(486,518). AG goes from bottom left to top right. BD is a single dot at M here.
**Look-along view, true** (eye beyond G, looking toward A, height up; 34 px per unit): regular hexagon B(192,647) C(480,813) D(768,647) H(768,313) E(480,147) F(192,313); A, G, P and N all at (480,480); M(480,647).
G's edges (to C, F, H) solid; A's edges (to B, D, E) dashed. B is on the LEFT and D on the right: true for this eye position, because we now look from the back. Triangle BDE is seen at true size (side 577 px = 12√2).
**Variant box**: `V(x,y,z) = (150 + 80x + 40y, 700 − 12y − 80z)`: A(150,700) B(630,700) C(870,628) D(390,628) E(150,460) F(630,460) G(870,388) H(390,388) M(510,664) P(470,561). Keep this projection: with the cube's deeper one, AG and BD would seem to cross.
**Variant wall, true size** (84 px per unit): A(130,770) C(843,770) G(843,518), fourth corner (130,518), M(486,770), P(447,658), Q(764,546).

## Scenes
**intro**: cube from frame 0 with AG and BD drawn. L0: red vertical segment from the middle of BD up to AG (475,737)–(475,503), label 6, no letters M or N. L1: the 6 gets a red cross; "?".
**question**: full question card (prompt verbatim) and five identical chips from its first frame, cube on the left. L0: edge label 12 pulses. L1: floor ABCD tints, then G and edge CG. L2: AG, then BD glow; "distance = ?". L3: calm.
**asked** L0: AG draws from A to G, then BD on the tinted floor. L1: the cube sways slightly about the vertical axis so the gap shows; both lines extend past the cube as thin dashes. L2: a "?" floats between the lines (no segment).
**try1**: pause, `<Countdown seconds={5}>`, question, choices and cube visible.

**sol1-wall** L0: cube alone, tag "find one flat wall". L1: AC draws on the floor, the purple wall rises from it to EG; AG glows on it. L2: inset of the floor from above, square with both diagonals and a right-angle mark; `BD \perp AC`. L3: CG pulses, `BD \perp CG`. L4: "2 directions in the wall ✓"; BD shown as a rod through the wall; dot and letter M.
**sol1-why** L0: X slides along BD away from M, stop near D (never on M). L1: Y anywhere on AG except near P (use t = 0.7, (8.4, 8.4, 8.4)); triangle XMY fills, projected right-angle mark at M, XY bold, "longest side". L2: MY bold, `MY < XY`; XY fades. L3: the wall lifts out of the cube and turns face on.
**sol1-big** (true wall left, rows right) L0: triangle ACG tints, right-angle mark at C. L1: `AC^2 = 12^2 + 12^2 = 144 + 144 = 288`, `AC = \sqrt{144 \cdot 2} = 12\sqrt2`. L2: `AG^2 = 288 + 144 = 432`, `AG = \sqrt{144 \cdot 3} = 12\sqrt3`. L3: dashed height CQ to AG, right-angle mark, label h (no letter Q).
L4: `2 \times \text{area} = 12\sqrt2 \cdot 12 = 12\sqrt3 \cdot h` (each product lights its base and height). L5: `h = \dfrac{12\sqrt2 \cdot 12}{12\sqrt3} = \dfrac{12\sqrt2}{\sqrt3}` (strike one 12 on top, the 12 below). L6: `\dfrac{12\sqrt2 \cdot \sqrt3}{\sqrt3 \cdot \sqrt3} = \dfrac{12\sqrt6}{3} = 4\sqrt6`; h gets its value.
**sol1-half** L0: M on AC, equal tick marks on AM and MC. L1: green MP drops onto AG, right-angle mark at P. L2: small triangle AMP tints, its copy grows ×2 from A onto the triangle A, C, foot of h: "× ½". L3: `\dfrac12 \cdot 4\sqrt6 = 2\sqrt6`; strong beat, chip A green, chime at the END of the line.

**sol2-look** L0: the cube turns until AG points at the viewer (tween the rotation, not the points). L1: AG shrinks to an amber dot, "G (A behind)". L2: B, D, E pop on A's dashed edges, each edge labelled 12. L3: triangle BDE draws, `12\sqrt2` on each side, equal ticks. L4: small table: `A \to B, D, E: 12`; `G \to B, D, E: 12\sqrt2`. L5: "same distance from all 3 corners → straight over the center"; small tilted inset with AG as a rod at a right angle to the triangle; the dot gets the letter P.
**sol2-third** L0: green segment P(480,480) to M(480,647), right-angle mark at M; note "in the triangle → ⟂ AG". L1: full height E to M dashed, `\dfrac{12\sqrt2}{2} = 6\sqrt2` on half of BD. L2: `(12\sqrt2)^2 - (6\sqrt2)^2 = 288 - 72 = 216`, `\sqrt{36 \cdot 6} = 6\sqrt6`.
L3: PB, PD, PE draw, three tints, "⅓ area" in each. L4: triangle PBD keeps its base BD, its height beside the full one, "⅓". L5: `\dfrac13 \cdot 6\sqrt6 = 2\sqrt6`, chime at the end. L6: two cards: "cube → look along the diagonal", "square-bottomed box → the wall".

**traps** (true wall left, red cards right) L0: chip B; MN = 6 in red, N labelled "cube's center", slanted meeting with AG visible (no right-angle mark). L1: triangle MPN tints, right-angle mark at P, 6 = longest side, green `2\sqrt6` leg: `(2\sqrt6)^2 = 24 < 36 = 6^2`.
L2: chip C; AP red, `4\sqrt3 = \dfrac13 \cdot 12\sqrt3`; check in triangle AMP `48 + 24 = 72 = (6\sqrt2)^2`. L3: chip D; AM red, `6\sqrt2`, "⟂ BD ✓, ⟂ AG ✗". L4: chip E; h from C red, `4\sqrt6`, then "÷ 2" and chip A green.
**variant** L0: variant box, labels 6, 6, 3. L1: letters A, B, C, D, G; AG, BD. **try2**: pause, `<Countdown seconds={5}>`, the same figure, "distance = ?".
**variant-solve** L0: wall and M on the box, then the true wall. L1: `AC^2 = 36 + 36 = 72`, `AC = 6\sqrt2`. L2: `AG^2 = 72 + 9 = 81`, `AG = 9`. L3: `h = \dfrac{6\sqrt2 \cdot 3}{9} = 2\sqrt2`. L4: green MP, `\dfrac12 \cdot 2\sqrt2 = \sqrt2`, chime at the end.
**recap** L0: cube with the wall, BD as a rod through it. L1: the true wall with only M, AG and the green bridge. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Mind the Gap!" at 96 px, "Gap!" in red. Figure: the cube, big, thick amber AG and blue BD, label 12, a "?" between the lines. No wall, no M, no bridge segment, no choices.
