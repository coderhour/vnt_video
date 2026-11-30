# Build brief: 2026-11-29-star-tip-twenty

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-676` (difficulty 5). Answer **9** (choice A, index 0;
star {9/4}: 9 points, step 4). Variant (tips of 12°, one unbroken path, fewest points) answer **15** (step 7).
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (4 caption overrides in the file). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Some points are evenly spaced on a circle. A star is drawn by joining each point
to the \(k\)-th point after it, going around the circle, so that one unbroken path passes through every point. The angle at
each tip of the star is \(20^\circ\). What is the fewest number of points there can be?"
Choices (in this order, lettered A–E): A 9, B 12, C 18, D 20, E 36. The narration never says a choice letter.
The bank has no SVG and no `choice_notes`: every figure is ours, and every trap story is worded "what you'd get if…".

Hook pattern: **real-world setup** (a person, Ivy, wants needle-sharp 20° tips; then the question). No size claim, no
method named, no choice ruled out.

## Global rules (most important first)
- **NEVER draw a 9-point star (or 9 evenly spaced points) before sol1-count L3**, and never on the Thumb. A countable
  {9/4} star IS the answer. Pre-pause figures are only: (a) the zoomed single tip (two chords from one top point, a
  20° arc marker, faint circle, NO other points on the circle), and (b) the 5-point example star in `asked`.
- Never draw a 20° marker on a star with the wrong point count (false figure). The pentagram gets **no angle label**
  anywhere before sol2 L4 (its tip is 36°, which is also a choice).
- **Full prompt card AND the choice row (A–E) on screen at question L1 ("Hi, I'm Vantee."), i.e. by ~8 s**, even
  though the choices are read at L5. They stay visible through try1.
- Never show 9 as the answer, a ✓ on chip A, "one ninth", "40°", "nines", "step 4" or "4n = 9k" before sol1-arc/sol1-count
  where they're said. "one ninth" first appears sol1-arc L5; the ✓ on chip A at sol1-count L8.
- Never show the variant's 15, "one fifteenth", 24°, or step 7 before variant-answer. The variant and try2 cards show
  only the variant question (no choices, no figure with points).
- Shown == said: each line's new numbers are exactly the numbers it speaks.
- `k` is always italic, secondary `#7b61ff` (it's the step). TTS: "k-th" in question L3 should be read "kay-th"; if
  `--check` hears something else, reword minimally ("the point k steps after it") and list the change.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\dfrac` for fractions (1/9, 1/15).
- Trap cards use error red `#ef4343`; correct results success `#21c45d`. Reveals (sol1-count L8, variant-answer L6): their
  own line, chime at the end of the line.

## Geometry (all true to scale after the pause; this is a circle, so true angles are the honest picture)
Star circle: center (560, 470), radius R = 330 (left half; right half for equation rows).
Point i of an n-point star: angle θᵢ = −90° + (360°/n)·i, at (560 + R cos θᵢ, 470 + R sin θᵢ) (y down → point 0 at top,
indices go clockwise). Label points 0…n−1 just outside the circle (r = R + 36) when the line counts them.
- {9/4}: step 40°; path order 0, 4, 8, 3, 7, 2, 6, 1, 5, 0. Tip at point 0 joins points 4 and 5 (k = 4 after, 4 before);
  the far arc is from point 4 to point 5 (the bottom, exactly one step, 40°). Tip angle 20° at every point.
- {5/2} example: points 72° apart, path 0, 2, 4, 1, 3, 0.
- {18/8}: points 20° apart; even points 0,8,16,6,14,4,12,2,10 form one {9/4} (teal `#0cc281`), odd points the second one
  (purple `#7b61ff`).
