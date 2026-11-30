# Build brief: 2026-11-29-inner-circle-knows

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-817` (difficulty 5). Answer **17** (choice B,
index 1). Variant (legs add to 47, inner radius 5) answer **37**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (two caption overrides in `captions`). Line numbers below are 1-based within
each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin: `2026-11-19-two-circles-right-triangle` (c1-814) uses the same incircle/circumcircle facts. This video uses
different routes on purpose (inscribed-angle reason for the diameter, "test the choices" with the big square), so don't
copy that video's visuals (no "copy and spin into a rectangle" beat).

Bank prompt (verbatim on the question card): "The two legs of a right triangle add up to \(23\). The circle inside the
triangle that touches all three sides has radius \(3\). What is the diameter of the circle that passes through all three
corners of the triangle?"
Choices (in this order, lettered A–E): 14, 17, 20, 26, 29.

Hook pattern: **claim** ("The small circle inside knows how big the circle around this triangle must be."). No size
claim, rules out no choice, names no method.

## Global rules
- **Full question card AND the A–E choice row are on screen by ~8 s**: both appear at the start of `question` L1
  ("Hi, I'm Vantee."), not when L4 reads the choices. L4 only highlights each chip as it is said.
- Never show 17, a ✓ on choice B, "23 − 6", "x + y", the 3×3 corner square, the "6" of two radii, or "diameter = long
  side" before the pause. Pre-pause the figure shows only: triangle, inner circle with its radius labelled 3, outer
  circle, a brace/label "legs: a + b = 23" and a "?" on the outer circle's diameter (draw that dashed diameter along the
  hypotenuse ONLY after the pause: pre-pause the "?" sits beside the outer circle as "diameter = ?").
- 17 is first said and shown in `sol1-reveal` L2 (own line, chime at line END). `sol1-reveal` L1 shows `23 − 6 =` with a
  blank box, no 17.
- Never show the variant answer 37, "47 − 10" or "10" before `variant-answer`. The variant/try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are all the NEW numbers on screen for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac`.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`. Inner circle primary `#0cc281`, outer circle
  secondary `#7b61ff`.

## The figure (OFF-scale on purpose: keep these proportions everywhere before the pause)
The true triangle is 8-15-17 (legs 1 : 1.875). We draw legs **1 : 4** so no on-screen ruler lands nearest 17
(verify.py: radius-3 ruler → 28.2, nearest 29; legs-23 ruler → 19.0, nearest 20; inner-diameter ruler → 28.2, nearest 29).
Add a small grey "not to scale" tag under the figure.
Base coordinates (question scene, figure on the left half; scale/translate as a group elsewhere):
- C (square corner) = (200, 620), A (top) = (200, 470), B (right) = (800, 620). Right-angle mark at C.
- Inner circle: center I = (265.8, 554.2), r = 65.8. Touch points: on CA (200, 554.2), on CB (265.8, 620),
  on AB (281.7, 490.4).
- Outer circle: center O = (500, 545) (midpoint of AB), R = 309.2 (spans x 190.8–809.2, y 235.8–854.2).
- Tangent pieces: from A 84.2 px along each side, from B 534.2 px, from C 65.8 px.
No accidental parallels/right angles besides C. In `intro` scale the whole group to ~1.2 and center it.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure (triangle, green inner circle, purple outer circle), centered, "not to scale" tag. The inner circle
gently pulses; on "the circle around this triangle" the outer circle's stroke brightens. Numbers: none (labels "r = 3"
and "a + b = 23" may already be on the figure: they're read in `question`, ≤ 8 s later; if you show them here, that's fine
as they're the question's givens).

### question, 4 lines
Figure slides left (base coordinates), the question card (verbatim prompt) + A–E choice row appear on L1.
- L2: highlight "two legs … add up to 23"; on the figure, both legs glow and the label "a + b = 23" appears by them.
  Numbers: 23 (and "AMC 8").
- L3: highlight "touches all three sides … radius 3"; the radius I→(265.8, 620) is drawn with label "3". Numbers: 3.
- L4: highlight the question sentence; a "diameter = ?" label by the outer circle; chips pulse one by one as said:
  14, 17, 20, 26, 29.

### asked, 2 lines
- L1: the two legs (CA, CB) in green with label "legs"; the right-angle mark pulses; AB in purple labelled "hypotenuse
  (long side)". No numbers.
- L2: a "We know / We want" panel: "a + b = 23", "small radius 3" → "big circle's diameter = ?". Numbers: 23, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choices + figure still visible, calm.

### sol1-diameter (chapter "Solution 1: equal pieces"), 4 lines
Figure big, center-left; equation panel on the right.
- L1: dots on A, B, C on the outer circle, C last with a ring pulse. No numbers.
- L2: show the angle at C (90° arc mark) and highlight the arc AB NOT containing C (the upper arc) in purple;
  row "angle = ½ × arc". No numbers beyond the ½ (said as "half").
- L3: rows `90° = ½ × 180°` and the highlighted arc labelled "180°: half the circle". Numbers: 90, 180.
- L4: draw the dashed diameter: O's center dot appears ON AB, then AB thickens with label "long side = diameter"
  (motion beat). No numbers.

### sol1-corner, 4 lines
- L1: three touch points (dots) on CA, CB, AB; three radii from I to them. No numbers.
- L2: right-angle marks where each radius meets its side. No numbers.
- L3: the 3×3 square C–(200,554.2)–I–(265.8,620) fills pale green; its two outer sides labelled "3", "3". Numbers: 3.
- L4: on each leg, the short piece next to C labelled "3" (green brackets). Numbers: 3.

