# Build brief: 2026-11-29-zigzag-bend-bisectors

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-030` (difficulty 5). Answer **x = 42**
(second choice, index 1). Variant (bend 105°, AQ and BQ take one THIRD of each angle) answer **35**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Lines \(m\) and \(n\) are parallel. Points \(A\) and \(C\) are on \(m\), and
\(B\) and \(D\) are on \(n\). Segment \(AQ\) cuts \(\angle CAP\) in half, and segment \(BQ\) cuts \(\angle DBP\) in half.
What is the value of \(x\)?" (the 84° is on the figure, at P; the narration says it aloud).
Choices (in this order): 21, 42, 48, 84, 96.

Hook pattern: **guess-first / plain question** ("This path bends 84° at P. Guess how much it bends at Q!"). No size claim,
no method named, no choice ruled out. One line, figure on screen from frame 0.

## LETTER COLLISION (most important rule)
The figure's points are A, B, C, D and the choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- The choice row shows the five values as chips **without letters** (no A–E labels anywhere).
- The reveal (sol1-halve L7) highlights the **42** chip by value.
- Point labels are Nunito bold, dark text, next to their dots; the choice chips must look nothing like point labels.

## TTS notes
- Point names are spelled with spaces ("angle C A P", "segment A Q"); captions map them to CAP / AQ (see `captions`).
  If `--check` hears "a" / "be" / "see" for A, B, C, or merges "D B P", reword minimally ("point A") and list the change.
- "Line m and line n": if m/n are misread (e.g. "meters"), use "line em" / "line en" in the spoken text only.
- No line starts with a bare letter.

## Global rules
- Never show 42, "half of 84" as an equation, a ✓ on the 42 chip, or the halves labelled as numbers before sol1-halve L6/L7.
  The pre-pause scenes (intro, question, asked, try1) show NO helper lines, NO point E, NO "top/bottom" labels, NO "+",
  only: the figure, the 84° arc at P and the x° arc at Q, and the prompt card + choice chips.
- Never show the variant's 35, "105 ÷ 3", or a third-arc measure before variant-answer L4. The variant and try2 cards show
  only the variant question (no choices).
- **Full question card AND the answer-choice row on screen by ~8 s** (intro is ~4 s; the card and chips are in by
  question L2 at the latest, chips may land on L4 only if L4 starts before 8 s, otherwise bring them in on L2).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write angles with "°".
- Answer reveals (sol1-halve L7, variant-answer L4): chime at the END of the line; one strong motion beat.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- Colors: **top angle** (CAP and its pieces) = primary `#0cc281`; **bottom angle** (DBP and its pieces) = secondary
  `#7b61ff`. Keep these two colors for every arc, piece and word "top"/"bottom" on screen so the kid tracks them by color.

## The figure (OFF-SCALE: do NOT use the bank SVG)
The bank SVG is drawn to scale (AP at 30° below m, BP at 54° above n, so its x arc really is 42°). Redraw with these
coordinates (verified in `verify.py`, section 5): drawn top angle 40°, drawn bottom angle 62°, so the drawn bend at P is
102° (labelled 84°) and the drawn x is 51° (nearest choice 48, not the answer 42). No accidental right angles.
- Line m: (160, 220) → (1240, 220), small arrowhead at x ≈ 1180, italic label "m" at (1270, 228).
- Line n: (160, 700) → (1240, 700), arrowhead at x ≈ 1180, label "n" at (1270, 708).
- A = (260, 220), label above-left. C = (1150, 220), label above (dot + label). 
- B = (330, 700), label below-left. D = (1150, 700), label below.
- P = (484.9, 408.7), label right of P. Segments AP, BP.
- Q = (801.1, 416.9), label right of Q. Segments AQ, BQ.
- Arcs: at P between PA and PB with label "84°" placed LEFT of P (inside the angle); at Q between QA and QB with label "x°"
  left of Q. Stroke 4 px for lines, 3 px for arcs.
- Solution 2 point E = (832.0, 700) on line n (AP extended through P; E is to the right of B, on ray BD).
Scale the whole figure as a group (e.g. ×0.8 into the left/top) when the right side needs room; keep the shapes.

