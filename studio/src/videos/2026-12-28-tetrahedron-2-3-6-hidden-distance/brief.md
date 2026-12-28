# Build brief: 2026-12-28-tetrahedron-2-3-6-hidden-distance

Question `amc_practice_amc10_mixed_template:c4-094` (AMC 10, level 4). Badge "AMC 10-style · Level 4". Answer **B = 3√14/7** (index 1, about 1.604). Variant (3, 4, 1) answer **12/13**.
Prompt (verbatim): "Tetrahedron \(OABC\) has right angles \(\angle AOB = \angle BOC = \angle COA = 90^\circ\), with \(OA = 2\), \(OB = 3\) and \(OC = 6\). What is the distance from \(O\) to the plane through \(A\), \(B\) and \(C\)?"
Choices: A \(1\), **B \(\dfrac{3\sqrt{14}}{7}\)**, C \(\dfrac{\sqrt{14}}{2}\), D \(2\), E \(3\). The bank has no figure.

`narration.json` (58 lines) and `verify.py` (`--figs` prints coordinates and captions) are the contract. Lines are 0-based within a scene (L0 = first).
1920x1080, stage above y ~ 860, maths >= 56 px, `\dfrac`, both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line.

## Parent and what differs
Parent `2026-12-25-corner-cut-one-two-three`: a cube corner cut at 1, 2, 3, answer 6/7. Reuse its standing / resting piece, floor and slice components.
- **No cube here**: no cube edge, no "small piece", no 6 that gets struck. The 6 is edge OC and matters. Points are O, A, B, C, not O, P, Q, R.
- The slanted face has sides √13, √40, √45 and area 3√14, so it does NOT fit on dot paper: drop the dot grid. The face area comes from base AB and height CF, with CF from the slice.
- Solution 2 is the flip-and-square rule `1/h^2 = 1/p^2 + 1/q^2`, used twice. The traps and variant are all new.
- The points A, B, C share letters with the choices. Points are plain bold letters beside the figure; choices are always chips. Never put a bare choice letter near the figure.

## Not on screen too early
- 3√14/7 and √14/2 only as plain, identical chips until sol1-solve L3. Before that the distance is `?` or `h`. Never show 1.604 before the answer, and never draw a ruler on the distance.
- F not before sol1-floor L2; H not before sol2-use L1. No √14 in the working before sol1-face L4.
- F is not the midpoint of AB (it is 4/13 of the way from A to B). H is close to F on the slice: true, not a drawing error.
- "less than 2" and crosses on D, E not before traps L1.
- Variant: no foot, no drawn distance in the figure before it is solved, only "distance = ?". 169 not before variant-solve L2, 12/13 not before L3.

## Colours
Floor OAB orange, slanted face ABC purple `#7b61ff` (light fill), distance green `#0cc281`, slice OFC light blue, traps red `#ef4343`, correct `#21c45d`.

