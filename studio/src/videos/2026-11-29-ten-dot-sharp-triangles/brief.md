# Build brief: 2026-11-29-ten-dot-sharp-triangles

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-567` (difficulty 5). Answer **20** (Choice B,
index 1). Variant (12 points, like a clock) answer **40** acute triangles.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (a few captions are overridden in `captions` to show `°`). Line numbers below
are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Ten points are equally spaced around a circle. How many triangles with
vertices among these points have all three angles less than \(90^\circ\)?"
Choices (in this order, lettered A–E): 10, 20, 40, 60, 80.

Hook pattern: **question / guess prompt** ("Join any three of these dots. Will every corner of your triangle be sharp?").
No number, no size claim, no method, no choice ruled out. Not trap-first: the bank's traps 40/60/80 are all choices.

Near-twin note: `2026-11-18-octagon-acute-triangle` used this exact count (decagon, 20 of 120) as its VARIANT, solved by
gaps. This video leads with the complement count (total − right − obtuse) and keeps gaps as Solution 2.

## Global rules
- Never show 20, a ✓ on the B chip, "120 − 40 − 60", or the patterns (2, 4, 4) / (3, 3, 4) before sol1-answer L2.
  The count 40 (right) first appears in sol1-right L3, 60 (obtuse) in sol1-obtuse L6, 120 in sol1-total L3.
- Never show the variant's 40, its 60 / 120 / 220 counts before variant-answer; the variant and try2 cards show only the
  12-point circle and the question (no choices).
- Pre-pause scenes (intro, question, asked, try1): no diameters, no arcs, no angle readouts, no "right / obtuse" counts.
  The intro example triangle (see below) must have NO angle labels.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for "4 × 3 over 2" style fractions.
- Answer reveals (sol1-answer L2, variant-answer L6): chime at the END of the line.
- Colors: acute = success `#21c45d`, right = secondary `#7b61ff`, obtuse = amber `#f59e0b`, traps = error `#ef4343`.
  Keep this coloring everywhere a triangle is classified.
- Direction: "clockwise" = increasing point index in the coordinates below (top → right → bottom on screen).
- Never tween a triangle corner smoothly around the circle: corners step from dot to dot (ghosts + ×n counter).

## Figure: the 10-point circle (exact; no lengths are labelled, so there is no scale/ruler concern)
Circle center (560, 470), r = 300, thin grey outline; dots r = 12, dark `#333`. Point Pk at angle −90° + 36°·k
(screen coords, so k increases clockwise):
P0 (560,170), P1 (736,227), P2 (845,377), P3 (845,563), P4 (736,713), P5 (560,770), P6 (384,713), P7 (275,563),
P8 (275,377), P9 (384,227). No point labels on screen (the narration never names points); use a small center dot only
from sol1-angle on.
Right half (x ≈ 1000–1880) holds the equation rows and lists.
Variant figure: 12 points, same center/radius, Pk at −90° + 30°·k: P0 (560,170), P1 (710,210), P2 (820,320),
P3 (860,470), P4 (820,620), P5 (710,730), P6 (560,770), P7 (410,730), P8 (300,620), P9 (260,470), P10 (300,320),
P11 (410,210). Faint hour-tick look is fine; no numbers 1–12 on it (they'd be unsaid numbers).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 10-point circle, big, center stage. On "Join any three", draw triangle P0–P3–P7 (gaps 3, 4, 3: an acute
one, but say nothing about it) in neutral dark stroke; on "sharp", a small "?" pops at each corner. No numbers.

### question, 4 lines
Circle slides left (center ≈ (560, 470), scale ≈ 0.85); the triangle fades out. The full prompt card (right half) **and
the five choice chips A–E** appear on L1 ("Hi, I'm Vantee.") so the full question + choice row are on screen by ~7–8 s.
- L2: highlight "Ten points are equally spaced around a circle". Numbers: 10.
- L3: highlight "all three angles less than 90°". Numbers: 3, 90.
- L4: each chip pulses as it's read: A 10, B 20, C 40, D 60, E 80.

### asked, 2 lines
"What we know" panel.
- L1: row "all 3 angles < 90° → **acute** (every corner sharp)" with a tiny green sharp-cornered triangle icon. Numbers: 3, 90.
- L2: three small icons in a row: acute (green), right (purple, with a square corner mark), obtuse (amber, wide angle)
  labelled "angle > 90°". No counts. Numbers: 90.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the prompt card, choices and the circle still visible.

