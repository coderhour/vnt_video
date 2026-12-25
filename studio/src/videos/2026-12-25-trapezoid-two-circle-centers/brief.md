# Builder brief: 2026-12-25-trapezoid-two-circle-centers

Question id: `amc_practice_amc10_geometry_template:c5-059` (AMC 10, level 4)
Prompt: An isosceles trapezoid has bases of lengths 2 and 18, and a circle can be drawn inside it touching all four sides. What is the distance between the center of that circle and the center of the circle that passes through all four corners of the trapezoid?
Choices: A 2/3, B 3, C 11/3, **D 20/3 (correct)**, E 9. Variant (bases 16 and 64): **15**.
Core trick: tangent segments give leg 10 and height 6; then the outer center on the fold line lies 11/3 BELOW the long base. Faster: the leg's middle is level with the inner center, and a quarter turn of the leg points at the outer center.

59 lines. `verify.py` asserts every number and pixel below. Line refs = `scene[i]`, 0-based. Hook pattern: **trap-first**, as assigned; the "sneaky spot" pays off in `sol1-where[4]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
`narration.json` has `caption_digits` plus `captions` overrides, keyed by the exact line text: if you reword a line for TTS, update its key too.
App-first (`"mp4": "pending"`): do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the lines tts.py prints.
Near-twin in setup only: `2026-12-25-kite-from-touch-points` (tangential trapezoid, asks for a kite's area).

## Title + thumb pairs considered
1. **"2 Circles, 1 Trapezoid: Center to Center? | AMC 10 Geometry" + "Same Middle?"** (chosen)
2. "Trapezoid 2 and 18: Find Both Centers | AMC 10 Geometry" + "How Far Apart?"
3. "Can You Find the Second Center? | AMC 10 Geometry" + "Two Circles"
4. "Circle In, Circle Out: Find the Gap | AMC 10 Geometry" + "Where's the Center?"
5. "It Looks Easy: One Trapezoid, Two Circles | AMC 10 Geometry" + "Mind the Gap"
Chosen over #2: it names both circles and the trapezoid (the search words), and the thumb asks a yes/no guess without hinting where the outer center is.

## Global rules
- No dot for the OUTER center, and no mark at its spot, before `sol1-where[4]`. No inner-center dot before `sol1-height[3]`. Until then the goal is a "distance = ?" tag beside the figure, never a segment between the true centers. (`asked` and the intro may pulse the circles' outlines.)
- Never show 20/3 or highlight choice D before `sol1-solve[7]` (as plain choice D in the choice row it is fine). In the intro, 2/3 appears with a red ✗.
- No 1 / 9 half-base labels before `sol1-leg[2]`; no 10 before `sol1-leg[4]`; no 8 before `sol1-height[0]`; no 6 before `sol1-height[1]`; no 3 before `sol1-height[3]`; no 11/3 before `sol1-solve[5]`.
- Variant: draw NO centers before `variant-sol`; no 8, 32, 40, 24, 20, 16, 1, 15 or 17 before their lines (32 is both half the base and the height: label each separately).
- Everything is to scale. The outer circle is drawn in full; no "not to scale" tag and no unit grid.
- Colours: trapezoid ink `#333`; inner circle primary `#0cc281` (light tint) and its center dot green; outer circle secondary `#7b61ff` (outline only) and its center dot purple; fold line dashed grey. Traps `#ef4343`, correct `#21c45d`.
- On-screen names "inner center" and "outer center"; the voice uses no point letters.
- Maths in KaTeX, `\dfrac`, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figures (maths plane, y up, equal axes; P(x, y) = (ox + s·x, oy − s·y))
Origin = middle of the long base. Top corners (∓1, 6), bottom corners (∓9, 0). Inner center (0, 3), radius 3. Outer center (0, −11/3), radius √(850/9) ≈ 9.718.
- **Main view** (ox 480, oy 360, s 34): top (446, 156) and (514, 156); bottom (174, 360) and (786, 360); inner center (480, 258), r 102; middle of the long base (480, 360); outer center (480, 485), r 330.4; middle of the right side (650, 258). The outer circle spans x 150–810, y 154–815. Right panel x 1010–1880.
- **Zoom view**, trapezoid + inner circle only, outer circle hidden (ox 490, oy 640, s 48): top (442, 352) and (538, 352); bottom (58, 640) and (922, 640); inner center (490, 496), r 144.
- **Variant view** (ox 480, oy 490, s 10): top (400, 170) and (560, 170); bottom (160, 490) and (800, 490); inner center (480, 330), r 160; outer center (480, 480), r 320.2; middle of the right side (680, 330).
- The outer circle passes only 0.05 above the short base, so the two lines nearly merge there: that is correct. Put the short-base label ABOVE the circle, and the long-base label just below the base, off the fold line (e.g. at x = 4.5).
- In the variant the outer center is only 10 px above the long base: use small dots (r ≤ 6) and a zoom inset (`variant-sol[4]`).

