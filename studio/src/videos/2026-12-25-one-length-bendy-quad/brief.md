# Builder brief: 2026-12-25-one-length-bendy-quad

Question `amc_practice_amc10_geometry_template:c5-103` (AMC 10, level 4)
Prompt: Convex quadrilateral \(ABCD\) has \(AB=BC\), \(\angle ABC=120^\circ\), \(\angle ADC=60^\circ\) and \(BD=8\). What is the area of \(ABCD\)?
Choices: A 16√3/3, B 8√3, **C 16√3** (correct), D 64√3/3, E 32√3.
Core trick: spin triangle BCD by 120° about B so BC lands on BA; angles A + C = 180°, so the shape becomes one 8-8-120° triangle.
Variant: AB = BC, right angles at B and D, BD = 10 → **50**. `verify.py` asserts every number and coordinate below. Line refs = `scene[i]`, 0-based.
Hook pattern: **surprise**, as assigned (true: every shape that fits the clues has the same area). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Closest sibling: `2026-12-24-spin-three-meets-five` (also spins a piece, but two sides are given and the shape is on a circle). Keep the look different: no circle here.

Title + thumb pairs considered:
1. **"4 Sides, Only One Length Given: Area? | AMC 10 Geometry" + "Is 8 Enough?"** (chosen)
2. "The Shape Bends. Its Area Doesn't! | AMC 10 Geometry" + "How is that possible?"
3. "Can You Find the Area From One Diagonal? | AMC 10 Geometry" + "Just an 8?"
4. "Two Angles and an 8: What's the Area? | AMC 10 Geometry" + "Spin it?"
5. "The One-Spin Trick for This Shape | AMC 10 Geometry" + "Where's the triangle?"
Chosen over #2: it states the puzzle by itself, and the thumb asks the doubt a viewer feels; #2 gives away the video's surprise.

## Global rules
- Never show 16√3 outside the choices row before `sol1-area[6]`; badge C on the same line. No live area readout in the intro morph.
- Not before `sol1-angles[3]`: "∠A + ∠C = 180°". Never print the sizes of the angles at A and C (they are about 113.4° and 66.6° here, and they change when the shape bends); mark them with coloured arcs only.
- Not before `sol1-spin[3]`: point E. Not before `sol1-triangle[2]`: any 30°. Not before `sol1-area[0]`: the height. Not before `sol2-cut`: F, G.
- Right-angle marks only at G (height foot) in `sol1-area`, at F and G in `sol2-*`, and at B and D in the variant. Triangle BCD LOOKS nearly right-angled at B (it is 83.4°): never mark or mention that angle.
- Never print a length for AB, BC, CD or DA: none is given. AB and BC carry one equal tick each.
- Diagonal BD is dashed with label 8 from the first frame (it is given).
- Colours: outline dark ink; triangle ABD light green fill `#0cc281`; triangle BCD (the piece that spins) light purple fill `#7b61ff`, same purple after the spin; angle A arc green, angle C arc purple; traps `#ef4343`; correct `#21c45d`.
- KaTeX with `\dfrac`, ≥ 48 px, white halos on figure labels. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure (true to scale, y UP; compute from formulas)
D (0, 0), A (3√3, 0), B (4√3, 4), C (2.5√3, 7.5). E (8√3, 0) = D spun. F (2√3, 6) = foot of the height from B on CD. G (4√3, 0) = foot from B on line DA, directly below B and 1.73 units past A.
AB = BC = √19, DA = 3√3, CD = 5√3 (build facts only, not for the screen).
Spin = 120° about B, **counterclockwise as seen on screen** (D swings along the bottom): C → A, D → E, F → G.
- Map Q (`intro` to `sol1-angles`, `traps` smaller): screen = (110 + 80x, 770 − 80y): D (110, 770), A (526, 770), B (664, 450), C (456, 170). Right panel x 800–1880.
- Map S (`sol1-spin` to `sol2-area`): screen = (120 + 60x, 590 − 60y): D (120, 590), A (432, 590), B (536, 350), C (380, 140), E (951, 590), F (328, 230), G (536, 590). D's swing has radius 480 px and dips to y = 830; that is why the scale is 60. Right panel x 1060–1880.
- Map V (variant): D (0, 0), A (4.5, 0), B (5√2, 5√2), C (0, 10√2 − 4.5), E (10√2, 0); screen = (120 + 55x, 685 − 55y): D (120, 685), A (368, 685), B (509, 296), C (120, 155), E (898, 685). Spin 90° counterclockwise on screen about B: C → A, D → E; the swing dips to y = 846.
Labels: D below-left, A below, B right (above, once E exists), C above, E below-right, F to the left of side CD, G below. "8" beside the middle of BD, on the A side.

