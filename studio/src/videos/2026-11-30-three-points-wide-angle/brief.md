# Build brief: 2026-11-30-three-points-wide-angle

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c5-133` (difficulty 5). Answer **1/3** (choice C,
index 2). Variant (angle greater than 135°) answer **3/16** (not a main-question choice).
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for every fraction line (1/9, 1/3 × 1/3, 3/16 …).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860. App-first: `meta.json` has `"mp4": "pending"` (no full render). The bank has no figure: draw it.

Bank prompt (verbatim on the question card): "Three points are chosen at random on a circle, each independently and
uniformly. What is the probability that the triangle with these three corners has an angle greater than \(120^\circ\)?"
Choices (in order, A–E): A 1/9, B 2/9, C 1/3, D 2/3, E 3/4 (render with `\dfrac`, ≥ 48 px).

Hook pattern: **real-world setup** (as assigned): three towels at random spots around a round pool, a rope triangle,
"how often is it super flat?". Then the full question card + choices by ~8 s (card up on question L1 "Hi, I'm Vantee."
at the latest; choices pulse on L5–L6).

## Circle convention (use everywhere)
A point at turn t (fraction of a full turn, clockwise from the top) on a circle with centre (cx, cy), radius R sits at
`(cx + R·sin(2πt), cy − R·cos(2πt))`. Increasing t moves top → right → bottom: clockwise on screen, matching "clockwise"
in the narration. Default main circle: centre (560, 440), R = 300. Right panel x ≈ 1000–1880 for rows.

## Global rules
- Never show 1/3 as the answer, a ✓ on C, or "3 × 1/9 = 1/3" before sol1-leader L11 ("One over three!"). L10 shows
  `P = ?` with an empty box only. Never show 3/16 before variant-answer L5.
- Pre-pause scenes (intro, question, asked, try1) must not show arcs measured in degrees, thirds, shaded sectors,
  "leader", the inscribed-angle fact, or the square. The intro/question triangle shows no angle values.
- Shown == said: each line's numbers are listed below.
- Colours: circle stroke text `#333`; arcs / sectors in primary `#0cc281`; the wide angle mark in secondary `#7b61ff`;
  leader A = `#0cc281`, leader B = `#7b61ff`, leader C = orange `#f59e0b` (same colour on circle dots and square regions);
  trap cards `#ef4343`; correct `#21c45d`. Big empty gap = grey dashed arc.
- Points are dots r ≈ 14 with labels A, B, C at ≥ 48 px, placed just outside the circle (radius R + 40).

## Scenes

**intro** (≤ 8 s; figure on screen from frame 0). A round pool: circle centre (560, 440), R = 300, light blue fill
(`#e0f2fe`), stroke `#38bdf8`. Three towel markers (small rounded rectangles in three colours) at t = 0.05, 0.40, 0.72.
L1: towels drop in one by one. L2: a rope (dark line) stretches A→B→C→A forming the triangle; then the triangle
"flattens" by stepping (cut, not tween) to a second random set t = 0.02, 0.12, 0.27 (a flat triangle, wide angle at the
middle point) with a "?" next to the wide corner. Right side: "How often?" text at 72 px.

**question** Pool turns into a plain circle (same centre/R), points labelled A (t = 0.05), B (t = 0.40), C (t = 0.72),
triangle drawn. (Gaps 0.35 / 0.32 / 0.33: an ordinary triangle, no angle near 120°.) Question card on the right
(x 1000–1880), choices row underneath. L4: underline "angle greater than 120°" (`Mark`). L5–L6: choices A–E pulse in turn.

**asked** L1: the triangle's sides glow. L2: one corner gets a purple angle mark with "> 120°?" label; right panel
pill: "Goal: P(some angle > 120°)".