- {36/16}: points 10° apart; four interleaved {9/4} stars (points ≡ 0,1,2,3 mod 4), four colors, thin strokes (2 px).
- {12/5}: points 30° apart, tip 30°.
- {20/9}: points 18° apart, tip 18°.
- {15/7}: points 24° apart, tip 12° (variant-answer only).
Zoomed tip (intro / question / sol1-arc): the top point P of the circle and its two chords drawn so the angle at P is
exactly 20° (ends on the circle at θ = 90° ± 20°, i.e. the bottom, 40° apart). Arc marker "20°" at P, radius ~90 px.
No other points on the circle before the pause.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: faint circle + the zoomed tip (P with two chords) and the "20°" marker glowing at P; a small "needle-sharp"
sparkle on the tip. A "? points" chip by the circle. Numbers: 20. No other points drawn.

### question, 5 lines
L1: the tip figure shrinks to the left (scale ~0.7), the full prompt card slides in on the right with the choice row
(A 9 · B 12 · C 18 · D 20 · E 36) under it, all by ~8 s.
- L2: highlight "evenly spaced on a circle". L3: highlight "\(k\)-th point after it" and "one unbroken path".
- L4: highlight "\(20^\circ\)" and "fewest number of points". L5: pulse each chip as it's read.

### asked, 2 lines
- L1: replace the tip figure with the {5/2} example: 5 points appear, labelled "5 points, step 2"; the path draws itself
  jump by jump (0→2→4→1→3→0) in time with "Jump two, jump two". No angle labels. Numbers: 5, 2.
- L2: goal card: "fewest points · tips = 20° · one unbroken path" (the three conditions as chips). Numbers: 20.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-arc (chapter "Solution 1: half the far arc"), 5 lines
Zoomed tip on the full circle (left), no points but P and the two chord ends.
- L1: label the chord ends "k steps before" / "k steps after" (no numbers). Numbers: none.
- L2: highlight the far arc (between the two ends, the bottom) in thick primary `#0cc281`. Numbers: none.
- L3: rule card "angle on the circle = ½ × the arc it opens onto". Numbers: ½ is shown as words "half" (no new numbers).
- L4: rows `tip 20°` → `far arc = 2 × 20° = 40°`; label the arc "40°". Numbers: 20, 40. (The "2 ×" is the "half" rule.)
- L5: row `\dfrac{40}{360} = \dfrac{1}{9}`; the arc label becomes "1/9 of the circle". Numbers: 40, 360, 1/9.

### sol1-count, 8 lines
- L1: the far arc splits into a "whole number of steps" (draw tick marks on it, count unknown: "? steps"); row
  `far arc = 1/9 of all the steps` → "points come in nines". Numbers: 1/9.
- L2: chips 9, 18, 27, 36, "…"; circle the 9 chip "smallest try". Numbers: 9, 18, 27, 36.
- L3: **first time the 9 points appear** (step 40°). Label "each step 40°"; the far arc (point 4 to point 5) is exactly
  one step (strong "aha" beat: the arc snaps onto one step). Numbers: 9, 40.
- L4: row `9 − 1 = 8 steps`, `8 = 4 + 4`: colour the 4 steps on each side of P; "step size k = 4". Numbers: 9, 1, 8, 4.
- L5: label points 0…8 (0 at the top). Numbers: 4 (the labels are the next line's numbers; fade them in on L6 if you
  prefer strict shown == said).
- L6: the {9/4} path draws chord by chord in time with "zero, four, eight, …, five, back to zero"; a counter of visited
  points ticks 1…9. Numbers: 0, 4, 8, 3, 7, 2, 6, 1, 5.
- L7: lead-in only (nothing new). L8: big "9 points" in green and chip A gets a ✓ (chime at line end). Numbers: 9.

### sol2 (chapter "Solution 2: follow the pencil"), 7 lines
Left: the {9/4} star with a pencil icon travelling the path; right: a turn counter.
- L1: pencil starts at point 0, heading toward point 4. No numbers.
- L2: at a tip, show the turn arc (outside the 20° wedge) with row `180° − 20° = 160°`. Numbers: 180, 20, 160.
- L3: a small "laps around the center: k" counter; a faint dot travels the circle as the pencil jumps. Numbers: none.
- L4: inset {5/2} star (now its tip may be labelled 36°): rows `180° − 36° = 144°`, `5 × 144° = 720° = 2 full turns`,
  "2 laps". Numbers: 36, 144, 5, 720, 2.
