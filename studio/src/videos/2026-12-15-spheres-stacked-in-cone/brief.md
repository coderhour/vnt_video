# Build brief: 2026-12-15-spheres-stacked-in-cone

AMC 10-style explainer (app-first), question `amc_practice_amc10_mock_test_template:c2-058` (difficulty 5). Answer
**32π/7** (choice B, index 1). Variant (cone radius 4, height 3, total SURFACE area) answer **36π/5**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (same topic, not the same problem): `2026-12-01-corner-circle-kiss` (circle in a corner, center on the
bisector, r/sin) and `2026-12-01-biggest-cone-in-sphere` (cone + sphere cross-section). Keep visuals different: no
coordinate grid, no bisector construction, no sphere-around-cone picture. Space publishing apart.

Bank prompt (verbatim on the question card): "A cone has base radius \(3\) and height \(4\). A sphere inside it, centered
on the cone's axis, touches the base and the slanted surface. Above it, a second sphere touches the first sphere and the
slanted surface; then a third sphere touches the second and the slanted surface, and so on forever, with every sphere
centered on the cone's axis. What is the total volume of all the spheres?"
Choices (in this order, lettered A–E): `\dfrac{9\pi}{2}`, `\dfrac{32\pi}{7}`, `\dfrac{36\pi}{7}`, `6\pi`, `9\pi`.

Hook pattern: **trap-first** with the assigned character Zeno: "Zeno stacks spheres in a cone forever and gets six pi.
He's wrong." Trap = choice D (6π, the radius ratio used as the volume ratio), index 3, NOT adjacent to the answer (index 1).
The hook names no method and makes no size claim.

## Global rules
- Full question card AND the choice row (A–E) on screen by ~8 s (question L2 at the latest; the reading follows).
- Never show 32π/7, a ✓ on B, "1/4", "3/8", "1/64", "64/63", "5r/3" or "r = 3/2" before the pause ends (try1).
  First appearances: 3/2 in sol1-first L2; 1/4 in sol1-second L4; 1/64 in sol1-chain L2; 9π/2 as a result in sol1-chain L3
  (it is on the choice row before that, fine); 32π/7 as the result only in sol1-sum L4.
- The lead-in line sol1-sum L3 shows no number; the green 32π/7 + ✓ on chip B land on L4 (chime at line end).
- Never show the variant answer 36π/5, "1/9", "1/81" or "4/3" before variant-a. The variant and try2 cards show only the
  variant question (no choices). The variant answer lands on variant-a L5 (its own line), chime at line end.
- Shown == said: numbers listed per line are the new numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- KaTeX ≥ 56 px, numbers ≥ 48 px, `\dfrac` (never `\tfrac`). One equation per row; never chain false equalities
  (write `T = 9π/2 + T/64` and `63/64 · T = 9π/2` as two rows).
- Trap cards red `#ef4343`; correct result green `#21c45d`; spheres primary `#0cc281` (fill 25% opacity, stroke 100%),
  alternating with secondary `#7b61ff` for neighbouring spheres so touching circles read as separate.
- TTS: "x" and "T" and "r" are variables (italic on screen). If `--check` mishears "x" as "ex"-something, keep it; if "T"
  becomes "tea", reword minimally to "the total T" and list it.

## Figures
### A. Pre-pause figure: deliberately OFF-scale (intro, question, asked, try1)
The bank's true 3:4 proportions would let a viewer read the ratio 1/4 off the picture. So draw a taller cone: half-base
3 units, height 2√10 ≈ 6.32 units (labels still read "3" and "4"), slant 7, sphere ratio 0.4. `verify.py` checks that a
viewer reading this figure lands nearest 9π (E), not the answer, and reads a ratio nearer 1/2 than 1/4.
- Cone (side view): apex (560, 150); base ellipse center (560, 790), rx 304, ry 48 (front half solid, back half dashed).
  Slanted sides: lines from apex to (256, 790) and (864, 790).
- Labels: "3" on the base radius (dashed segment from (560,790) to (864,790), label below at (712, 830)); "4" on the axis
  (dashed vertical (560,150)→(560,790), label at (590, 470)). These labels are NOT to scale on purpose.
- Spheres (circles with a soft radial highlight, centered on x = 560): radii 192, 76.8, 30.7, 12.3, 4.9 px; center y
  598, 329.2, 221.7, 178.7, 161.5. Then "…" dots fading toward the apex. Each touches the slanted sides (tangent in this
  drawing) and its neighbour.
- Question card on the right half (x 1000–1880).

### B. Post-pause figure: TRUE scale (sol1, sol2, traps)
On sol1-slice L1 the off-scale figure morphs (≈0.8 s ease) to the true 3:4 shape, then the 3D shading fades to a flat
2D cross-section (triangle + circles).
- Apex (560, 160); base y = 800; 160 px per unit; base corners (80, 800) and (1040, 800).
- Circles centered on x = 560: radii 240, 60, 15, 3.75 px; center y 560, 260, 185, 166.25. Then dots.
- Right touch point of circle 1: (752, 416). (Center (560,560) → (752,416) is perpendicular to the side.)
- Equations go in a right column x 1100–1880.

