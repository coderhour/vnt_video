# Build brief: 2026-11-29-triangle-tips-around-square

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-174` (difficulty 5). Answer **840°** (choice C,
index 2). Variant (a square tips clockwise around a regular hexagon, same side length) answer **900°**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (one `captions` override). Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "An equilateral triangle and a square have the same side length. The triangle
sits on top of the square, with one side on the square's top side. It rolls clockwise around the outside of the square,
each time turning about a corner of the square until one of its sides lies flat on the next side of the square. Through
how many degrees has the triangle turned when it first gets back to the top side?"
Choices (in this order): A 480, B 600, C 840, D 1080, E 1200 (show with letters A–E; values as `480`, … no ° needed, or
with ° on all five consistently).

Hook pattern: **person + question** ("Jade tips a triangle all around a square. How far does it turn?"). No size claim,
no method, no choice ruled out.

## Off-scale / figure honesty
The sides are equal by the problem and the ANSWER is an angle, so draw the shapes exactly (true equilateral triangle, true
square, true regular hexagon): the 60°/90°/120° corners are the givens. Label no lengths. Nothing in the figure measures
the answer, so there's no distortion to add. Don't add a protractor or a degree scale to the pre-pause figure.

## Global rules (most important)
- **No live degree readout during any roll animation.** A counter that tweens with the rotation passes through 480 and 600
  (choices) and reaches 840 before its reveal. Totals appear ONLY as stepped numbers at their spoken cues:
  210 (sol1-corner L4), 210 / 420 / 630 (sol1-total L3), 840 (sol1-total L4). The rotation itself may tween (a rigid
  turn about a fixed pivot is a valid state the whole way), but the triangle must snap exactly flat on each side.
- Never show 840, a ✓ on choice C, "× 4 = 840" or "2 full spins" before sol1-total L4. 210 first appears on sol1-corner L4.
- Before the pause (intro, question, asked, try1): no angle numbers except the 360° of asked L2; no wedge marks, no 210,
  no 120. A demonstration of the triangle tipping is fine (no numbers), but at most ONE tip (to the right side), then it
  returns to the top; don't play the full lap.
- 150 appears on the 600 trap card only; it must not reappear until variant-answer L3. 540 and 900 never appear before
  variant-answer (900 first on L4). The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use ° on angle numbers on screen.
- Trap cards red `#ef4343`; the correct total green `#21c45d`. Chime at the END of sol1-total L4 and variant-answer L4.
- Colors for the angle wedges (reuse everywhere): square corner = grey-blue fill, triangle corner = purple `#7b61ff`,
  open space (the swing) = teal `#0cc281`. Flat-floor / bend marks (Solution 2) = amber.