## Scenes
- **intro** (main view, trapezoid and both circles from frame 0, no center dots): [0] big "2/3" on the panel, red ✗ on "wrong". [1] the two circle outlines pulse one after the other.
- **question**: figure left; full question card + choice row A–E from the scene's first frame. [0] name line, no wordmark. [1] equal ticks on the slanted sides, parallel marks on the bases. [2] "2", then "18". [3] inner circle traces itself, then the outer one, with a dot popping at each corner. [4] "distance between centers = ?" glows.
- **asked**: [0] tags "inner circle" (green) and "outer circle" (purple), then "gap = ?" in the panel. [1] two empty checkboxes: "inner center", "outer center".
- **try1**: pause card, question + choices + figure visible.
- **sol1-leg** (main view, then zoom from [2]): [0] fold line drawn; a ghost of the left half flips onto the right half. [1] both circles' halves flip and match; the whole fold line glows (no dots). [2] "1" on the right half of the top, "9" on the right half of the bottom. [3] at the top right corner the two touching segments (corner to the middle of the top, corner to the touch point (9/5, 27/5)) get equal ticks; then at the bottom right corner with a different tick. [4] on the slanted side "1" and "9", then the row "1 + 9 = 10".
- **sol1-height** (zoom): [0] vertical from (1, 6) to (1, 0), right-angle mark, triangle (1,6)-(1,0)-(9,0) tinted; "9 − 1 = 8" under it. [1] "10² − 8² = 36", "height = 6". [2] slide the height segment onto the fold line, from (0, 0) to (0, 6), through the circle: "6". [3] it halves: "3" from the base to the green dot; checkbox "inner center: 3 above" ticks.
- **sol1-where** (main view, inner circle faded): [0] all four corner dots pulse on the purple circle; panel "same distance to every corner". [1] orange TEST dot at (0, 0), tagged "test spot"; segment to (9, 0) "9". [2] segment from the test dot to (1, 6), its small legs 1 and 6, "√(1² + 6²) = √37 ≈ 6.1". [3] "6.1 < 9: too close"; the test dot nudges up to (0, 1) (top distance shrinks, bottom one grows, no numbers), then returns and slides down. [4] it settles at (0, −11/3), turns purple, both segments flash equal; tag "outer center: below!"; the aha beat.
- **sol1-solve** (main view left, rows right): [0] "d" on the fold line from the base to the purple dot; right triangle to (9, 0) with legs 9 and d. [1] right triangle to (1, 6) with legs 1 and 6 + d (split "6" and "d"). [2] row "9² + d² = 1² + (6 + d)²", each side coloured like its triangle. [3] "81 + d² = 1 + 36 + 12d + d²". [4] strike BOTH d² terms, "81 = 37 + 12d". [5] "12d = 44", "d = 11/3". [6] on the figure "3" above the base, "11/3" below. [7] "9/3 + 11/3 = 20/3", bracket over the full gap, badge D, chime at the end of the line.
- **sol2-level** (main view, keep both dots, clear d and the old rows): [0] dot at (5, 3), equal ticks on the two halves of the right side. [1] "1" at the top end, "9" at the bottom end, "(1 + 9)/2 = 5". [2] horizontal from (0, 3) to (5, 3), "5", "level".
- **sol2-turn**: [0] equal segments from the outer center to (1, 6) and (9, 0). [1] line from (5, 3) down-left to the outer center, right-angle mark at (5, 3). [2] in the panel, the side as an arrow with its step triangle (8 right, 6 down); it turns a rigid quarter turn clockwise into 6 left, 8 down. [3] the shape shrinks from 6 to 5 across, "5/6". [4] "5/6 × 8 = 40/6 = 20/3"; it lands on the figure as the triangle (5, 3)-(0, 3)-(0, −11/3); 20/3 on the fold line, small ✓, chime at the end. [5] pill "only need the gap? → middle of a side".
- **traps** (main view with both dots, one card at a time on the right):
  [0] A: "2/3"; red ghost center at (0, +11/3), just above the green dot. [1] "11/3 − 3 = 2/3 ✗", then "11/3 + 3 = 20/3 ✓". [2] B: "3", red segment from the green dot to the base. [3] C: "11/3", red segment from the base to the purple dot; its missing 3 above blinks. [4] E: "18 ÷ 2 = 9", red segment from (0, 0) to (9, 0).
- **variant** (variant view, card on the right): "An isosceles trapezoid has bases 16 and 64. One circle touches all four sides. Another passes through all four corners. How far apart are their centers?" [0] "16", "64", equal ticks. [1] inner circle, then outer circle. [2] "?" beside the figure.
- **try2**: pause card, card + figure visible.
- **variant-sol**: [0] "8", "32", "8 + 32 = 40". [1] "32 − 8 = 24", "40² − 24² = 1024 = 32²", "height = 32". [2] "(8 + 32)/2 = 20", horizontal from (0, 16) to (20, 16), "level" (green dot appears). [3] side arrow 24 across, 32 down turns to 32 across, 24 down; "20/32 = 5/8", "5/8 × 24 = 15". [4] "15" from (0, 16) down to the purple dot at (0, 1); inset zoom at the base showing it 1 above; "32 ÷ 2 = 16", "16 − 15 = 1"; badge 15, chime. [5] red card "16 + 1 = 17 ✗", ghost dot at (0, −1) in the inset.
- **recap**: main view, both dots. [0] fold line and the full gap glow, "20/3". [1] four equal segments from the outer center to the corners. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Same" / "**Middle?**" ("Middle?" in red). Right: the main figure, big (about 30 px/unit, 583 px across): bold ink trapezoid, green tinted inner circle, thick purple outer circle, four corner dots. No center dots, no fold line, no numbers, no choices.
