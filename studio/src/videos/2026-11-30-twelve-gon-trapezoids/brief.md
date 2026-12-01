# Build brief: 2026-11-30-twelve-gon-trapezoids

AMC 10-style explainer (app-first, no full render: meta.json has `"mp4": "pending"`), question
`amc_practice_amc10_counting_template:c3-018` (difficulty 5). Answer **135** (choice A, index 0).
Variant: regular 10-gon, answer **70** (not a main-question choice). `narration.json` (60 lines) and `verify.py`
are the contract: don't change maths or meaning (reword only for TTS, list every reworded line).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920x1080 (y down).
Stage above y ~ 860.

Bank prompt (verbatim on the question card): "How many trapezoids have all four vertices among the \(12\) vertices of a
regular \(12\)-gon? (Here a trapezoid is a quadrilateral with at least one pair of parallel sides, so rectangles and
squares count.)" Choices A-E: 135, 145, 150, 165, 180.

Hook pattern: **surprise** (as assigned): "All sixty-six chords of a regular twelve-gon point in just twelve directions."
(verify.py: 66 chords, exactly 12 direction families.) Full question card + choice row up by ~8 s (card in on
question L1 "Hi, I'm Vantee." at the latest).

## Global rules
- Never show 135, a check on A, or the "150 - 15" result before sol1-rect L7 ("One hundred thirty-five! Choice A.").
  sol1-rect L6 shows `150 - 15 =` with an empty box. Soft chime at the END of sol1-rect L7 and variant-answer L6.
- Never show 70 before variant-answer L6. variant / try2 show only the 10-gon and the variant question (no choices).
- Pre-pause scenes (intro..try1) may show chords and one trapezoid, but NOT the mirror lines, family sizes 5/6, 150,
  15 rectangles, or gaps.
- Shown == said: every number spoken is on screen at that moment (66, 12, 5, 6, 15, 10, 90, 60, 150, 135, 25, 45,
  540, 4, 80, 30, 50, 70). Use `\dfrac{6\times5}{2}=15` style rows (>= 56 px).
- Colours: corner-mirror families (5 chords) = secondary `#7b61ff`; midpoint-mirror families (6 chords) = primary
  `#0cc281`; mirror lines dashed grey; rectangles / double count = amber; traps red `#ef4343`; correct `#21c45d`.
- Polygon outline thin grey, corner dots 14 px dark. Draw chords one at a time (self-drawing), never 66 at once as a
  mesh except the intro hook (see below, faint and grouped by colour).

## Shared figure: regular 12-gon (left half)
Centre (480, 460), R = 330. Corner k at x = 480 + 330 sin(30k deg), y = 460 - 330 cos(30k deg):
k0 (480,130) k1 (645,174.2) k2 (765.8,295) k3 (810,460) k4 (765.8,625) k5 (645,745.8)
k6 (480,790) k7 (315,745.8) k8 (194.2,625) k9 (150,460) k10 (194.2,295) k11 (315,174.2).
(Corner at top, so the vertical mirror passes through corners k0 and k6.) Right half (x 980-1880) for text rows.
- Example trapezoid T: corners k11, k1, k4, k8 (in that order). Parallel sides k11-k1 and k4-k8 (both horizontal).
  Only one parallel pair (verified: k1-k4 sum 5, k8-k11 sum 7, not parallel). Isosceles shape, not a rectangle.
- Example rectangle R: k0, k2, k6, k8 (diagonals k0-k6 and k2-k8 are diameters). Not a square. Do NOT use k0,k3,k6,k9
  (that is a square, confusing as "the" rectangle).
- Corner-mirror family F5 (vertical mirror through k0, k6): horizontal chords k1-k11, k2-k10, k3-k9 (a diameter),
  k4-k8, k5-k7. 5 chords, purple.
- Midpoint-mirror family F6 (mirror through the midpoints of sides k0-k1 and k6-k7, i.e. the line through the centre
  at 15 deg right of vertical, through the side midpoints (562.5,152.1) and (397.5,767.9); extend it to about (565.4,141.2)-(394.6,778.8)): chords k0-k1,
  k11-k2, k10-k3, k9-k4, k8-k5, k7-k6. 6 chords, green, all tilted 15 deg.
