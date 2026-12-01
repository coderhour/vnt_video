# Build brief: 2026-11-30-hexagon-pinwheel-core

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c5-134` (difficulty 5). Answer **1/13**
(choice B, index 1). Variant (join each corner to the midpoint of the NEXT side) answer **4/7** (not a main choice).
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on, plus `captions` overrides for every line with fractions/roots/degrees.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). App-first: meta.json has `"mp4": "pending"`.

Bank prompt (verbatim on the question card): "In regular hexagon \(ABCDEF\), each corner is joined to the midpoint of the
side two steps ahead: \(A\) to the midpoint of \(\overline{CD}\), \(B\) to the midpoint of \(\overline{DE}\), and so on
around, ending with \(F\) to the midpoint of \(\overline{BC}\). The six segments enclose a smaller hexagon, shaded in the
figure. What fraction of the area of \(ABCDEF\) is shaded?"
Choices (A–E, this order): A 4/169, B 1/13, C 1/7, D 2/13, E √13/13 (use `\dfrac`).

Hook pattern: **trap-first** (as assigned): the trap is choice C, 1/7, the famous "one-seventh triangle" result. No
invented statistic. Duplicate check: no existing video uses this problem; the other hexagon videos (turned-hexagon-overlap,
hexagon-arc-chords, hexagon-midpoint-triangles, hexagon-diagonal-regions) are different problems.

Bank note (not a blocker, answer is right): the bank's *explanation* says the neighbours cross AM at 4/13 and 6/13 from A.
They cross at **6/13 and 8/13** (verify.py asserts it); the gap 2/13 and the answer are unchanged. The video uses 6/13 and
8/13. Worth fixing the explanation text in the vnt bank separately.

## Global rules
- Never show 1/13 as a result, a ✓ on B, or the small hexagon's area before sol1-ratio L6 ("One over root thirteen,
  squared, is one over thirteen. Choice B!"). Chime at the END of sol1-ratio L6, sol2 L9 ("…Square it: one over thirteen.
  Same answer!") and variant-answer L6 ("…four over seven!").
- Never show 4/7 before variant-answer L6. variant / try2 show only the variant question + its figure (no choices).
- Pre-pause scenes (intro..try1): no coordinates, no √13, no 6/13, no parallelogram. The shaded figure is fine.
- Shown == said. Numbers ≥ 48 px, KaTeX ≥ 56 px (`\dfrac`), rows end before x ≈ 1880, stage above y ≈ 860. Captions ≤ 2 lines.
- Colours: big hexagon stroke text `#333333`; the six segments secondary `#7b61ff` (2.5 px at stage scale, the
  "spotlight" segment AM thicker 5 px); small hexagon fill primary `#0cc281` ~35 %; trap cards error `#ef4343`;
  answer badges success `#21c45d`. Parallel strip (sol2) fill `#7b61ff` ~12 %.

## Figure (maths coordinates, y UP; flip y for screen)
Side 2, centre O = (0,0). Suggested: O at px (520, 450), 160 px per unit (corners x = 200…840, y = 173…727).
Right panel for equation rows: x ≥ 960. √3 ≈ 1.7321.
- Big hexagon: A (2,0), B (1,√3), C (−1,√3), D (−2,0), E (−1,−√3), F (1,−√3). Labels outside the corners, ≥ 48 px.
- Side midpoints: mid AB (1.5, 0.866), N = mid BC (0, 1.732), M = mid CD (−1.5, 0.866), K = mid DE (−1.5, −0.866),
  mid EF (0, −1.732), M′ = mid FA (1.5, −0.866).