Variant figure (same A, B, lines, C, D; also OFF-scale): drawn top 60°, bottom 75° → drawn bend 135° (labelled 105°),
Q from the one-third rays → drawn x 45° (answer 35).
- P' = (395.7, 455.0), Q' = (877.4, 444.7). Label "105°" at P', "x°" at Q'.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure (big, center-left), arcs 84° at P and x° at Q. On "Guess", a "Guess first!" pill fades in near Q,
and the path A→P→B glows briefly, then A→Q→B. Numbers: 84.

### question, 4 lines
Figure slides/scales left (≈ x 100–1100); the prompt card appears on the right on L1 ("Hi, I'm Vantee.") so the full
question is on screen by ~5–8 s, and the 5 choice chips (no letters) appear in a row under the card / bottom of the
stage by L2.
- L2: highlight "parallel" in the prompt; the arrowheads on m and n pulse; points A, C, B, D pulse as named.
- L3: highlight the two "cuts … in half" phrases; AQ then BQ pulse.
- L4: the 84° label pulses; then x°; then the chips pulse one by one as said: 21, 42, 48, 84, 96.

### asked, 2 lines
Right panel "What we know".
- L1: row "bend at P = 84°", row "x = bend at Q". Numbers: 84.
- L2: the angle CAP shaded faintly (green) and angle DBP (purple), each with a tiny tick mark showing AQ and BQ split
  them into two equal parts (tick marks only, no angle sizes). Row "AQ and BQ: two equal parts each". Number: 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure + prompt card + chips still visible, calm.

### sol1-split (chapter "Solution 1: a helper line"), 6 lines
Hide segments AQ, BQ and the x arc (dim to 15%) so the P zigzag is clear.
- L1: green arc at A (between AC and AP) labelled "top"; purple arc at B (between BD and BP) labelled "bottom".
- L2: a dashed helper line through P, parallel to m and n, draws left→right (x 160 → 1240, y 408.7). "Strategy:
  helper line" tag. No numbers.
- L3: the 84° arc at P splits into an upper piece (between PA and the helper line, pointing LEFT) and a lower piece (between
  PB and the helper line). Numbers: 84.
- L4: the upper piece turns green; trace the "Z" (A→C side along m, A→P, P→left along the helper line) with a bright Z
  outline; then a "=" link between the top arc and the upper piece. Row "upper piece = top", with a small tag "alternate interior (Z) angles" once.
- L5: same for the lower piece and the bottom angle (purple Z). Row "lower piece = bottom".
- L6: row `top + bottom = 84°` (the aha, a small motion beat). Numbers: 84.

