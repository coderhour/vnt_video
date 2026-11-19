# Builder brief: 2026-11-15-sat-trapezoid-brace

Contract: `narration.json` + `verify.py` + `question.json` (bank sat_math_geometry_trig_template:c2-6851). Don't change any maths or meaning.
SAT, not AMC: on-screen marker "SAT-style" (never "AMC"); Thumb chip "SAT Math Practice". Never write "SAT" as a bare noun on screen.
Viewers are teens 14–17: same Vantee style, slightly less babyish visuals. Choices lettered A 3, B 4, C 8, D 9 (correct C).
"L1, L2…" below = narration lines, 1-based (so `at(scene, 0, t)` = L1).

## THE ANSWER LEAK (most important)
The answer is 8 (brace). Before sol1b L6 ("Four plus four is eight…"):
- No "8" anywhere: no brace-length label, no ruler/tick marks, no grid or numbered axes under the trapezoid (on the coordinates below
  the brace runs x = 1 → 9, so a grid gives it away). Coordinates are only for drawing; the grid/axes appear in sol3 only.
- Brace drawn as an unlabelled bar (or labelled "?"). The 6 and 12 base labels are fine.
- The "4" piece label may appear at sol1b L4 (left piece) and L5 (right piece): that's the step, not the leak; the total "8" waits for L6.
- No highlight on choice C before L6. The pause cards show the question and choices with no highlight.
- Variant: answer 6. Before variant-sol L4: no brace label, no grid, no piece labels "3" before variant-sol L3. The bases 4 and 12 are labelled.
- Thumb: the trapezoid, both diagonals, the brace bar with "?" and the midsegment as a red dashed line with "9?" — hook "Think it's 9?"
  (trap in red). Never "8", no choices row.

## Figure (exact, checked in verify.py)
Maths plane, y up (as in 2026-10-29-triangle-in-square), one shared helper used everywhere (main stage, traps minis, sol3 panel):
- D (0, 0), C (12, 0) = long base 12 (bottom); A (1.5, 6), B (7.5, 6) = short base 6 (top). Not isosceles (legs 6.18 vs 7.5),
  no right angles (D ≈ 76°, C ≈ 53°), diagonals meet at ≈ 112° (not perpendicular). Do not "tidy" it into an isosceles trapezoid.
- Diagonals AC and BD cross at O (5, 4) = one third of the way down (top at y = 6, O at y = 4).
- Brace: P (1, 4) on leg DA → O (5, 4) → Q (9, 4) on leg CB. PO = 4, OQ = 4.
- Midsegment (trap 9): y = 3, from (0.75, 3) to (9.75, 3). It meets BD at (3.75, 3) and AC at (6.75, 3): that middle piece = 3 (trap 3).
- Colours: trapezoid outline #333 with a light stone fill (bridge side, subtle; a few stone-block lines inside are optional but must not
  look like a measuring grid); diagonals violet #7b61ff; brace primary green #0cc281 (thick, 10–12 px); midsegment red #ef4343 dashed.
- Short labels "6" on top, "12" on bottom (KaTeX, ≥ 48 px). Do NOT render vertex letters (A/B/C/D here are only names for this
  brief and would clash with the choice letters, "C" = the answer); use colour. Letters appear only in the choices row.
- Stage: figure on the left (≈ 1000 px wide), KaTeX rows on a right panel. Keep the stage above y ≈ 860 (captions).
Variant figure (sol not shown before variant-sol): D (0,0), C (12,0), A (3,6), B (7,6) = bases 4 and 12. O (5.25, 4.5), brace
P (2.25, 4.5) → Q (8.25, 4.5) = 3 + 3 = 6; its midsegment y = 3 from 1.5 to 9.5 (= 8).

## Scenes (key visuals per line)
- intro (figure from frame 0: trapezoid + diagonals + brace bar "?"): L1 draw the red dashed midsegment with chip "9" and a "(6 + 12) ÷ 2"
  mini-row. L2 big red "✗" on the 9 chip, then the green brace pulses and an up-arrow shows it sits ABOVE the midsegment.
- question: full prompt card + 4 choices A 3, B 4, C 8, D 9 by ~8 s; figure stays (midsegment removed; brace "?").
- asked: L1 pulse the "6" (top) then "12" (bottom). L2 draw the two diagonals (violet), dot at the crossing, brace sweeps across
  through it. L3 a double arrow along the brace "length = ?" from leg to leg.
