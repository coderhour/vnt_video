# Build brief: 2026-12-01-decagon-star-tips

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-118` (difficulty 5). Answer **108°** (choice C,
index 2). Variant (regular 12-gon, same star construction) answer **120°**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Each side of a regular polygon with \(10\) sides is extended until it meets
the extension of the side two places along. This makes the ten-pointed star shown. What is the angle at each tip of the star?"
Choices (in this order, lettered A–E): 36°, 72°, 108°, 144°, 162°.

Hook pattern: **guess-first with a character (Kofi)**. Trap-first was assigned, but 72 and 144 sit next to the answer and the
only other noted trap, 36, is the solution's own key number (the outside angle), so a 36 hook would hand it over; also the
true figure shows obtuse tips, so "36?" reads as already wrong. The hook makes no size claim and names no method.

## Figure (drawn TRUE, no off-scale version possible)
A regular decagon fixes every angle, so the figure is drawn exactly (the bank's SVG is to scale too; redraw it with these
coordinates, don't scale the SVG). The safeguard instead: **no angle arc, no degree label, no 36/144 anywhere before the
pause**. verify.py computes the tip angle from these same coordinates (unit version printed by `python3 verify.py`).

Decagon: center (cx, cy), circumradius R, vertex k at angle 18° + 36°·k (math angle, y up), i.e.
`P_k = (cx + R cos(18°+36°k), cy − R sin(18°+36°k))`. One side is vertical on the right, so one tip points straight right.
Tips sit at radius 1.17557·R on the angles 0°, 36°, 72°, … (the middles of the sides). The tip over side P_k P_{k+1} is at angle
36°·(k+1), so the right tip (angle 0°) sits over side P_9 P_0.
Reference layout (question/solution scenes): center (480, 470), R = 200:
- decagon P0..P9: (670.2,408.2) (597.6,308.2) (480.0,270.0) (362.4,308.2) (289.8,408.2) (289.8,531.8) (362.4,631.8) (480.0,670.0) (597.6,631.8) (670.2,531.8)
- tips (order around): (552.7,246.4) (407.3,246.4) (289.8,331.8) (244.9,470.0) (289.8,608.2) (407.3,693.6) (552.7,693.6) (670.2,608.2) **(715.1,470.0) = right tip T** (670.2,331.8)
Draw: star outline (20-gon, alternating decagon vertex / tip) filled light grey `#eeeeee`, black stroke; the decagon as a
dashed inner outline (like the bank). The right tip T has base corners **top = P0 (670.2,408.2)**, **bottom = P9 (670.2,531.8)**.
Its two lines: side P1→P0 extended past P0 to T, and side P8→P9 extended past P9 to T.
For zoom shots, scale the whole figure (e.g. ×1.6 around T) rather than redrawing. Angle arcs: small arcs (r ≈ 40 px at
R = 200, scaled with zoom), label ≥ 48 px placed outside the arc.

## Global rules
- Never show 108, a ✓ on choice C, or "180 − 36 − 36 = 108" before sol1-answer L4 (sol1-answer L2 shows `180 − 36 − 36`
  WITHOUT a result; "= 108" appears on L4 with the reveal).