### sol1-total (chapter "Solution 1: count what's not acute"), 3 lines
- L1: a bar/row "all triangles = acute + right + obtuse", then right + obtuse get a "count these" bracket. No numbers.
- L2: row `10 × 9 × 8 = 720`, building term by term as said (3 corner slots filling). Numbers: 10, 9, 8, 720.
- L3: show one triangle (P0, P2, P5) with its 6 orders as small chips, then row `720 ÷ 6 = 120 triangles`.
  Numbers: 6, 720, 120.

### sol1-angle, 5 lines
- L1: triangle P0–P3–P7 again. Corner P0 glows; the FAR arc P3→P7 (through P4, P5, P6, the one not containing P0) is
  drawn thick. No numbers.
- L2: draw the two radii center→P3 and center→P7 and the center angle wedge; tag "corner angle = ½ × center angle".
  Numbers: none (½ is the "half" spoken).
- L3: the 10 radii tick around; one step wedge (center, P0, P1) labelled `36°`, row `360° ÷ 10 = 36°`. Numbers: 10, 360, 36.
- L4: row `36° ÷ 2 = 18°`, tag "each step looked across: +18°". Numbers: 18 (36 already up).
- L5: diameter P0–P5 (half the circle, 5 steps); corner P2 looks across arc P5→P0 (5 steps); row `5 × 18° = 90°`;
  square corner mark at P2 in purple (strong motion beat). Numbers: 5, 18, 90.

### sol1-right, 3 lines
- L1: diameter P0–P5 in purple, label "5 steps across". Numbers: 5.
- L2: the 5 diameters appear one by one (P0–P5, P1–P6, P2–P7, P3–P8, P4–P9), then keep P0–P5 and step a third corner
  through the other 8 dots (P1, P2, P3, P4, P6, P7, P8, P9) leaving faint ghosts, counter ×8. Numbers: 10, 5, 8.
- L3: row `5 × 8 = 40 right triangles`. Tag "no triangle has 2 diameter sides" (two diameters only meet at the center,
  not at a dot). Numbers: 5, 8, 40, 2.

### sol1-obtuse, 6 lines
- L1: triangle P0–P2–P4 in amber; corner P2 looks across arc P4→P0 (6 steps: P5…P9); row `6 × 18° = 108°`, tag
  "obtuse". Numbers: 6, 108 (18 already up).