- try1: PauseCard, Countdown seconds=5, question + figure still visible.
- sol1: L1 fade the brace to faint. L2 shade the top triangle (A, B, O: short base + diagonal halves) light green, bottom triangle
  (D, C, O) light violet. L3 matching angle arcs (alternate angles at the parallel bases, same colour pairs). L4 row
  "12 = 2 × 6 → bottom triangle = 2× top", optionally a ghost of the top triangle scaling ×2 onto the bottom one (rotated 180°).
  L5 diagonal AC marked into segments "1" (A→O) and "2" (O→C); same on BD. Row "1 : 2". L6 row "O is 1/3 of the way down", tick at O.
- sol1b: L1 shade triangle A–D–C (left leg, long base, diagonal AC) outline-highlight. L2 draw left brace piece P→O (green), shade the
  small triangle A–P–O; tiny "∥" marks on PO and DC. L3 rows "small : big = 1 : 3" with the "1/3" from AO : AC. L4 row
  "PO = ⅓ × 12 = 4", label "4" on PO. L5 highlight triangle B–C–D (right leg, long base, diagonal BD), small triangle B–Q–O,
  row "OQ = ⅓ × 12 = 4", label "4" on OQ. L6 "4 + 4 = 8" → Answer chip "8 m", choice C turns green (chime at END of line, Confetti ok).
- sol2: L1 a horizontal "width bar" slides from the top base down the trapezoid with a live width readout (now allowed, after reveal):
  6 at top. L2 the bar reaches the bottom reading 12; side note "grows steadily". L3 bar parks at O's height, marker "⅓ down" on a
  height arrow beside the figure (ticks 0, ⅓, ½, 1). L4 row "6 + ⅓ × 6". L5 "= 6 + 2 = 8" (width readout 8 on the brace).
  L6 the bar moves to "½ down" (midsegment height): "6 + ½ × 6 = 6 + 3 = 9", red dashed line there, readout 9. L7 row
  "\dfrac{2 \cdot 6 \cdot 12}{6 + 12}". L8 "= \dfrac{144}{18} = 8". L9 two badges "fast: shortcut" / "why: similar triangles".
- sol3: draw OUR OWN calculator-style panel (white card, grid with numbered axes x 0…12, y 0…6) — no Desmos screenshot or logo.
  L1 panel slides in. L2 polygon through (0,0), (12,0), (7.5,6), (1.5,6) drawn; expression list of the four points is small/greyed (1.5 and 7.5 are
  not spoken); height "6" marked prominently. Prominent labels: "6", "(5, 4)", "(1, 4)", "(9, 4)". L3 the two diagonals as segments, tap ripple at the crossing, label "(5, 4)". L4 dashed line y = 4, points (1, 4) and (9, 4)
  labelled. L5 "9 − 1 = 8" row; then animate the top base's left x (the slant) 1.5 → 2.5 → 0.75 → 1.5 (keep in [0.75, 2.5]: never
  isosceles, never a right angle) while the crossing point, the y = 4 line and the readout "brace = 8" follow live (formula from
  verify.py `brace()`: P_x = 2s/3, Q_x = (2s + 24)/3 with s = top-left x, height 6). The readout stays 8 the whole time.
- traps: three cards in a row, each with a mini figure (same coordinates). Card "D · 9": midsegment red dashed at y = 3 below the green
  brace; L2 "(6 + 12) ÷ 2 = 9"; L3 height arrows "½ down" vs "⅓ down". Card "B · 4": L4 only the left piece P→O highlighted "4", the
  right piece dashed with "+ 4 ?". Card "A · 3": L5 the midsegment with only its middle part between the diagonals (3.75 → 6.75 at y = 3)
  highlighted; L6 row "(12 − 6) ÷ 2 = 3". L7 rule card "through the crossing point · leg to leg ✓".
- variant: prompt card (bases 4 and 12, brace through the diagonals' crossing, "brace = ?") + the variant figure with bases labelled,
  brace "?", no grid. try2 PauseCard seconds=5.
- variant-sol: L1 row "4 : 12 = 1 : 3". L2 diagonal split marks "1" / "3", "¼ down". L3 "¼ × 12 = 3" on both pieces (labels "3", "3").
  L4 Answer chip "6 m" (chime). L5 row "\dfrac{2 \cdot 4 \cdot 12}{16} = \dfrac{96}{16} = 6". L6 red dashed midsegment with small
  "8 = midsegment ✗" chip.
- recap: 3 rule rows ("diagonals cut each other in the ratio of the bases", "ratio → where they cross → similar triangles → each piece",
  "brace ≠ midsegment: closer to the short base"), then
  `<SignOff start={at(scene, 3, 0.1)} text="Look for the hidden triangles!" />` on the last line.

## Packaging
meta.json exists (title, description, contest "SAT", tags, pinned_comment, short.challenge 11). Replace the literal "CHAPTERS" line in
its description with the tts.py chapter list. Leave no "status". Short (later): chip "SAT · Challenge #11", trap-first hook on 9.
