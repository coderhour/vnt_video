# Builder brief: 2026-11-30-arbelos-tangent-circle

Question `amc_practice_amc10_geometry_template:c2-026` (AMC 10, level 5). Answer **12/7 = choice C** (index 2).
Variant: AC = 2, CB = 6 -> **12/13**. `verify.py` checks everything below (brute-force numeric search + exact fractions).
58 narration lines. Hook pattern: **trap-first** (tempting 4/3). Sign-off "You have got this!".
Line refs = 0-based line index within the scene. Colours: small semicircle (AC) green `#0cc281`, middle (CB) purple
`#7b61ff`, big (AB) dark `#333`, little circle orange/accent (or primary with fill 15%), traps red `#ef4343`, correct `#21c45d`.
All fractions on screen as KaTeX `\dfrac` (≥ 48 px).

## Figure (maths coords, A = origin, y up; screen = (X0 + s·u, Y0 − s·v))
Exact: A 0, C 4, B 12. Centers: small (2,0) r 2, middle (8,0) r 4, big (6,0) r 6. Little circle center (24/7, 24/7) ≈ (3.43, 3.43), r = 12/7 ≈ 1.714.
- Big layout (intro, asked): s = 90, X0 = 420, Y0 = 780 -> A 420, C 780, B 1500; arc tops: big y 240, small y 600, middle y 420.
  Little circle center (728.6, 471.4), r 154.3.
- Small layout (question, with choices on the right): s = 55, X0 = 100, Y0 = 700 -> C 320, B 760; little center (288.6, 511.4), r 94.3.
- Solution layout (sol1, sol2, traps): s = 60, X0 = 80, Y0 = 640 -> A 80, C 320, B 800; centers (200,640), (560,640), (440,640);
  big top y 280. Little center (285.7, 434.3), r 102.9. Right panel for equations x 900–1880.
Anti-mislead notes: the little center is LEFT of C (x ≈ 3.43 < 4): never draw a vertical through C to the little center.
Its center happens to lie on the 45° line from A (x = y = 24/7): don't draw any line from A to it (that would suggest a 45° trick
that isn't used). The bank SVG (viewBox 0 0 230 205, 15 px/unit, A at 20, baseline 165) matches these coordinates.

## intro (chapter "The question") — figure on screen from frame 0 (big layout)
- Line 0: figure drawn; a red trap chip `\dfrac43 ?` next to the little circle, then a red ✗ stamps on it ("It's wrong").
- Line 1: the little circle pulses; a "r = ?" label with a radius tick from its center. No 12/7 anywhere.

## question (small layout + text card on the right)
- Line 0 "Hi, I'm Vantee.": figure stays.
- Line 1: labels A, C, B and `AC = 4`, `CB = 8` under the segment (brace under each part).
- Line 2: the three semicircles draw in order AB, AC, CB with their colours.
- Line 3: little circle draws; "touches all three" with three small tangency dots; text `r = ?`.
- Lines 4–5: Choices row: A `\dfrac43`, B `\dfrac32`, C `\dfrac{12}{7}`, D `\dfrac74`, E `\dfrac{15}{8}` (all equal styling).

## asked (big layout)
- Line 0: `AB = 4 + 8 = 12`; radii labels on each semicircle: `2` (green), `4` (purple), `6` (dark), drawn as radius segments from each center.
- Line 1: tangency dots: two marked "outside" (little vs green, little vs purple), one marked "inside" (little vs big, near the top-left of the big arc).
  Tangency points (maths coords): with small: (2 + 2·(10/7)/(26/7), 2·(24/7)/(26/7)) = (2.77, 1.85);
  with middle: center (8,0) + 4·(−32/7, 24/7)/(40/7) = (4.8, 2.4); with big: (6,0) + 6·(−18/7, 24/7)/(30/7) = (2.4, 4.8).

## try1: PauseCard hold 5, `<Countdown seconds={5}>`, figure + question + choices visible.

## sol1-setup (chapter "Solution 1: coordinates") — solution layout, number line along AB
- Line 0: tick marks with `0` at A. Line 1: `4` at C, `12` at B.
- Line 2: center dots + labels `2` (green), `8` (purple), `6` (dark) on the line.
- Line 3: little center dot labelled `(x, y)` and its radius labelled `r`.