- L2: the three arcs between the corners get colored as "gaps" (the big one keeps its L1 label 6; the two small gaps
  get NO number, the voice doesn't say 2); row `gap + gap + gap = 10 steps`. Numbers: 10.
- L3: row `10 − 6 = 4`: "other two gaps ≤ 4"; a bracket over the 5 neighboring dots P0–P4 ("5 neighboring points").
  Numbers: 6, 4, 3, 5.
- L4: P0 marked "start" (first corner clockwise after the big gap); a ×10 counter appears. Numbers: 10.
- L5: highlight the next 4 dots P1–P4; list the 6 pairs as chips stepping in one at a time
  ({P1,P2}, {P1,P3}, {P1,P4}, {P2,P3}, {P2,P4}, {P3,P4} drawn as small amber triangles, no point names);
  row `\dfrac{4 × 3}{2} = 6`. Numbers: 4, 3, 2, 6.
- L6: row `10 × 6 = 60 obtuse triangles`; tag "only one gap can be ≥ 6 (two would need 12 > 10)". The voice says
  "only one gap can be six or more": keep the tag to "only one gap ≥ 6" (no 12) to stay shown == said. Numbers: 10, 6, 60.

### sol1-answer, 2 lines
- L1: row `120 − 40 − 60 =` (the three counts slide in from their earlier rows, colored grey / purple / amber). Ends on
  "=", no result yet. Numbers: 120, 40, 60.
- L2: `20` lands in green; chip B (20) turns green with a ✓ (the strong motion beat). Chime at line end. Numbers: 20.

### sol2 (chapter "Solution 2: count the gaps"), 6 lines
- L1: circle with triangle P0–P3–P7 (gaps 3, 4, 3), gap labels on the arcs; tag "acute: every gap < 5". Numbers: 5.
- L2: rows "every gap ≤ 4", `4 + 4 + 4 = 12`, `but gaps add to 10`. Numbers: 4, 12, 10.
- L3: two pattern cards `(2, 4, 4)` and `(3, 3, 4)`, each with a small green example triangle:
  (2,4,4) = P0–P2–P6; (3,3,4) = P0–P3–P6. Numbers: 2, 4, 3.
- L4: on the (2,4,4) card, rotate the short gap's start through all 10 dots step by step (ghosts, ×10); then the same on
  the (3,3,4) card for the long gap (×10). Numbers: 10 (2, 4, 3 already up).
- L5: row `10 + 10 = 20` ✓ in green. Numbers: 10, 20.
- L6: "When to use it" pill: "evenly spaced points, only a few gap patterns". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, others dimmed.
- L1 (40): mini circle with a diameter triangle (P0–P5–P2) and its right-angle mark; card value 40, tag
  "diameter side → right angle, not acute". Numbers: 40.
- L2 (60): mini circle with P0–P2–P4 bracketed in 5 neighbors; card value 60, tag "obtuse → not acute". Numbers: 60, 5.
- L3 (80): row `120 − 40 = 80`, then a ghost `− 60` in amber with tag "forgot obtuse". Numbers: 80, 120, 40.
- L4 (10): row "only (3, 3, 4) → 10", the (2,4,4) card fades in with tag "missed". Numbers: 10, 3, 4, 2.
- L5: (2,4,4) triangle P0–P2–P6, angles labelled: `36°` at P6 (faces the 2-step gap P0→P2), `72°` at P0 (faces P2→P6,
  4 steps), `72°` at P2 (faces P6→P0, 4 steps); it turns green, "all sharp!". Numbers: 2, 4, 36, 72, 72.

### variant (chapter "Your turn: twelve points"), 2 lines
12-point circle big, center. L1: dots pop in clockwise; tiny clock-hand flourish optional (no hour numbers). Numbers: 12.
L2: question text card "How many triangles have all 3 angles < 90°?". Numbers: 3, 90. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Twelve points: the answer"), 6 lines
- L1: row `\dfrac{12 × 11 × 10}{6} = 220`. Numbers: 12, 11, 10, 6, 220.
- L2: 6 diameters appear one by one (purple); row `6 × 10 = 60 right`. Numbers: 6, 10, 60.
- L3: bracket over 6 neighboring dots P0–P5, P0 tagged "start", ×12. Numbers: 6, 12.
- L4: highlight P1–P5; rows `\dfrac{5 × 4}{2} = 10`, `12 × 10 = 120 obtuse`. Numbers: 5, 4, 2, 10, 12, 120.
- L5: row `220 − 60 − 120 =` (no result). Numbers: 220, 60, 120.
- L6: `40` in green + badge "40 acute triangles". Chime at line end. Numbers: 40.

### recap (chapter "Recap"), 3 lines
- L1: card: circle with a diameter-side triangle (purple, right-angle mark): "diameter side → right angle". No numbers.
- L2: card: three corners inside one half (amber, half-circle shading that does NOT include the diameter's ends) →
  "obtuse"; then "acute = all − right − obtuse". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Pick three hours on a clock face and test your own triangle. See you at the next puzzle!" />`
  (if too long for the card, use `text="See you at the next puzzle!"`).

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Every Corner Sharp?"**. Figure: the 10-point circle big, one neutral triangle
P0–P3–P7 drawn on it with a "?" at each corner. No 20, no choice row, no diameters, no angle numbers.

## Title + thumb options (picked #1)
1. `10 Circle Dots: How Many Acute Triangles? | AMC 8 Counting` (58) + "Every Corner Sharp?"
2. `Acute or Not? 10 Dots on a Circle | AMC 8 Counting` (50) + "How Many Triangles?"
3. `Triangles on 10 Circle Dots: All Under 90°? | AMC 8 Counting` (60) + "Count the Sharp Ones"
4. `Which Triangles in a Circle Are Acute? | AMC 8 Counting` (55) + "10 Dots. How Many?"
5. `Join 3 of 10 Circle Dots: All Angles Acute? | AMC 8 Counting` (60) + "Every Corner Sharp?"
#1 beats #4: it has the problem's number (10) and the exact searched words "acute triangles" + "circle"; the thumb's
"Every Corner Sharp?" shares no word with it. Query test: "AMC 8 acute triangles circle", "how many acute triangles
points on a circle", "triangles inscribed in circle counting": key words in title + description line 1/3.
