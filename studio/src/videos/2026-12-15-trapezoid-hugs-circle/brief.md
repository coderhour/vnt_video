# Build brief: 2026-12-15-trapezoid-hugs-circle

AMC 10-style app-first explainer, question `amc_practice_amc10_geometry_template:c2-065` (difficulty 5). Answer **23**
(fourth choice, index 3). Variant (AP = 3, PD = 12, BC = 13) answer **19**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates: figure units (math, y up) → screen px via `X = ox + 30·x`, `Y = oy − 30·y` (pick ox/oy per layout; default
ox = 620, oy = 520). Stage above y ≈ 860.

Near-twin (topic only, NOT the same problem): `2026-11-07-incircle-cevians` (+ `-zh`): triangle incircle, tangent lengths.
Keep visuals different: that one is a triangle with a seesaw/mass-point look; this one is a trapezoid with a vertical
"height" bar and right-triangle slides. Also `2026-12-14-incircle-missing-leg` (right-triangle incircle, AMC 8): different.

Bank prompt (verbatim on the question card): "Trapezoid \(ABCD\) has \(\overline{AB}\parallel\overline{CD}\), and a circle
inside it touches all four sides. The circle touches \(\overline{AD}\) at \(P\), with \(AP=4\) and \(PD=9\). Also
\(BC=15\). What is the sum of all possible values of \(AB\)?"
Choices (in this order): 7, 16, 19, 23, 28.

Hook pattern: **trap-first** (assigned). The trap is 7 (index 0), not adjacent to the answer 23 (index 3), so it doesn't
narrow the answer. Character: **Oscar**.

## LETTER COLLISION (hard rule)
Vertices are A, B, C, D, so choices are NEVER lettered. The choice row = five value chips without letters; the narration
never says "choice A…". Reveals/traps highlight chips by value. Vertex letters in figures and equations are italic
`#7b61ff`-free normal KaTeX (keep them plain dark text); the unknown pieces x, y are purple `#7b61ff`.

## TTS notes
"A B", "A D", "B C", "C D", "A P", "P D" are spelled letters. If `--check` hears "a bee" or drops a letter, reword
minimally ("side A B") and list it. No line starts with a bare letter.

## Global rules
- Never show 23, a ✓ on the 23 chip, "7 + 16", or the second trapezoid (AB = 16 shape) before sol1-both L2.
  The value 16 as a *length of AB* first appears at sol1-both L3; 7 + 16 = 23 only at sol1-both L6.