- L5: row `points × 160° = whole turns`; then a quick strip n = 1…8 with each `n × 160°` NOT a multiple of 360° greyed
  (show only the n values 1…8 and the 160; don't list the products). Numbers: 160, 9.
- L6: row `9 × 160° = 1440° = 4 × 360°` → "4 full turns, 4 laps", the lap counter on the main star reaches 4;
  "9 points, step 4". Numbers: 9, 160, 1440, 4.
- L7: "When to use it" pill: "turns easy to add, arcs hard to see". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, others dimmed.
- L1–L2 (18): the {18/8} drawing. L1: a 20° marker at point 0 (true). Numbers: 18, 8, 20. L2: the even-point star draws
  (teal), the path closes after 9 points, then the odd-point star appears in purple: "2 separate stars" in red.
  Numbers: 8, 9, 2.
- L3 (18): row `360 ÷ 20 = 18` labelled "polygon rule" (this is the trap's story), struck red. Numbers: 360, 20, 18.
- L4–L5 (36): the {36/16} drawing, 20° marker at point 0; L5: four colours, "4 separate stars". Numbers L4: 36, 16, 20;
  L5: 4, 9.
- L6 (12): {12/5} drawn, 30° marker, "≠ 20°". Numbers: 12, 5, 30.
- L7–L8 (20): L7 row "20° → 20 points?" struck red. Numbers: 20. L8: {20/9} drawn, 18° marker, "closest, ≠ 20°".
  Numbers: 20, 9, 18.

### variant (chapter "Your turn: twelve-degree tips"), 2 lines
Variant card: "Points evenly spaced on a circle, one unbroken path. Each tip is 12°. Fewest number of points?" with a
zoomed tip (true 12°, faint circle, no other points). Numbers: 12. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Twelve-degree tips: the answer"), 6 lines
- L1: row `far arc = 2 × 12° = 24°`. Numbers: 12, 24.
- L2: row `\dfrac{24}{360} = \dfrac{1}{15}` → "points come in fifteens". Numbers: 24, 360, 1/15.
- L3: the 15 points appear (24° apart); far arc = one step; `15 − 1 = 14 = 7 + 7`, "step 7". Numbers: 15, 1, 14, 7.
- L4: {15/7} draws quickly, visited counter to 15, "one unbroken path" ✓. Numbers: 7, 15.
- L5: lead-in. L6: big green "15 points" (chime at line end). Numbers: 15.

### recap (chapter "Recap"), 3 lines
- L1: card "Tip angle = ½ × far arc → turn the arc into a fraction of the circle" (no numbers).
- L2: card "Then check the one-path rule: some steps split the points into separate stars" (a tiny two-colour {18/8}
  icon is fine, no numbers).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep shining!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Needle-Sharp. How Many?"**. Figure: the zoomed tip, big, with a bold "20°" marker
and a few "?" dots fading around the circle (NOT evenly spaced to any count; no real star). Never 9, no choice row.

## Title + thumb options (picked #1)
1. "A Star With 20° Tips: Fewest Points? | AMC 8 Geometry" + "Needle-Sharp. How Many?"
2. "Draw a Star With 20° Tips: How Many Points? | AMC 8 Geometry" (60) + "How Sharp?"
3. "20° Star Tips: How Few Points? | AMC 8 Geometry" + "One Path Only!"
4. "One Path, 20° Tips: How Small a Star? | AMC 8 Geometry" + "Count the Points?"
5. "Star Tips of 20°: Count the Points | AMC 8 Geometry" + "How Few?"
#1 beat #2: it states the puzzle ("fewest") in ~36 chars, so the hook reads on its own in the mobile feed, and #2 hits
exactly 60. Queries: "AMC 8 star angle problem", "star polygon tip angle", "inscribed angle star" → star, tips, 20°,
geometry in the title; "inscribed angle", "star polygon" in description line 4.

## meta.json — written at videos/2026-11-29-star-tip-twenty/meta.json (builder adds chapters + "Sound effects" line).
