# Build brief: 2026-12-28-hexagon-two-to-one-points

Question `amc_practice_amc10_geometry_template:c2-016` (level 5). Answer **B = 1/31** (index 1). Variant (same points, corner to the point on the NEXT side) answer **9/19**.
Parent: `2026-11-30-hexagon-pinwheel-core`. App-only repeat ("mp4": "pending"). Badge "AMC 10-style · Level 5".
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, KaTeX fractions `\dfrac`,
rows end before x ~ 1880, both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line.

Prompt (verbatim): "Regular hexagon \(ABCDEF\) is shown. The points \(P\), \(Q\), \(R\), \(S\), \(T\) and \(U\) are on sides \(\overline{CD}\), \(\overline{DE}\), \(\overline{EF}\), \(\overline{FA}\), \(\overline{AB}\) and \(\overline{BC}\), and \(CP:PD=DQ:QE=ER:RF=FS:SA=AT:TB=BU:UC=2:1\). The segments \(\overline{AP}\), \(\overline{BQ}\), \(\overline{CR}\), \(\overline{DS}\), \(\overline{ET}\) and \(\overline{FU}\) enclose a small hexagon in the middle. What fraction of the area of \(ABCDEF\) is the area of the small hexagon?"
Choices: A \(\frac1{57}\), B \(\frac1{31}\), C \(\frac1{13}\), D \(\frac17\), E \(\frac9{49}\).

## What differs from the parent (check for leftovers when copying its Composition)
- Points at the 2:1 mark, not midpoints. Side **3**, not 2. AP = root 31 (not root 13). Crossings at 15/31 and 18/31 of AP (not 6/13, 8/13).
- Names: the parent's M, N, K, M' are now **P, U, Q, S**. All six points are labelled here (the prompt names them).
- 1/13 is now a WRONG choice (C, midpoints), and 1/7 is choice D for a new reason (ratio backwards). The parent's "famous triangle" story and its triangle picture are gone.
- sol1-cross uses the walk `t` along AP, so there is no x-walk from A in sol1-ratio.
- The big height and the parallelogram's area are 3 root 3 (parent 2 root 3). AD = 6 (parent 4).
- The variant uses the same six points, not midpoints: 9/19, not 4/7.

## Figure (maths coordinates, y UP; flip y for the screen)
Side 3, centre O = (0, 0). Suggested: O at px (520, 450), 107 px per unit; equation panel x >= 960.
- Corners: A (3, 0), B (1.5, 2.5981), C (-1.5, 2.5981), D (-3, 0), E (-1.5, -2.5981), F (1.5, -2.5981).
- Points: P on CD (-2.5, 0.8660), Q on DE (-2, -1.7321), R on EF (0.5, -2.5981), S on FA (2.5, -0.8660), T on AB (2, 1.7321), U on BC (-0.5, 2.5981).
  P is closer to **D**, Q to E, R to F, S to A, T to B, U to C.
- Segments: A-P, B-Q, C-R, D-S, E-T, F-U, drawn corner to point, never extended unless the brief says so.
- Small hexagon (regular, side 3/root31 = 0.5388): (0.3387, 0.4190), (-0.1935, 0.5029), (-0.5323, 0.0838), (-0.3387, -0.4190), (0.1935, -0.5029), (0.5323, -0.0838).
  Its side on AP runs from F-U's crossing (0.3387, 0.4190) to B-Q's crossing (-0.1935, 0.5029). It is turned a little against the big one: true, keep it.
- It is really small (1/31). Never enlarge it by itself: zoom the camera (sol1-ratio). AP does not pass through O (distance 0.467).
- Colours: big hexagon `#333333`; segments `#7b61ff`, the highlighted one thicker; small hexagon `#0cc281` ~35 %; traps `#ef4343`; answers `#21c45d`.
- Variant: segments A-U, B-P, C-Q, D-R, E-S, F-T on the same hexagon and points. Inner hexagon (regular, large, 9/19 of the area):
  (0.2368, 2.0511), (-1.6579, 1.2307), (-1.8947, -0.8204), (-0.2368, -2.0511), (1.6579, -1.2307), (1.8947, 0.8204).

## Not on screen too early
- 1/31 as a result, or a tick on B: not before sol1-ratio L3. In sol1-ratio L1, stop at 1/root31. After the reveal it may stay.
- Before the pause (intro to try1): no coordinates, no "one third of the way", no root 31, no parallelogram, no "closer to D" note, no hint which choice is the trap.
- 9/19: not before variant-answer L5. L4 stops at `9\sqrt3 = 3 \times 3\sqrt3`. No answer choices for the variant.

## Scenes
- **intro**: L0 bank figure from frame 0, small hexagon shaded; one side cut in 3 equal pieces with a "2 : 1 ?" chip whose two numbers swap once. No choice values.
- **question**: L0 name line. L1 hexagon with letters, then the six dots. L2 P on CD, brackets 2 and 1 on CP and PD, then the same marks on the other sides in order; row `CP:PD = 2:1`.
  L3 draw A-P, B-Q, then C-R, D-S, E-T, F-U. L4 pulse the small hexagon, goal text; full prompt card up by now (short form is fine). L5-L6 choice chips as read.
- **asked**: L0 light CP then PD, DQ then QE, with an arrow going around. L1 "small area / big area = ?".
- **try1**: countdown, figure, prompt and choices visible.
- **sol1-setup**: L0 ghost of the six segments turns 60 degrees about O (rigid turn, lands on itself). L1 ticks on the six small sides, "regular". L2 axes through O, "3" on AB.
  L3 tags A (3, 0), C `(-\tfrac32, \tfrac{3\sqrt3}{2})`, D (-3, 0); dashed height of C. L4 CD in three equal pieces, two from C to P, one from P to D. L5 tag P `(-\tfrac52, \tfrac{\sqrt3}{2})`,
  with the third of the way worked: D to C is 3/2 right and 3root3/2 up, so a third is 1/2 right and root3/2 up.
