# Builder brief: 2026-12-25-kite-from-touch-points

Question id: `amc_practice_amc10_geometry_template:c2-003` (AMC 10, level 4)
Prompt: Isosceles trapezoid ABCD has AB ∥ CD, AB = 10 and CD = 40. A circle touches all four sides. It touches AB at P, BC at Q, CD at R and DA at S. What is the area of quadrilateral PQRS?
Choices: A 100, **B 160 (correct)**, C 200, D 250, E 320. Variant (bases 10 and 90): **270**.
Core trick: equal tangent segments split the legs 5 + 20, giving the diagonals PR = 20 and QS = 16 of the touch-point kite.

`verify.py` asserts every number below. Line refs = `scene[i]`, 0-based. Hook pattern: **guess first**, as assigned; it pays off in `sol1-area[4]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
App-first (`"mp4": "pending"`): do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the lines tts.py prints.

## Title + thumb pairs considered
1. **"Kite in a Circle in a Trapezoid: How Big? | AMC 10 Geometry" + "Over Half?"** (chosen)
2. "Four Touch Points, One Kite | AMC 10 Geometry" + "How Wide?"
3. "Trapezoid 10 and 40 Hugs a Circle | AMC 10 Geometry" + "Find the Kite"
4. "This Trapezoid Kite Isn't 200! | AMC 10 Geometry" + "Too Wide?"
5. "Can You Size Up This Kite? | AMC 10 Geometry" + "Half a Circle?"
Chosen over #2 because it has the search words "circle" and "trapezoid", and the thumb asks the video's opening guess.

## Global rules
- Never show 160, S Q = 16 or highlight choice B before `sol1-area[2]` (the choice row itself shows 160 as plain choice B from `question` on: fine). No 157 / 314 / "over half ✓" before `sol1-area[3]`/`[4]`.
- No 5, 20 split labels before `sol1-tangent[1]`; no 25 before `sol1-tangent[4]`; height 20 only from `sol1-height[3]`; the 8 only from `sol1-width[3]`.
- Variant: no 270 before `variant-sol[3]`; no 45, 50, 30, 9 before their lines.
- Everything is to scale; no "not to scale" tag and no unit grid.
- Colours: trapezoid ink `#333`, circle secondary `#7b61ff` (light tint), kite primary `#0cc281` (tint + solid outline), fold line dashed grey. Traps `#ef4343`, correct `#21c45d`.
- Maths in KaTeX, `\dfrac`, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure (maths plane, y up, equal axes; one helper P in every scene)
- A (−5, 20), B (5, 20), C (20, 0), D (−20, 0). Circle center O (0, 10), radius 10.
- Touch points: P (0, 20), Q (8, 16), R (0, 0), S (−8, 16). The kite is P-Q-R-S.
- P(x, y) = (500 + 20x, 700 − 20y): D (100, 700), C (900, 700), A (400, 300), B (600, 300), S (340, 380), Q (660, 380). Right panel x 1010–1880.
- S and Q are ABOVE the center (y = 16 vs 10): draw them there exactly, never at the widest part of the circle.
- Labels: A, B, P above the top; D, C, R below the bottom; S and Q outside the legs. "10" goes above P's label row, "40" below R's label row.
- Drop line from A: foot E (−5, 0) (don't letter it; the voice never names it). Fold line x = 0.

## Scenes
- **intro**: from frame 0 the trapezoid, circle and filled kite. [0] two pills "more than half?" / "less than half?" on the panel, kite pulses. [1] both pills glow, neither is picked.
- **question**: figure left; full question card + choice row A–E from the scene's first frame. [0] name line, no wordmark. [1] parallel marks on AB and CD, then equal ticks on AD and BC. [2] "10", then "40". [3] P, Q, R, S pop as named. [4] kite outline draws itself, fill, "area = ?".
- **asked**: [0] the four points, then the four joining segments. [1] PR as a vertical double arrow "tall = ?", SQ as a horizontal one "wide = ?".
- **try1**: pause card, question and figure still visible.
- **sol1-tangent**: [0] fold line drawn; the left half flips over it onto the right half (or a ghost mirror) and back. [1] AP "5", then DR "20". [2] zoom to A: line A–O dashed, AP and AS glow and swap as mirror images, equal ticks. [3] AS "5"; at D, DR and DS equal ticks (different tick count from A), DS "20". [4] row "AD = 5 + 20 = 25".
- **sol1-height**: [0] vertical from A to (−5, 0), right-angle mark, triangle tinted. [1] under the bottom, split 20 (D to R) into 15 + 5: "20 − 5 = 15". [2] "15² + h² = 25²". [3] "h² = 625 − 225 = 400", "h = 20". [4] slide the height segment right onto PR; label "PR = 20".
- **sol1-width**: [0] "?" on the horizontal from S to the fold line (point (0, 16)); a dot starts at A and walks down AD to S. [1] "5 out of 25 = 1/5". [2] arrow 15 left along the bottom (x −5 to −20), then the small arrow 3 left at S's level, from (−5, 16) to S; "1/5 × 15 = 3". [3] "5 + 3 = 8": 5 from the fold line to the drop line, 3 on to S.
- **sol1-area**: [0] the kite splits along PR (shades differ). [1] left triangle P-R-S turned a quarter turn in the panel so PR (20) lies flat, height 8: "½ × 20 × 8 = 80". [2] "2 × 80 = 160", badge B, chime at the end of the line. [3] circle alone with diameter 20: "r = 10", "area = 100π". [4] "100π ≈ 314", "half ≈ 157", "160 > 157", the "more than half" pill from the intro gets a tick.
- **sol2**: [0] full trapezoid tinted, the four corners A-P-S, B-P-Q, C-R-Q, D-R-S peel off slightly. [1] "(10 + 40)/2 × 20 = 25 × 20 = 500". [2] corner A-P-S: base 5 on the top, height 4 going down to S's level ("1/5 of 20 = 4"), "½ × 5 × 4 = 10". [3] corner D-R-S: base 20, height 16 ("20 − 4 = 16"), "½ × 20 × 16 = 160"; tag "one corner" so nobody reads it as the kite. [4] mirror twins light up: "2 × (10 + 160) = 340". [5] "500 − 340 = 160 ✓", corners gone, kite left; chime at the end. [6] pill "no neat diagonals → cut corners".
- **sol3**: [0] radius O–S with a right-angle mark at S. [1] in the panel, the leg as an arrow with its 15-across, 20-down step triangle; it turns a quarter turn clockwise (a rigid turn, right triangle included). [2] now 20 left, 15 up; "same direction as OS", slide a copy next to OS. [3] "10 = 2/5 × 25", steps shrink to 8 left, 6 up, drawn on the figure from O (0, 10) to S. [4] SQ "16"; the box x −8..8, y 0..20 around the kite, "½ × 20 × 16 = 160".
- **traps** (figure left, one card at a time on the right):
  [0] A: "½ × 20 × 10 = 100"; red width 10 dropped from AB to S's level (x −5 to 5 at y = 16), S visibly outside it. [1] C: "½ × 20 × 20 = 200"; red horizontal diameter at y = 10 next to the real, higher and shorter SQ. [2] D: "½ × 20 × 25 = 250"; red segment at y = 10 from (−12.5, 10) to (12.5, 10), touching both legs. [3] the parts of it outside the circle (|x| > 10) flash, "25 > 20". [4] E: "20 × 16 = 320", the box from sol3[4]; its four corner pieces fold in to show the kite fills half.
- **variant**: figure A (−5, 30), B (5, 30), C (45, 0), D (−45, 0), circle center (0, 15), radius 15; S (−9, 27), Q (9, 27), P (0, 30), R (0, 0). P(x, y) = (520 + 9.4x, 660 − 9.4y). Question card on the right: "An isosceles trapezoid has bases 10 and 90. A circle touches all four sides. What is the area of the kite made by the four touch points?" [0] "10", "90". [1] ticks on the legs, circle pulses. [2] kite fills, "?".
- **try2**: pause card, card + figure visible.
- **variant-sol**: [0] "5", "45", "5 + 45 = 50". [1] "45 − 5 = 40", "50² − 40² = 900 = 30²", "height 30". [2] "5/50 = 1/10", "1/10 × 40 = 4", "5 + 4 = 9". [3] "½ × 30 × 9 = 135", "2 × 135 = 270", badge, chime at the end of the line. [4] red card "30 × 18 = 540 ✗", box around the kite, "take half".
- **recap**: main figure. [0] equal ticks at A (AP, AS) and D (DR, DS). [1] "tall × wide ÷ 2" with 20 and 16 on the kite: "20 × 16 ÷ 2 = 160". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Over" / "**Half?**" ("Half?" in red). Right: the main figure, big (about 15 px/unit, 600 px wide), purple tinted circle, solid green kite inside it, bold trapezoid outline, four touch-point dots. No numbers, no letters, no choices.
