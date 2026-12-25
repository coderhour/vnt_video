# Builder brief: 2026-12-25-circle-pokes-out-below

Question: `amc_practice_amc10_geometry_template:c1-670` (AMC 10, level 4)
Prompt: Equilateral triangle \(ABC\) is inscribed in a circle of radius \(6\). A smaller circle is tangent to sides \(\overline{AB}\) and \(\overline{AC}\) and is tangent to the big circle from the inside, as shown. What is the radius of the smaller circle?
Core trick: on the diameter from A, tip-to-center is 2r (30° angle) and center-to-touch-point is r, so 3r = 12.
Choices: A 2, B 3, **C 4 (correct)**, D 6, E 8. Variant: 60° pizza slice, straight edges 15 → **5**. `verify.py` asserts every number below.
57 lines. Line refs = `scene[i]`, 0-based. Hook pattern: **surprise** (hugs two sides, pokes out of the third; true: its bottom is at y = −6, side BC at y = −3).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`. App-first: no mp4, keep `"mp4": "pending"`.

Related, not a duplicate: `2026-12-01-corner-circle-kiss` (level 5; same three contacts, but a 6-8-10 triangle, where O is off the bisector: coordinates, bisector theorem, a quadratic). Here everything lies on one mirror line, so there is no Pythagoras and no quadratic, and solution 2 (stretch the triangle) is new. Don't copy its scenes.

Title + thumb pairs considered:
1. **"This Circle Pokes Out of the Triangle | AMC 10 Geometry" + "Half of 6?"** (chosen)
2. "Circle Stuck in a Triangle's Corner | AMC 10 Geometry" + "Not 3!"
3. "One Circle, Two Sides, One Big Circle | AMC 10 Geometry" + "Think It's 3?"
4. "Equilateral Triangle, Two Circles: Not 3! | AMC 10 Geometry" + "How Big?"
5. "Five Lengths, One Radius | AMC 10 Geometry" + "Which One?"
#1 beats #2: the hook is a thing you can see in the figure, it matches the intro line, and "Half of 6?" names the trap without a word from the title.

## Global rules
- Before `sol1-solve[1]`: never show 4 as the radius (only un-highlighted in the choice row); the small radius is "r" everywhere. No highlight on choice C before that line.
- Before `sol1-solve[2]`: never show 8 or 2 as lengths of A–P or O–P. Before `sol1-line[5]`: no 12.
- P appears from `sol1-line[0]`, D from `sol1-line[4]`, T from `sol1-flip[0]`. Intro, question, asked and try1 show the bank figure only (triangle, two circles, O, radius 6).
- The numbers 3 (radius) and "inside circle" picture appear only in `traps[1]`–`[3]` (and 3 in the choice row).
- Variant: no 5, no 2r / r labels before `variant-a`. Don't write "3r = 2R" as a rule anywhere: the variant's line is one radius, not two.
- The circle DOES cross side BC. Never clip it at BC, never put a touch mark or tick on BC. BC cuts it at (±√15, −3); no labels there.
- T is level with O (both at y = 0). Never draw or hint a line T–O.
- Two or three labels want the same vertical line A–D: put A–P (2r / 8) on a bracket LEFT of the line, P–D (r / 4) and O–P (2) on the RIGHT, and the whole 12 on a bracket far left (x' ≈ 60) or as a bar in the right panel.
- Colours: big circle and triangle `#333`, small circle primary `#0cc281` (light fill), the line A–D and the flipped triangle secondary `#7b61ff`, traps `#ef4343`, answer `#21c45d`.
- KaTeX ≥ 48 px, stage above y ≈ 860, `<Countdown seconds={5}>` on both pause cards, right panel x 980–1880.