### C. Variant figure (variant-q, try2): off-scale
Cone half-base 4 units, drawn height 4.2 units (labels "4" and "3"); a wider-looking cone but not true 4:3; drawn
sphere ratio 0.18 (true 1/9). 125 px/unit: apex (560, 275), base y 800, base corners (60, 800) and (1060, 800).
Spheres tangent in this drawing (inradius of the drawn triangle, then ×0.184 each); no numbers besides 4 and 3.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: figure A, big, center-left. A small name tag "Zeno" with a chalk-written result "6π" in red near the cone's
right side; on "He's wrong" a red strike through "6π". No choices yet. Numbers: 6π.

### question, 6 lines
- L1 ("Hi, I'm Vantee."): figure A shifts left (scale ~0.85); the full prompt card and the choice row A–E appear on the
  right, so both are on screen by ~5–8 s. Zeno's tag fades out.
- L2: highlight "base radius 3" and "height 4"; the "3" and "4" labels pulse. Numbers: 3, 4 (10 in "AMC 10" is the
  contest name, shown in the card header "AMC 10-style").
- L3: highlight sentence 2; sphere 1 pulses.
- L4: highlight sentence 3; spheres 2, 3, … light up one after another, then the dots.
- L5: highlight "total volume of all the spheres".
- L6: each choice chip pulses as it is read: 9π/2, 32π/7, 36π/7, 6π, 9π.

### asked, 1 line
Small "What we want" panel: "spheres get smaller toward the tip" (an arrow along the axis pointing up) and
"V₁ + V₂ + V₃ + …" with a "∑ forever" feel (no numbers).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure A + question card + choices still visible, calm.

### sol1-slice (chapter "Solution 1: slice through the tip"), 2 lines
- L1: a vertical cutting plane sweeps through the apex; morph to figure B (true scale), spheres → flat circles.
- L2: base "6" label, height "4"; the right half triangle (apex, (560,800), (1040,800)) fills pale purple with labels
  3, 4, 5 (5 on the slanted side). Numbers: 6, 4, 3, 4, 5.

### sol1-rule, 3 lines
- L1: circle 1 highlighted; its center dot on the axis; radius to (752,416) with a right-angle mark. No numbers.
- L2: the little triangle apex (560,160) – touch point (752,416) – center (560,560) outlined green; a copy of the 3-4-5
  half triangle slides next to it (rotated to match); the radius (240 px side) labelled "r" ↔ "3". Numbers: 3, 4, 5, 3.
- L3: tip-to-center segment labelled `d = \dfrac{5}{3}r` (in a green pill; keep it on screen through sol1-second).
  Numbers: 5/3.

### sol1-first, 2 lines
- L1: on circle 1: "r" from base up to the center; "4 − r" from the center up to the apex. Numbers: 4.
- L2: rows `4 − r = \dfrac{5}{3}r`, then `12 = 8r`, then `r = \dfrac{3}{2}` (boxed, green outline). Numbers: 4, 5/3, 3,
  12, 8, 3/2.

### sol1-second, 4 lines
- L1: row `d_1 = \dfrac{5}{3}\cdot\dfrac{3}{2} = \dfrac{5}{2}`; circle 2 gets radius label "x", its center–tip distance
  `\dfrac{5}{3}x`. Numbers: 5/3, 3/2, 5/2.
- L2: the segment between the two centers highlighted, label `\dfrac{3}{2} + x`. Numbers: 3/2.
- L3: row `\dfrac{5}{2} − \dfrac{5}{3}x = \dfrac{3}{2} + x`. Numbers: 5/2, 5/3, 3/2.
- L4: row `x = \dfrac{3}{8}`, then a pill `\dfrac{3}{8} = \dfrac{1}{4}\cdot\dfrac{3}{2}`. Numbers: 3/8, 1/4, 3/2.

### sol1-chain, 3 lines
- L1: zoom/scale animation: the whole picture (triangle + circle 1) shrinks toward the apex by 1/4 and lands exactly on
  circle 2; repeat once more onto circle 3. "× 1/4" arrows between consecutive radii. Numbers: 1/4.
- L2: row `\left(\dfrac{1}{4}\right)^3 = \dfrac{1}{64}`. Numbers: 1/4, 3 (the cube), 1/64.
- L3: row `V_1 = \dfrac{4}{3}\pi\left(\dfrac{3}{2}\right)^3`, then `V_1 = \dfrac{9\pi}{2}`. Numbers: 4/3, 3/2, 3, 9π/2.

