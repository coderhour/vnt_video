# Review: 2026-12-21-four-equal-links (independent, Opus)

Verdict: **FIXES 2 MUST + 5 NICE**. Math is correct.

## Checked, no issue
- **Math**: re-solved blind: B = x, ∠EDB = x, ∠DEC = ∠DCE = 2x, ∠EDC = 180 − 4x, ∠ADC = ∠A = 3x, 3x + x + 100 = 180, so x = 20 (B).
  `verify.py` ALL OK. Variant: 4x = 64, x = 16, and it is consistent (ACD = 84, DCE = 32, sum 116). The trap stories are true as spoken:
  25 gives C = 180 − 100 = 80. 15 gives C = 120. 30 gives ∠ADC = ∠A = 90, which is degenerate (A = D, the foot of the perpendicular).
  sol2 L6 (C = 180 − 4B) holds.
- **Off-scale**: the figure is the true x = 17° chain (all four segments 257 px). The drawn B is 17°, so the nearest choice is 15, not 20.
  The drawn C is 112°, labelled 100°: the ratio 17/112 × 100 ≈ 15, so the 100° label used as a ruler also points away from 20.
  The drawn ACD is 78°, not a near-right angle.
- **Leaks**: nothing shows x, 2x, 20, 80, "equilateral" or a ✓ before sol1-close L4. "40°" appears only in the intro pill.
  The variant card has no choices, and 64 and 16 appear only on their own lines.
- **Packaging**: the question card and choices are on screen at 6.8 s, and the intro lasts 6.8 s. The hook and the name Ike are unique in hooks.txt.
  The title is 53 chars and ends "| AMC 8 Geometry", with no answer. "What's at B?" shares no key word with the title.
  The description follows §7 and ends with "(Level 5 of 5)". All chapters are ≥ 10 s, and their times match timeline.json (1:01, 2:50, 3:39, 4:25, 4:44, 5:00).
  pinned_comment is present, meta.json is valid, `"mp4": "pending"` is set, and the video runs 5:20.
- **sol1-adc / sol2, rendered fresh**: these render cleanly at line ends and at the scene end (f4500: the rows and the x → 2x → 3x ladder are complete).
  Rows that looked "missing" in `--lines` stills (∠EDB = x, ∠A = 3x, the 3x chip) are only the 0.93 still landing before the last word. They appear on the word.
- **Near-twins**: the visuals are different (closed triangle, colored fills, x-ladder), and no zigzag, wedge or stick wording is used.

## Fixes

1. **MUST — sol2 L3–L7 (and any scene with the `ACD` tag): the ∠ACD "60°" tag sits on segment AD, right next to D's own "60°",
   so the video reads as two 60°s at D and none at C.** `TAGS.ACD.inside: 245` puts the tag on the C-bisector at (943, 466) in figure
   coords, which is exactly on line AD (y = 461 there). Fix: `ACD: { v: 'C', r: ['A', 'D'], rad: 120, inside: 165 }`, which puts the tag at
   ≈ (966, 542). That point is inside triangle ACD, just outside both C arcs, ~80 px below AD and ~110 px left of CA. Check f5719 after the change.

2. **MUST — Thumb: side CA runs straight through the big "100°" label** (the "1" is crossed by the line, and the tick sits on it).
   At `lab={70}` / s 0.56 the text is ~290 fig-px wide, centred at labx 1185, so its left edge (~1040) crosses CA (x ≈ 1058 at y 592).
   Fix in `Fig`: `const labx = thumb ? 1300 : 1185;`, and when `thumb` start the leader at `labx - 150` (instead of `labx - 70`)
   so that it still reaches the arc. Re-render `<slug>-thumb` and check it at 0.25 scale.

3. NICE — Thumb: at phone size the equal-tick marks are hairlines (tick width 6 fig-px × 0.56). Pass `thumb` to the tick call
   with width 10 and h 22 so that "four equal segments" reads at feed size.

4. NICE — sol1-dec L2 → sol1-close: the tag "180° − 4x" for ∠EDC (an angle AT D) hangs below line BC, between the two "2x" tags,
   on a long leader. That row of three tags under BC reads as base angles. Move it inside triangle DEC under D:
   `EDC: { …, pos: [748, 655] }` (fig coords; the triangle spans x 570–926 at that height, so the text fits).

5. NICE — sol1-bed L3 onward: the "2x" tag for ∠DEC (`pos: [545, 815]`) touches the point label E. Use `pos: [590, 815]`.

6. NICE — recap L2: the green "angle sum" loop is the triangle shifted +40 px down and +70 px right at A, so it runs through
   the C and A point labels and looks misdrawn. Trace the real triangle instead:
   `d={`M ${PT.B[0]} ${PT.B[1]} L ${PT.C[0]} ${PT.C[1]} L ${PT.A[0]} ${PT.A[1]} Z`}` (keep the dash draw-on, strokeWidth u(8)).

7. NICE — traps L2: the card `4x = ~~100°~~ → x = 25°` strikes the 100 out before it derives 25 from it, so for a moment it reads as
   "crossed out, yet used". Show the row unstruck on "four x equal to one hundred" (`4x = 100^\circ \to x = 25^\circ` in red),
   and add the strike only on "instead", together with "should be 80°" (which already starts on "eighty").

## Fixed
1. done: sol2 ACD tag no longer sits next to D's 60. ACD inside 165 as suggested, plus the ADC tag moved outside above AD (pos [905, 395]) since the two 60s still read as a pair.
2. done: Thumb 100 label moved (labx 1245, leader -120) and `thumb` prop now passed from Thumb; clears CA, not clipped.
3. done: thumb ticks width 10, h 22 (needed the `thumb` prop, which Thumb did not pass before).
4. done: EDC tag pos [748, 655] (inside triangle DEC; sits low, touches the sides slightly).
5. done: DEC tag pos [590, 815].
6. done: recap loop traces B-C-A.
7. done: traps L2 row shown in red unstruck, strike only on "instead".
