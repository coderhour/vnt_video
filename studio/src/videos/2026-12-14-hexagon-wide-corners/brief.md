# Build brief: 2026-12-14-hexagon-wide-corners

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-547` (difficulty 5). Answer **6** (Choice B,
index 1). Variant (regular octagon, triangles with an angle > 90°) answer **24**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-29-ten-dot-sharp-triangles`** (10 dots on a circle, acute triangles; it counts obtuse ones with
"gaps" and "five neighboring points" on a circle of dots). Keep visuals different: here there is **no circle, no dots
on a ring, no arc steps, no gap numbers**. Everything is drawn on a solid hexagon (and an octagon in the variant):
corner fans of diagonals, angle slices, rectangles inside the hexagon.

Bank prompt (verbatim on the question card): "How many triangles with vertices among the 6 vertices of a regular
hexagon have an angle greater than \(90^\circ\)?"
Choices (in this order): A 2, B 6, C 8, D 12, E 14.

Hook pattern: **surprise claim** (Juno: "six hexagon corners hide twenty different triangles"). True (C(6,3) = 20, shown
in sol2), names no method, makes no claim about how many are wide, rules out no choice (20 is not a choice).

## Corner labels: P, Q, R, S, T, U (NOT A–F)
The choices are lettered A–E, so the hexagon corners are **P, Q, R, S, T, U**, clockwise on screen. Never label a corner
A–F. Labels in `#333` at 48 px, set just outside each corner (radially, +44 px).

## Hexagon coordinates (regular, flat top, exactly regular: the 30° slices must look equal)
Center (cx, cy), radius r (center to corner). h = 0.8660·r.
P = (cx − r, cy) · Q = (cx − r/2, cy − h) · R = (cx + r/2, cy − h) · S = (cx + r, cy) · T = (cx + r/2, cy + h) ·
U = (cx − r/2, cy + h).
Default (left-stage figure): cx = 560, cy = 450, r = 300 → y from 190 to 710. Hexagon edge 5 px `#333`, fill pale grey.
Rectangle PQST check: P(260,450), Q(410,190), S(860,450), T(710,710): PQ ∥ ST, QS ∥ PT, all corners 90° (verify.py).
No other accidental right angles or parallels are implied by the drawing: just draw it exactly regular.
Off-scale rule: this is a count of angles, no lengths are labelled, so nothing can act as a ruler. The figure must be
EXACT (regular), because the method is reading equal slices.

## TTS notes
- Corner names are spoken with commas ("Triangle P, Q, R"). If `--check` hears "pee/queue/are/tea/you" as words, reword
  minimally ("corner T", "the letter U") and list the change. No line starts with a bare letter.
- "twenty-two and a half" (variant-answer L2) must stay words; on screen show 22.5° (caption shows "22 and a half").

## Global rules
- Before sol1-count L4 never show 6 as a count, a ✓ on the 6 chip, "×6", or the six wide triangles together. In sol1-count
  L1 the corners take turns ONE AT A TIME, but no running counter goes past 5 before L4 (show the counter only at L4: "6").
- Pre-pause scenes (intro, question, asked, try1): no diagonals, no angle slices, no 120°/30° marks, no classified
  triangles. Only the bare hexagon with its 6 labelled corners (intro may sketch ONE neutral triangle, e.g. P, R, S, faint, with no angle marks).
- Never show the variant's 24, "3 per corner" or the 3 wide octagon triangles before variant-answer L5–L6.
  The variant and try2 cards show only the octagon and the question (no choices).
- Shown == said: the numbers per line below are the NEW numbers; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. No chained equations: one "=" per row
  except where listed. Use `\dfrac` or "/" for fractions, never `\tfrac`.