- Pre-pause scenes (intro, question, asked, try1): no angle arcs, no degrees, no 144, 36, 72, no triangulation lines.
- Never show the variant's 120 (or 150 / 30 for it) before variant-answer; the variant/try2 cards show only the 12-gon star
  and the question, no choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Degrees as `^\circ`. Never chain equations (`180 − 144 = 36` is one row; don't append `= …`).
  Use `\dfrac` if a fraction, never `\tfrac`.
- Trap cards red `#ef4343`; correct green `#21c45d`. Chime at the END of the reveal lines (sol1-answer L4, variant-answer L4).
- Captions: "ten-sided shape" stays as words; no letters on points (the narration never names points), so don't label the
  figure with letters at all (the choice letters A–E are the only letters on screen).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the star figure, big, center (center (960, 470), R = 260). A "Guess first!" pill on "Guess each tip's angle".
A small "?" mark at the right tip pulses. Numbers: none.

### question, 5 lines (full card + choice row on screen by ~8 s)
On L1 ("Hi, I'm Vantee.") the figure slides left to the reference layout (center (480, 470), R = 200) and the full
prompt card AND the choice row (A 36°, B 72°, C 108°, D 144°, E 162°) appear on the right at once, so both are on screen by ~8 s.
- L2: highlight "regular polygon with 10 sides" in the prompt; the dashed decagon flashes. Numbers: 10.
- L3: highlight "extended … two places along"; on the figure, ONE side (P1P0) glows, extends past P0 to T (draw-on), then
  the side two along (P8P9) glows and extends past P9 to T. Numbers: 2 (in the caption "2 places along").
- L4: highlight "angle at each tip"; the right tip T gets a pulsing marker (no arc, no number).
- L5: choice chips pop one per value as spoken. Numbers: 36, 72, 108, 144, 162.

### asked, 2 lines
"What we know" panel on the right.
- L1: row "Regular: 10 equal sides, 10 equal corners" + tick marks on all ten decagon sides. Numbers: 10.
- L2: row "Goal: the angle at one tip (all 10 match)"; the right tip glows, the others dim slightly. Numbers: 10.

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, figure + prompt + choices still visible, calm.

### sol1-corner (chapter "Solution 1: corners and straight lines"), 4 lines
Figure left (reference layout), equation rows right.
- L1: one decagon corner (top, P2 = (480,270)) gets a small arc + "?". No numbers.
- L2: from P2 draw the 7 diagonals to P4, P5, P6, P7, P8, P9, P0 one after another, then the 8 triangles fill in alternating
  pale tints, with a "×8" counter stepping 1…8. Numbers: 8.
- L3: row `8 × 180^\circ = 1440^\circ`. Numbers: 8, 180, 1440.
- L4: row `1440^\circ ÷ 10 = 144^\circ`; the diagonals fade, every decagon corner gets a small "144°" tag. Numbers: 1440, 10, 144.

### sol1-tip, 5 lines
Zoom the figure in on the right tip (scale ≈ 1.6 around T, keep T, P0, P9, P1, P8 in frame).
- L1: highlight the base side P0P9 (thick green) under tip T. No numbers.
- L2: the side above (P1→P0) and the side below (P8→P9) glow purple `#7b61ff`, and their extensions past P0 / P9 to T glow
  dashed purple. Numbers: 2 (caption "Its 2 lines").
- L3: at P0, the straight line P1–P0–T glows and a half-circle arc with "180°" sits on it. Numbers: 180.
- L4: inside that half-circle, the decagon corner (between P0→P1 and P0→P9) is the "144°" arc; the remaining wedge between
  P0→P9 and P0→T fills amber with "36°". Rows: `180^\circ − 144^\circ = 36^\circ`. Numbers: 144, 180, 36.
- L5: the same at P9: amber wedge between P9→P0 and P9→T, "36°". Numbers: 36.

### sol1-answer, 5 lines
- L1: triangle T–P0–P9 fills pale green, three small arcs (36°, 36°, "?" at T); row `angles add to 180^\circ`. Numbers: 180, 3 (caption "3 angles").
  Also 2 (caption "these 2 corners").
- L2: row `180^\circ − 36^\circ − 36^\circ` (NO result yet). Numbers: 180, 36, 36, 2.
- L3: lead-in, the "?" at T pulses. No numbers.
- L4: the row gains `= 108^\circ`; T's arc shows "108°" in green; choice C turns green with a ✓ (strong motion beat; chime at
  line end). Numbers: 108.
- L5: a side card "Quick check": `10 outside angles of a regular polygon → 360^\circ`, `360^\circ ÷ 10 = 36^\circ` ✓. Numbers: 360, 10, 36.

