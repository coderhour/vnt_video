# Build brief: 2026-12-14-twelve-gon-right-triangles

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-233` (difficulty 5). Answer **60** (Choice C,
index 2). Variant (regular 14-gon, right triangles on its corners) answer **84**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Three of the 12 corners of a regular 12-sided polygon are chosen as the
corners of a triangle. How many different such triangles are right triangles?"
Choices (in this order): A 36, B 48, C 60, D 72, E 120.

Hook pattern: **trap-first**, using the NON-adjacent trap 120 (E). The bank's other trap, 72, is next to the answer, so it
is never used as a hook. The intro never says "diameter", "twice", "double" or "half" (120 = 2 × 60 would leak).

**Near-twins (keep visuals different):** `2026-11-29-ten-dot-sharp-triangles` (10 points, acute; its variant computes this
exact count, "six times ten" with diameters), `2026-12-14-hexagon-wide-corners` (same batch; hexagon, rectangles of right
triangles), `2026-11-18-octagon-acute-triangle`, `2026-11-29-nine-corner-isosceles`. So: lead with the right-angle CORNER
(12 × 5), not "diameter × third corner"; use a polygon outline (not dots on a circle) as the base figure; rectangles get
filled tinted shapes, not outlines.

## Global rules
- Before sol1-angle: NO center dot, NO diameter, NO opposite-pair marking anywhere. The figure from frame 0 is only the
  regular 12-gon outline + 12 corner dots; the circumcircle first appears at asked L2. No corner labels or numbers (nothing on screen that isn't said).
- Never show 60 or a ✓ on the C chip before sol1-count L6 ("Sixty! Choice C."); "5" not before sol1-count L3; "12 × 5"
  not before sol1-count L5; "15 rectangles" not before sol2 L3.
- Never show 84, "14 × 6 = 84" or "6 left" before variant-answer L2 (for "6") / L4 (for 84). L3 shows "14 × 6" only (no "=", no result).
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers per line below are the NEW numbers for that line; nothing else new appears.
- No chained equations (`12 × 5 = 60 = ...`): one equation per row.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` for any fraction (never `\tfrac`), rows end before x ≈ 1880.
- Answer reveals (sol1-count L6, variant-answer L4): soft chime at the END of the line.
- Traps in error red `#ef4343`, correct counts in success `#21c45d`, right-angle squares and the "square corner" in primary
  `#0cc281`, diameters in secondary `#7b61ff`.

