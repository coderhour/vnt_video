# Build brief: 2026-11-29-exterior-half-lines

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-633` (difficulty 5, concept tag "geometry").
Answer **70** (choice B, index 1). Variant (triangle 30°, 50°, 100°, same three half lines) answer **75**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (one caption override: "forty-degree angle" → "40° angle").
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame
(y down). Stage above y ≈ 860. Figure on the LEFT half (x 90–960), equations/cards on the RIGHT (x 1020–1880).

Bank prompt (verbatim on the question card): "A triangle has angles \(40^\circ\), \(60^\circ\) and \(80^\circ\). At each
corner, draw the line that cuts the exterior angle in half. These three lines form a larger triangle. How many degrees is
the largest angle of the larger triangle?"
Choices (in this order, lettered A–E): 60, 70, 80, 100, 110. The bank has no SVG: the figure below is ours.

Hook pattern: **real-world / guess-first** ("Ben's three lines wrap his triangle in a bigger one. Guess its largest
angle!"). Trap-first is out: the bank's trap 80 is the choice next to the answer. The hook makes no size claim and
names no method. "Ben" appears only in the hook; no other line or card names him.

## Global rules
- **No letters on the figure's corners.** The narration never names vertices with letters ("the sixty corner", "the
  big corner across from forty"). The only letter spoken is "choice B" (sol1-others L6). Corner labels are the angle
  values 40°, 60°, 80° placed inside the original triangle's corners.
- Never show 70 anywhere (no arc label, no ✓, no "70°" in an equation, no green on the 70 chip) before **sol1-corner L5**.
  The half angle 140 ÷ 2 = 70 at the 40 corner first appears in sol1-others L2 (after the reveal).
- Pre-pause scenes (intro, question, asked, try1): no angle labels on the big triangle's corners, no 140/120/100, no
  half-angle numbers, no "90 − half", no "smallest ↔ largest" hint. The big triangle's corners may carry a "?" only.
- Never show the variant's answer 75, its 65 / 40 halves, or "90 − 15" before variant-answer. The variant/try2 cards
  show the variant triangle only (no outer lines, no choices).
- The ✓ on the 70 choice chip + chime goes at the END of sol1-others L6 ("Seventy degrees! That's choice B."), the
  strong motion beat. sol1-corner L5 gets a smaller beat (the 70° arc label pops green) without the chip ✓.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write "−", "+", "=" and "°"; no "∠", no
  letters in equations. Angle-chase rows read like `180 − 60 − 50 = 70`.
- Trap cards in error red `#ef4343`; correct values in success `#21c45d`. Original triangle in text grey `#333`,
  extensions dashed light grey, the three half lines (= big triangle) in primary `#0cc281`, exterior-angle arcs in
  secondary `#7b61ff`.
