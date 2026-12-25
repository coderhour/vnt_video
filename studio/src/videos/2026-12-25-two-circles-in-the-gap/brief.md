# Brief: 2026-12-25-two-circles-in-the-gap

Question `amc_practice_amc10_mock_test_template:c2-087` (AMC 10, level 4)
Prompt: Two circles with radii \(4\) and \(9\) touch each other and both touch a line \(\ell\), on the same side of \(\ell\). A third circle lies in the gap between them and touches \(\ell\) and both circles. A fourth circle lies in the gap between the circle of radius \(4\) and the third circle, and touches \(\ell\), the circle of radius \(4\), and the third circle. What is the radius of the fourth circle?
Choices: A 9/16, B 16/25, C 36/25, D 18/11, E 9/4.
Core trick: touch points on the line are 2·√p·√q apart, and these steps add; so the tags 1/√radius add. Do it twice.
Answer: A = 9/16. Variant (radii 1 and 1) = 1/9. Hook pattern: guess first (as assigned). Sign-off: "You have got this!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py. `verify.py` proves every number here. If you reword a line, move its `captions` key too. Line numbers are 1-based within a scene.

**Near-twin:** `2026-11-29-circle-in-the-gap` (AMC 8, same two big circles, only the third circle). Its answer 36/25 is our wrong choice C. Keep the look different (touch-point ruler and tags here) and publish the two far apart.

## Figure (maths plane, y up, equal axes, exactly to scale)
Line y = 0. Every circle's center is one radius above its touch point.

| circle | touch x | radius | center | color |
|---|---|---|---|---|
| first (4) | 0 | 4 | (0, 4) | dark neutral |
| second (9) | 12 | 9 | (12, 9) | dark neutral |
| third (r) | 4.8 | 1.44 | (4.8, 1.44) | purple #7b61ff |
| fourth (x) | 3 | 0.5625 | (3, 0.5625) | green #0cc281 |

- FULL view: x -4.6..21.6, y -2..18.4, about 40 px per unit. ZOOM view: x -1.5..13.5, y -1.6..5.5, about 90 px per unit; the big circles run off and are clipped. ZOOM2 for the fourth circle: x -0.6..5.8, y -0.9..3.2, about 150 px per unit.
- With an equation panel on the right, clip the view to its left part; never squash an axis. The fourth circle is only 45 px across in FULL: always add a ZOOM2 inset or zoom in when it matters.
- Ruler: ticks at the touch points on the line; steps are double-headed arrows BELOW the line. Whole step on the lower row, left and right steps on the row above it, each label with its own slot.
- Must not mislead: the third circle's touch point (4.8) is NOT under the point where the big circles touch, (48/13, 72/13) ≈ (3.69, 5.54). The fourth's (3) isn't either. Never draw a vertical line through that point. Centers of three circles are never in one line.
- Red only for traps. Show the prompt's name for the line, ℓ, at its right end.

## Never show X before line Y
- No lengths, numeric positions or ruler ticks in intro, question or try1. Don't write 1.44, 0.5625, 4.8 or 3 as a position anywhere.
- 12: not before sol1-big line 5. 2·√p·√q: not before sol1-rule line 3.
- √r = 6/5: not before sol1-third line 4. r = 36/25 is not shown in solution 1 at all.
- 3/4: not before sol1-fourth line 5. 9/16 (as the answer) and choice A highlighted: not before sol1-fourth line 7. Line 6 shows "x = (3/4)² = ?".
- The word "tag" and tag badges: not before sol2-tags line 4. Tags 1/2 and 1/3 not before sol2-add line 1.
- Variant: no tags, 1/4, 1/9 before their own lines in variant-sol; 1/9 only on line 4.