## Figure coordinates (from verify.py)
Square side 220, centred (960, 520): TL (850, 410), TR (1070, 410), BR (1070, 630), BL (850, 630).
Triangle (side 220) on each side, apex outward: top apex (960, 219.5); right apex (1260.5, 520); bottom apex
(960, 820.5); left apex (659.5, 520). For the main stage scale the whole group (e.g. 0.8–0.9) if it collides with cards;
the bottom position needs the full lap to fit above y ≈ 860.
Tracking arrow: a small purple arrow painted inside the triangle from its centroid to the apex (pointing UP at the start).
After each tip it rotates with the triangle (it's painted on). Clockwise on screen = positive rotation in screen coords.
After the full lap (840° = 2 × 360° + 120°) it points at the top-RIGHT vertex (down-right direction), not up.
Pivot order (clockwise): TR, BR, BL, TL. Each tip = 210° clockwise about the pivot.

Hexagon (variant, side 160, centre (960, 500), flat top): vertices clockwise from top-right
(1040, 361.4), (1120, 500), (1040, 638.6), (880, 638.6), (800, 500), (880, 361.4).
Square (side 160) resting on each side, clockwise from the top side:
- top: (880,361.4) (1040,361.4) (1040,201.4) (880,201.4)
- upper right: (1040,361.4) (1120,500) (1258.6,420) (1178.6,281.4)
- lower right: (1120,500) (1040,638.6) (1178.6,718.6) (1258.6,580)
- bottom: (1040,638.6) (880,638.6) (880,798.6) (1040,798.6)
- lower left: (880,638.6) (800,500) (661.4,580) (741.4,718.6)
- upper left: (800,500) (880,361.4) (741.4,281.4) (661.4,420)

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: square + triangle on top, big, center stage, with the tracking arrow, and a dashed clockwise curved arrow around
the square (direction hint). The triangle wobbles slightly as if about to tip. Numbers: none.

### question, 6 lines
Figure slides left (scale ~0.7); the full prompt card appears on the right on L1 ("Hi, I'm Vantee.") together with the
A–E choice row, so the full question AND choices are on screen by ~6–8 s (hard requirement).
- L2: highlight "equilateral triangle", "same side length" in the prompt.
- L3: highlight "rolls clockwise around the outside".
- L4: highlight "turning about a corner … lies flat on the next side". Demo: the triangle tips once about TR onto the right
  side (no numbers, no wedges), holds, then fades back to the top.
- L5: highlight "first gets back to the top side" + "how many degrees".
- L6: each choice chip pulses as its value is said: 480, 600, 840, 1080, 1200.

### asked, 2 lines
"What we know" panel.
- L1: row "Tips around one corner at a time → back to the top". On the figure, the 4 pivot corners get small numbered
  dots 1–4 in clockwise order (TR, BR, BL, TL). Numbers: none spoken (the dots are labels; use letters or plain dots if
  you prefer, but no other numbers).
- L2: row "Goal: TOTAL turning". The tracking arrow glows; a small side icon shows the arrow making one full spin with
  "360°". Numbers: 360.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + figure + choices still visible, calm.

### sol1-corner (chapter "Solution 1: one corner at a time"), 6 lines
Zoom on the TR corner (camera scale ~2 around (1070, 410)); the whole square/triangle is still partly visible.
- L1: pulse the TR corner. Numbers: none.
- L2: a full circle (dashed ring) around TR, label "360°". Numbers: 360.
- L3: fill the square's wedge (grey-blue, inside the square, from "down" to "left") with "90°", then the triangle's wedge
  (purple, inside the triangle, between the top side and the side to the apex) with "60°". Numbers: 90, 60.
- L4: fill the remaining wedge (teal, from the triangle's apex side clockwise round to the square's right side) and the row
  `360° − 90° − 60° = 210°`; label "210°" in the teal wedge. Numbers: 360, 90, 60, 210.
- L5: the triangle rotates clockwise about TR: its side TR→apex sweeps through the teal wedge (the wedge shrinks behind it)
  and lands exactly on the right side. Numbers: none.
- L6: tracking arrow gets a curved "210°" turn arc; badge "1st tip: 210°". Numbers: 210.

### sol1-total, 5 lines
Zoom out to the whole square, triangle now on the right side.
- L1: at BR, BL, TL flash small copies of the same three wedges (90 / 60 / 210 colors, no new numbers needed; if labels are
  shown use only 90°, 60°, 210°, already said). Numbers: (90, 60, 210 only as labels).
- L2: row "every tip: 210°" and "4 tips → back on top". Numbers: 210, 4.
- L3: the triangle rolls the remaining corners: tip 2 (TR side→bottom, pivot BR) as "420" is said, tip 3 (pivot BL) as
  "630" is said; a stepped total chip shows 210 → 420 → 630 (jump, no tween). On "one more tip" it rolls about TL back to
  the top; the total chip shows "?" during this last roll. Numbers: 210, 420, 630.
- L4: total chip flips to **840°** (big green, strong motion beat), choice C turns green with ✓. Row `4 × 210° = 840°`.
  Chime at line end. Numbers: 840 (4 and 210 already said).
- L5: "Choice C" label; the tracking arrow: show its start direction (ghost, up) and now direction (down-right), with
  row `2 full spins + 120°` (no 360/720 on this line: they aren't said). Numbers: 2, 120.

### sol2 (chapter "Solution 2: flat floor plus one turn"), 7 lines
Left half: a flat floor line with a triangle on it. Right half: the square (small) for the bend.
- L1: the triangle tips once along the floor (pivot at its right foot). Numbers: none.
- L2: at the pivot on the floor: a straight-angle half-disc "180°", the triangle's corner "60°" (purple), the swing wedge
  "120°" (amber), row `180° − 60° = 120°`. Numbers: 180, 60, 120.
- L3: at a square corner (TR), an amber EXTERIOR-angle mark: the top side extended past TR (dashed), and the 90° turn from
  that extension down to the right side, labelled "+90°". This is the outside bend, NOT Solution 1's interior wedge.
  Numbers: 90.
- L4: row `120° + 90° = 210°` with a green "same!" tag. Numbers: 120, 90, 210.
- L5: rows `4 × 120° = 480°` (flat tips) and `4 × 90° = 360°` (bends) + a small circle-arrow icon "one full turn".
  Numbers: 4, 120, 480, 90, 360.
- L6: `480° + 360° = 840°` ✓. Numbers: 480, 360, 840.
- L7: "When to use it" pill: "A shape rolls all the way around the outside of a polygon → flat tips + one full turn".
  Numbers: none.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card full opacity, others dimmed. Each card
shows the corner with its wedges; the WRONG wedge used is outlined red.
- L1–L2 (A 480): row `4 × 120° = 480°`; L2: the amber "+90° bend" mark at a corner with tag "forgotten". Numbers L1: 480, 4,
  120. L2: 90.
- L3–L4 (D 1080): row `360° − 90° = 270°`, `270° × 4 = 1080°`; L4: the purple 60° triangle wedge highlighted inside the
  270° wedge, tag "the triangle fills this". Numbers L3: 1080, 90, 270, 4. L4: 60.
- L5–L6 (E 1200): row `360° − 60° = 300°`, `300° × 4 = 1200°`; L6: the grey-blue 90° square wedge highlighted, tag "solid
  square: can't swing through". Numbers L5: 1200, 60, 300, 4. L6: 90.
- L7–L8 (B 600): row `360° − 90° − 120° = 150°` with the 120 in red, `150° × 4 = 600°`; L8: the triangle's corner "60°"
  (purple) next to the flat-floor tip "120°" (amber) with tag "its corner is 60°". Numbers L7: 600, 120, 60, 150, 4.
  L8: 60, 120.
(Everything these stories claim is checked in verify.py. The B story isn't in the bank's choice_notes, so it's worded
"what you'd get".)

### variant (chapter "Your turn: a square around a hexagon"), 2 lines
Hexagon + square on its top side (coordinates above), tracking arrow on the square, dashed clockwise arrow around.
L1: highlight "regular hexagon", "same side length". L2: "How many degrees?" card. Numbers: none. No hexagon angle labels.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Square around a hexagon: the answer"), 6 lines
- L1: the hexagon splits into 4 triangles (3 diagonals from one vertex); row `4 × 180° = 720°`, then
  `720° → 120° each corner` (no `÷ 6`: "six" isn't said on this line); "120°" label in every hexagon corner.
  Numbers: 4, 180, 720, 120.
- L2: at the top-right hexagon vertex: wedges hexagon 120° (grey-blue), square 90° (purple), and row
  `360° − 120° − 90°`. Numbers: 360, 120, 90.
- L3: `= 150°` on the teal swing wedge; then `6 × 150°` (no result). Numbers: 150, 6.
- L4: **900°** big green (chime at line end); after the number is up, the square may roll the lap quickly (no counter).
  Numbers: 900.
- L5: square on a flat floor: `180° − 90° = 90°`. Numbers: 180, 90.
- L6: `6 × 90° = 540°`, `540° + 360° = 900°` ✓ ("one full turn" under 360°). Numbers: 6, 540, 360, 900.

### recap (chapter "Recap"), 3 lines
- L1: card "At each corner: swing = 360° − (both corners)". Numbers: 360 (as "a full turn").
- L2: card "Add the swings. Once around the outside = one extra full turn." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the tumble!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Many Degrees?"** (shares no word with the title). Figure: the square with the
triangle on top (big), the purple tracking arrow, ghost triangles faintly on the other three sides, and a dashed
clockwise arrow around. No numbers, no choice row, never 840.

## Title + thumb pairs (picked #1)
1. "Triangle Rolls Around a Square: Total Turn? | AMC 8 Geometry" (60) + thumb "How Many Degrees?"  ← picked
2. "Rolling Triangle, 4 Corners: How Many Degrees? | AMC 8 Geometry" (63, too long) + "Back on Top?"
3. "Triangle Laps a Square: How Far Does It Spin? | AMC 8 Geometry" (62, too long) + "Corner by Corner?"
4. "Roll a Triangle Around a Square: How Many °? | AMC 8 Geometry" (61) + "Total Spin?"
5. "Triangle Rolls Around a Square: How Many Degrees? | AMC 8 Geometry" (66) + "Back on Top?"
#1 beat #4: fits 60, and "Triangle Rolls Around a Square" is exactly what a parent searches; the thumb carries "degrees".
Query test: "AMC 8 triangle rolling around square", "triangle rolls around square degrees": triangle / rolls / square /
AMC 8 in the title, "degrees" in description line 1.

## meta.json
Written at `videos/2026-11-29-triangle-tips-around-square/meta.json` (no chapters yet: add the tts.py chapter lines after
the kid lines, then "Sound effects: Freesound (CC0).").