- **sol1-am**: L0 right triangle under AP with right angle at (-2.5, 0): legs `\tfrac{11}{2}` (on the x-axis, from A) and `\tfrac{\sqrt3}{2}`. L1 `\tfrac{121}{4}+\tfrac34=\tfrac{124}{4}=31`, then AP = root 31.
- **sol1-cross**: other three segments dimmed. L0 highlight F-U and B-Q. L1 a dot walks from A along AP (start only, not stopping at a crossing), row `x = 3-\tfrac{11t}{2}`. L2 row `height = \sqrt3\cdot\tfrac t2`.
  L3 row `F U: height = \sqrt3\cdot\tfrac{3(1-2x)}{4}`. L4 check tags at F `-\tfrac{3\sqrt3}{2}` and U `\tfrac{3\sqrt3}{2}`.
  L5 in-between rows `1-2x = 11t-5`, `\tfrac t2=\tfrac{3(11t-5)}{4}`, then `2t = 33t-15`, `31t = 15`, `t=\tfrac{15}{31}`; dot at (0.3387, 0.4190).
  L6 clear the F-U rows; `B Q: height = \sqrt3\cdot\tfrac{5x+3}{7}`; small check: B (x = 3/2) gives 3root3/2, Q (x = -2) gives -root3.
  L7 in-between rows `5x+3 = 18-\tfrac{55t}{2}`, `\tfrac{7t}{2}=18-\tfrac{55t}{2}`, then `7t = 36-55t`, `62t = 36`, `t=\tfrac{18}{31}`; dot at (-0.1935, 0.5029).
- **sol1-ratio**: zoom on AP. L0 ticks 15/31 and 18/31 from A, `\tfrac{18}{31}-\tfrac{15}{31}=\tfrac{3}{31}`. L1 `\tfrac{3}{31}\cdot\sqrt{31}=\tfrac{3}{\sqrt{31}}`, then divide by 3: `\tfrac{1}{\sqrt{31}}`.
  L2 "lengths x k, area x k^2" with a small square. L3 `(\tfrac{1}{\sqrt{31}})^2=\tfrac1{31}`, tick on B.
- **sol2**: L0 highlight A-P and D-S. L1 ghost of AP turns 180 degrees about O onto DS, parallel marks. L2 both lines extended faintly, strip shaded, two opposite small sides glow, "gap" arrow perpendicular to AP.
  L3 vertical arrow from BC to EF, two heights `\tfrac{3\sqrt3}{2}` stacked, `3\sqrt3`. L4 outline A-P-D-S. L5 AD = 6, dashed height `\tfrac{\sqrt3}{2}` from P (same below for S).
  L6 `2\times\tfrac12\cdot6\cdot\tfrac{\sqrt3}{2}=3\sqrt3`, link to the big height. L7 `\sqrt{31}\times gap = 3\sqrt3`.
  L8 `gap = \tfrac{big height}{\sqrt{31}}`, squared `\tfrac1{31}`. L9 chip "opposite lines parallel? measure the gap".
- **traps**: one side CD redrawn as a straight bar C to D, P moves by a cut to each wrong spot (no slide through the others).
  L0 card D: `CP:PD = 1:2`, `\tfrac17`. L1 bar back to 2:1, CP bracket longer. L2 card C: 1:1, `\tfrac1{13}`. L3 card A: 3:1, four pieces, `\tfrac1{57}`. L4 card E: 1:3, four pieces, `\tfrac9{49}`.
- **variant**: L0 same hexagon and six dots, old segments fade out. L1 draw A-U, B-P, then the other four; inner hexagon shaded; "fraction = ?". **try2**: countdown, this figure stays.
- **variant-answer**: L0 highlight A-U and D-R, parallel marks. L1 right triangle with right angle at (-0.5, 0): legs `\tfrac72` and `\tfrac{3\sqrt3}{2}`. L2 `\tfrac{49}{4}+\tfrac{27}{4}=\tfrac{76}{4}=19`, AU = root 19.
  L3 parallelogram A-U-D-R cut along AD = 6; `\tfrac12\cdot6\cdot\tfrac{3\sqrt3}{2}`. L4 `9\sqrt3 = 3\times3\sqrt3`.
  L5 `\sqrt{19}\times gap = 3\times big height`, `gap=\tfrac{3}{\sqrt{19}}\times big height`, `(\tfrac{3}{\sqrt{19}})^2=\tfrac{9}{19}`.
- **recap**: L0 both hexagons, "symmetry -> regular". L1 mini cards "side ratio" and "gap ratio", both `\tfrac{1}{\sqrt{31}}`, then "square it". L2 `<SignOff text="You have got this!" />`.

## Traps in one line each (each recomputed in verify.py)
A 1/57: ratio 3:1 · C 1/13: midpoints · D 1/7: ratio 1:2, backwards · E 9/49: ratio 1:3.

## Thumb
Chip "AMC 10 Practice", hook **"Six Straight Cuts"** ("Cuts" red). Figure: the hexagon, six purple segments, small hexagon green, corner letters only. No numbers, no choices.

## Changed in review
- Narration cut to stay under 7:00: asked has one line (the goal card appears on "in that order"); shorter lines in sol1-cross L0/L6, sol2 L0/L4/L7, traps L1, variant L0, recap L0.
- Traps redraw the whole figure (six segments + small hexagon) at each wrong ratio. sol1-am L0 and variant-answer L1 show where the legs come from (coordinates).