## Figure: the 12-gon (shared)
Center C = (640, 450), circumradius R = 320. Corner k (k = 0..11) at angle θ = −90° + 30°·k:
(640 + 320·cos θ, 450 + 320·sin θ) — corner 0 at the top (640, 130), corner 3 at the right (960, 450), corner 6 at the
bottom (640, 770). Corners = dots r = 12 px, dark `#333`. Edges 4 px grey `#9aa3ad`. Right panel for text/equations:
x 1100–1860.
The figure is exact and needs no off-scale fix: there are no lengths, and no labelled quantity in it can act as a ruler
for 60. The only "regular" shape facts shown are true.
Demo triangle used throughout sol1 and recap: corners **1, 3, 7**, square corner at **corner 3**, far side **1–7** (a
diameter). Arcs 1→3 = 2 steps, 3→7 = 4, 7→1 = 6; angles 90° at corner 3, 60° at corner 1, 30° at corner 7 (checked in
verify.py). Not isosceles, no accidental symmetry (1-4-7 or 2-5-11 would be isosceles: don't use them).

## Scenes

### intro (chapter "The question" at 0:00), 1 line, ≤ 6 s
Frame 0: the 12-gon, big, center stage (C at (960, 450) for this scene only, R = 330). A thought-bubble chip top right
"Xander: 120 right triangles" with 120 in red, popping on "one hundred twenty". A small "?" stamp on "trust him".
Numbers on screen: 120.

### question, 6 lines
On L1 ("Hi, I'm Vantee.") the 12-gon slides left to the shared position (C = (640, 450)), and the full question card
(verbatim prompt) + the choice row (A 36 · B 48 · C 60 · D 72 · E 120, KaTeX chips ≥ 56 px) appear at once on the right,
so the full question AND choices are on screen by ~7–8 s. L2–L4: highlight the matching phrase on the card ("regular
12-sided polygon", "Three of the 12 corners", "right triangles"). L3: three corners (1, 5, 8, any non-right triangle,
gaps 4, 3, 5) flash and a grey triangle joins them, then fades. L5–L6: chips pulse as read.

### asked, 2 lines
L1: a "square corner = 90°" mini icon (a small right-angle square) on the right panel; the card stays. Numbers: 90.
L2: "equal sides, equal angles" tick on the 12-gon edges (small equal marks on 3–4 edges), then the CIRCUMCIRCLE draws in
(thin grey, R = 320) through all 12 corners. Still no center dot, no diameters. Numbers: 12.

### try1 (pause, 5 s)
PauseCard countdown ring 5, with the question card + choices still visible. "Comment your answer" pill.

### sol1-angle (chapter "Solution 1: pick the square corner"), 7 lines
Figure: 12-gon + circle; right panel for rows.
- L1: demo triangle corners 1, 3, 7 draws in; a "?" at corner 3. Numbers: 90.
- L2: center dot appears; 12 thin spokes from C to every corner, one wedge labelled 30°. Numbers: 12, 30.
- L3: the arc from corner 1 to corner 7 NOT containing corner 3 highlights (the far arc, 6 steps, going through corners 8, 9, 10, 11, 0).
  Wait for L5 to count its steps.
- L4: row "corner angle = half of center angle"; then "each step → 15°". Numbers: 15.
- L5: step ticks count along the highlighted arc 1…6 (stepping corner to corner, not a smooth sweep); row
  "15° × 6 = 90°". Then the square mark at corner 3 (primary green). Numbers: 15, 6, 90.
- L6: side 1–7 recolors secondary `#7b61ff`, passing through the center dot; label "diameter". Numbers: 6.
- L7: a second quick example: diameter 0–6 with third corner 4 → square mark at 4 (shows "backwards": any third corner).
  No numbers.

### sol1-count, 6 lines
- L1: corner 3 glows green; counter "square corner: 12 choices". Numbers: 12.
- L2: the 6 diameters draw in one by one (0–6, 1–7, 2–8, 3–9, 4–10, 5–11), faint purple. Numbers: 12, 6.
- L3: diameter 3–9 (through corner 3 itself) turns grey with a red ✗; the other 5 stay purple and get small 1–5 tags as
  counted. Row: "6 − 1 = 5". Numbers: 1, 5.
- L4: a triangle with one square mark; a "two square corners?" ✗ chip. No numbers.
- L5: row "12 × 5" (no "= 60" yet). Numbers: 12, 5.
- L6: "= 60" lands under the row in success green, C chip ✓, confetti, chime at line end. Numbers: 60.

### sol2 (chapter "Solution 2: rectangles"), 7 lines
New figure: same 12-gon, fresh.
- L1: diameters 0–6 and 2–8 (purple), then the rectangle 0-2-6-8 fills pale purple. No numbers.
- L2: the two diagonals pulse with equal-length ticks and a midpoint mark at the center. No numbers.
- L3: row "\dfrac{6 × 5}{2} = 15" (two rows if wide: "6 × 5 ÷ 2" then "= 15"). Small strip of 15 mini 12-gons with their
  rectangle tinted appears one by one (stepping, not popping all at once). Numbers: 6, 5, 2, 15.
- L4: on the big rectangle 0-2-6-8, drop each corner in turn → 4 right triangles (each with its square mark), shown as
  4 small copies. Numbers: 4.
- L5: take triangle 1, 3, 7 (the sol1 demo): the 4th point, corner 9 (opposite corner 3), appears and closes the rectangle
  1-3-7-9. No numbers.
- L6: row "15 × 4 = 60". Numbers: 15, 4, 60.
- L7: small "when?" pill: "diameters → rectangles". No numbers.

### traps (chapter "Common traps"), 8 lines
Trap cards on the right, red; figure on the left.
- L1: card "72 = 6 × 12"; on the figure diameter 0–6 and all 12 corners pulse as third corners. Numbers: 72, 6, 12.
- L2: corners 0 and 6 (its own ends) flash red ✗: a flat "triangle" (just the segment). Numbers: 12, 2 (show "2 of 12"
  next to the two red corners; do NOT show 10 here, it isn't said until L3).
- L3: card "120 = 12 × 10"; arrows from corner 0 AND from corner 6 both choosing diameter 0–6. Numbers: 120, 12, 10.
- L4: one triangle (0, 6, 2) shown twice with "×2" in red; Xander chip from the intro returns with a red ✗. Numbers: 120.
- L5: card "48 ?". The isosceles right triangles: diameter 0–6, third corner 3 and third corner 9. Numbers: 48.
- L6: equal-leg marks on triangle 0-3-6 and 0-9-6; row "6 × 2 = 12". Numbers: 6, 2, 12.
- L7: row "60 − 12 = 48" (only after "sixty minus twelve"). Numbers: 60, 12, 48.
- L8: card "36 = 6 × 6" with a red ✗ under the second 6 and "10" written next to it in green. Numbers: 36, 6, 10.

### variant (chapter "Your turn: fourteen corners"), 2 lines
New figure: regular 14-gon, same C and R, corner 0 at the top, dots only, no circle, no diameters. Card: "Right triangles
on 3 of the 14 corners: how many?" Numbers: 14.

### try2 (pause, 5 s)
Countdown 5, the variant card visible. No choices, no answer.

### variant-answer, 4 lines
- L1: one corner glows green, "14 choices". Numbers: 14.
- L2: 7 diameters draw in (purple); the one through the glowing corner turns grey ✗. Row "7 − 1 = 6". Numbers: 7, 1, 6.
- L3: row "14 × 6" (no result). Numbers: 14, 6.
- L4: "= 84" in green, chime at line end. Numbers: 84.

### recap (chapter "Recap"), 3 lines
- L1: the 12-gon with demo triangle 1, 3, 7, diameter purple, square mark; key-idea card "diameter side ⇔ right angle".
- L2: two small icons: "square corner: 12 × 5" and "rectangles: 15 × 4"; a red ✗ over "both ends".
- L3: `<SignOff start={at(recap, 2, 0.1)} text="Next time you spot a twelve-sided shape, hunt for its square corners. Catch you soon!" />`

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Xander Says 120?"** with 120 in red. Figure: the 12-gon big, corner dots, ONE right
triangle (corners 1, 3, 7) filled pale green with its square mark at corner 3. No center dot, no circle, no "diameter"
word, no 60, no choice row. Shares no word with the title.

## Title + thumb-hook candidates
1. "12-Sided Polygon: How Many Right Triangles? | AMC 8 Counting" (60) + "Xander Says 120?" ← **picked**
2. "Right Triangles in a 12-Sided Polygon? | AMC 8 Counting" (55) + "Spot the Square Corners"
3. "Think It's 120? Right Triangles in a 12-Gon | AMC 8 Counting" (60) + "Square Corners Only"
4. "3 of 12 Corners Make a Right Triangle? | AMC 8 Counting" (56) + "Count Them All?"
5. "Pick 3 of 12 Corners: Right Triangle? | AMC 8 Geometry" (54) + "Xander's Slip?"
Picked 1 over 3: it holds the parent's search words ("12-sided polygon", "right triangles") at full length, and the
trap hook lives on the thumb, so title and thumb make one unit without repeating words.