- Answer reveals (sol1-count L4, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Wide (obtuse) angle marks in violet
  `#7b61ff`, right-angle squares in teal `#0cc281`, ordinary 30° slices alternate two pale tints.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the hexagon big, center stage (cx 960, cy 430, r 320), corners labelled P–U, a small "Juno" name tag top-left.
On "twenty different triangles" a "20 triangles?" pill pops beside it (Juno's claim, with a "?"). On "wide angle" a
"Wide angle?" pill. Numbers: 6, 20.

### question, 4 lines (full card + choice row on screen by ~8 s)
On L1 ("Hi, I'm Vantee.", ~5–6 s) the hexagon slides left (cx 560, cy 400, r 260) and the full prompt card appears on the
right (x 1000–1860) WITH the choice row under it (chips "A 2 · B 6 · C 8 · D 12 · E 14"). Both are up by ~6–7 s.
- L2: highlight "6 vertices of a regular hexagon"; the 6 corner dots pulse once. Numbers: 3, 6.
- L3: highlight "an angle greater than 90°". Numbers: 90.
- L4: each choice chip lights as it is said. Numbers: 2, 6, 8, 12, 14.

### asked, 2 lines
Right panel "What we know".
- L1: row "angle > 90° = wider than a square corner = obtuse" with a small icon: a square corner (90°, teal box) and a
  wider violet angle next to it. Numbers: 90.
- L2: row "exactly 90° does NOT count" with the teal right-angle icon crossed red. Numbers: 90.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips + bare hexagon still visible, calm.

### sol1-slices (chapter "Solution 1: slice one corner"), 6 lines
Hexagon left (cx 560, cy 450, r 300). Right panel for rows.
- L1: the corner angle at P (between PQ and PU) shaded, label "120°". Row `hexagon corner = 120°`. Numbers: 120.
- L2: draw diagonals PR, PS, PT one by one from P. The 120° fan now shows 4 slices (outlined, no values yet; label them
  ①②③④ small, or just "4 slices"). Numbers: 3, 4.
- L3: highlight triangle P, Q, R (fill pale); tick marks on PQ and QR (equal sides); angle at Q marked "120°".
  Numbers: 2, 120.
- L4: row `60° left over` then `60° = 30° + 30°`; the two base angles of P, Q, R get "30°", and slice ① (angle QPR at P)
  keeps its "30°" label. Numbers: 60, 30. (Do not show 180: it is not said.)
- L5: highlight triangle P, U, T the same way (ticks on PU, UT); slice ④ (angle UPT) labelled "30°". Numbers: 30.
- L6: row `120° − 30° − 30° = 60°` is a chained subtraction, fine (true equation); the middle two slices (② ③, angle RPT)
  shaded together "60°"; then draw PS as a dashed mirror line extending across the hexagon (fold icon), and the two
  middle slices each get "30°". Numbers: 60.

### sol1-rule, 3 lines
- L1: the fan with all four "30°" labels; row `2 slices = 60°`, row `3 slices = 90°` (teal right-angle box on slices
  ①–③, i.e. angle QPT). Numbers: 30, 2, 60, 3, 90.
- L2: row `4 slices = 120° > 90°` (violet); the two outer rays PQ and PU glow, and Q and U pulse ("neighbors of P").
  Numbers: 4, 90 (120 appears in the row; it was said in sol1-slices L1).
- L3: triangle U, P, Q filled violet, angle at P marked "120°". Numbers: 120.

### sol1-count, 4 lines
- L1: the wide triangle steps around the hexagon one corner at a time (P → Q → R → S → T → U), each time the triangle
  made by that corner and its two neighbors flashes violet, leaving a faint violet ghost. No counter yet.
- L2: row `two angles > 90° → sum > 180°` (red X: impossible). Numbers: 2, 90, 180.
- L3: all six ghost triangles visible faintly (they overlap at the edges; keep them as violet outlines only, no fills,
  so the hexagon reads cleanly). No number.
- L4: big "6" badge, choice chip B (6) turns green with ✓, strong motion beat. Chime at line end. Numbers: 6.

### sol2 (chapter "Solution 2: sort by hexagon sides"), 11 lines
Hexagon left (same as sol1), three bins on the right titled "2 sides", "1 side", "0 sides" (built as they're used).
- L1: bin headers appear; hexagon sides thicken briefly. No numbers (0/1/2 appear as bin titles; acceptable since the
  line says "how many sides").
- L2: rows `6 × 5 × 4 = 120` (orders), with three slots filling 6, 5, 4. Numbers: 6, 5, 4, 120.
- L3: rows `3 × 2 × 1 = 6 orders` (show the six orders of P, Q, R small) and `120 ÷ 6 = 20 triangles`. Numbers: 6, 120, 20.
- L4: triangle P, Q, R drawn (two hexagon sides PQ, QR glow); bin "2 sides" gets a mini of it, then 6 minis (one per
  middle corner), count "6". Numbers: 2, 3, 6.
- L5: triangle P, Q, S drawn (side PQ glows); then corner T joins, outline P, Q, S, T in teal dashes. Numbers: 1 (none else).
- L6: draw PS and QT (both long diagonals, through the center) in teal; equal-length ticks on both and a dot at the center
  where they halve each other; the shape P, Q, S, T fills pale teal and gets a "rectangle" tag with 4 right-angle boxes.
- L7: triangle P, Q, S outlined, right-angle box at Q, tag "= 90°, not wide". Numbers: 90.
- L8: the three rectangles PQST, QRTU, RSUP flash in turn (one at a time, no stacked fills); each splits into its 4 right
  triangles (minis drop into bin "1 side"); row `3 × 4 = 12`. Numbers: 3, 4, 12.
- L9: triangle P, R, T (and then Q, S, U) drawn; bin "0 sides" gets 2 minis with 60° marks. Numbers: 2.
- L10: row `6 + 12 + 2 = 20` ✓ (green); bin "2 sides" glows violet "wide". Numbers: 6, 12, 2, 20.
- L11: "When to use it" pill: "Sort every case → proof none is missed". No numbers.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by the choice ("D 12", "E 14", "C 8", "A 2"); voiced card full opacity, others
dimmed. Use the three bins from sol2 as mini icons (2 sides: 6 violet · 1 side: 12 teal · 0 sides: 2 grey).
- L1 (12): the 12 right-triangle bin highlighted, tag "90° is not > 90°". Numbers: 12.
- L2 (14): row `12 + 2 = 14` (right + equilateral bins), tag "these have NO wide angle". Numbers: 14, 12, 2.
- L3 (8): row `20 − 12 = 8`, tag "forgot the equilateral ones". Numbers: 8, 12, 20 (tag text: "forgot the equilateral ones", no number).
- L4 (2): the equilateral bin, tag "every angle < 90°: 60°, 60°, 60°". Numbers: 2, 90.

### variant (chapter "Your turn: an octagon"), 2 lines
Regular octagon center stage (cx 960, cy 430, r 300), no labels needed (or plain dots), drawn exactly regular.
Vertices at angles 180° + k·45° (one corner points left, like P). L1: "8 corners" badge. L2: question card
"How many triangles have an angle > 90°?". Numbers: 8, 90. No choices, no slices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Octagon: the answer"), 6 lines
Octagon left (cx 560, cy 450, r 300). Call the left corner the "start corner".
- L1: corner angle "135°" at the start corner; its 5 diagonals drawn one by one → 6 slices. Numbers: 135, 5, 6.
- L2: rows `135° ÷ 6 = 22.5°`, `4 × 22.5° = 90°`. Numbers: 22.5, 4, 90.
- L3: row "wide: 5 or 6 slices" (no degree values: they are not said); then the triangle with both neighbors (6 slices)
  in violet. Numbers: 5, 6.
- L4: the two 5-slice triangles in turn: (neighbor clockwise + corner two steps counter-clockwise) and the mirror image,
  violet outlines. Tag "2 ways". Numbers: 2.
- L5: row `1 + 2 = 3 per corner` → then `8 corners`. Numbers: 3, 8 (the 1 and 2 were just shown).
- L6: row `8 × 3 = 24`, big green "24" badge. Chime at line end. Numbers: 24.

### recap (chapter "Recap"), 3 lines
- L1: card "Regular polygon: the diagonals from one corner cut it into EQUAL slices" with a mini hexagon fan. No numbers.
- L2: card "Count slices → size each angle. One wide triangle ↔ its wide corner." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`. (The line says "30 degree slices": the SignOff card
  covers the stage, so a tiny honeycomb icon is optional; don't show "30" unless the card allows it.)

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Find the Wide Ones"**. Figure: the hexagon big with 2–3 neutral triangles drawn
in different colours from its corners (e.g. P, R, S and Q, T, U, outlines only), one "?" over a corner. Never 6, no
violet 120° fan, no choice row, no slices.

## Title + thumb hook candidates (pick: 1)
1. `20 Hexagon Triangles: How Many Go Past 90°? | AMC 8 Counting` (60) · thumb "Find the Wide Ones": a number from
   the problem leads, the question reads alone in 40 chars; thumb shares no word.
2. `Hexagon Triangles With an Angle Over 90° | AMC 8 Counting` · "How Many Go Wide?": plainer, no hook number.
3. `Wider Than a Square Corner? Hexagon Triangles | AMC 8 Counting` (62, too long).
4. `Obtuse Triangles From 6 Hexagon Corners | AMC 8 Counting` · "Wider Than 90°?": search-friendly, flat hook.
5. `Juno's 20 Triangles: Which Have an Angle Over 90°? | AMC 8 Counting` (too long).
Picked 1 over 2: it leads with the surprise number from the hook (20) and still holds "hexagon triangles … 90°".
Query test: "AMC 8 hexagon triangles obtuse angle", "triangles from hexagon vertices angle greater than 90":
"hexagon", "triangles", "90°" in the title; "obtuse", "vertices" in description line 1/3.