### sol1-sum, 4 lines
- L1: bracket all spheres "T"; then bracket spheres 2, 3, … and label it "T/64" (it is the whole chain shrunk). Numbers: 64.
- L2: rows `T = \dfrac{9\pi}{2} + \dfrac{T}{64}` and `\dfrac{63}{64}\,T = \dfrac{9\pi}{2}`. Numbers: 9π/2, 64, 63/64.
- L3: row `T =` with an empty box (no number). Nothing else new.
- L4: `T = \dfrac{32\pi}{7}` in green, chip B gets ✓ (choice row slides back in at the bottom), chime at line end.

### sol2 (chapter "Solution 2: the copycat cone"), 6 lines
Fresh figure B (flat cross-section), no equations from sol1.
- L1: row `r = \dfrac{\text{area}}{\text{half perimeter}} = \dfrac{12}{8}`. Numbers: 12, 8.
- L2: `= \dfrac{3}{2}`; a horizontal line at the top of circle 1 (height 3 → y = 800 − 480 = 320), label "3". Numbers: 3/2, 3.
- L3: the small triangle above y = 320 (apex (560,160), base from (440,320) to (680,320)) flashes; label its height "1",
  and a ghost of the big triangle shrinks onto it: "× 1/4". Numbers: 1, 1/4, 4.
- L4: circle 2 highlighted as the small triangle's own first circle. Numbers: 1/4.
- L5: row `T = \dfrac{9\pi/2}{1 − \dfrac{1}{64}}`, then (second row) `T = \dfrac{32\pi}{7}`. Numbers: 1, 1/64, 32π/7.
- L6: card "Pick it when a slice leaves a smaller copy of the whole shape." No numbers.

### traps (chapter "Common traps"), 4 lines
Four red trap cards, one per line, each with the chip it explains.
- L1: chip A `\dfrac{9\pi}{2}`: only sphere 1 shaded; the others glow "still count". Numbers: 9π/2.
- L2: chip C `\dfrac{36\pi}{7}`: card "radius ratio 1/2 ✗ → real ratio 1/4". Numbers: 36π/7, 1/2, 1/4.
- L3: chip D `6\pi` with a "Zeno" tag: card "volume ratio 1/4 ✗ → real ratio 1/64". Numbers: 6π, 1/4, 1/64.
- L4: chip E `9\pi`: two equal circles side by side vs. the real small circle 2. Numbers: 9π.

### variant-q (chapter "Your turn: a variant"), 2 lines
Figure C (off-scale) with labels 4 (base radius) and 3 (height). Card: "Base radius 4, height 3. Spheres stack the same way,
forever. Total SURFACE area of all the spheres?" L1 numbers: 4, 3. L2: highlight "surface area".

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-a, 5 lines
Switch figure C to the true 4:3 cross-section, 125 px/unit: apex (560, 425), base y 800, corners (60, 800) and
(1060, 800). Circle 1: radius 166.7 px, center (560, 633.3); its top at y 466.7; circle 2: radius 18.5 px, center
(560, 448.1); then dots.
- L1: rows "base 8, sides 5", `\dfrac{12}{9} = \dfrac{4}{3}`. Numbers: 8, 5, 12, 9, 4/3.
- L2: line at height 8/3; tiny triangle above with height 1/3; `\dfrac{1/3}{3} = \dfrac{1}{9}`. Numbers: 8/3, 1/3, 1/9, 3.
- L3: rows `\left(\dfrac{1}{9}\right)^2 = \dfrac{1}{81}`, `S_1 = 4\pi\cdot\dfrac{16}{9} = \dfrac{64\pi}{9}`.
  Numbers: 1/81, 4, 16/9, 64π/9.
- L4: row `S = \dfrac{64\pi}{9} \div \dfrac{80}{81}` with `S =` result box empty. Numbers: 80/81.
- L5: `\dfrac{36\pi}{5}` green, chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "Spheres in a cone = one picture, shrunk again and again by the same ratio." Small figure B in a corner. No numbers.
- L2: card "Find the ratio → cube it for volume → total = first ÷ (1 − ratio)". No numbers (the "1" is the formula's).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Until next time!" />` (sign-off line: "Next time you hold an ice cream cone,
  picture tiny scoops all the way up. Until next time!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Think It's 6π?"** ("6π" in red). Figure: figure A (off-scale cone) big, with 4
or 5 glowing spheres and fading dots toward the tip. Never 32π/7, no choice row, no ratio.

## Title options (title | thumb hook)
1. `Infinite Spheres in a Cone: Total Volume? | AMC 10 Geometry` (59) | "Think It's 6π?"  ← picked
2. `Spheres Stacked Forever in a 3-4 Cone | AMC 10 Geometry` (55) | "Add Them ALL?"
3. `Zeno's Cone: Spheres All the Way Up | AMC 10 Geometry` (53) | "Think It's 6π?"
4. `A Cone Full of Shrinking Spheres | AMC 10 Geometry` (50) | "Sum to Infinity?"
5. `Endless Spheres, One Cone: Add the Volumes | AMC 10 Geometry` (60) | "Forever Adds Up?"
Pick 1 over 3: it carries the search words a parent or kid types ("infinite spheres", "cone", "total volume"); 3's "Zeno"
means nothing in search.
