# Build brief: 2026-12-22-twelve-gon-acute-scalene

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c5-055` (difficulty 4). Answer **24** (Choice B,
index 1). Variant (regular 14-gon, acute AND scalene) answer **28**. Hook pattern: **surprise** (true, checked in
verify.py: of the 220 triangles, 120 are obtuse, 60 right, 40 acute).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. App-first (`"mp4": "pending"`): no full render.

Bank prompt (verbatim on the question card): "Three of the 12 vertices of a regular 12-gon are chosen to form a triangle.
For how many choices is the triangle acute with three sides of different lengths?"
Choices (in this order): A 12, B 24, C 28, D 36, E 40.

**Thumb hook: "Think It's 40?"** (title: "12-Gon Triangles: Acute AND Scalene? | AMC 10 Counting"; no shared word).

**Near-twins (keep visuals different):** `2026-11-29-ten-dot-sharp-triangles` (10 points, acute, its variant = all acute
triangles of 12 points = 40), `2026-11-18-octagon-acute-triangle` (gaps, fix-one-corner), `2026-12-14-twelve-gon-right-triangles`
(same 12-gon, right triangles). This video's new ideas are the SIDE LENGTHS (gap -> side) and MIRROR ORDERS; give them the
strongest visuals. Use a polygon outline + corner dots (circle only faint, from asked L3), gap numbers written ON the arcs.

## Global rules
- Never show 24, "= 24" or a check on chip B before sol1-count L6 ("Twenty-four! Choice B.").
- The pattern "3, 4, 5" and any 3-4-5 triangle must not appear before sol1-acute L4. "12 x 2" not before sol1-count L5
  (L5 shows "12 x 2" only, no "=", no result). "40" (as a count) not before traps L1; "4 / 12 / 24" pattern counts not before traps L2.
- The intro and question scenes never show a gap number, a center dot or a diameter.
- Never show 28, "14 x 2 = 28" before variant-answer L6 (L5 shows "14 x 2" only). The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers per line below are the NEW numbers for that line; nothing else new appears.
- No chained equations: one equation per row. Numbers >= 48 px, KaTeX rows >= 56 px, `\dfrac` for fractions, rows end before x ~ 1880.
- Answer reveals (sol1-count L6, sol2 L6, variant-answer L6): soft chime at the END of the line.
- Colours: traps / obtuse / thrown-out red `#ef4343`; correct counts and kept triangles success `#21c45d`; the "3-step side"
  primary `#0cc281`; gap labels and arcs secondary `#7b61ff`; equal sides marked with matching tick marks (grey `#333`).

## Figure: the 12-gon (shared)
Center C = (640, 450), circumradius R = 320. Corner k (k = 0..11) at angle theta = -90 deg + 30 deg * k (clockwise on screen):
(640 + 320 cos theta, 450 + 320 sin theta): corner 0 top (640, 130), corner 3 right (960, 450), corner 6 bottom (640, 770),
corner 9 left (320, 450). Corners = dots r = 12 px `#333`. Edges 4 px grey `#9aa3ad`. Right panel x 1100-1860 for text.
No corner numbers on screen (not said). Gaps are always counted CLOCKWISE (on screen), and a gap label is a number in a
small purple pill placed just outside the arc's midpoint (radius R + 50).
Triangles used (all checked in verify.py; keep these exact corners):
- Demo (sol1-steps): corners **0, 2, 6**: gaps 0->2 = 2, 2->6 = 4, 6->0 = 6. Angles: at corner 0 = 60 (looks across gap
  2->6), at corner 2 = 90 (looks across 6->0), at corner 6 = 30 (looks across 0->2). Side 0-6 is the vertical diameter.