## sol1-touch
- Line 0: inset pair of touching circles with the center–touch point–center segment drawn as one straight line.
- Line 1: outside case: two circles side by side, center distance = `R₁ + R₂` (segment split in two colours).
- Line 2: inside case: small circle inside big, center distance = `R − r`.
- Line 3: back on the main figure: three segments from the little center to (2,0), (8,0), (6,0), labelled `2 + r`, `4 + r`, `6 − r`
  (each labelled segment in its partner's colour).

## sol1-eq (equations stack on the right panel)
- Line 0: right triangle under the green segment: legs `x − 2` (horizontal) and `y` (vertical), hypotenuse `2 + r`.
- Line 1: row ① `(x-2)^2 + y^2 = (2+r)^2`.
- Line 2: rows ② `(x-8)^2 + y^2 = (4+r)^2` and ③ `(x-6)^2 + y^2 = (6-r)^2`.
- Line 3: the squares in all three rows glow briefly.

## sol1-subtract
- Line 0: `y^2` in each row struck (`\cancel`) when subtracted.
- Line 1: ① − ③ row: show the expansion so the cancelling is visible:
  `(x^2-4x+4) - (x^2-12x+36) = (4+4r+r^2) - (36-12r+r^2)` with `x^2` and `r^2` struck (strike EVERY cancelled term).
- Line 2: `8x - 32 = 16r - 32`.
- Line 3: boxed `x = 2r` (green box).
- Line 4: ② − ③: `(x^2-16x+64) - (x^2-12x+36) = (16+8r+r^2) - (36-12r+r^2)` -> `28 - 4x = 20r - 20`.
- Line 5: `4x = 48 - 20r` then boxed `x = 12 - 5r` (purple box).

## sol1-solve
- Line 0: the two boxes slide together: `2r = 12 - 5r`.
- Line 1: `7r = 12` -> `r = \dfrac{12}{7}` -> Answer reveal (choice C chip lights, chime at the END of the line). Strong motion beat.
- Line 2: `x = \dfrac{24}{7}`, `y^2 = \left(\dfrac{26}{7}\right)^2 - \left(\dfrac{10}{7}\right)^2 = \dfrac{576}{49}`, `y = \dfrac{24}{7}` ✓ (from ①).

## sol2 (chapter "Solution 2: Descartes' circle theorem")
- Line 1: each semicircle completes into a full circle (dashed lower halves, same colours); all four circles touch (small & middle at C, both inside big at A and B).
- Line 2: definition card `bend = \dfrac{1}{\text{radius}}`, "outside circle: minus".
- Line 3: bends on each circle: `\dfrac12` (green), `\dfrac14` (purple), `-\dfrac16` (dark).
- Line 4: formula `k_4 = k_1 + k_2 + k_3 \pm 2\sqrt{k_1k_2 + k_2k_3 + k_3k_1}`.
- Line 5: `\dfrac{6}{12} + \dfrac{3}{12} - \dfrac{2}{12} = \dfrac{7}{12}`.
- Line 6: `\dfrac18 - \dfrac1{24} - \dfrac1{12} = \dfrac{3-1-2}{24} = 0` (big green 0).
- Line 7: `k_4 = \dfrac{7}{12}` -> `r = \dfrac{12}{7}` ✓ (small check, no chime).
- Line 8: tip pill "Pick it when: every circle touches every other".

## traps (chapter "Common traps") — red-edged trap cards, solution layout figure on the left
- Lines 0–1: A `\dfrac43 = \dfrac{2 \cdot 4}{2+4}`. On the figure: dashed vertical line through C (x = 320 from y 640 up to the big arc at y 300.6)
  and the twin circle in red: maths center (8/3, √(32/3)) ≈ (2.667, 3.266), r 4/3 -> screen center (240, 444.0), r 80.
  It touches the vertical line, the green semicircle and the big arc. Label "touches the line, not the purple arc".
- Line 2: B `\dfrac32 = \dfrac12 \cdot \dfrac{2+4}{2}`.
- Lines 3–4: D `\dfrac74 \approx 1.75`, E `\dfrac{15}{8} \approx 1.88`, true `\dfrac{12}{7} \approx 1.71`; `\dfrac74 - \dfrac{12}{7} = \dfrac{1}{28}`.
  (Only show the decimals as "≈" labels; voice doesn't say them, so keep them small or omit; the 1/28 is spoken.)
- Line 5: test table, columns `2r` | `12 - 5r`:
  `4/3`: 8/3 | 16/3 ✗ ; `3/2`: 3 | 9/2 ✗ ; `7/4`: 7/2 | 13/4 ✗ ; `15/8`: 15/4 | 21/8 ✗ ; `12/7`: 24/7 | 24/7 ✓ (green row).

## variant (chapter "Your turn: A C two, C B six") + try2
- Figure: A 0, C 2, B 8; radii 1, 3, 4. Layout s = 100, X0 = 80, Y0 = 640 -> C 280, B 880; centers (180,640) r 100, (580,640) r 300,
  (480,640) r 400 (top y 240). Little circle center maths (20/13, 24/13) -> screen (233.8, 455.4), r 92.3. Labels `AC = 2`, `CB = 6`, `r = ?`.
- try2: PauseCard hold 5, `<Countdown seconds={5}>`, figure visible. No choices.

## variant-answer (chapter "The variant: the answer")
- Line 0: radii `1, 3, 4`; bends `1`, `\dfrac13`, `-\dfrac14` on the circles.
- Line 1: `\dfrac13 - \dfrac1{12} - \dfrac14 = 0`.
- Line 2: `1 + \dfrac13 - \dfrac14 = \dfrac{13}{12}`.
- Line 3: `r = \dfrac{12}{13}` Answer chip (chime at line end).
- Line 4: `x = \dfrac{5r}{3}` and `x = 8 - 7r` -> `\dfrac{5r}{3} = 8 - 7r` -> `r = \dfrac{12}{13}` ✓.

## recap (chapter "Recap")
- Line 0: mini rows: `① − ③` with struck squares -> `x = 2r`.
- Line 1: mini four-circle picture with bends.
- Line 2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame, chip "AMC 10 Practice")
- Hook (96 px, trap in red): **"Think It's 4/3?"** — shares no word with the title "Circle Touching 3 Semicircles: Radius?".
- Figure: the arbelos big (three coloured semicircles on AB, little circle filled light orange with a "?" inside), `4` and `8` under AC / CB.
  No 12/7, no choices, no captions.

## meta.json
Title: "Circle Touching 3 Semicircles: Radius? | AMC 10 Geometry" (56 chars). Description has the `CHAPTERS` placeholder.
Title pairs considered: (1) "Think It's 4/3? Find This Circle" / "3 Arcs, 1 Circle"; (2) "Circle Touching 3 Semicircles: Radius?" / "Think It's 4/3?" (chosen);
(3) "Arbelos Circle Radius: It's Not 4/3"; (4) "4, 8 and a Hidden Circle"; (5) "One Circle, Three Semicircles". (2) beat (1): its title holds
the search words parents type ("circle", "semicircles", "radius") while the thumb carries the trap.
