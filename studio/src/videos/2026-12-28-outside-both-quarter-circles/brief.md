# Build brief: 2026-12-28-outside-both-quarter-circles

Question `amc_practice_amc10_mock_test_template:c2-134` (AMC 10, level 5). Answer **A, 1 − π/6 − √3/4 (≈ 0.043)**.
Variant answer **π/3 − √3/4**. Parent: `2026-12-21-bisector-never-both`: reuse its figure component, bisector, corner dots and quarter circles.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of
each answer line. The bank has no figure. Sign-off "You have got this!".

Prompt (verbatim): "Square \(ABCD\) has side length \(1\). A point \(P\) is chosen at random inside the square. What is the probability
that side \(\overline{BC}\) contains a point equally far from \(A\) and \(P\), and side \(\overline{CD}\) contains a point equally far from \(B\) and \(P\)?"
Choices: A \(1-\dfrac{\pi}{6}-\dfrac{\sqrt3}{4}\), B \(1-\dfrac{\pi}{4}\), C \(1+\dfrac{\pi}{6}-\dfrac{\sqrt3}{2}\),
D \(1-\dfrac{\pi}{6}+\dfrac{\sqrt3}{4}\), E \(\dfrac{\pi}{6}+\dfrac{\sqrt3}{4}\).

## What differs from the parent (do not copy these over)
- Two DIFFERENT pairs: BC is tested with A and P, CD with **B and P** (parent: A and P for both). So there are two bisectors.
- BOTH sides must work (parent: either one). Here both CAN work; the parent's "never both" badge, midpoint argument and small square are false here.
- Circles are centred **B and C** (parent: B and D). They cross at E inside the square; no diagonal-AC lens, no two equal lens slices.

## Figure
Maths coordinates, y UP: A(0,0) B(1,0) C(1,1) D(0,1). Screen as parent: side 560 px, A (180,800), B (740,800), C (740,240), D (180,240).
So A bottom-left, B bottom-right, C top-right, D top-left; BC = right side, CD = top side, AD = left side.
- B's quarter circle: radius 1, arc from A to C. C's quarter circle: radius 1, arc from B to D.
- E = (1 − √3/2, 1/2) ≈ (0.134, 0.5), screen (255, 520). EB = EC = BC = 1. Label E to its RIGHT, inside the triangle (the wanted piece on its left is only 75 px wide there).
- Wanted piece: bounded by side AD, arc A to E (B's circle), arc E to D (C's circle). It is a thin curved triangle with corners A, E, D:
  widest at mid-height (0.134) and narrowing to nothing at A and at D (width at height y = 1 − √(1 − min(y, 1−y)²)). Fill the exact path, not a rectangle.
- Example spots (in verify.py): P1 (0.15, 0.75): BC works at (1, 0.19), CD fails. P2 (0.15, 0.25): CD works at (0.832, 1), BC fails.
  P3 (0.05, 0.5): both work, at (1, 0.15) and (0.92, 1). P4 (0.5, 0.5): neither.
- Colours: bisector of AP purple `#7b61ff`, bisector of BP amber. Corner dot blue = nearer the fixed point, green = nearer P.

## Not on screen too early
- The hook gives no odds. Use P1 and P2 only before sol1-overlap; P3 (inside the wanted piece) not before sol1-overlap L0.
- No circle before sol1-bc L5; C's circle not before sol1-cd L2; no shading of the wanted piece before sol1-overlap L0. E not before sol1-overlap L2.
- Overlap value not before sol1-overlap L7. The final expression (outside the neutral choice row) and the tick on A not before sol1-answer L3. "≈ 4%" not before L4.
- Variant value not before variant-sol L3.

## Scenes
- **intro**: figure from frame 0, P at P1, sides BC and CD glowing. L0 "?" on each side. L1 pill "Likely or rare?".
- **question**: full card on the right with all 5 choices. L0 side label "1". L1 P pops. L2 side BC highlighted, dashes to A and P. L3 side CD highlighted, dashes to B and P. L4 nothing new.
- **asked**: P at P1. L0 X slides up BC and stops at (1, 0.19); XA and XP get equal ticks. L1 CD outlined with "B and P"; pill "BC works AND CD works". Do not mark a spot on CD (at P1 there is none).
- **try1**: pause card, question and figure visible.
- **sol1-test** (P1): L0 bisector of AP draws, right-angle mark on AP. L1 two tints, "nearer A", "nearer P". L2 rule card "side crossed ⇔ its ends are in different parts". L3 B gets a blue dot, C a green dot.
- **sol1-bc** (P1): L0 diagonal CA = √2. L1 CP drawn, `CP < √2`. L2 C keeps a green dot. L3 focus BC. L4 `BA = 1`, `BP > 1`. L5 B's quarter circle; card "BC works ⇔ BP > 1".
- **sol1-cd** (move P to P2, bisector of BP, clear the AP one): L0 fixed point is now B: B gets a ring. L1 diagonal DB = √2, D green. L2 `CB = 1`, `CP > 1`, C blue; C's quarter circle; card "CD works ⇔ CP > 1".
- **sol1-overlap**: L0 both circles, wanted piece shaded green, P at P3. L1 `\dfrac{\pi}{4}` on each quarter circle in turn, overlap tinted. L2 E, segments EB, EC, BC each "1". L3 triangle filled, three 60° marks.
  L4 60° slice at B (between BC and BE, arc C to E), `\dfrac{60}{360}\pi=\dfrac{\pi}{6}`; then the slice at C (between CB and CE, arc B to E). L5 both slices on, triangle pulses "×2".
  L6 height from E to BC (horizontal, foot (1, 1/2)): `\sqrt{1^2-(\tfrac12)^2}=\dfrac{\sqrt3}{2}`, area `\dfrac12\cdot1\cdot\dfrac{\sqrt3}{2}=\dfrac{\sqrt3}{4}`. L7 `\dfrac{\pi}{6}+\dfrac{\pi}{6}-\dfrac{\sqrt3}{4}=\dfrac{\pi}{3}-\dfrac{\sqrt3}{4}`.