- 3-4-5 example (sol1-sides L4 onward): corners **0, 3, 7** (gaps 3, 4, 5); its mirror **0, 3, 8** (gaps 3, 5, 4).
- Equilateral 4,4,4: **0, 4, 8** (4 rotations: start 0, 1, 2, 3). Isosceles 5,5,2: **0, 5, 7** (tip at corner 0; gaps 5, 2, 5).
- Hook obtuse triangles: **0, 1, 4** (gaps 1, 3, 8; 120 deg at corner 1), **3, 5, 7** (gaps 2, 2, 8; 120 at 5), **6, 8, 11** (gaps 2, 3, 7; 105 at 8).
The figure needs no off-scale fix: there are no measured lengths, and the only facts used (equal gaps, chord grows with gap) are true at this scale.

## Scenes

### intro (chapter "The question" at 0:00), 2 lines, <= 8 s
Frame 0: the 12-gon big, centered (C = (960, 450), R = 330 for this scene). L1: three obtuse triangles (hook list) draw in
one after another, each in red with its wide corner marked by a small red arc and the word "obtuse" chip on the first.
L2 ("sharp ones are rare"): the red triangles fade to faint, and a big green "?" badge pops at the center (no green
triangle: don't pick any corners yet). No numbers on screen.

### question, 5 lines
L1 ("Hi, I'm Vantee."): the 12-gon slides to the shared position (C = (640, 450)); the full question card (verbatim prompt)
+ choice row (A 12 · B 24 · C 28 · D 36 · E 40, KaTeX chips >= 56 px) appear on the right at once, so the full question and
choices are up by ~8 s. L2: highlight "regular 12-gon" and "Three of the 12 vertices"; three corners (1, 5, 8) flash and a
grey triangle joins them, then fades. L3: highlight "acute" and "three sides of different lengths". L4-L5: chips pulse as read.

### asked, 3 lines
Right panel, two goal cards. L1: card "acute: every angle < 90 deg" with a small sketch of a sharp triangle. L2: card
"scalene: no two sides equal" (the word "scalene" appears on this line). L3: a faint circle draws through all 12 corners;
the 12 equal arcs tick in turn (no numbers).

### try1 (pause, 5 s): `<Countdown seconds={5}>`, question card + choices visible, calm.

### sol1-steps (chapter "Solution 1: count the gaps"), 6 lines
L1: a small walker dot steps clockwise from corner 0 around the circle, one tick per step (no numbers yet). L2: the demo
triangle 0, 2, 6 draws; gap pills "2", "4", "6" appear on the three arcs; a row "2 + 4 + 6 = 12". L3: corner 2 glows and
a dashed arrow from it points across to the arc 6->0 (the gap it looks across); then the same for corner 0 -> arc 2->6.
L4: row "15 deg per step". L5: center dot appears; one step's center angle "30 deg" wedge, then the corner's angle on the
same step "15 deg" ("half"). L6: angle labels at the corners: 60 at corner 0, 90 at corner 2 (right-angle square), 30 at
corner 6; row "12 x 15 deg = 180 deg".

### sol1-acute, 6 lines
L1: the 6-gap arc of the demo glows; label "6 steps = 90 deg = half the circle". L2: rule card "acute: every gap <= 5" (green).
L3: a list panel on the right titled "3 gaps, each <= 5, sum 12". L4: rows "5, 5, 2" and "5, 4, 3" (first appearance of 3,4,5).
L5: row "4, 4, 4". L6: a greyed row "5 + 5 + 1 = 11" with a red cross ("one-step gap fails").

### sol1-sides, 4 lines
L1: triangle 0, 5, 7 (gaps 5, 2, 5) draws; each side gets the same colour as the arc it spans. L2: a small strip of three
chords from corner 0 to corners 2, 4, 5, growing longer (no labels or lengths). L3: triangle 0, 5, 7 gets tick marks on its two
equal sides; the "5, 5, 2" row turns red and strikes out; then triangle 0, 4, 8 with three ticks, "4, 4, 4" row turns red
and strikes out. L4: triangle 0, 3, 7 draws in green with gap pills 3, 4, 5, its row "3, 4, 5" turns green.

### sol1-count, 6 lines
L1: triangle 0, 3, 7, its side 0-3 highlighted primary green-teal (the 3-step side). L2: that chord alone steps dot to dot
around the 12-gon (start 0, 1, ..., 11; never a smooth tween), leaving faint ghosts, with a counter x1 ... x12. L3: chord
0-3 back; the clockwise arc 3 -> 0 (through corners 4..11) glows with a "9 steps" pill. L4: two small 12-gon copies side by
side: third corner at 7 (pills 4 then 5) and at 8 (pills 5 then 4), "2 choices". L5: row "12 x 2". L6: "= 24" pops,
chip B gets a green check; chime at the line end.

### sol2 (chapter "Solution 2: fix one corner"), 7 lines
L1: corner 0 gets a pin icon. L2: three pills 3, 4, 5 shuffle (clockwise from the top). L3: a 3 x 2 grid of mini 12-gons
(R ~ 120) all with corner 0 at top, triangles (0,3,7) (0,3,8) (0,4,7) (0,4,9) (0,5,8) (0,5,9) with clockwise gap labels
3-4-5, 3-5-4, 4-3-5, 4-5-3, 5-3-4, 5-4-3; row "3 x 2 x 1 = 6". L4: row "12 x 6 = 72". L5: one triangle (0,3,7) with all
three corners pinned in turn, "counted 3 times". L6: row "72 / 3 = 24" (`\dfrac{72}{3} = 24`), chime at end.
L7: tip card "every corner looks the same -> count at one, then share".

### traps (chapter "Common traps"), 8 lines; one red trap card per choice, sums on the card
L1: card E "40": "every acute triangle". L2: 0, 4, 8 rotating through its 4 positions (x4); then 0, 5, 7 stepping its tip
around (x12). L3: card sum "4 + 12 + 24 = 40" and a small note "out of 220 triangles". L4: card D "36 = 40 - 4", the
0, 5, 7 triangle with its two equal-side ticks in red. L5: card C "28 = 40 - 12". L6: triangle 0, 4, 8 with three ticks,
red cross. L7: card A "12": triangle 0, 3, 7 with clockwise arrow and pills 3 -> 4 -> 5. L8: its mirror 0, 3, 8 (pills
3 -> 5 -> 4) appears beside it; row "12 x 2 = 24" in green.

### variant (chapter "Your turn: fourteen corners"), 2 lines + try2 (pause, 5 s, `<Countdown seconds={5}>`)
A regular 14-gon: corner k at theta = -90 deg + (360/14) deg * k, same C and R. Card: "Three of the 14 vertices of a regular
14-gon are chosen. How many triangles are acute with three sides of different lengths?" No choices.

### variant-answer, 6 lines
L1: "gaps sum 14; half = 7; each gap <= 6". L2: rows "6, 6, 2", "6, 5, 3", "6, 4, 4". L3: row "5, 5, 4"; all rows red
except "6, 5, 3" green. L4: triangles 0, 3, 8 (gaps 3, 5, 6) and 0, 3, 9 (gaps 3, 6, 5) with the 3-step side highlighted,
"14 spots", "11 = 5 + 6 or 6 + 5". L5: row "14 x 2". L6: "= 28", chime at end.

### recap (chapter "Recap"), 3 lines
L1: rule card "acute <-> every gap < half the circle" with triangle 0, 3, 7 and its gap pills. L2: "list patterns -> count
spots -> mirror order = new triangle" with 0, 3, 7 and 0, 3, 8 side by side. L3: `<SignOff start={at(scene, 2, 0.1)}
text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's 40?" at 96 px, "40" in red `#ef4343`. Figure: the 12-gon outline + 12 dots, big
(right half), with ONE triangle, 0, 3, 7, filled in light purple with a dark outline. No gap numbers, no answer, no choice row.