- Six segments (corner → midpoint two sides ahead): A→M, B→K, C→mid EF, D→M′, E→mid AB, F→N.
- Small hexagon (regular, side 2/√13 ≈ 0.555, ~89 px): (0.3846, 0.3997), (−0.1538, 0.5329), (−0.5385, 0.1332),
  (−0.3846, −0.3997), (0.1538, −0.5329), (0.5385, −0.1332). It is turned (not aligned with the big one) — that is true,
  keep it. Its side on AM runs from P6 = (5/13, 3√3/13) ≈ (0.3846, 0.3997) [F's segment crosses] to
  P8 = (−2/13, 4√3/13) ≈ (−0.1538, 0.5329) [B's segment crosses].
- Draw the segments full length (corner to midpoint), never extended to full lines except where the brief says so.
- Nothing misleading: AM does not pass through O (distance ≈ 0.48); no segment passes through a big-hexagon corner other
  than its own. The small hexagon is small (~1/13): do not draw it bigger for readability; zoom the camera instead (sol1-ratio).

Variant figure (same hexagon/scale), segments corner → midpoint of the NEXT side: A→N (0,√3), B→M (−1.5,0.866),
C→K (−1.5,−0.866), D→mid EF (0,−√3), E→M′ (1.5,−0.866), F→mid AB (1.5,0.866). Small hexagon (big, 4/7 of area):
(0.2857, 1.4846), (−1.1429, 0.9897), (−1.4286, −0.4949), (−0.2857, −1.4846), (1.1429, −0.9897), (1.4286, 0.4949).

## Scenes

**intro** (chapter "The question"). Figure on screen from frame 0 (bank figure: big hexagon, six segments, small hexagon
shaded). L1: a red trap chip "1/7?" slides in beside the figure, then a red strike on it at "It's wrong here".
L2: a small thumbnail of a triangle with three cevians to its one-third points and a shaded middle triangle labelled
"famous triangle: 1/7" (grey), then a red ✗ links it to the hexagon ("this hexagon breaks it"). Keep ≤ 8 s.

**question**. L1 shared name line. L2–L4: question card (prompt text, short) on the right; on the figure, as L3 is said,
draw A→M in purple (M dot + "M" label), then B→mid DE, then fade in the other four ("and so on around").
L4: pulse the small shaded hexagon. L5–L6: choice row A–E with `\dfrac` chips (full question + figure up by ~8–10 s).

**asked**. L1: on side AB and BC draw small grey "skip" arcs (1, 2), then a purple arrow to the midpoint of CD; a faint
copy of the same for B (skip BC, CD → mid DE). L2: goal chip "small area ÷ big area = ?".

**try1** (pause). `<Countdown seconds={5}>`, the figure and choices still visible.

**sol1-setup** (chapter "Solution 1: find the small side").
- L1: rotate a ghost copy of the six segments by 60° about O (one smooth turn; 60° maps the figure exactly onto itself,
  so no invalid state); highlight A's segment landing on B's.
- L2: tick marks on all six small-hexagon sides + "regular" chip.
- L3: axes through O; "side 2" label on AB. Faint six equilateral triangles from O (side 2) to show where √3 comes from.
- L4: dots + coordinate tags: A (2, 0), C (−1, √3), D (−2, 0). Height √3 drawn as a dashed vertical from C to the x-axis.
- L5: M on CD with tag (−3/2, √3/2).

**sol1-am**. L1: right triangle under AM: horizontal leg from M to the point (2, 0.866)… (or from A going left 7/2 and
up √3/2), legs labelled "7/2" and "√3/2". L2: row `\left(\tfrac72\right)^2+\left(\tfrac{\sqrt3}{2}\right)^2 = \dfrac{49}{4}+\dfrac34=\dfrac{52}{4}=13`
(split into two rows if wide). L3: AM labelled "√13"; side AB labelled "2" (compare).

**sol1-cross**. Dim all segments except AM (purple, thick), F→N and B→K (both highlighted, secondary tone).
- L1: highlight F→N and B→K. L2: "heights = number × √3" note.
- L3: row `AM:\; y=\sqrt3\cdot\dfrac{2-x}{7}`. L4: row `F N:\; y=\sqrt3\,(1-2x)`.
- L5: row `2-x = 7-14x \Rightarrow x=\dfrac{5}{13}`; dot P6 appears at (0.3846, 0.3997).
- L6: row `B K:\; y=\sqrt3\cdot\dfrac{3x+2}{5}`. L7: row `x=-\dfrac{2}{13}`; dot P8 at (−0.1538, 0.5329).
  (In-between row allowed: `5(2-x)=7(3x+2)`, i.e. `10-5x=21x+14`.)

**sol1-ratio**. Zoom the camera on AM (scale up the figure, small hexagon now readable).
- L1: number line under AM: A at x = 2, M at x = −3/2, bracket "7/2".
- L2: ticks on AM at 6/13 and 8/13 from A (labels "6/13", "8/13"). L3: bracket the piece between = small side, "2/13 of AM".
- L4: row `\dfrac{2}{13}\cdot\sqrt{13}=\dfrac{2}{\sqrt{13}}`, then `\dfrac{2/\sqrt{13}}{2}=\dfrac{1}{\sqrt{13}}`.
- L5: mini picture: unit square → scaled by k → area k² (or hexagon scaled), row "lengths × k ⇒ area × k²".
- L6: `\left(\dfrac{1}{\sqrt{13}}\right)^2=\dfrac{1}{13}`, green ✓ on choice B, chime at end of line.

**sol2** (chapter "Solution 2: a parallel strip").
- L1: highlight A→M and D→M′ (M′ = (1.5, −0.866)); others dim.
- L2: half-turn about O: a ghost of AM rotates 180° onto DM′ (valid at every frame: it's a rigid rotation); "∥" marks.
- L3: extend both as faint full lines across the small hexagon; shade the strip between them (purple ~12 %); its two
  opposite small-hexagon sides glow; double arrow across the strip labelled "gap" (perpendicular to AM).
- L4: vertical double arrow from BC (y = √3) to EF (y = −√3) labelled "2√3", made of two stacked triangle heights √3.
- L5: parallelogram A–M–D–M′ outlined (purple fill ~18 %).
- L6: diagonal AD (length "4") splits it; dashed height from M down to AD labelled "√3/2" (same on M′ below).
- L7: row `2\times\tfrac12\cdot4\cdot\dfrac{\sqrt3}{2}=2\sqrt3`, then the "2√3" of the hexagon height flashes next to it ("the big height!").
- L8: row `\sqrt{13}\times \text{gap} = 2\sqrt3`.
- L9: row `\text{gap}=\dfrac{2\sqrt3}{\sqrt{13}}` → `\left(\dfrac{1}{\sqrt{13}}\right)^2=\dfrac{1}{13}` ✓, chime at end.
- L10: tip card "Parallel opposite lines → measure the gap".

**traps** (chapter "Common traps"). One red card per line, the correct 1/13 small in green for contrast.
- L1 (C, 1/7): mini triangle, sides cut in thirds, three cevians, middle triangle shaded "= 1/7 of triangle"; red "triangle ≠ hexagon".
- L2 (D, 2/13): AM with the small side bracketed: `\dfrac{\text{small side}}{AM}=\dfrac{2}{13}` "a length, not an area".
- L3 (A, 4/169): `\left(\dfrac{2}{13}\right)^2=\dfrac{4}{169}`.
- L4: AM "√13" vs side "2" side by side; ✗ on `AM` as the comparison length, ✓ on the big side.
- L5 (E, √13/13): `\dfrac{\sqrt{13}}{13}=\dfrac{1}{\sqrt{13}}` = side ratio; arrow "square it!" → 1/13.

**variant** (chapter "Your turn: the next midpoint"). Variant figure: L1 draws A→N (mid BC) in purple; L2 adds B→mid CD
and the rest, small hexagon shaded lightly (it's big, ~4/7 — fine, that's the true shape). Question chip "fraction = ?".
**try2** (pause). `<Countdown seconds={5}>`, variant figure still visible.

**variant-answer** (chapter "The next midpoint: the answer").
- L1: highlight A→N and D→mid EF (0, −√3), "∥" marks. L2: right triangle A → (0,0) → N: legs "2", "√3", hypotenuse "√7";
  row `2^2+(\sqrt3)^2=4+3=7`.
- L3: parallelogram A–N–D–(0,−√3); diagonal AD "4"; heights √3 from N and from (0,−√3).
- L4: row `2\times\tfrac12\cdot4\cdot\sqrt3=4\sqrt3=2\times 2\sqrt3`. L5: row `\sqrt7\times\text{gap}=2\times(2\sqrt3)`.
- L6: row `\text{gap}=\dfrac{2}{\sqrt7}\times\text{big height}` → `\left(\dfrac{2}{\sqrt7}\right)^2=\dfrac47` green, chime at end.

**recap** (chapter "Recap"). L1: big hexagon + small regular hexagon with tick marks, "symmetry ⇒ regular".
L2: two mini cards "side: 1/√13" and "gap: 1/√13" → "square: 1/13". L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 10 Practice".
- Hook (96 px): **"Think It's 1/7?"** with "1/7" in red `#ef4343`. (Title: "Hexagon Pinwheel: What Fraction Is Shaded?" —
  no shared key word.)
- Figure, big (right ~55 % of the frame): big hexagon (dark stroke), the six purple segments, the small hexagon shaded
  green, corner labels A–F. No numbers, no answer, no choice row.