- **sol1-answer**: L0 `\dfrac{\pi}{4}+\dfrac{\pi}{4}=\dfrac{\pi}{2}`. L1 `\dfrac{\pi}{2}-\left(\dfrac{\pi}{3}-\dfrac{\sqrt3}{4}\right)=\dfrac{\pi}{6}+\dfrac{\sqrt3}{4}`. L2 `1 -` covered; wanted piece pulses. L3 answer badge A, chime. L4 "≈ 0.043".
- **sol2**: clean figure, both arcs. L0 covered part outlined. L1 triangle EBC, `\dfrac{\sqrt3}{4}`. L2 at B: `90° − 60° = 30°`. L3 30° slice ABE (between BA and BE, arc A to E) `\dfrac{\pi}{12}`, then slice DCE (between CD and CE, arc D to E). These three pieces tile the covered part.
  L4 `2\cdot\dfrac{\pi}{12}=\dfrac{\pi}{6}`, then `1-\left(\dfrac{\pi}{6}+\dfrac{\sqrt3}{4}\right)`, tick. L5 tip pill "two equal circles, each through the other's centre → equilateral triangle".
- **traps** (red cards, value + mini square):
  L0 B `1-\dfrac{\pi}{4}`: outside B's circle only. L1 C `1-\left(\dfrac{\pi}{2}-2\left(\dfrac{\pi}{3}-\dfrac{\sqrt3}{4}\right)\right)`: lens of the full circles, mirrored across BC; the right half (x > 1) hatched "outside".
  L2 D `1-\left(\dfrac{\pi}{2}-\left(\dfrac{\pi}{3}+\dfrac{\sqrt3}{4}\right)\right)`: the plus in red. L3 E: covered part shaded.
- **variant**: sides AB (bottom, "A and P") and BC (right, "B and P") highlighted; card with both conditions. **try2**: pause card.
- **variant-sol**: P at P4 (both work). L0 A blue, B green, inside of B's circle shaded. L1 bisector of BP: B blue, C green, inside of C's circle shaded. L2 overlap glows. L3 `\dfrac{\pi}{3}-\dfrac{\sqrt3}{4}`, chime.
- **recap**: L0 one side, one end blue, one green. L1 chips "test the corners → draw the circles → area". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

Ties (an end exactly equally far) have probability 0; the voice skips them.

## Thumb
Chip "AMC 10 Practice", hook **"Likely or Rare?"** ("Rare?" red). Figure: square ABCD, P at P1, sides BC and CD glowing, each with a "?". No circles, no E, no bisectors.
Title "Random Point P: Do Both Sides Work? | AMC 10 Probability": the puzzle's object first; it beat "Two Sides, One Random Point" (no question in it).

## As built (deviations from the plan above)
- P3 in the figure is (0.035, 0.62) (inside the wanted piece, clear of E); verify.py still uses (0.05, 0.5).
- asked / try1 / try2 show the question as short text; try1/try2 use a small figure (scale 0.62) at left so the countdown ring fits; try2 has no choice chips.
- Trap cards show the choice value (C = 1+π/6−√3/2, D = 1−π/6+√3/4 with the red +) instead of the longer derivation, with a mini square and a one-line reason.
- sol1-answer: the stacked working fades out at L3, then the neutral choice grid appears and A turns green with the tick.
- Circle colours: B's circle green (#0cc281), C's circle violet; bisector of AP violet, of BP amber.
- After review: question L2/L3 ring the two points instead of drawing dashes (at P1 the drawn pairs were not equal, and CD has no such point); the BC example X leaves before asked L1; sol2 shows √3/4 inside the triangle; "Rare" is no longer red in the hook and thumb.