## Scenes
- intro: frame 0 shows FULL with the two big circles (labels 4 and 9) on the line and both little circles in place. Line 1: third, then fourth pulse. Line 2: zoom to ZOOM2, "radius ?" on the fourth, two pills "more than 1?" and "less than 1?".
- question: the full question text card (left) is complete from the start of the scene, FULL figure right with an inset of ZOOM2. Line 1 (name) calm; line 2 the big circles and ℓ glow; line 3 the third circle; line 4 the fourth circle; line 5 "?" on the fourth; line 6 the choices appear as read, with \dfrac.
- asked (ZOOM): line 1 badges "1st find this" on the third, "2nd find this" on the fourth; line 2 the four touch points pulse as dots on ℓ, with right-angle marks where each radius meets ℓ.
- try1: question, choices and figure stay visible, `<Countdown seconds={5}>`.
- sol1-big (FULL left, equations right; hide the little circles): line 1 radii drop from both centers to the touch points, right-angle marks; line 2 labels 4 and 9, dashed level line from (0,4) to (12,4), "9 − 4 = 5" on the piece (12,4)–(12,9); line 3 the join of the centers (0,4)–(12,9), "4 + 9 = 13"; line 4 shade the right triangle (0,4), (12,4), (12,9), "13² − 5² = 169 − 25 = 144"; line 5 "√144 = 12", the level side slides down onto ℓ as the step 0–12, label 12; line 6 "12 = 2 · √4 · √9" with "= 2 · 2 · 3" under it, then "luck?".
- sol1-rule: same picture, labels morph to q (left, small) and p (right, big). Line 1 "p + q" on the slant, "p − q" on the height; line 2 "(p + q)² = p² + 2pq + q²" and "(p − q)² = p² − 2pq + q²", then strike BOTH p² and BOTH q² and show "2pq − (−2pq) = 4pq"; line 3 "step² = 4pq", then boxed "step = 2·√p·√q". The box stays small in a corner for the rest of solution 1.
- sol1-third (ZOOM, third circle back, fourth hidden): line 1 "r" on the third, left step arrow from the first to the third touch point, "2 · 2 · √r = 4√r" (write √4 = 2 beside); line 2 right step, "2 · 3 · √r = 6√r" (√9 = 3 beside); line 3 both arrows slide onto the whole step 12, "4√r + 6√r = 12"; line 4 "10√r = 12", "√r = 12/10 = 6/5", boxed.
- sol1-fourth (ZOOM2; the second circle is out of view): line 1 the whole step is now first to third touch point, "4√r = 4 · 6/5 = 24/5"; line 2 "x" on the fourth, left step "2 · 2 · √x = 4√x"; line 3 right step "2 · √x · 6/5 = 12/5 √x"; line 4 "20/5 √x + 12/5 √x = 32/5 √x", then "32/5 √x = 24/5"; line 5 "√x = 24/32 = 3/4"; line 6 "x = (3/4)² = ?"; line 7 "x = 9/16", Answer A, chime at line end; line 8 the pill "less than 1" gets the check.
- sol2-tags (a general gap: left radius q, right radius p, as in sol1-rule, middle radius r; labels in letters only): line 1 the three arrows and "2√q√r + 2√r√p = 2√p√q"; line 2 every term over 2√p√q√r; line 3 strike the matching factors term by term, leaving "1/√p + 1/√q = 1/√r"; line 4 "tag = 1/√radius", a small luggage-tag badge ties to each circle; line 5 the two outer badges slide into the middle one, "tag + tag". Keep the note "neighbors touch each other" on screen.
- sol2-add (ZOOM, badges on the circles): line 1 "1/√4 = 1/2", "1/√9 = 1/3"; line 2 "3/6 + 2/6 = 5/6" on the third; line 3 "3/6 + 5/6 = 8/6 = 4/3" on the fourth; line 4 "√x = 3/4", "x = 9/16" with a check, chime; line 5 two pills: "Solution 1: measure steps" and "Solution 2: add tags, good for long chains".
- traps (cards, red; small ZOOM figure beside, true fourth circle in green): line 1 C: "(6/5)² = 36/25", the third circle glows; line 2 "4/3 > 5/6, so x < 36/25", then D and E dim with "18/11 > 36/25" and "9/4 > 36/25"; line 3 D: "1/4 + 1/9 = 13/36", "1/4 + 13/36 = 22/36 = 11/18", flip "18/11"; line 4 E: "9/4", the two big radii glow; line 5 B: "36/25 · 4/9 = 16/25"; line 6 "tags: 5/6, then 4/3" in green beside the struck "× 4/9".
- variant / try2: new figure: touch points 0 and 2, both radii 1; third at x = 1, radius 1/4; fourth at x = 2/3, radius 1/9. Full view x -1.4..3.4, y -0.4..2.3, about 270 px per unit. Label only the two 1s and "?" on the fourth. Line 1 the big ones; line 2 third, then fourth; line 3 touch points pulse. Countdown 5 in try2.
- variant-sol: line 1 "1/√1 = 1" badges on both; line 2 "1 + 1 = 2", "(1/2)² = 1/4"; line 3 "1 + 2 = 3", "(1/3)² = ?"; line 4 "1/9", chime; line 5 zoom in left, two more circles: touch x = 1/2, radius 1/16, then x = 2/5, radius 1/25; row "1/4, 1/9, 1/16, 1/25" with "2², 3², 4², 5²" under the bottoms.
- recap: line 1 the question figure (ZOOM) with the step arrows adding up; line 2 "step = 2·√p·√q"; line 3 `<SignOff text="You have got this!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "Bigger than 1?". Figure: ZOOM view, big, the two big circles cropped and marked 4 and 9, third circle purple, fourth circle bright green with a bold "?" pointing at it by an arrow (it is too small to hold text). No r, no answer.

Title / thumb pairs considered:
1. "Two Circles Squeeze Into One Gap | AMC 10 Tangent Circles" / "Bigger than 1?" (chosen)
2. "4, 9, Then Two Tiny Circles: How Big? | AMC 10 Geometry" / "Find the green one"
3. "It's Not 36/25! Circles in a Gap | AMC 10 Geometry" / "One more to go"
4. "Radius 4, Radius 9, and a Tiny One | AMC 10 Geometry" / "Can it fit?"
5. "How Small Is the Fourth Circle? | AMC 10 Geometry" / "Squeezed in!"
Pair 1 beats pair 2: it has the search words "tangent circles", and its thumb asks the same guess the video opens with.
Searches it answers: "AMC 10 tangent circles", "circles touching a line radius problem", "circle in the gap between two circles".
