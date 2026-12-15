# Builder brief: 2026-12-15-excircle-centers-triangle

Question `amc_practice_amc10_geometry_template:c2-039` (AMC 10, level 5). Answer **C, 585** (bank correct_index 2 is right;
`verify.py` finds the three excenters two ways (weighted formula and a brute-force grid search for points equally far from all
three side lines), shoelace area 585, and checks every number in the script). 60 narration lines.
App-first: `meta.json` has `"mp4": "pending"` (NO mp4 render); its description has a literal `CHAPTERS` line to replace with the tts.py chapter list.
Hook pattern: **which is bigger / guess first** (as assigned): "Which is bigger: this big triangle, or four copies of the small one?"
Paid off at sol1-total L6 (four copies = 504 < 585).
Sign-off: "Now go try the variant again without me!" → `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />` (recap L3, 0-based index 2).
Title: "13-20-21 Triangle, 3 Excircles: The Area? | AMC 10 Geometry". **Thumb hook: "4 Copies or More?"** (shares no word with the title).
Colors: primary #0cc281, secondary #7b61ff, text #333, error #ef4343 (traps), success #21c45d. Stage above y ≈ 860. Math ≥ 48 px, `\dfrac`.

## Names and colours (keep them fixed all video)
- Small triangle ABC: filled pale green (#0cc281 at ~20 %), green outline. Sides labelled 13 (AB), 20 (BC), 21 (CA).
- P = centre of the excircle across from A (touches side BC), radius 18. Q = across from B (touches side CA), radius 21.
  R = across from C (touches side AB), radius 9. Centres purple #7b61ff dots, labels P / Q / R at ≥ 48 px.
- Big triangle PQR: purple outline (#7b61ff, 5 px).
- Excircles: thin purple circles (#7b61ff, 3 px, ~35 % opacity), never filled solid.
- Side lines of ABC extended: dashed #999 past each vertex (the excircles touch the extensions).
- Flaps (sol1): PBC orange #f59e0b, QCA blue #3b82f6, RAB pink #ec4899, each at ~25 % fill.
- Narration never says "I sub a"; on screen use only P, Q, R.

## Never show before
- 585 (anywhere, incl. choice C highlight) before sol1-total L5. 504 before sol1-total L6.
- 126 before sol1-area L4; 12 (height) before sol1-area L2; 5 and 16 before sol1-area L2.
- Radii 18 / 21 / 9 before sol1-radius L4 / L5 / L6 respectively (circles may be drawn, but no radius numbers).
- 27 before sol2-tangent L3; 14 and 6 (as tangent lengths) before sol2-tangent L4 / L5; 9√13 before sol2-length L1.
- 1287, 33, 39 before traps L5 / L6. Variant: 84 before variant-sol L2, 6/12/28 before variant-sol L3, 510 before variant-sol L5.
- Never show coordinates as numbers (the frame is only for drawing). Never write "excenter" formulas or R = abc/4K, never "orthic".

## Figure geometry (math units, y up; true shape from verify.py)
A = (0, 0), C = (21, 0), B = (5, 12) (AB = 13, BC = 20, CA = 21). Height foot H = (5, 0) on CA.
P = (27, 18), Q = (14, −21), R = (−6, 9). A lies on QR, B on RP, C on PQ (true, verify.py checks).
Angles ABC: A 67.4°, B 75.8°, C 36.9°; PQR: P 56.3°, Q 52.1°, R 71.6° (no accidental right angles).
The only right angles drawn: BH ⟂ CA (sol1-area), AP ⟂ QR (sol2, true: internal ⟂ external bisector), radius ⟂ tangent at touch points.
Touch points: circle P on line AB (past B) (10.385, 24.923), on BC (16.2, 3.6), on line CA (past C) (27, 0).
Circle Q on line AB (past A) (−5.385, −12.923), on line BC (past C) (26.6, −4.2), on CA (14, 0).
Circle R on AB (2.308, 5.538), on line BC (past B) (−0.6, 16.2), on line CA (past A) (−6, 0).

Screen layouts (screen x = X0 + k·x, y = Y0 − k·y):
- **F (everything, circles whole)** k = 10, X0 = 310, Y0 = 400: A (310,400) B (360,280) C (520,400) P (580,220) Q (450,610) R (250,310).
  Circles: P r 180, Q r 210, R r 90; bbox x 160..760, y 40..820. Right panel x ≥ 820 (question text / choices).
  Used for intro, question, asked, try1. ABC is small here; that IS the hook picture (small vs big).
- **T (ABC zoom)** k = 30, X0 = 160, Y0 = 620: A (160,620) B (310,260) C (790,620) H (310,620). Right panel x ≥ 900. sol1-area.
- **Z (centres, no whole circles)** k = 19, X0 = 260, Y0 = 420: A (260,420) B (355,192) C (659,420) P (773,78) Q (526,819) R (146,249).
  Right panel x ≥ 880 (rows end before x ≈ 1880). sol1-pieces, sol1-radius, sol1-total, sol2-right, sol2-length, traps.
  In sol1-radius, circle P is drawn clipped to the stage (r 342 px; clip x ≤ 860, y 0..860).
- **G (tangents)** k = 15, X0 = 280, Y0 = 440: A (280,440) B (355,260) C (595,440) P (685,170) Q (490,755) R (190,305);
  touch points P: AB-ext (436,66), BC (523,386), CA-ext (685,440); Q: AB-ext (199,634), CA (490,440); R: CA-ext (190,440), AB (315,357).
  Circles clipped to x ≤ 960, y 0..860. Right panel x ≥ 980. sol2-tangent.
Transitions: F → T (zoom on ABC, others fade) at sol1-area L1; T → Z (zoom out, centres + big triangle fade in) at sol1-pieces L1;
Z → G at sol2-tangent L1; G → Z at sol2-length L1.

## Scenes
**intro (F)** frame 0: full figure: ABC pale green, the three excircles, dashed extensions, PQR purple. L1: pulse PQR outline, then
four small ghost copies of ABC (green outlines, no fill) appear in a row at right (x ≥ 820) with a "?" between big triangle and the row
("big  vs  4 ×" chip). L2: a "Guess now!" pill.
**question (F)** right panel: question text (AB = 13, BC = 20, CA = 21, excircles, area of the centre triangle), then the 5 choices
(A 126, B 252, C 585, D 1170, E 1365) at ≥ 48 px. Full question + figure on screen by 8 s. L1: side labels 13 / 20 / 21 appear.
L2: circles pulse, centres P Q R pop, PQR draws. L4 "Hi, I'm Vantee." nothing new.
**asked (F)** L1: highlight circle P only (others dim): mark its 3 touch points (one on BC, two on the dashed extensions).
L2: labels P, Q, R pulse; goal card "Area of △PQR = ?".
**try1**: PauseCard, `<Countdown seconds={5}>`, figure F still visible.

**sol1-area (T)** L1: ABC big; draw height from B down to H with a right-angle mark; side 21 at bottom.
L2: labels "5" (A–H) and "16" (H–C) under CA, "12" beside BH. L3: two right triangles tinted separately, chips "5-12-13 ✓", "12-16-20 ✓"
(check 5² + 12² = 13², 12² + 16² = 20² as small KaTeX rows). L4: row `\dfrac{21 \times 12}{2} = 126` and a badge "Area ABC = 126".
**sol1-pieces (Z)** L1: PQR + ABC, pulse the three vertices A, B, C sitting on the purple sides (dots on the lines).
L2: from Q drop the two equal distances to line AB and line AC (equal tick marks), same from R. L3: draw the dashed line QR through A
with the outside angle at A split into two equal arcs; then briefly flash B on RP and C on PQ. L4: flaps fill in turn: PBC orange,
QCA blue, RAB pink (ABC stays green). L5: in each flap draw its height from the centre to its base (= radius to the touch point;
right-angle mark): P to BC at (16.2, 3.6) → screen (568, 352); Q to CA at (14, 0) → (526, 420); R to AB at (2.308, 5.538) → (304, 315). Label each "r" (no numbers yet).
**sol1-radius (Z, circle P clipped)** L1: only circle P with radius r to its three touch points. L2: three triangles PAB, PAC (added, +)
and PBC (taken away, −) shown as tinted overlays; equation chips "PAB + PAC − PBC = ABC". L3: row `2 \times 126 = r \times 14`.
L4: row `13 + 21 - 20 = 14` then `r = 18`; label the P-flap height 18. L5: row `13 + 20 - 21 = 12,\ \dfrac{252}{12} = 21`; Q-flap height 21.
L6: row `20 + 21 - 13 = 28,\ \dfrac{252}{28} = 9`; R-flap height 9. (Keep "near sides minus far side" colour: the side the circle touches in that circle's colour.)
**sol1-total (Z)** right panel table, one row per piece, piece colour chips:
L2 `21 \times 12 = 252` (ABC) · L3 `20 \times 18`, `21 \times 21`, `13 \times 9` · L4 their products `= 360`, `= 441`, `= 117` ·
L5 sum `252 + 360 + 441 + 117 = 1170`, then `\dfrac{1170}{2} = 585` with Answer badge **C 585** (chime at end of line).
L6: the 4 ghost copies from the intro return: `4 \times 126 = 504 < 585`, PQR glows: "Big triangle wins!".
**sol2-right (Z)** L1: draw AP (green dashed) through A splitting angle BAC (two equal small arcs), and QR splitting the outside angle
(two equal arcs in purple). L2: angle labels "½A" + "½(180° − A)" = 90°, a right-angle mark at A between AP and QR.
L3: AP highlighted as the height (bold), QR as the base.
**sol2-tangent (G)** L1: circle P with two tangent segments from A (along AB past B, along AC past C), equal tick marks.
L2: colour the bit past B (B → touch on AB-ext) and the bit from B to the touch on BC the same orange; the bit past C and C to the BC
touch the same blue: they fill BC. L3: row `13 + 21 + 20 = 54,\ 54 \div 2 = 27`; label A's tangent "27".
L4: circle Q: tangent from B along BA past A to Q's touch (−5.385, −12.923): label "27", the part BA "13", the part past A "14".
L5: circle R: tangent from C along CA past A to (−6, 0): "27" total, "21" on CA, "6" past A.
**sol2-length (Z)** L1: right triangle A – (27,0) – P drawn (legs 27 along line CA, 18 up), row `27^2 + 18^2 = 1053 = 81 \times 13`, `AP = 9\sqrt{13}`.
L2: rows `14^2 + 21^2 = 637 = 49 \times 13 → AQ = 7\sqrt{13}`, `6^2 + 9^2 = 117 = 9 \times 13 → AR = 3\sqrt{13}`; label AQ and AR on QR.
L3: `QR = 7\sqrt{13} + 3\sqrt{13} = 10\sqrt{13}`. L4: `\dfrac{1}{2} \times 10\sqrt{13} \times 9\sqrt{13}`.
L5: `= 45 \times 13 = 585` ✓ (green). L6: two small cards "Four pieces: always works" / "Base × height: spot the right angle".
**traps (Z, choices row on right)** each wrong choice gets a red card:
L1 A 126: ABC alone highlighted, PQR dimmed, "wrong triangle". L2 B 252: `21 \times 12 = 252` (no ÷2) = two ABC copies.
L3 D 1170: `252 + 360 + 441 + 117 = 1170` struck: "forgot ÷ 2", `1170 = 2 \times 585`.
L4 E 1365: red card. L5: draw the bounding box of PQR (dashed): left x at R (−6), right at P (27), top at P (18), bottom at Q (−21);
width labels "6 + 27 = 33" along line CA (R touch 6 left of A, P touch 27 right of A), height "18 + 21 = 39".
L6: `33 \times 39 = 1287 < 1365` → E crossed out.
**variant** card: "Sides 10, 17, 21 · area of the excircle-centre triangle = ?" with the small triangle drawn (layout k = 30, X0 = 160, Y0 = 560:
A (160,560) B (340,320) C (790,560), height foot (340,560); A = (0,0), B = (6,8), C = (21,0)). Do NOT draw its excircles (keep it a try-it).
**try2**: PauseCard 5 s.
**variant-sol** L1: height 8, split 6 | 15, chips 6-8-10, 8-15-17. L2: `\dfrac{21 \times 8}{2} = 84`, `2 \times 84 = 168`.
L3: `\dfrac{168}{28} = 6,\ \dfrac{168}{14} = 12,\ \dfrac{168}{6} = 28` (28 = 17 + 21 − 10, 14 = 10 + 21 − 17, 6 = 10 + 17 − 21; radius 6 is on side 10,
12 on side 17, 28 on side 21). L4: `168 + 10 \times 6 + 17 \times 12 + 21 \times 28` → `168 + 60 + 204 + 588`. L5: `= 1020,\ \dfrac{1020}{2} = 510` ✓.
**recap** L1–L2 big-idea card: "Excircle triangle = small triangle + 3 flaps; each flap: base = a side, height = that excircle's radius"
with the Z figure (flaps coloured). L3: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "4 Copies or More?" at 96 px ("More?" in red #ef4343). Figure: layout F scaled ×1.1 at left/centre:
three excircles, ABC pale green, PQR bold purple; to the right a small "= ? × " row of four green ghost ABC outlines. No numbers except
side labels 13 / 20 / 21 (optional). Never 585, 504 or a choice row.
