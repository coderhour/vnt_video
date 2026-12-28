# Build brief: 2026-12-28-ball-in-cut-off-cone-ring

Question `amc_practice_amc10_mock_test_template:c3-012` (AMC 10, level 4). Answer **B = 64π** (index 1). Variant (radii 4 and 12): **36π**.
Prompt (verbatim): "A frustum of a right circular cone has bottom base radius \(20\) and top base radius \(5\). A sphere is inscribed in the frustum, tangent to both circular bases and to the slanted lateral surface. What is the area of the circle formed by the points where the sphere touches the lateral surface?"
Choices: A \(16\pi\), B \(64\pi\), C \(100\pi\), D \(225\pi\), E \(289\pi\). The bank has no figure.

Parent: `2026-12-25-kite-from-touch-points`. The axial slice here IS its figure (trapezoid 10 and 40, circle radius 10), so its `P` helper, fold, corner-A mirror, walk and quarter-turn visuals can be reused.
**What differs:** a solid (3D intro, question, slice, spin); no kite anywhere (never draw PQRS joined, no 160, no kite area); the goal is the ring's radius 8, then 8² π;
the height is found only in solution 2; parent's "cut off the corners" is dropped; traps, variant and recap are new. The trapezoid's bases are 10 and 40, but the voice only uses the radii 5 and 20: don't label 10 or 40.

`narration.json` and `verify.py` are the contract. Line refs = `scene[i]`, 0-based. App-first (`"mp4": "pending"`): do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the lines tts.py prints.
Badge "AMC 10-style · Level 4". Both pauses `<Countdown seconds={5}>` with the question card visible. Chime at the END of `sol1-area[1]` and `variant-sol[3]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Not on screen too early
- 8 as the ring's radius only from `sol1-width[4]`; 64π worked out / choice B highlighted only from `sol1-area[1]` (the plain choice row shows 64π from `question` on: fine).
- Split labels 5 and 20 on the slanted side: from `sol1-tangent[3]`; 25 from `[4]`. (5 and 20 as the given radii: from `question[1]`.)
- Height 20 only from `sol2-ball[3]`, ball radius 10 only from `sol2-ball[4]`. Not in solution 1: "we never needed the size of the ball".
- Never say or draw "the ring is narrower than the ball" before `traps[2]`; no radius of the ball in intro or question.
- Variant: no 16, 2, 6 or 36π before their lines.

## Figures (to scale, no unit grid, no "not to scale" tag)
Colours: frustum / trapezoid ink `#333`, ball secondary `#7b61ff` (light tint), ring primary `#0cc281` (thick), center line dashed grey, traps `#ef4343`, correct `#21c45d`. KaTeX, `\dfrac`, ≥ 48 px, stage above y ≈ 860.
- **Slice** (y up): A (−5, 20), top right (5, 20), bottom right (20, 0), D (−20, 0); circle center O (0, 10), radius 10; P (0, 20), Q (8, 16), R (0, 0), S (−8, 16).
  `P(x, y) = (500 + 20x, 700 − 20y)`: D (100, 700), A (400, 300), S (340, 380), Q (660, 380), O (500, 500). Right panel x 1010–1880.
  S and Q are ABOVE the center (y 16 vs 10): never at the widest part. Labels A, P above the top; D, R below the bottom; S, Q outside the legs. The two right corners stay unlettered.
- **3D view** (tilted a little from above): point (x, y, z) goes to `(500 + 20x, 700 − 20·(0.96y − 0.28z))`, z towards the viewer. Horizontal circles become ellipses with ry = 0.28 rx:
  bottom center (500, 700) rx 400 ry 112; top center (500, 316) rx 100 ry 28; ring center (500, 392.8) rx 160 ry 44.8. The ball's outline is a true circle, center (500, 508), r 200 (verify.py checks that the ring stays inside it).
  Sides: the two outer tangent lines of the top and bottom ellipses (close to (100, 700)–(400, 316) and its mirror). See-through frustum: back half of each ellipse dashed, front half solid.
  Put the bottom "20" inside the bottom disc, so nothing goes below y ≈ 815.
- **Variant slice** (y up): top half-width 4, bottom half-width 12, height 8√3 ≈ 13.86, center (0, 6.93), radius 6.93, touch points (±6, 10.39). `P(x, y) = (500 + 33x, 720 − 33y)`. Do not label the height or the ball's radius (not needed, irrational).
  Variant 3D view: same tilt with these numbers, bottom center at (500, 700).