- Never show 12 and 3 (BC's pieces), 9 (the slide on BC), 81, height 12, radius 6, or 36 before the line that says them
  (sol1-height L3 = height 12; sol1-bc L3 = 81 / differ by 9; sol1-bc L4 = 12 and 3; sol2 L5 = 36).
- Pre-pause scenes (intro, question, asked, try1) show only 4, 9, 15 as labels (plus the five choice chips). No height,
  no radius, no AB or CD label, no centre-to-corner lines.
- Never show the variant answer 19 / its pieces 9 and 4 before variant-answer. (Note: 19 is also a choice chip of the
  main question; in the variant scenes hide the main choice row.)
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` never `\tfrac`.
- Never chain equations (`13² − 5² = 144` is one row; `√144 = 12` is another row; never `… = 144 = 12²`).
- Answer reveals (sol1-both L6 "Twenty-three!", variant-answer L4 "Nineteen!"): chime at END of the line, the line alone on
  its caption.
- Trap cards use error red `#ef4343`; correct = success `#21c45d`.

## The figure (shape 1, the one Oscar drew) — exact, to scale
Circle centre O = (0, 0), radius 6. A = (−4, 6), B = (3, 6), C = (12, −6), D = (−9, −6).
Touch points: on AB (0, 6); on CD (0, −6); P on AD = (−72/13, 30/13) ≈ (−5.538, 2.308); on BC (4.8, 3.6).
Pre-pause figure = this shape, labels only: "4" on AP, "9" on PD, "15" on BC (a brace along BC), dot + label P.
Off-scale check (verify.py): measured against AD = 13, AB measures 7 (a trap value), never nearest 23. That's acceptable:
it is Oscar's answer. Do NOT label AB or CD before the pause. Nothing in this shape looks accidentally right-angled
(angles ≈ 112.6°, 53.1°, 126.9°, 67.4°).

Shape 2 (the long-top trapezoid, first shown sol1-both L3): A = (−4, 6), B = (12, 6), C = (3, −6), D = (−9, −6),
same circle; BC touch (4.8, −3.6). AB = 16, CD = 12.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: shape 1 big, centred, circle drawn in teal `#0cc281`, labels 4, 9, 15, P. A speech chip "Oscar: AB = 7" pops near
the top side (in red outline) on "answers seven", then a red "TRAP" stamp on "That's the trap." Numbers: 7 (+ figure labels
4, 9, 15).

### question, 5 lines
L1 ("Hi, I'm Vantee."): figure slides left (scale 0.8, ox ≈ 470); the full prompt card on the right AND the five choice
chips (7, 16, 19, 23, 28, no letters) under it, both visible by ~8 s.
- L2: highlight "AB ∥ CD" in the prompt; the top and bottom sides glow. Numbers: 10 (from "AMC 10-style"; show "AMC 10-style"
  as a small chip).
- L3: highlight "touches all four sides"; four little touch dots pulse; P pulses.
- L4: highlight "AP = 4", "PD = 9", "BC = 15" with the matching figure labels. Numbers: 4, 9, 15.
- L5: highlight "sum of all possible values of AB"; the chip row pulses once.

### asked, 2 lines
Right panel "What we know":
- L1: row "AD: pieces 4 and 9" and row "BC = 15 (pieces unknown)". Numbers: 4, 9, 15.
- L2: the word "all" in the prompt gets a yellow `Mark` sweep; row "AB may have more than one value". Numbers: none.

### try1 (pause, hold 5)
PauseCard + `<Countdown seconds={5}>`, figure + choices still visible.

### sol1-tangents (chapter "Solution 1: tangents and Pythagoras"), 4 lines
Figure big on the left (scale 1).
- L1: from corner A, two short tangent segments (A→top touch, A→P) light up in the same colour with equal tick marks.
- L2: label "4" on both of A's pieces (orange), "9" on both of D's pieces (D→P and D→bottom touch, blue). Numbers: 4, 9.
- L3: a dashed vertical line through O from the top touch (0, 6) to the bottom touch (0, −6). Numbers: none.
- L4: brace "4" from the top touch point left to A along AB; brace "9" from the bottom touch point left to D along CD.
  Numbers: 4, 9.

### sol1-height, 3 lines
- L1: on AD, draw the right triangle: from A drop a dashed vertical to y = −6 (point (−4, −6)); horizontal leg from
  (−4, −6) to D. Label the horizontal leg "9 − 4 = 5" and AD "4 + 9 = 13". Right-angle mark at (−4, −6). Numbers: 4, 9, 13, 5.
- L2: two rows (never chained): `h² = 13² − 5²` then `h² = 144`.
  Numbers: 13, 5, 144.
- L3: row `h = 12`; the vertical bar gets the label "12". Numbers: 12.

### sol1-bc, 4 lines
- L1: BC's two tangent pieces: x (purple) at B — both B→top touch and B→BC-touch — and y (purple) at C. Row `x + y = 15`.
  Numbers: 15.
- L2: right triangle on BC: vertical dashed drop from B to y = −6, horizontal leg from (3, −6) to C labelled "x − y" (in
  shape 1 the slide is y − x; label it "slide = difference"), height bar "12". Numbers: 12.
- L3: rows `15² − 12² = 81` and `slide = 9`, then row `difference = 9`. Numbers: 15, 12, 81, 9.
- L4: two rows `x + y = 15`, `difference = 9` → chips "12" and "3". Numbers: 15, 9, 12, 3.

### sol1-both, 6 lines
- L1: the two chips 12 and 3 hover over corner B with a "?" (swap animation back and forth). Numbers: 12, 3.
- L2: left half: shape 1 (B gets 3): brace AB "4 + 3 = 7". Numbers: 4, 3, 7.
- L3: right half: shape 2 (B gets 12) appears, brace AB "4 + 12 = 16". Numbers: 4, 12, 16.
- L4: both circles pulse; four touch dots on each shape tick green. Numbers: none.
- L5: row `7 + 16 = ?` (no result yet). Numbers: 7, 16.
- L6: row `7 + 16 = 23`; the 23 chip (choice row slides in at the bottom) turns green with ✓. Chime at line end. Numbers: 23.

### sol2 (chapter "Solution 2: the right angle at the center"), 8 lines
Shape 1 big, scale 1.1, other lines faded.
- L1: draw O→A and O→D; small equal-angle arcs at A (two halves) and at D (two halves).
- L2: angle labels "∠A + ∠D = 180°" (row). Numbers: 180.
- L3: row "half + half = 90°"; right-angle mark at O in triangle AOD. Numbers: 90.
- L4: draw OP (radius, teal) perpendicular to AD, right-angle mark at P; label "r". Numbers: none.
- L5: rows `r² = AP · PD`, `r² = 4 × 9`, `r² = 36` (three rows, no chain). Highlight the two
  small similar triangles AOP and OPD (same tint, outline). Numbers: 4, 9, 36.
- L6: same for BC: rows `x · y = 36`, `x + y = 15`. Numbers: 36, 15.
- L7: chips 12 and 3 with a two-way arrow (either order). Numbers: 12, 3.
- L8: a pill "circle in a trapezoid → r² = piece × piece". Numbers: none.

### traps (chapter "Common traps"), 4 lines
Choice row at the bottom; each line flags one chip red with a small card above it:
- L1: chip 7 red; card: shape 1 only, "only the short-top trapezoid". Numbers: 7.
- L2: chip 16 red; card: shape 2 only, "only the long-top trapezoid". Numbers: 16.
- L3: chip 28 red; card with two rows `AB + CD = 13 + 15` and `13 + 15 = 28`.
  Numbers: 28, 13, 15.
- L4: chip 19 red; card `4 + 15 = 19` with "AP + all of BC (mixes pieces with a whole side)". Numbers: 19, 4, 15.

### variant (chapter "Your turn"), 2 lines
Variant card, no main choice row. Small schematic trapezoid (shape: A = (−3, 6), B = (4, 6), C = (9, −6), D = (−12, −6), circle
r = 6 but NO radius label), labels "3" on AP, "12" on PD, "13" on BC. No AB label.
- L1: Numbers: 3, 12, 13.  L2: "sum of all possible AB = ?".

### try2 (pause, hold 5)
PauseCard + `<Countdown seconds={5}>`, the variant card visible.

### variant-answer, 4 lines
- L1: rows `r² = 3 × 12` and `r² = 36`. Numbers: 3, 12, 36.
- L2: rows `x + y = 13`, `x · y = 36` → chips 9 and 4. Numbers: 13, 36, 9, 4.
- L3: rows `AB = 3 + 4 = 7` and `AB = 3 + 9 = 12`, then `7 + 12 = ?`. Numbers: 3, 4, 7, 9, 12.
- L4: `7 + 12 = 19`, big green "19". Chime at line end. Numbers: 19.

### recap (chapter "Recap"), 3 lines
- L1: shape 1 with O→A, O→D and the right-angle mark at O; same on BC side (O→B, O→C, right angle). Card text "The centre
  sees each slanted side at 90°". Numbers: 90 (show as °-mark only if not spoken: show the square right-angle mark, no "90").
- L2: card `r² = piece × piece` + "check both orders" with the two shapes side by side, small. Numbers: none.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Next time a puzzle asks for all possible values, hunt down every last one. Catch you later!" />`

## Thumb (SKILL §7)
Chip "AMC 10 Practice". Hook (96 px): **"Stop at 7?"** with "7" in red. Figure: shape 1 big, teal circle, labels 4, 9, 15,
no AB label, no answer. Title shares no words with the hook.

## Title + thumb pairs
1. "Circle in a Trapezoid: Every Possible AB? | AMC 10 Geometry" + "Stop at 7?"  ← picked
2. "Is AB Really 7? Circle in a Trapezoid | AMC 10 Geometry" + "Oscar Stops Early"
3. "AP = 4, PD = 9, BC = 15: Find Every AB | AMC 10 Geometry" + "One Circle Fits?"
4. "Oscar Says AB = 7. Not So Fast! | AMC 10 Geometry" + "Any Other AB?"
5. "Trapezoid Around a Circle: Sum of AB? | AMC 10 Geometry" + "Just One Shape?"
Pick 1 over 2: it carries the search words "circle in a trapezoid" and "every possible", and the thumb owns the trap;
2 repeats the trap in both. 5's thumb would hint the two-shape insight.