- Full question card AND the choice row must be on screen by ~8 s: they appear together on question L1 ("Hi, I'm
  Vantee."). The chips are then highlighted one by one as L4 says them.

## The figure (OFF-SCALE on purpose, computed in verify.py)
The labels say 40/60/80, but the triangle is **drawn with angles 52°/58°/70°** (same order). A protractor on the drawn
big triangle then reads 64°/61°/55°: every drawn corner is nearest a choice other than 70, so the picture can't be
measured for the answer. (Side effect, accepted: the original's 80°-labelled corner is drawn at 70°; its label
contradicts that measurement, so it can't serve as a ruler, and it can't be avoided with ≥ 6° gaps.) Don't "fix" the coordinates to the true angles.

Screen coordinates (verify.py prints them):
- Original triangle: **40-corner (479, 210)** (top, it sits ON the big triangle's top side), **60-corner (660, 581)**
  (right), **80-corner (316, 545)** (left).
- Big triangle (the three half lines): **top-left corner (130, 210)** (across from 60), **top-right corner (920, 210)**
  (across from 80), **bottom corner (479, 840)** (across from 40, the answer corner). Its top side passes through the
  40-corner; its right side through the 60-corner; its left side through the 80-corner. Show this: each original corner
  sits ON a side of the big triangle (small dot on the green line).
- Dashed side extensions (150 px past the corner): side 40→60 continued past the 60-corner to **(726, 716)**; side
  40→80 continued past the 80-corner to **(250, 680)**; side 80→40 continued past the 40-corner to **(545, 75)**.
  The exterior angle at the 60 corner (120) is between the side 60→80 and the extension to (726, 716), and it brackets
  the half line toward the bottom corner. At the 80 corner (100): between the side 80→60 and the extension to (250, 680),
  bracketing the half line to the bottom corner. At the 40 corner (140): between side 40→60 and the extension to
  (545, 75), bracketing the half line toward the top-right corner. (All asserted in verify.py.)
- Each half line is drawn as a FULL line through its corner (both directions), clipped at the big triangle's corners.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the original triangle with its 40°, 60°, 80° labels, centered on the figure area. The three green half lines
draw in one after another, extending until they meet, and the big triangle fades in a pale green fill behind. Three
"?" marks at the big triangle's corners, then a "Guess first!" pill near "Guess". Numbers on screen: 40, 60, 80
(silent labels are fine here: they are part of the figure the question gives).

### question, 4 lines
- L1: the full prompt card (right half) + the choice row (A 60, B 70, C 80, D 100, E 110) below it appear together.
- L2: highlight "40°, 60° and 80°" in the prompt; the three corner labels pulse. Numbers: 40, 60, 80.
- L3: highlight "cuts the exterior angle in half" and "larger triangle"; the three green lines pulse. Number: 3.
- L4: highlight each chip as it is said. Numbers: 60, 70, 80, 100, 110.

### asked, 3 lines
- L1: at the 60 corner only: the dashed extension of side 40→60 grows past the corner, then a purple arc fills the
  exterior angle (between side 60→80 and the extension). Label "exterior angle" (no number). No numbers.
- L2: the inside arc (60°) and the exterior arc together sweep a straight line; row `inside + exterior = 180°`.
  Number: 180.
- L3: pill "Find all 3 corners of the big triangle → pick the largest", with "?" on the big corners. Number: 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure + prompt card + choice chips still visible, calm.

### sol1-outside (chapter "Solution 1: chase the angles"), 3 lines
- L1: dashed extensions at the 60 and 80 corners; their exterior arcs appear (purple). Numbers: 60, 80.
- L2: rows `180 − 60 = 120` and `180 − 80 = 100`; arc labels 120°, 100° appear. Numbers: 180, 60, 120, 80, 100.
- L3: each arc splits into two halves along the green half line (the half toward the bottom corner highlighted); rows
  `120 ÷ 2 = 60`, `100 ÷ 2 = 50`; half-arc labels 60°, 50°. Numbers: 60, 50.

### sol1-corner, 5 lines
- L1: the bottom corner (across from 40) glows; a "?" there. Caption "40° angle". Number: 40.
- L2: shade the small triangle bottom corner / 60-corner / 80-corner (pale purple); the other parts dim. Numbers: 60, 80.
- L3: in the small triangle, the angle at the 60 corner (between side 60→80 and the half line down) labelled 60°, then
  the angle at the 80 corner labelled 50°. Numbers: 60, 50.
- L4: row `60 + 50 + ? = 180`, then `180 − 60 − 50 =` (no result yet). Numbers: 180, 60, 50.
- L5: the row completes `= 70`; the bottom corner's "?" becomes a green **70°** (small pop). Number: 70.

### sol1-others, 6 lines
- L1: "Largest?" tag; dashed extension at the 40 corner (to (545, 75)) and its purple arc; row `180 − 40 = 140`.
  Numbers: 40, 140.
- L2: the arc halves; row `140 ÷ 2 = 70`, half-arc labels 70° on both sides of the 40 corner's half line. Numbers: 140, 70.
- L3: top-right corner (across from 80): its small triangle (40-corner / 60-corner) gets 70°, 60°; row
  `180 − 70 − 60 = 50`, corner label 50°. Then top-left corner (across from 60): small triangle (40-corner / 80-corner)
  gets 70°, 50°; row `180 − 70 − 50 = 60`, corner label 60°. Numbers: 80, 70, 60, 50.
- L4: row `50 + 60 + 70 = 180 ✓`. Numbers: 50, 60, 70, 180.
- L5: the three big-corner labels 50°, 60°, 70° line up as chips; no new numbers.
- L6: the 70° chip scales up; the **B 70** choice chip turns green with a ✓ (strong motion beat, chime at line end).
  Number: 70.

### sol2 (chapter "Solution 2: ninety minus half"), 7 lines
Figure stays (small, left); rows on the right.
- L1: rule card `half exterior = 90° − half the inside angle`. Number: 90.
- L2: rows `120 ÷ 2 = 90 − 30` (tag "60 corner") and `100 ÷ 2 = 90 − 40` (tag "80 corner"). Numbers: 60, 120, 90, 30,
  80, 40.
- L3: row `180 − (90 − 30) − (90 − 40) = 30 + 40`; the two 90s strike out together (they cancel: the strike is right).
  Numbers: 180, 90, 30, 40.
- L4: rows `30 + 40 = 140 ÷ 2` and `140 = 180 − 40`. Numbers: 30, 40, 140, 180.
- L5: big green rule card **"big corner = 90° − half the angle across from it"**, then `90 − 20 = 70` next to the
  bottom corner. Numbers: 90, 20, 70.
- L6: arrow from the 40° label (smallest, highlighted) to the bottom corner 70° (largest). No new numbers.
- L7: "When to use it" pill: "need all 3 corners fast". Number: 3.

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice, headed by its choice (C 80, A 60, D 100, E 110); the voiced card full opacity, others dimmed.
- L1–L2 (C 80): the original triangle's 80° label flashes red with tag "old triangle"; then the big corners 50°, 60°,
  70° shown and the row "no 80" (strike the C chip, not a true equation). Numbers L1: 80. L2: 50, 60, 70, 80.
- L3 (A 60): the top-left big corner's 60° label highlighted (it IS a corner), tag "middle one"; arrow to 70° "largest".
  Number: 60.
- L4 (D 100): the whole exterior arc at the 80 corner glows with 100°, red tag "not halved"; the red row
  `180 − 80 = 100` (a true fact, so don't strike it; strike the D chip). Numbers: 100, 80.
- L5–L6 (E 110): draw the INSIDE half lines from the 60 and 80 corners (red, dashed) meeting inside the triangle;
  L6: half labels 30°, 40° and row `180 − 30 − 40 = 110` at their meeting point (true for those lines: strike the E
  chip, not the row). Numbers L5: 110. L6: 60, 80, 30, 40, 180, 110.
- L7: rule card `big corner = 90° − something < 90°`; the D and E chips both dim. Number: 90.

### variant (chapter "Your turn: a 30-50-100 triangle"), 2 lines
A new triangle labelled 30°, 50°, 100° (draw it off-scale too, e.g. drawn 36°/52°/92° — no outer lines, so nothing to
measure). L1 numbers: 30, 50, 100. L2: "Halve each exterior angle" + "Largest angle of the bigger triangle?" text; no
choices, no hints, no new numbers.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "30-50-100: the answer"), 5 lines
- L1: the 30° corner highlighted; arrow "largest corner across from it". Number: 30.
- L2: extensions + exterior arcs at the 50 and 100 corners; rows `180 − 50 = 130`, `180 − 100 = 80`.
  Numbers: 50, 100, 130, 80.
- L3: arcs halve: 65°, 40°; the two half lines meet at the corner across from 30; row `180 − 65 − 40 =`.
  Numbers: 65, 40, 180.
- L4: row `90 − 30 ÷ 2 = 90 − 15 =`. Numbers: 90, 30, 15.
- L5: both rows complete `= 75`; green **75°** badge at the corner (chime at line end). Number: 75.

### recap (chapter "Recap"), 3 lines
- L1: card "Each new corner = 180° − the two half exterior angles beside it". Number: 180.
- L2: card "Shortcut: 90° − half the angle across from it. Smallest angle → largest corner." Number: 90.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep chasing angles!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Which Corner Wins?"**. Figure: the off-scale figure above, big: original
triangle with 40°, 60°, 80° labels, the three green half lines forming the big triangle, a "?" at each big corner.
Never 70, no half-angle numbers, no choice row.

## Title + thumb pairs (≤ 60 chars)
1. `Exterior Angles Halved: Largest New Angle? | AMC 8 Geometry` (59) + "Which Corner Wins?" ← **picked**
2. `40°, 60°, 80°: Halve Every Exterior Angle | AMC 8 Geometry` (58) + "Biggest Corner?"
3. `Ben's Bigger Triangle: Its Largest Angle? | AMC 8 Geometry` (58) + "Halve the Outside?"
4. `Exterior Angle Bisectors: How Big a Corner? | AMC 8 Geometry` (60) + "40°, 60°, 80°… Then?"
5. `3 Half Lines, 1 Big Triangle: Largest Angle? | AMC 8 Geometry` (61, too long) + "Wrap It Up?"
Pick 1 over 2: it leads with the search words ("exterior angles", "largest angle") a parent types and still ends on a
question; 2 is a statement with no question. Query test: "AMC 8 exterior angle problem", "exterior angle bisector
triangle", "triangle largest angle problem" → all key words in the title or description line 1.

## meta.json (videos/2026-11-29-exterior-half-lines/meta.json)
Written by the solver; the builder adds the chapter lines from tts.py after the kid lines (before "Sound effects").