## Scenes
- **intro** (3D from frame 0): [0] the ball settles into the frustum, the lid closes; a small lampshade icon is fine. [1] the ring glows and is traced once around, "?" beside it.
- **question**: 3D figure left; full question card + choice row A–E on the right from the scene's first frame. [0] name line, no wordmark. [1] a faint whole cone, its tip lifts off and fades; then radius arrows "20" and "5" as spoken. [2] short flashes at the top, the bottom, then the side. [3] ring fills lightly, "area = ?".
- **asked**: [0] dashed center line, arrow from it to the ring, "r = ?". [1] "area = π r²".
- **try1**: pause card, question and figure visible.
- **sol1-slice**: [0] a vertical plane passes through the center line; front half fades. [1] it turns flat into the slice figure (cross-fade 3D to slice, same center and scale; no half-tilted invalid shapes). [2] A, D, then P, Q, R, S as named. [3] slice shown in the tilted view; S runs once around the ring ellipse. [4] back to flat, horizontal from S to the dashed center line, "ring radius = ?".
- **sol1-tangent**: [0] the center line becomes the fold line (same dashed line); left half mirrors onto the right and back. [1] AP "5", then DR "20". [2] zoom to A: line A–O dashed, AP and AS mirror images, equal ticks. [3] AS "5"; at D, DR and DS with a different tick count, DS "20". [4] "AD = 5 + 20 = 25".
- **sol1-width**: [0] dot walks from A down to S; "?" on the horizontal at S's level. [1] "5/25 = 1/5". [2] horizontals "5" at A's level and "20" at D's level, "20 − 5 = 15". [3] arrow 15 left along the bottom (x −5 to −20), small arrow 3 left at S's level ((−5, 16) to S), "1/5 × 15 = 3". [4] "5 + 3 = 8".
- **sol1-area**: [0] back to 3D, ring radius "8", "8² = 64". [1] "area = 64π", badge B. [2] ball outline fades to a ghost, "ball's size: not used".
- **sol2-ball** (slice): [0] circle pulses, "ball radius = ?". [1] vertical from A to (−5, 0), right-angle mark, triangle tinted, "20 − 5 = 15" (split 15 + 5 under the bottom). [2] "15² + h² = 25²". [3] "h² = 625 − 225 = 400", "h = 20". [4] slide the height onto PR, "20 ÷ 2 = 10", O–R and O–P "10".
- **sol2-turn**: [0] O–S with a right-angle mark at S. [1] in the panel, the leg as an arrow with its 15-across, 20-down step triangle; a rigid quarter turn clockwise. [2] now 20 left, 15 up; slide a copy next to OS. [3] "10 = 2/5 × 25", steps shrink to 8 left, 6 up, drawn on the figure from O (0, 10) to S. [4] "8² π = 64π ✓". [5] pill "asks about the ball or the ring's height → quarter turn".
- **traps** (slice left, one card at a time on the right):
  [0] A "4² π = 16π": red vertical 4 from the top line down to S's level ("1/5 × 20 = 4"), next to the real 8 across. [1] C "10² π = 100π": red horizontal radius at the center. [2] compare it with the ring's shorter radius higher up, "8 < 10". [3] D "15² π = 225π", "20 − 5 = 15", red 15 along the bottom from D. [4] E "17² π = 289π": dot 1/5 of the way up from D at (−17, 4), "20 − 3 = 17". [5] segments 15 and 17 from the center line reach outside the ball, "15 > 10, 17 > 10".
- **variant**: variant 3D figure; card: "A frustum has top radius 4 and bottom radius 12. A sphere inside it touches the top, the bottom and the slanted side. What is the area of the circle where it touches the slanted side?" [0] "4", "12". [1] touch flashes. [2] ring fills, "?".
- **try2**: pause card, card + figure visible.
- **variant-sol** (variant slice): [0] equal ticks, side split "4" and "12", "4 + 12 = 16". [1] "4/16 = 1/4", dot walks a quarter of the way down. [2] "12 − 4 = 8", "1/4 × 8 = 2". [3] "4 + 2 = 6", "6² π = 36π". [4] red card "12 − 2 = 10, 10² π = 100π ✗", dot a quarter of the way up from the bottom at (−10, 3.46).
- **recap** (main slice, then 3D): [0] equal ticks at A (AP, AS) and D (DR, DS). [1] three chips as spoken: "slice", "split 5 + 20", "walk 1/5 of the way: 5 + 3 = 8". [2] SignOff.

## Traps in one line each
A 16π: 4 = the ring's depth below the top (also 5·20/25, the harmonic mean without its 2) · C 100π: the ball's own radius 10 · D 225π: 20 − 5 · E 289π: 1/5 of the way measured from the wrong end, 17.

## Title + thumb
1. **"Ball in a Cut-Off Cone: Find the Ring | AMC 10 Geometry" + "Snug Fit?"** (chosen) 2. "Sphere in a Frustum: How Big Is the Ring? | AMC 10 Geometry" + "Snug Fit?" 3. "A Ball in a Lampshade | AMC 10 Geometry" + "Where It Touches" 4. "Can You Slice This Cone Puzzle? | AMC 10 Geometry" + "One Green Ring" 5. "Radii 5, 20 and a Ball | AMC 10 Geometry" + "How Wide?"
#1 beats #2: kid words up front, and it doesn't echo the parent's "How Big?" title; "sphere" and "frustum" are in description line 1.
Thumb (`ThumbFrame`, chip "AMC 10 Practice"): hook "Snug" / "**Fit?**" ("Fit?" red). Right: the 3D view, big, purple ball, thick green ring, bold frustum outline. No numbers, letters, slice, center line or choices.

## As built (Composition.tsx)
Scenes follow the plan with these differences: the "zoom to A" in sol1-tangent is emphasis only (thicker AP, equal ticks, no zoom); the question card is a shortened paraphrase at 48 px with the choice row on one line;
slice and 3D views cross-fade in sol1-slice; side-panel chips ("cut through the middle", "S traces the ring", "ball's size: not used") fill the right panel. Narration line `sol1-area[1]` was reworded to
"So the ring's circle has an area of sixty-four pi. Choice B!" (whisper heard "equals" in the old wording).

After review: before both pauses the solids are OFF scale (`KQ`, `KVQ`, "not to scale", asserted in verify.py), and sol1-slice eases `KQ` to the true shape; the cut-off tip is a small cone in the right panel;
both pause scenes show the full question card with a small countdown; the card and choices come in at intro[1].