## Figures (checked in verify.py)
**Standing** (true orthographic view, azimuth 55°, elevation 25°, Y up; use the function, don't place by eye):
`X = -x sin55 + y cos55`, `Y = -sin25 (x cos55 + y sin55) + z cos25`, with x along OA, y along OB, z along OC.
O (0, 0), A (-1.638, -0.485), B (1.721, -1.039), C (0, 5.438), F (-0.605, -0.655), H (-0.562, -0.220). About 95 px per unit on the question card, 115 when large.
Keep 55° / 25°: at the parent's 65° / 28° the drawn distance, measured with OB, lands nearest the answer. O is BEHIND the slanted face: AB, BC, CA solid; OA, OB, OC dashed; light fills;
right-angle marks at O between each pair of edges (projected parallelograms). Edge labels sit outside the figure where they can.
**Resting on ABC** (floor plane coordinates, z up): F (0, 0), A (1.109, 0), B (-2.496, 0), C (0, 6.226), foot H (0, 0.445), O above it at height 1.604. This is a true turn, not a mirror image. Tween the rotation, not the points. Label the height `h`, no number; leave the foot unnamed in solution 1.
**Floor, true size**: O (0, 0), A (2, 0), B (0, 3), F (1.385, 0.923); right-angle marks at O and F.
**Slice, true size**: O (0, 0), F (1.664, 0), C (0, 6), H (1.545, 0.429); right-angle marks at O and H. Zoom in on O, F, H if labels crowd.
**Rule triangle** (sol2-fact): a plain right triangle such as legs 4 and 3 in drawing units, labelled only p, q, r, h.
**Variant, standing view**: O (0, 0), A (-2.457, -0.727), B (2.294, -1.385), C (0, 0.906). A flat pyramid; about 190 px per unit.

## Scenes
- **intro**: standing pyramid from frame 0, edges labelled 2, 3, 6. L0 all edges pulse once, a "?" floats in the middle. L1 O pulses, the slanted face tints purple, a dashed green stub leaves O with "?".
- **question**: full card (verbatim prompt) and five chips from its first frame, figure at the right. L0 the three right-angle marks. L1 edges light up with 2, 3, 6 on their words. L2 the slanted face, "distance = ?". L3 calm.
- **asked**: L0 the four faces pulse in turn; a faint box corner at O. L1 two grey slanted segments from O to the face, then the green one with a right-angle mark, "shortest = right angle".
- **try1**: question, chips, figure, countdown.
- **sol1-plan**: L0 the pyramid rolls onto ABC. L1 green height from O, label `h = distance`. L2 two cards: "1. easy base → volume", "2. slanted base → height".
- **sol1-volume**: L0 back to standing, floor OAB orange. L1 `\dfrac12 \cdot 2 \cdot 3 = 3`. L2 OC pulses, "height = 6". L3 `\text{volume} = \dfrac13 \cdot \text{base} \cdot \text{height}`, then `\dfrac13 \cdot 3 \cdot 6 = 6`.
- **sol1-floor**: L0 ABC purple, AB bold. L1 `AB^2 = 2^2 + 3^2 = 13`, `AB = \sqrt{13}`. L2 the true-size floor, OF drawn with its right-angle mark. L3 `2 \cdot 3 = 2 \times \text{area}` and `AB \cdot OF = 2 \times \text{area}`. L4 `\sqrt{13} \cdot OF = 6`, `OF = \dfrac{6}{\sqrt{13}}`.
- **sol1-face**: L0 slice OFC fills light blue in the 3D figure, right-angle mark at O ("OC stands straight up from the floor"). L1 AB bold; "AB ⟂ OF", "AB ⟂ OC" → "AB ⟂ the slice". L2 CF bold, right-angle mark at F between CF and AB, "height of ABC".
  L3 the slice lifts out flat; `CF^2 = \left(\dfrac{6}{\sqrt{13}}\right)^2 + 6^2 = \dfrac{36}{13} + 36`, then `= \dfrac{36}{13} + \dfrac{36 \cdot 13}{13} = \dfrac{36 \cdot 14}{13}`. L4 `CF = \dfrac{6\sqrt{14}}{\sqrt{13}}`.
  L5 `\text{area} = \dfrac12 \cdot \sqrt{13} \cdot \dfrac{6\sqrt{14}}{\sqrt{13}} = 3\sqrt{14}` (strike BOTH √13).
- **sol1-solve**: L0 rolls onto ABC, tag "volume = 6" travels with it. L1 `\dfrac13 \cdot 3\sqrt{14} \cdot h = 6`. L2 `\sqrt{14} \cdot h = 6`, `h = \dfrac{6}{\sqrt{14}}`. L3 `\dfrac{6}{\sqrt{14}} \cdot \dfrac{\sqrt{14}}{\sqrt{14}} = \dfrac{6\sqrt{14}}{14} = \dfrac{3\sqrt{14}}{7}`; strong beat, chip B green, chime at the end.
- **sol2-fact**: L0 right triangle, legs p, q. L1 longest side r, height h; `p \cdot q = r \cdot h` with "both = 2 × area". L2 `h = \dfrac{p \cdot q}{r}`. L3 `\dfrac{1}{h^2} = \dfrac{r^2}{p^2 \cdot q^2}`. L4 `= \dfrac{p^2 + q^2}{p^2 \cdot q^2} = \dfrac{1}{q^2} + \dfrac{1}{p^2}`, then the boxed rule `\dfrac{1}{h^2} = \dfrac{1}{p^2} + \dfrac{1}{q^2}`, which stays as a small card through sol2-use.
- **sol2-use**: L0 floor; `\dfrac{1}{OF^2} = \dfrac{1}{2^2} + \dfrac{1}{3^2} = \dfrac14 + \dfrac19 = \dfrac{9 + 4}{36} = \dfrac{13}{36}`. L1 flat slice, green OH, right-angle mark at H. L2 `\dfrac{1}{OH^2} = \dfrac{13}{36} + \dfrac{1}{6^2} = \dfrac{14}{36}`.
  L3 `OH^2 = \dfrac{36}{14}`, `OH = \dfrac{6}{\sqrt{14}} = \dfrac{3\sqrt{14}}{7}`, chime. L4 the 3D figure: "OH ⟂ CF", and "AB ⟂ the slice, OH is in the slice → OH ⟂ AB", then "right angle to two crossing lines in the face → right angle to the plane". L5 two cards, one per way.
- **traps**: L0 OA = 2 bold, A pulses on the plane. L1 green OH beside OA, "distance < 2"; chips D and E crossed. L2 cards `OA = 2`, `OB = 3`. L3 `\dfrac12 + \dfrac13 + \dfrac16 = 1`, beside it in green the right rule `\dfrac{1}{h^2} = \dfrac{1}{2^2} + \dfrac{1}{3^2} + \dfrac{1}{6^2}`.
  L4 `\dfrac{\text{area}}{\text{volume}} = \dfrac{3\sqrt{14}}{6} = \dfrac{\sqrt{14}}{2}`. L5 in green `\dfrac{3 \cdot \text{volume}}{\text{area}} = \dfrac{3 \cdot 6}{3\sqrt{14}}`. Strike the chips or the wrong idea, never a true equation.
- **variant**: the variant figure, labels 3, 4, 1 on their words. **try2**: same figure, "distance = ?", countdown.
- **variant-solve**: L0 `\dfrac{1}{h^2} = \dfrac{1}{3^2} + \dfrac{1}{4^2} + \dfrac{1}{1^2} = \dfrac19 + \dfrac{1}{16} + 1`. L1 `= \dfrac{16 + 9 + 144}{144}`. L2 `= \dfrac{169}{144} = \dfrac{13^2}{12^2}`. L3 `h = \dfrac{12}{13}`, chime. L4 `\dfrac{12}{13} < 1`, OC = 1 pulses.
- **recap**: L0 the main pyramid standing (orange base) and resting (purple base), "same volume". L1 `\dfrac{1}{h^2} = \dfrac{1}{OA^2} + \dfrac{1}{OB^2} + \dfrac{1}{OC^2}`. L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 1: adds 1/2 + 1/3 + 1/6 without squaring · C √14/2: area ÷ volume, upside down and missing the 3 · D 2: edge OA · E 3: edge OB.

## Packaging
Title "Edges 2, 3, 6: Corner to Face, How Far? | AMC 10 Geometry". Replace `CHAPTERS` in meta.json with the tts.py chapter lines.
Thumb: chip "AMC 10 Practice", hook **"Find the Hidden Length"** ("Length" red). Figure: the standing pyramid, big, labels 2, 3, 6, a green "?" by O. No F, H, slice, answer or choices.

## As built
Own `parts.tsx` (general tetrahedron Piece, resting turn = smallest rotation putting ABC flat), `scenes1.tsx`, `scenes2.tsx`. Standing figure is drawn at 90 px/unit (not 95-115) so labels clear the chapter pill and caption. sol1-floor / sol1-face / sol2-use put the true-size floor and slice at the right or left (slice not zoomed). Traps: the unsquared sum is red with a "no squares!" card and chip A crossed (true equation is not struck). Variant solve merges rows `1/9 + 1/16 + 1 = (16+9+144)/144`. Line 5 of sol2-use reworded "Pick this way" -> "Use this way" (TTS misheard).

After review: standing figure 86 px/unit, "6" sits right of OC; "?" and H are tied to their point by a leader line (`Lead`). `asked` keeps the question card and chips; the card also fades in at the end of the intro. sol1-face shows the step 36 = 36·13/13 and OF's length on the slice, then a fresh page for the area. Boxed rule sits right of the working. Variant solve and try2 figures are larger, with 3 and 4 below their edges.