## Scenes
- **intro** (map Q): frame 0 has the whole figure with ticks, 120°, 60°, 8 and letters. [0] D and B stay still while A slides along the ray DA and C along the ray DC: DA = a goes from 3√3 to 5√3 and back, DC = 8√3 − a, A = (a, 0), C = (DC/2, DC·√3/2). Every frame then satisfies all the clues (checked). Chip "same area" with a lock. [1] lock icons pop on 120°, 60° and 8; the ticks on AB and BC pulse. The shape stops on the figure's position.
- **question**: full question card and choices A–E on the right from the first frame. [0] ticks on AB, BC; [1] 120° at B, then 60° at D; [2] BD and 8 pulse, then sweep "area". [3] name line, nothing new, no wordmark.
- **asked**: [0] outline traces round the four corners; AB and BC glow. [1] BD glows, then the whole inside shades: "area = ?".
- **try1**: pause card; figure, question and choices visible.
- **sol1-angles**: [0] arcs with "?" at A (green) and C (purple). [1] "∠A + ∠B + ∠C + ∠D = 360°". [2] "120° + 60° = 180°". [3] row "∠A + ∠C = 360° − 180° = 180°", boxed; keep it as a small chip on screen until `sol1-straight` ends.
- **sol1-spin** (move to map S; first the question card leaves): [0] the two fills appear, pieces drift ~10 px apart along BD and back. [1] AB and BC glow, pin on B. [2] the aha, one strong beat: the purple triangle rotates rigidly 120° about B, a faint dashed ghost stays behind; BC settles on BA. [3] D's arc trail glows and E pops.
- **sol1-straight**: [0] green arc at A, then the purple arc beside it (the old angle C, with a thin arrow from C's ghost). [1] both arcs make a half circle: "180°"; line D–A–E draws bold. [2] seam AB fades to a hairline; outline D–B–E; "same area" chip.
- **sol1-triangle**: [0] BD "8", then BE "8". [1] at B the green part and the purple part light in turn, then one arc "120°"; on the ghost show that the same two parts made the old angle at B. [2] "180° − 120° = 60°", then "30°" at D and at E.
- **sol1-area**: [0] height BG with right-angle mark; both halves tint. [1] the left half DGB is mirrored across DG as a dashed copy below (its lower corner (4√3, −4) = screen (536, 830)); "30° + 30° = 60°" at D (the reason it is equilateral), then its outline flashes with "8" on all three sides. [2] vertical side 8 is cut in half: "4" on BG; the mirror copy fades. [3] "DG² = 8² − 4² = 64 − 16 = 48". [4] "48 = 16 × 3", "DG = 4√3". [5] "DE = 2 × 4√3 = 8√3". [6] "½ × 8√3 × 4 = 16√3", badge C, chime at the end of the line.
- **sol2-cut** (map S, original shape again, no E, no ghost): [0] BF with right-angle mark, letter F. [1] side DA extends as a dashed line past A; BG with mark, letter G. [2] tint triangle BCF purple, triangle BAG as an empty dashed amber outline; ticks on BC and BA glow. [3] arc at C (purple) and the big arc at A (green), "∠C + ∠A = 180°". [4] small arc BAG in purple, "small angle + ∠A = 180°", then "small angle = ∠C". [5] triangle BCF lifts off and turns 120° about B (counterclockwise on screen) into BAG; ghost stays at C.
- **sol2-area**: [0] kite D–G–B–F filled, ticks on BF and BG, marks at F and G. [1] BD solid, halves tint; 60° at D splits into two equal arcs. [2] "30°", "8", then "4" on BF and BG, "4√3" on DF and DG. [3] "½ × 4 × 4√3 = 8√3" on each half, "2 × 8√3 = 16√3 ✓", soft chime. [4] small copy of the intro morph (same formula, clues locked). [5] two pills with tiny icons: "Spin → one big triangle", "Trim + patch → right angles".
- **traps** (one card at a time, right panel; left: the triangle D–B–E with height 4, bottom sides 4√3): [0] B: one half tinted, "½ × 4√3 × 4 = 8√3". [1] E: "8√3 × 4 = 32√3", missing "½" in red. [2] D: "if DG = 8: height = 8/√3, area = 8 × 8/√3 = 64√3/3", label 8 in red on DG. [3] the red 8 jumps to the slanted side BD. [4] A: "4 ÷ √3" in red, "area = 4/√3 × 4 = 16√3/3". [5] "4 × √3 ≈ 6.9 > 4" green, "4 ÷ √3 ≈ 2.3 < 4" red.
- **variant** (map V): question card on the right, no choices. [0] ticks on AB, BC; right-angle marks at B and D. [1] BD dashed, "10"; "area = ?".
- **try2**: pause card, figure and card visible.
- **variant-sol**: [0] "90° + 90° = 180°", arcs at A and C, "∠A + ∠C = 180°". [1] spin the triangle BCD 90° about B, ghost, E pops, line D–A–E bold. [2] "10" on BD and BE, right-angle mark at B between them. [3] "½ × 10 × 10 = 50", green badge, chime at the end of the line.
- **recap** (map S): [0] short replay of the spin. [1] the two arcs at A join into 180°, big triangle outlined. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Is 8 **Enough?**" (96 px, "Enough?" in red). Figure big on the right: ABCD with ticks on AB and BC, 120° at B, 60° at D, dashed diagonal with a big 8. No spun piece, no E, no heights, no choices.