**try1** Pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-arc** (chapter "Solution 1: who goes first?"). New example: B at t = 0.88, A at t = 0.00 (top), C at t = 0.20.
(Arc B→C skipping A = 0.68 turn = 244.8°, angle A = 122.4°; don't show these decimals, only "> 240°" / "> 120°".)
- L1: an angle mark at A and the arc B C (skipping A) both flash; text "angle → arc".
- L2: key fact card (right panel): "angle on the circle = ½ × arc across" (KaTeX `\angle = \tfrac12\,\text{arc}`, use
  `\dfrac{1}{2}`). Small demo is fine: angle mark at A, matching arc highlighted in green.
- L3: highlight the long arc from B to C going the far way (through the bottom), thick green; label "arc BC".
- L4: rows: `∠A > 120°  ⟺  arc BC > 240°` (show 120 and 240).
- L5: the short arc B→A→C (through the top) turns orange-ish/grey highlight; row: `rest of circle (holding A) < 120°`
  (only 120 is said here, so no 360 − 240 working on screen).
- L6: shade the 120° sector containing the three points (from t = 0.88 to t = 0.20 is 0.32; draw the third as the
  sector from t = 0.875 to t = 0.875 + 1/3 so all three points sit inside it), label "120° = 1/3 of the circle".
- L7: reverse arrow "⟸": squeeze demo: three new points stepped into a third (t = 0.30, 0.42, 0.55), middle point
  (0.42) gets the purple wide-angle mark. (Its angle = 135°: don't label the value.)

**sol1-leader**
- L1: headline row "P(all three in one third) = ?".
- L2: example crowd at t = 0.10, 0.22, 0.31 (labels A, B, C in that clockwise order); a clockwise arrow sweeps in from
  the empty side and the first point met (A at 0.10) gets a crown/"leader" tag.
- L3: reset to A at the top (t = 0), shade A's next third: sector t ∈ [0, 1/3] in light green. B drops at t = 0.12.
- L4: show "1/3" for B, then C drops at t = 0.25, second "1/3".
- L5: row `\dfrac13 \times \dfrac13 = \dfrac19`, label "A leads".
- L6: two small circles appear: "B leads" (B at t = 0.50, C at 0.60, A at 0.78, sector [0.50, 0.833] purple) and
  "C leads" (C at 0.40, A at 0.55, B at 0.70, sector [0.40, 0.733] orange). No 1/9 tags yet (not said on this line).
- L7: back on the main crowd (t = 0.10, 0.22, 0.31): the big empty gap (from 0.31 round to 0.10, = 0.79 turn) drawn as
  a grey dashed arc labelled "big empty gap".
- L8: an arrow follows the gap clockwise and lands on A only (A pulses); text "exactly one leader".
- L9: each of the three leader pictures gets a "1/9" tag, then row `3 \times \dfrac19`.
- L10: `P = ?` with an empty box.
- L11: answer reveal `\dfrac13` (strong motion beat, chime at line end), choice C ✓ green.

**sol2** (chapter "Solution 2: map every outcome"). Left: small circle centre (420, 440), R = 220, A fixed at the top.
Right: unit square, px (1100, 200)–(1700, 800); map `(x, y) → (1100 + 600x, 800 − 600y)` (x right, y UP — label axes
"x (B)" under the square and "y (C)" left of it, ticks 0, 1/3, 2/3, 1 at ≥ 48 px only when said).
- L1: circle rotates (one smooth spin of the whole drawing, all points move together) until A is at the top.
- L2: B's position x shown as a clockwise arc from the top to B, readout "x"; ticks "0" and "1" at the top.
- L3: C's position y the same way; the square fades in; dot at (x, y) = (0.2, 0.1) → px (1220, 740). Caption "1 × 1".
- L4: sprinkle of faint dots (seeded) across the whole square; text "chance = shaded area".
- L5: grid lines at thirds (x = 1300, 1500; y = 600, 400); "each cell = 1/9".
- L6: shade the bottom-left cell (1100–1300, 600–800) green, label "A leads". Show B and C both in the first third on
  the circle (x = 0.2, y = 0.1).
- L7: highlight the right column strip x > 2/3 (1500–1700) faintly; tick "2/3".
- L8: shade purple: triangle (1500, 400), (1500, 200), (1700, 200) [top-right cell above the diagonal y = x] and corner
  triangle (1500, 800), (1700, 800), (1700, 600) [bottom-right, below y = x − 2/3]. Label "B leads".
  Example dot for the circle: (x, y) = (0.8, 0.9) → px (1580, 260): B at 0.8, C at 0.9, A at the top.
- L9: shade orange: triangle (1500, 400), (1700, 400), (1700, 200) [top-right cell below the diagonal] and corner
  triangle (1100, 400), (1100, 200), (1300, 200) [top-left]. Label "C leads".
- L10: count row "1 + ½ + ½ + ½ + ½ = 3 cells" (whole cell, then the four halves).
- L11: row `\dfrac39 = \dfrac13` green, "same answer!".
- L12: tip pill: "Two random things → a square → area".

**traps** (chapter "Common traps"). Four red cards in a 2×2 grid (each ≥ 48 px maths), C shown green ✓ on the side.
- L1: Card A `\dfrac19` — "just one leader (A)" — small strip showing only the green cell of the square.
- L2: Card B `\dfrac29 = \dfrac19 + \dfrac19` — "only two leaders".
- L3–L4: Card D `\dfrac23 = 1 - \dfrac13` — "NO angle > 120°" (L3 the label, L4 the row).
- L5–L6: Card E `\dfrac34 = 3 \times \dfrac12 \times \dfrac12` — "angle > 90°": small circle with a half-circle sector
  shaded and a crowd inside it.

**variant** (chapter "Your turn: wider than 135°"). Card: "Three random points on a circle. P(an angle > 135°)?" (no
choices). Circle with three unlabeled dots. **try2**: pause card, `<Countdown seconds={5}>`.

**variant-answer**
- L1: row `∠ > 135° ⟺ arc across > 270°`.
- L2: row `crowd < 90° = \dfrac14` of the circle; quarter sector shaded on the circle.
- L3: row `\dfrac14 \times \dfrac14 = \dfrac1{16}` (one leader).
- L4: `3 \times \dfrac1{16} = ?` with an empty box.
- L5: reveal `\dfrac3{16}` (chime at line end).

**recap** L1: key fact card "angle on a circle = ½ × arc across" with the small figure. L2: "angle rule → where the
points land". L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` export on `ThumbFrame`, chip "AMC 10 Practice")
Hook (3 words, 96 px): **"Super Flat Triangle?"** ("Flat" in purple `#7b61ff`). Shares no key word with the title
"Random Points on a Circle: Over 120°? | AMC 10 Probability". Figure, big on the right: circle with three dots crowded in
a third (t = 0.02, 0.14, 0.28), the flat triangle drawn thick, a purple wide-angle mark at the middle dot with a "?"
(no degree value, no answer, no fraction).