- 10-gon (variant): same centre and R, corner k at 36k deg: k0 (480,130) k1 (674,193) k2 (793.8,358) k3 (793.8,562)
  k4 (674,727) k5 (480,790) k6 (286,727) k7 (166.2,562) k8 (166.2,358) k9 (286,193).

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: the 12-gon with dots. L1: chords sweep in family by family, each family in its own faint hue, a counter
"66 chords" and a "12 directions" tag (12 small direction arrows in a ring at the right). L2: everything fades except
trapezoid T, filled light green, with a big "?" ; text "How many trapezoids?".

### question, 6 lines
Figure scales to ~0.75 on the left; question card on the right on L1, choice chips A-E under it.
- L2-L3: highlight "12 vertices" / "regular 12-gon" and "all four vertices". T stays drawn.
- L4: highlight the parenthesis; show small icons next to the card: trapezoid, rectangle (R), square, labelled "all count".
- L5: chips A, B, C pulse as read. L6: chips D, E pulse.

### asked, 2 lines
- L1: corners k11, k1, k4, k8 light up one by one, then sides join in order around the circle (T).
- L2: the parallel pair of T (k11-k1, k4-k8) glows with matching arrow ticks; row "at least 1 pair of opposite sides parallel".

### try1 (pause, hold 5), 1 line. Countdown 5, card + figure visible.

### sol1-families (chapter "Solution 1: parallel families"), 7 lines
- L1: draw chord k2-k9 (a diagonal) and highlight side k0-k1; labels "chord = side or diagonal".
- L2: T: its two parallel sides glow, legs fade; text "trapezoid = 2 parallel chords".
- L3: row `\dbinom{12}{2}=\dfrac{12\times11}{2}=66` chords (this is the "where from" of 66).
- L4: pick chord k2-k10: draw its dashed mirror line (vertical, through k0 and k6); animate k2 reflecting onto k10 (dot
  arcs across). Centre dot marked.
- L5: the other F5 chords appear one at a time on the same mirror (stepped, not tweened): "1 mirror = 1 family".
- L6: draw the 6 corner mirrors (through k0-k6, k1-k7, k2-k8, k3-k9, k4-k10, k5-k11) in purple dashes, counter "6".
- L7: draw the 6 side-midpoint mirrors in green dashes, counter "6 + 6 = 12 mirrors".

### sol1-count, 6 lines
- L1: only the k0-k6 mirror: the 10 other corners pair across it, F5 drawn chord by chord (purple), counter "x5".
- L2: switch to the 15 deg mirror: F6 drawn chord by chord (green), counter "x6".
- L3: row `6\times5+6\times6=30+36=66` with a green check (on screen as said).
- L4: in F6, highlight two chords (k11-k2 and k9-k4) and fill the trapezoid between them; row `\dbinom{6}{2}=\dfrac{6\times5}{2}=15`.
- L5: in F5, two chords (k1-k11, k4-k8 -> that is T); row `\dbinom{5}{2}=\dfrac{5\times4}{2}=10`.
- L6: row `6\times15+6\times10=90+60=150` (KaTeX, <= x 1880).

### sol1-rect, 7 lines
- L1: R (k0,k2,k6,k8) drawn amber; both parallel pairs get arrow ticks (one pair single, one pair double).
- L2: R flashes in two places: inside the family of k0-k2 (mirror through k1, k7) and inside the family of k2-k6
  (mirror through k4, k10); tag "counted twice!".
- L3: dot at R's middle = circle centre (480,460); four equal dashed radii to R's corners.
- L4: diagonals k0-k6 and k2-k8 drawn thick (they pass through the centre); then all 6 diameters (k0-k6 ... k5-k11)
  in faint amber, counter "6 diameters".
- L5: two diameters at a time step through a few pairs, each pair lighting its rectangle; row
  `\dbinom{6}{2}=\dfrac{6\times5}{2}=15` rectangles.
- L6: row `150-15=` empty box. L7: box fills 135, choice chip A turns green, chime at end of line.