### sol1-pieces, 6 lines
- L1: at A, the two pieces A→touch on CA and A→touch on AB glow orange with "=" ticks. No numbers.
- L2: draw A–I; shade the two right triangles A–I–touch(CA) and A–I–touch(AB), sharing A–I (highlight it as "shared long
  side"). No numbers.
- L3: their I-side radii labelled "3", then the matching outer sides tick-marked equal. Numbers: 3.
- L4: same marks at B (blue). Labels: A's pieces "x", B's pieces "y". No numbers.
- L5: AB labelled "x + y" (x part orange, y part blue). Then legs: CA = "3 + x", CB = "3 + y". Numbers: 3.
- L6: row `(3 + x) + (3 + y) = (x + y) + 6`, then `= 23` lands under the legs. Numbers: 3, 6, 23.

### sol1-reveal, 3 lines
- L1: row `long side = diameter = 23 − 6 =` and an empty box. Numbers: 23, 6.
- L2: the box fills with **17**, choice B chip turns green with ✓ (strong motion beat; chime at line END). Numbers: 17.
- L3: small TRUE-scale 8-15-17 triangle appears beside (legs 8 and 15 labelled, hypotenuse 17), row
  `8 + 15 − 17 = 6` (the two 3s). Numbers: 8, 15, 17, 6.

### sol2 (chapter "Solution 2: test the choices"), 7 lines
Use true 8:15 proportions here (post-pause). Square of side ~560 px, left half.
- L1: four copies of the triangle rotate into place around a tilted square (pinwheel). No numbers.
- L2: big square side brace "23" (8 + 15 segments not labelled); row `23² = 529`. Numbers: 23, 529.
- L3: one triangle: its inner circle + center; three slices from the center (three colors), each with a height "3".
  Numbers: 3.
- L4: rows `slice = \dfrac{1}{2} × 3 × base`, then `4 triangles = 6 × perimeter`. Numbers: 1, 2, 3, 4, 6.
- L5: row `(long side)² + 6 × perimeter = 529` (perimeter = 23 + long side, shown as a small note
  "perimeter = 23 + long side"). Numbers: 6, 529, 23.
- L6: test row for 17: `17² + 6 × 40 = 289 + 240 = 529 ✓` (green). Numbers: 17, 289, 6, 40, 240, 529.
- L7: chips for 20 and 14 get tags "too big" (red, "> 529") and "too small" (red, "< 529"); no other numbers on them.
  Then the pill "Pick it when the choices are easy to test". Numbers: 20, 14, 529.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by letter + value; the voiced card full opacity, others dimmed.
Keep the off-scale figure small at the left with the corner square.
- L1 (C, 20): `23 − 3 = 20`. Numbers: 20, 23, 3.
- L2: both corner pieces of 3 flash on the two legs; row `two radii: 3 + 3 = 6`; strike `23 − 3 = 20`. Numbers: 3, 6.
- L3 (E, 29): `23 + 6 = 29`. Numbers: 29, 23, 6.
- L4 (D, 26): `23 + 3 = 26` (a "what you'd get if" story: label the card "if you add one radius"). Numbers: 26, 23, 3.
- L5: on the figure, AB (straight, purple) vs the path A→C→B (legs, green) labelled 23: "shortcut < 23"; strike both
  the 26 and 29 cards. Numbers: 23.
- L6 (A, 14): `23 − 3 − 3 − 3 = 14`, a 3 tag on each of the three sides (label "if you take a radius off every side").
  Numbers: 14, 23, 9 (show `= 23 − 9`), 3.
- L7: the corner square glows touching only CA and CB; AB gets a grey "no 3-piece" tag; strike the 14 card. Numbers: 3.

### variant (chapter "Your turn: a bigger triangle"), 2 lines
New off-scale figure (same 1:4 shape is fine), labels "a + b = 47", "r = 5", "diameter = ?". No choices, no hints.
Numbers L1: 47, 5. L2: none.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A bigger triangle: the answer"), 3 lines
- L1: corner square "5 × 5", both leg pieces "5", row `5 + 5 = 10`. Numbers: 5, 10.
- L2: row `long side = diameter = 47 − 10 =` + empty box. Numbers: 47, 10.
- L3: box fills **37**, green badge, chime at line END. Numbers: 37.

### recap (chapter "Recap"), 3 lines
- L1: card `legs = long side + small circle's diameter` (text, no numbers; small diagram of the corner square optional).
- L2: card "circle through the corners: diameter = long side" with the inscribed right angle icon. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep those compasses spinning!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Wide Around?"**. Figure: the off-scale triangle with the green inner circle
(label "3") and the big purple outer circle with a "?" on it, drawn big. Never 17, no choice row, no "23 − 6".

## Title + thumb pairs (≤ 60 chars)
1. **Inner Radius 3, Legs 23: Outer Diameter? | AMC 8 Geometry** (57) + "How Wide Around?"  ← picked
2. Radius 3 Inside. How Big Is the Outside? | AMC 8 Geometry (58) + "Legs Add to 23"
3. Legs 23, Radius 3: The Outer Circle? | AMC 8 Geometry (55) + "Small Circle, Big Clue"
4. The Small Circle Knows the Big One | AMC 8 Geometry (52) + "Radius 3 → ?"
5. Right Triangle, Inner Radius 3: Outer Circle? | AMC 8 Geometry (64, too long)
Pick 1 over 2: it carries both givens as numbers and names the target ("diameter"), which matches the searches
"circle inside right triangle radius" / "diameter of circle around right triangle"; 2's "Outside" is vague.

## meta.json
Written at `videos/2026-11-29-inner-circle-knows/meta.json` (title, description without chapters, pinned_comment,
`"mp4": "pending"`). Add the chapter lines from tts.py to the description.