## Figure (maths plane, y up, O = origin, to scale)
A (0, 6), B (−3√3, −3) ≈ (−5.196, −3), C (3√3, −3), O (0, 0), P (0, −2), D (0, −6), T (−2√3, 0) ≈ (−3.464, 0) on AB, T′ (2√3, 0) on AC, P′ = P flipped over AB = (−4√3, 2) ≈ (−6.928, 2).
Stretched triangle: B₁ (−4√3, −6), C₁ (4√3, −6).
- **Main view**, all scenes: x' = 480 + 56x, y' = 470 − 56y. A (480, 134), B (189, 638), C (771, 638), O (480, 470), P (480, 582), D (480, 806), T (286, 470), T′ (674, 470), P′ (92, 358), B₁ (92, 806), C₁ (868, 806). Big circle 336 px, small circle 224 px.
- Labels: A above, B left-below, C right-below, D below (its label must end above y' 860), O right of the line, P right of the line, T just left of AB, P′ above-left. Radius 6 of the big circle: from O going right and slightly down, as in the bank figure (end (6cos12°, −6sin12°) → (809, 540)).
- **Variant view**: tip at top, x' = 480 + 44x, y' = 120 − 44y (tip at the origin, y up). Tip (480, 120), edge ends (150, 692) and (810, 692), crust arc centre = tip, radius 660 px, lowest point (480, 780). Pepperoni centre (480, 560), radius 220 px, touching the edges at (289.5, 450) and (670.5, 450).

## Scenes
- **intro**: main view from frame 0, large. [0] the two touched sides AB, AC glow, then BC, and the part of the circle below BC fills a stronger green with a small "pop". [1] "?" with a radius arrow in the small circle.
- **question**: figure left, full question card + choice row right from the first frame. [0] name line, no wordmark. [1] triangle glows with equal ticks on the three sides. [2] big circle glows, dots at A, B, C, radius 6. [3] pulse the three contacts in turn: on AB (T's place), on AC (T′'s place), at the bottom (no letters). [4] sweep the goal. [5] choices light up in turn.
- **asked**: [0] three chips "AB ✓", "AC ✓", "big circle ✓" with their contact dots. [1] BC dashed, chip "BC: crosses, that's OK". [2] r on a radius of the small circle.
- **try1**: pause card, question, figure and choices visible.
- **sol1-line**: [0] dot P. [1] perpendiculars from P to AB and AC, both labelled r, right-angle marks (no letter T yet). [2] dashed line from A through P; two equal arcs at A. [3] dot O lands on the line; fold the right half of triangle ABC onto the left and back. [4] the line runs on A → O → D; label D. [5] A–D solid violet, "AD = 2 · 6 = 12", with 6 on A–O and 6 on O–D for a moment, then only 12 in the panel. The two perpendiculars fade.
- **sol1-touch**: [0] zoomed inset on the right: two generic circles touching from inside at a spot S placed at an angle (not at the bottom), with their shared tangent line. [1] the two radii to S, one right-angle mark. [2] the radii lie on one line; both centers and S light up. Then in the main figure the line A–D glows. [3] main figure: A gets a grey "circle stays below", D pulses as the touching spot. [4] P–D labelled r.
- **sol1-flip**: [0] radius P–T, label T, r. [1] right-angle mark at T, arc at A split "60° ÷ 2 = 30°", triangle A P T filled violet. [2] triangle APT flips over AB (3-D style fold with scaleX along the normal of AB) and lands on A P′ T. It goes outside the big circle: fine, keep the big circle faint. [3] "30° + 30° = 60°" at A; equal ticks on A–P and A–P′. [4] outline A P P′, arcs 60° at all three corners. [5] on P–P′ "r + r = 2r" (at T the two right angles make it straight: show both marks), then "2r" on A–P.
- **sol1-solve**: [0] the flipped copy fades; brackets 2r and r; panel "2r + r = 3r". [1] "3r = 12", "r = 4", badge C with the chime at the END of the line; choice C green. [2] "AP = 2 · 4 = 8", "OP = 8 − 6 = 2", "2 + 4 = 6 ✓".
- **sol2** (fresh main view, line A–D kept thin): [0] tangent at D (y' = 806) drawn full width, right-angle mark at D, parallel arrows on it and on BC (both square to A–D). [1] AB and AC extend to B₁, C₁ in violet, "60°" at all three corners; no letters needed at B₁, C₁. This is the strong motion beat. [2] the three contacts pulse. [3] segments P–A, P–B₁, P–C₁; three tints; "base s, height r" on each (perpendiculars r to the three sides, equal ticks on the sides). [4] panel: "3 · ½ · s · r = ½ · s · h", then "h = 3r". [5] "h = AD = 12", "3r = 12", "r = 4 ✓", chime at the end. [6] pill "touches only 2 sides → draw the 3rd".
- **traps** (figure left with all of A, O, P, D; one red card per choice at the right): [0] the choices 2, 3, 6, 8 in red, each with "?". [1] B: "6 ÷ 2 = 3", red dashed circle centre O radius 3 (168 px) touching AB, BC, CA; small green circle fades to an outline. [2] the thin 30° triangle A–O–midpoint-side: side AB touched at (−3√3/2, 1.5) → (334.5, 386); labels AO = 6 = 2 · 3, 3. [3] arrow from the red circle's bottom (480, 638) to D, "gap". [4] A: O–P glows, "OP = 2". [5] D: big radius glows 6, "r < 6". [6] E: A–P glows, "AP = 8 = 2r".
- **variant-q**: variant view drawn as a pizza slice with one pepperoni, card: "60° slice, straight edges 15. The crust is an arc centered at the tip. A round pepperoni touches both edges and the crust. Radius = ?". [0] 60° arc at the tip, 15 on an edge. [1] arc glows, dot on the tip labelled "center of the crust". [2] the three contacts pulse.
- **try2**: pause card, card and slice visible.
- **variant-a**: [0] middle line, "30° + 30°", bracket 2r tip → center. [1] bracket r center → crust. [2] whole line = 15 (swing an edge onto the middle line to show it is the same radius); red struck "2 · 15". [3] "3r = 15", "r = 5", badge and chime at the end.
- **recap**: [0] card 1: 60° corner with a circle, "2r" and "r". [1] card 2: main figure, A–P–D lit, "2r + r". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook **"Half of 6?"** at 96 px ("6?" in red). Main figure big at the right, thick strokes: big circle, triangle, green small circle with the part below BC in stronger green, radius 6 of the big circle, a "?" in the small circle. No 4, no letters, no line A–D, no choices.

## Description
Replace the line "CHAPTERS" in `videos/2026-12-25-circle-pokes-out-below/meta.json` with the chapter lines from tts.py.