### sol2 (chapter "Solution 2: count the gaps"), 12 lines
Use corners A = k11, B = k1, C = k4, D = k8 (letters A,B,C,D >= 48 px outside the dots).
- L1: letters appear; small step ticks on the arc from A to B (2 steps), B to C (3), C to D (4), D to A (3).
- L2: gap labels on the arcs: "gap 1 = 2", "gap 2 = 3", "gap 3 = 4", "gap 4 = 3"; row `2+3+4+3=12`.
- L3: AB and CD glow (horizontal); vertical mirror (through k0,k6) dashed; arcs B-C and D-A shade the same colour and
  one flips onto the other across the mirror.
- L4: row "AB parallel to CD  <=>  gap 2 = gap 4" (use `\parallel`).
- L5: table on the right, header "gap 2 = gap 4", rows: `1: gap1+gap3=10 -> 9`, revealed row by row:
  L5 row 1 (9). L6 rows 2-5: `2: 8 -> 7`, `3: 6 -> 5`, `4: 4 -> 3`, `5: 2 -> 1`.
- L7: `9+7+5+3+1=25`; second chip "gap 1 = gap 3: 25".
- L8: the five "both equal" patterns listed small: (1,5,1,5) (2,4,2,4) (3,3,3,3) (4,2,4,2) (5,1,5,1)
  (gap1, gap2, gap3, gap4); row `25+25-5=45`.
- L9: A rotates around the 12 corners in 12 steps (dot to dot, ghosts left behind), counter "x12"; row `12\times45=540`.
- L10: one shape T relabels its start corner 4 times (A moves to each of its corners), counter "x4".
- L11: row `\dfrac{540}{4}=135`, green check "same answer".
- L12: summary tag "corners on a circle -> gap patterns".

### traps (chapter "Common traps"), 5 lines (red trap cards on the right, chip letter + value)
- L1: card C "150": `90+60=150`, amber R with "x2" -> "forgot double count".
- L2: card D "165": `150+15=165` (the + in red).
- L3: card B "145": `150-5=145`, the 5 in red; small note `\dbinom{6}{2}=15` not 5.
- L4: card E "180": all 12 mirrors with "6" chips. L5: row `12\times15=180`; then the k0-k6 corner mirror with k0, k6
  circled red (on the mirror, no partner), the purple family shows "5", one 15 becomes 10.

### variant (chapter "Your turn: a ten-gon"), 2 lines; try2 (pause, hold 5), 1 line
10-gon figure (coords above) with dots only; variant question card "How many trapezoids have all four vertices among
the 10 vertices of a regular 10-gon?" Countdown 5.

### variant-answer (chapter "Ten-gon: the answer"), 6 lines
- L1: 5 corner mirrors (purple, through k0-k5, k1-k6, ...) + 5 midpoint mirrors (green).
- L2: vertical mirror through k0,k5: chords k1-k9, k2-k8, k3-k7, k4-k6 (4, purple, one at a time). Mirror through
  midpoints of k0-k1 and k5-k6: chords k0-k1, k9-k2, k8-k3, k7-k4, k6-k5 (5, green).
- L3: `\dbinom{4}{2}=6`, `\dbinom{5}{2}=10`. L4: `5\times6+5\times10=30+50=80`.
- L5: 5 diameters (k0-k5 ... k4-k9) amber; `\dbinom{5}{2}=\dfrac{5\times4}{2}=10` rectangles.
- L6: `80-10=70`, green box, chime at end.

### recap (chapter "Recap"), 3 lines
- L1: card "parallel families -> count pairs" with the F5/F6 mini figure.
- L2: card "rectangles: in 2 families -> subtract once" with R.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` export, lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Think It's 150?"** with "150" in red (a trap value, choice C, not the
answer). Figure: the 12-gon big on the right, the 5 horizontal F5 chords faint purple, trapezoid T filled green, R not
shown. No answer, no choices. Title "Regular 12-gon: How Many Trapezoids? | AMC 10 Counting" shares no words with the hook.

Title pairs considered: (1) "Regular 12-gon: How Many Trapezoids?" / "Think It's 150?" (chosen); (2) "12 Corners, How
Many Trapezoids?" / "66 Chords, 12 Ways"; (3) "Trapezoids in a 12-gon: Not 150!" / "Count Them All?"; (4) "66 Chords,
Only 12 Directions" / "How Many Trapezoids?"; (5) "The Rectangle Double Count" / "Trapezoids: 150?". (1) beat (3)
because it puts both search words ("regular 12-gon", "trapezoids") in the hook and leaves the 150 trap for the thumb.