### sol2 (chapter "Solution 2: the star as one shape"), 8 lines
Figure back to reference layout (unzoomed), right panel rows.
- L1: trace the star outline (20-gon) with a moving pen dot, a "20 corners" tag at the end. Numbers: 20.
- L2: the 10 tips get blue dots, the 10 dents (decagon vertices) get orange dots, counters "10 tips", "10 dents". Numbers: 10.
- L3: zoom on dent P0: arcs 144° (decagon corner, between P0→P1 and P0→P9), plus 36° (wedge P0→P9 to P0→T, the right tip's
  triangle) and 36° (wedge P0→P1 to P0→(670.2,331.8), the upper-right tip's triangle); row `144^\circ + 72^\circ = 216^\circ`
  (show `36 + 36` merging into 72 first). Numbers: 2, 144, 72, 216.
- L4: row `(20 − 2) × 180^\circ` then `18 × 180^\circ = 3240^\circ` (two rows, not one chain). Numbers: 20, 18, 180, 3240.
- L5: tag "works for dented shapes too"; row `10 × 216^\circ = 2160^\circ`. Numbers: 10, 216, 2160.
- L6: row `3240^\circ − 2160^\circ = 1080^\circ`. Numbers: 3240, 2160, 1080.
- L7: row `1080^\circ ÷ 10 = 108^\circ` + green "Same answer!" badge. Numbers: 1080, 10, 108.
- L8: "When to use it" pill: "the dents are easy to measure". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by the choice letter + value; the voiced card full opacity, others dimmed. A small
figure of the right tip stays on the left.
- L1 (A 36°): the 36° base wedge glows; it is wrongly copied onto the tip (thin red 36° wedge drawn at T, visibly much
  narrower than the real wide tip). Numbers: 36.
- L2 (B 72°): row `36^\circ + 36^\circ = 72^\circ`, then a green note "next: 180 − 72" (no result) and strike the trap card.
  Numbers: 36, 72, 180, 2.
- L3 (D 144°): row `180^\circ − 36^\circ = 144^\circ` (one subtraction only), strike. Numbers: 180, 36, 144.
- L4: the 144° decagon corner arc at P0 glows: "a real angle, not the tip". No new numbers.
- L5 (E 162°): the 20-gon outline with all corners marked equal (red tick marks). Numbers: 162, 20.
- L6: row `3240^\circ ÷ 20 = 162^\circ`, then the tips get blue dots and the dents orange dots (no angle labels), and the 162 card is
  struck. Numbers: 3240, 20, 162.

### variant (chapter "Your turn: twelve sides"), 2 lines
A regular 12-gon star (same construction: vertices at 15° + 30°k, tips at radius R·(cos15° + sin15°·tan30°) ≈ 1.11536·R on
angles 0°, 30°, …), center (960, 460), R = 230. L1: "12 sides" tag. L2: "?" at the right tip. Numbers: 12, 2. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Twelve sides: the answer"), 4 lines
- L1: rows `10 × 180^\circ = 1800^\circ` and `1800^\circ ÷ 12 = 150^\circ`. Numbers: 12, 10, 1800, 150.
- L2: rows `180^\circ − 150^\circ = 30^\circ` and `360^\circ ÷ 12 = 30^\circ` ✓; the two 30° base wedges at the right tip.
  Numbers: 180, 150, 30, 360, 12.
- L3: row `180^\circ − 30^\circ − 30^\circ` (no result). Numbers: 180, 30.
- L4: `= 120^\circ`, green "120°" at the tip, chime at line end. Numbers: 120.

### recap (chapter "Recap"), 3 lines
- L1: card "Each tip stands on one side of the polygon" with the right tip + its base side. No numbers.
- L2: card "tip = 180° − 2 × (outside angle)" (two amber wedges + the tip). Numbers: 180, 2.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Shine on!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Pointy?"** (no title words). Figure: the ten-pointed star big, the right tip
with a red "?" arc. Never 108, no choice row, no degree labels.

## Titles (5 title + thumb pairs)
1. Stretch a Decagon Into a Star: Tip Angle? | AMC 8 Geometry — "How Pointy?"  **← picked**
2. Ten-Pointed Star: How Wide Is Each Tip? | AMC 8 Geometry — "Guess the Angle!"
3. Decagon Star: What's the Angle at Each Tip? | AMC 8 Geometry — "Sharp or Wide?"
4. A Star From a Decagon: Each Tip's Angle? | AMC 8 Geometry — "Guess It First!"
5. 10 Sides Stretched to a Star: Each Tip? | AMC 8 Geometry — "How Pointy?"
Picked 1 over 3: it carries the action (stretching sides, the problem's own move) plus the search words "decagon", "star",
"tip angle"; 3 is 60 chars and reads flatter. Query test: "AMC 8 star angle problem", "decagon star tip angle",
"regular polygon extended sides angle": decagon / star / tip angle in the title, "extended", "regular" in description line 1.

## meta.json
Written at `videos/2026-12-01-decagon-star-tips/meta.json` (builder adds the chapter lines to the description before
"Sound effects" if that line is added).
