# Builder brief: 2026-12-25-four-rods-1-4-7-8

Question `amc_practice_amc10_mixed_template:c4-090` (AMC 10, level 4).
Prompt: Quadrilateral \(ABCD\) has \(AB = 1\), \(BC = 4\), \(CD = 7\) and \(DA = 8\). What is the largest possible area of \(ABCD\)?
Core trick: cut along BD into triangles with sides (1, 8) and (4, 7); each is largest with a right angle, and 1² + 8² = 4² + 7² = 65 lets both happen at once.

Choices A 14, B 16, **C 18 (correct)**, D 30, E 36. Variant: AB = 3, BC = 11, CD = 7, DA = 9 → **48** (cut AC this time: that's the twist).
`verify.py` asserts every number and coordinate below. App-first (`"mp4": "pending"`): scenes + Thumb, do NOT render video.mp4. 52 lines. Line refs = `scene[i]`, 0-based.
Hook pattern: **which is bigger / guess first**, as assigned (settled in `sol1-fit[6]`). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Closest sibling: `2026-12-25-square-loses-three-sides` (one side free, reflection). Here all four sides are fixed and the point is whether two right angles fit.

Title: "Sides 1, 4, 7, 8: What's the Largest Area? | AMC 10 Geometry" (60). Thumb hook: **"Stretch or squash?"**
Pairs considered: (1) the chosen one; (2) "4 Rods, 1 Bendy Frame: How Big? | AMC 10 Geometry" + "Bend it best"; (3) "18 or 30? The Bendy Frame Puzzle | AMC 10 Geometry" + "Which bend?"; (4) "Can You Bend This Frame to Its Biggest? | AMC 10" + "1, 4, 7, 8"; (5) "The Right-Angle Trick for 4 Sides | AMC 10 Geometry" + "Most space?".
(1) beats (2) because it states the whole problem and has the search words "largest area"; the thumb adds the bending.

## Figures (maths coords, y up, always to scale, D always on the base line)
Default map: 105 px/unit, screen x = 160 + 105x, y = 760 − 105y. Equations on a right panel, x ≈ 1080–1860.
- **Best frame** (F2): A (0,0), B (0,1), C (2.4,4.2), D (8,0). Right angles at A and C, BD = √65.
- **Intro frame 1** (F1): A (0,0), B (−0.7308, 0.6827), C (2, 3.6056), D (8,0). Right angle at B only; area is between 16 and 17.
- **Generic** (G), for question, asked, try1 and the start of sol1: angle A = 120°: A (0,0), B (−0.5, 0.8660), C (2.1575, 3.8556), D (8,0). Not the best shape.
- **Bending**: angle A = θ, B = (cos θ, sin θ), C = the intersection of circle(B, 4) and circle(D, 7) on the far side of BD from A. Keep θ in 65°–130° (convex there). Recompute C every frame, never tween C in a straight line: the rod lengths must stay fixed.
- **Circle** (sol2): centre M (4, 0.5) = midpoint of BD, radius √65/2 ≈ 4.0311. It spans y from −3.53 to 4.53, so use 75 px/unit there with the base line at y ≈ 520.
- **Variant**: B (0,0), A (0,3), C (11,0), D (8.3077, 6.4615), right angles at B and D. About 75 px/unit.
Colours: triangle ABD (1, 8) green `#0cc281`; triangle BCD (4, 7) purple `#7b61ff`; diagonal dark dashed; wrong red `#ef4343`.
Side labels ≥ 48 px, outside the shape. AB is short (105 px): put its "1" to the left of it.

## Global rules
- No right-angle mark before `sol1-small[4]`. F2 is on screen in the intro WITHOUT marks and without "best". From question to try1 use only G or a gentle bend; don't stop on θ = 90°.
- Never a live area number while bending. No 18 outside the choice row before `sol1-big[2]`; there it is a "≤ 18" ceiling. Green C and the chime only at `sol1-fit[5]`, at line END.
- No √65 and no 65 before `sol1-fit[2]`. No circle and no 324 before sol2.
- Variant: no diagonal and no 130 before `variant-sol`, no 48 before `variant-sol[4]`. `try2` shows only the variant figure as a bent, non-optimal frame and its side lengths.
- "½" rows use `\dfrac12`. All captions with numbers are overridden in `narration.json` under `captions` (key = exact line text: update the key if a line is reworded).

## Scenes
**intro** (frame 0): F1 left, F2 right, same scale (≈ 88 px/unit), both filled the same light colour, side numbers 1, 4, 7, 8 on both, labels "Frame 1" and "Frame 2".
L0 the four rods pulse in both. L1 a "?" on each frame, same size, no hint.

**question**: full prompt card and figure G from the first frame. L0 outline draws, L1 each side and its label light up as named (AB, BC, CD, DA), L2 the goal sentence is highlighted, L3 choice row 14, 16, 18, 30, 36, each pulsing as read, none kept. L4 name line, calm.

**asked**: L0 round hinge dots on the corners; the frame bends (θ 120° → 70° → 125°), the lengths stay on the rods. L1 fill pulses, goal pill "largest area = ?".

**try1**: pause card, question, choices and G visible, `<Countdown seconds={5}>`.

**sol1-small**:
- L0 G; scissors or a dashed cut line hinted.
- L1 diagonal BD draws; the triangles tint green (1, 8) and purple (4, 7), then slide apart a little.
- L2 only the green triangle, AD = 8 flat, B swings on the dotted circle of radius 1 around A. Enlarge the scene around A (or inset at 2.5×), since a height of 1 is small.
- L3 dashed height from B to the base line, labelled h; row `h \le 1`. Show one leaning position with h visibly shorter than the rod.
- L4 the rod stops upright, right-angle mark at A, h = 1.
- L5 `\dfrac12 \cdot 8 \cdot 1 = 4`, chip "green ≤ 4".

**sol1-big**:
- L0 purple triangle turned so CD = 7 lies flat; the rod CB = 4 swings on a dotted circle around C.
- L1 rod upright, right-angle mark at C, `\dfrac12 \cdot 7 \cdot 4 = 14`, chip "purple ≤ 14".
- L2 `4 + 14 = 18`, then "area ≤ 18" as a ceiling line. Small note: "a dent only makes the area smaller".

**sol1-fit** (the aha scene):
- L0 "18 = ceiling. Reachable?" with the two right triangles apart, a "?" between them.
- L1 both BD edges glow, same colour.
- L2 on green: `1^2 + 8^2 = 65`, its long side gets `\sqrt{65}` at line end.
- L3 on purple: `4^2 + 7^2 = 16 + 49 = 65`.
- L4 `BD = \sqrt{65}` on both; the triangles slide and snap into F2 exactly. The one strong motion beat.
- L5 F2 whole, "4 + 14 = 18", choice C green, chime at line END.
- L6 the intro's two frames return. Frame 2 gets right-angle marks at A and C, "18" and a win tick. Frame 1 shows its right angle at B and "< 18".

**sol2-circle**: L0 F2 with its four sides. L1 the circle through A, B, C, D draws; four dots glow; tag "largest area: corners on one circle". L2 BD as diameter, right-angle marks at A and C.

**sol2-formula** (name tag "Brahmagupta's formula" small on screen, not spoken):
- L0 `s = \dfrac{1+4+7+8}{2} = \dfrac{20}{2} = 10`, and `\text{area} = \sqrt{(s-a)(s-b)(s-c)(s-d)}`.
- L1 four rows: `10−1 = 9`, `10−4 = 6`, `10−7 = 3`, `10−8 = 2`.
- L2 `9 \cdot 6 \cdot 3 \cdot 2`, brackets under `9·6 = 54` and `3·2 = 6`, then `54 \cdot 6 = 324`.
- L3 `\sqrt{324} = 18`, `18 \cdot 18 = 324`.
- L4 tip card: "squares match → cut" / "squares don't match → formula".

**traps**: red cards on the right, figure on the left; a small green "18" in a corner.
- L0 A: `\dfrac12 \cdot 4 \cdot 7 = 14`, green triangle ABD left blank with "+4".
- L1 B: `\dfrac12 \cdot 1 \cdot 4 = 2`, `\dfrac12 \cdot 4 \cdot 7 = 14`, `2 + 14 = 16`; triangles ABC and BCD outlined on G.
- L2 their overlap along BC is shaded, side 4 marked "used twice", side 8 "never used".
- L3 D: G cut from A to C; `\dfrac12 \cdot 1 \cdot 4 = 2`, `\dfrac12 \cdot 7 \cdot 8 = 28`, `2 + 28 = 30`.
- L4 right triangle with legs 7 and 8: `AC^2 = 49 + 64 = 113 > 100`, so `AC > 10`.
- L5 rods 1 and 4 laid end to end from A: reach 5, a red gap to C. "5 < 10", 30 struck.
- L6 E: `1 \cdot 8 + 4 \cdot 7 = 8 + 28 = 36`, two missing `\dfrac12` tags pop in red.

**variant**: card "Quadrilateral ABCD has AB = 3, BC = 11, CD = 7 and DA = 9. What is its largest possible area?" with a bent (not optimal) frame, sides lighting up as named.

**try2**: pause card, variant visible, `<Countdown seconds={5}>`.

**variant-sol**:
- L0 cut BD: `3^2 + 9^2 = 90` and `11^2 + 7^2 = 170`, red ≠.
- L1 the cut swaps to AC: `3^2 + 11^2 = 9 + 121 = 130`.
- L2 `7^2 + 9^2 = 49 + 81 = 130`, green =; the frame snaps to the variant figure, marks at B and D.
- L3 `\dfrac12 \cdot 3 \cdot 11 = \dfrac{33}{2}`, `\dfrac12 \cdot 7 \cdot 9 = \dfrac{63}{2}`.
- L4 `\dfrac{33 + 63}{2} = \dfrac{96}{2} = 48`, Answer chime at line END.

**recap**: L0 a rod swings upright on a base, right-angle mark. L1 F2 with both marks and `1² + 8² = 4² + 7²`. L2 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook 96 px: "Stretch or squash?" ("squash?" in red). Figure: G, big, hinge dots on the corners, sides labelled 1, 4, 7, 8, with a faint ghost of the same frame at θ = 70° behind it. No diagonal, no right-angle mark, no area number.

## Packaging
`videos/2026-12-25-four-rods-1-4-7-8/meta.json` is written; replace the line `CHAPTERS` in the description with the chapter lines from `tts.py`.