### sol1-halve, 7 lines
- L1: the `top + bottom = 84°` row gets a box; "?" marks on the individual top and bottom arcs (we don't know them).
- L2: bring AQ back: the green top arc splits into two equal halves (tick marks), the lower half (next to line m, between
  AC and AQ) labelled "½ top". Row "AQ keeps ½ top".
- L3: same for BQ: "½ bottom" in purple (the half between BD and BQ). Row "BQ keeps ½ bottom".
- L4: dashed helper line through Q (y 416.9); the x arc splits into two pieces, coloured green (upper) and purple (lower),
  each linked by a Z outline to "½ top" / "½ bottom".
- L5: row `x = ½ top + ½ bottom`.
- L6: row `x = ½ × 84°` (= ½ of (top + bottom)). Numbers: 84. Do NOT write the result yet.
- L7: row ends `= 42°`; the 42 chip turns green with a ✓ (strong motion beat). Chime at line end. Numbers: 42.

### sol2 (chapter "Solution 2: stretch a side"), 6 lines
Clean figure: AP, BP, 84° at P; AQ/BQ dimmed.
- L1: AP extends through P down to E = (832, 700) on line n (dashed extension); point E labelled. No numbers.
- L2: green arc at E between EA and EB (pointing left along n), Z outline A–C / A–E / E–B; row "∠AEB = top".
- L3: triangle P B E shaded light; its inside angle at P (between PB and PE) gets an arc and the row `180° − 84° = 96°`.
  Numbers: 180, 84, 96.
- L4: the 84° arc highlighted as the outside angle at P (between PA and PB, next to the 96°). Tag "outside angle". Numbers: 84.
- L5: the two far inside angles of triangle PBE light up: at B (purple, = bottom, between BP and BE) and at E (green, = top).
  Row `84° = bottom + top`. Then a small "→ halve it, as before" tag. Numbers: 84.
- L6: "When to use it" pill: "You'd rather spot a triangle than draw a new line." No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its value; the voiced card at full opacity, others dimmed. The figure stays
small on the left.
- L1–L2 (84): card "x = 84°?" with the P bend copied onto Q (red ghost arc); L2: row "Q keeps ½ of each angle → x = ½ of P's
  bend", strike the 84 card. Numbers L1: 84. L2: none new (no "½ × 84 = 42" row; the words carry it).
- L3–L4 (96): row `180° − 84° = 96°` (red). L4: a small straight-line picture with two angles summing to 180° (green, a
  "linear pair") beside the P and Q bends with a red "✗ no shared line" tag. Numbers L3: 96, 84, 180. L4: 180.
- L5–L6 (21): rows `84 → 42 → 21` with two "÷ 2" arrows (red on the second). L6: each corner (top, bottom) with one
  "÷2" tag only; strike the second arrow. Numbers L5: 21, 84, 42. L6: none new.
- L7–L8 (48): row `(180° − 84°) ÷ 2 = 48°` (red). L8: an arrow links the bracket to the 96 card ("96 trap") and the ÷ 2
  to "halving". Numbers L7: 48, 84, 180, 2 (halved). L8: 96.
(All four stories are computed in verify.py section 3.)

### variant (chapter "Your turn: cut in thirds"), 3 lines
Variant figure (coordinates above), labels "105°" at P' and "x°" at Q'.
- L1: "105°" label pulses. Numbers: 105.
- L2: green angle CAP' shaded with two tick marks dividing it into THREE equal parts; AQ' is the ray nearest line m; tag
  "∠CAQ = ⅓ ∠CAP". Number: ⅓ (spoken "one third").
- L3: same in purple at B: "∠DBQ = ⅓ ∠DBP"; then "x = ?". No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant figure + its question text. Countdown 5.

### variant-answer (chapter "Cut in thirds: the answer"), 4 lines
- L1: row `top + bottom = 105°` (helper line through P' flashes once). Numbers: 105.
- L2: helper line through Q'; x arc splits green/purple; row `x = ⅓ top + ⅓ bottom`.
- L3: row `x = ⅓ × 105°`. Numbers: 105. No result yet.
- L4: row ends `= 35°`, green badge "35°" (chime at line end). Numbers: 35.

### recap (chapter "Recap"), 3 lines
- L1: card with a mini zigzag between two parallel lines: green and purple angles at the lines, the bend arc, and
  "bend = green + purple". No numbers.
- L2: card "Find the total first → then cut it: ½, ⅓, …" (½ and ⅓ spoken as "in half" / "in thirds").
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy angle chasing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"84° at P. At Q?"**. Figure: the off-scale main figure, big, with the 84° arc at P
and a big "x°" with a "?" at Q; AQ and BQ in a contrasting colour. Never 42, no choice row, no helper lines.

## Title + thumb options (picked: 1)
1. `Two Angles Cut in Half: Find x | AMC 8 Parallel Lines` (53) / thumb "84° at P. At Q?"
2. `84° Between Parallel Lines, Then Bisect: x? | AMC 8 Geometry` (60) / thumb "Bend at Q?"
3. `Angle Bisectors Meet Between Parallel Lines | AMC 8 Geometry` (60) / thumb "84° Here. x There?"
4. `From 84° at P to x at Q | AMC 8 Parallel Lines` (46) / thumb "Cut Both in Half?"
5. `Bend 84°, Cut Both Angles in Half: x? | AMC 8 Geometry` (55) / thumb "Where's Q?"
Why 1 beat 2: it reads as a puzzle in ~30 chars on a phone and ends in the exact search words a parent types
("AMC 8 parallel lines"), while 2 crowds the hook with "Then Bisect" and buries "Parallel Lines" mid-title.
Query test: "AMC 8 parallel lines angle problem", "angle bisector parallel lines find x" → "Parallel Lines", "Find x"
in the title, "angle bisectors" in description line 3.

## meta.json (videos/2026-11-29-zigzag-bend-bisectors/meta.json)
Already written. The builder adds the chapter lines from tts.py to the description (before "Sound effects" if used).
