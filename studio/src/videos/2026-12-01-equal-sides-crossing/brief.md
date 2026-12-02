# Build brief: 2026-12-01-equal-sides-crossing

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-084` (difficulty 5). Answer **112°** (choice E,
index 4). Variant (AB = BC = CD, ∠ABC = 64°, ∠BCD = 136°, find ∠BPC) answer **100°**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; letter captions are overridden in `captions` (ABCD, BPC, °). Line numbers
below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage
above y ≈ 860.

Bank prompt (verbatim on the question card): "In quadrilateral \(ABCD\), \(AB = BC = CD\), \(\angle ABC = 76^\circ\) and
\(\angle BCD = 148^\circ\). Diagonals \(AC\) and \(BD\) meet at \(P\). What is \(\angle BPC\) in degrees?"
Choices (in this order): A 52, B 68, C 76, D 104, E 112. Add a small note under the card: "Not drawn to scale".

Hook pattern: **question / guess prompt** ("Where these diagonals cross at P, how wide is the angle? Take a guess!").
Not trap-first (the tempting 104 sits next to the answer). No size claim, no method named.

## Letter collision
Vertices are A, B, C, D, P and the choices are lettered A–E. Choice chips read "A  52°" … "E  112°" in a chip style
(grey letter badge + value); vertex labels in the figure are bold dark italic `#333`, 52 px, never in a chip. The narration
names traps by value only; "choice E" is said once (sol1-bpc L4).

## Global rules
- **Full question card AND the 5-choice row on screen by ~8 s**: both appear on question L1 ("Hi, I'm Vantee.", ~5 s);
  L2–L5 only highlight parts of the card.
- **No angle arc, degree label or value at P before sol1-bpc L4.** The pre-pause figure is off-scale (drawn ∠BPC = 100°,
  nearest choice 104, not the answer) but still don't invite measuring it.
- First appearances (never earlier): 104 and 52 at sol1-abc L3 / L4; 32 at sol1-bcd L2; 16 at sol1-bcd L3; 68 at sol1-bpc L2;
  **112 only at sol1-bpc L4** (✓ on chip E, chime at the END of the line); 38 / 74 / 90 at sol2; ∠APB = 68 is drawn only at
  traps L3.
- Variant: 116, 58, 44, 22, 80, 32, 68 (as halves) and **100** nowhere before variant-answer; 100 only at variant-answer L4.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Never a chained false equation. Write rows like `180 − 76 = 104` and `104 ÷ 2 = 52` separately.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` / `1/2`, never `\tfrac`.
- Traps in error red `#ef4343`, correct in success `#21c45d`. Triangle ABC tint primary `#0cc281`, triangle BCD tint
  secondary `#7b61ff`, triangle BPC amber `#f5a524`.
- Equal-side tick marks: one tick on each of AB, BC, CD (same mark = equal).

## Figures (from verify.py; L = 300, B = (560, 760); scale/translate the whole set together as needed)
The bank SVG is drawn TO SCALE (76 / 148 / 112 measure exactly), so do NOT use it as-is.
1. **Pre-pause, off-scale** (drawn ∠ABC 70°, ∠BCD 130°): A (662.6, 478.1), B (560, 760), C (860, 760), D (1052.8, 530.2),
   P (786.2, 654.5). Drawn ∠BAD 102°, ∠CDA 58°, no accidental right angles. Labels "76°" at B and "148°" at C (arcs at B, C).
2. **True shape** (from sol1-abc L1 "Here's the true shape" on): A (632.6, 468.9), B (560, 760), C (860, 760),
   D (1114.4, 601.0), P (805.1, 689.7). Morph 1 → 2 on sol1-abc L1 (vertex tween is fine; no P angle shown during it).
3. **Variant, off-scale** (drawn 60° / 160°, drawn ∠BPC 110°, 10 from the variant answer): A (710.0, 500.2), B (560, 760),
   C (860, 760), D (1141.9, 657.4), P (832.3, 712.0). Labels "64°" at B, "136°" at C.
   Variant true shape (for variant-answer): A (691.5, 490.4), B (560, 760), C (860, 760), D (1075.8, 551.6),
   P (799.5, 663.2).
Put the figure on the left half (shift x so B ≈ 200–300); the right half holds rows.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: figure 1 big, centered, ticks on AB, BC, CD, labels 76° / 148°, diagonals drawn, P marked with a pulsing dot.
A "?" bubble near P (no arc). "Take a guess!" pill on "Take a guess". Numbers: none spoken but 76/148 visible as labels.

### question, 5 lines
Figure slides left (scale ~0.8); prompt card + choice row on the right, both in on L1.
- L2: highlight "AB = BC = CD"; ticks pulse. L3: highlight 76° and 148° (arcs at B, C pulse). Numbers: 76, 148.
- L4: highlight "Diagonals AC and BD meet at P" and "∠BPC"; note "Not drawn to scale" pulses. L5: choice chips pulse
  in order 52, 68, 76, 104, 112.

### asked, 2 lines
- L1: the three equal sides glow in turn; corners B and C get rings ("AB, BC meet at B" · "BC, CD meet at C").
- L2: the angle at P between PB and PC gets a faint amber wedge with "?" (no number). Goal pill "Find ∠BPC".

### try1 (pause, hold 5)
PauseCard, Countdown 5, question card + chips visible.

### sol1-abc (chapter "Solution 1: two isosceles triangles"), 4 lines
- L1: morph to figure 2 (true shape). Triangle ABC tints green. Numbers: none.
- L2: ticks on AB, BC pulse; the two base angles (at A and at C, inside triangle ABC) get matching single arcs.
- L3: row `180 − 76 = 104`. Numbers: 180, 76, 104.
- L4: row `104 ÷ 2 = 52`; labels "52°" on both base arcs (at A and at C, angle BCA). Numbers: 52.

### sol1-bcd, 3 lines
- L1: triangle BCD tints purple; ticks on BC, CD pulse; double arcs at B (∠CBD) and D (∠CDB).
- L2: row `180 − 148 = 32`. Numbers: 180, 148, 32.
- L3: row `32 ÷ 2 = 16`; labels "16°" at B (∠CBD) and D. Numbers: 16.

### sol1-bpc, 5 lines
- L1: dim everything but triangle BPC (amber), zoom ~1.3× on it.
- L2: its C corner shows 52°, its B corner 16°; row `52 + 16 = 68`. Numbers: 52, 16, 68.
- L3: row `180 − 68 = ?` (the "?" stays). Numbers: 180, 68.
- L4: "?" → `112°` with an arc at P; chip E turns green with ✓. Strong motion beat; chime at line end. Numbers: 112.
- L5: row `52 + 16 + 112 = 180` ✓. Numbers: 52, 16, 112, 180.

### sol2 (chapter "Solution 2: the half-angle shortcut"), 7 lines
Small generic isosceles triangle on the right (top angle "top", base angles "base").
- L1: rule card `base = 90 − (top ÷ 2)`. Numbers: 90.
- L2: rows `base + base = 180 − top` then `base = 90 − (top ÷ 2)`. Numbers: 180, 90.
- L3: back to figure 2: `76 ÷ 2 = 38`, `∠BCA = 90 − 38`. Numbers: 76, 38, 90.
- L4: `148 ÷ 2 = 74`, `∠CBD = 90 − 74`. Numbers: 148, 74, 90.
- L5: rows, one at a time: `∠BPC = 180 − (90 − 38) − (90 − 74)`; then the two 90s and the 180 strike out together (cancel
  pair), leaving `38 + 74`. Numbers: 180, 90, 38, 74.
- L6: row `38 + 74 = 112` ✓ (green). Numbers: 38, 74, 112.
- L7: "When to use it" pill: "equal sides hang off both ends of one side (BC)"; BC glows with AB and CD. No numbers.

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice, headed by choice letter + value, voiced card full opacity.
- L1 (A 52): arc at C (∠BCA) labelled 52° in red; arrow "at C, not at P". Numbers: 52.
- L2 (B 68): row `52 + 16 = 68` with a red tag "forgot 180 − ". Numbers: 52, 16, 68, 180.
- L3: the other angle at P, ∠APB, gets an arc labelled 68° (the neighbour of the 112° arc). Numbers: 68.
- L4 (C 76): arc at B labelled 76° with a dashed arrow to P, red "?". Numbers: 76.
- L5: the dashed arrow strikes out; the 112° arc at P glows. No new numbers.
- L6 (D 104): row `180 − 76 = 104`; both base arcs of triangle ABC (52° and 52°) glow. Numbers: 104, 180, 76.
- L7: row `52 + 52 = 104` with tag "a step on the way". Numbers: 52, 104.

### variant (chapter "Your turn: a new pair of angles"), 2 lines
Figure 3 (off-scale), ticks on AB, BC, CD. L1: ticks pulse. L2: labels 64° at B and 136° at C appear; "∠BPC = ?" pill.
Numbers: 64, 136.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New angles: the answer"), 5 lines
Morph to the variant true shape.
- L1: rows `180 − 64 = 116`, `116 ÷ 2 = 58`; 58° at C. Numbers: 180, 64, 116, 58.
- L2: rows `180 − 136 = 44`, `44 ÷ 2 = 22`; 22° at B. Numbers: 180, 136, 44, 22.
- L3: rows `58 + 22 = 80`, `180 − 80 = ?`. Numbers: 58, 22, 80, 180.
- L4: `?` → `100°`, arc at P. Chime at line end. Numbers: 100.
- L5: row `64 ÷ 2 + 136 ÷ 2 = 32 + 68`, then row `32 + 68 = 100` ✓. Numbers: 64, 136, 32, 68, 100.

### recap (chapter "Recap"), 3 lines
- L1: card "Equal sides meet at a corner → isosceles → equal base angles". Mini figure 2 with both triangles tinted.
- L2: card "Then: angle sum in the small triangle". Triangle BPC tint.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep those pencils busy!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 8 Practice"; hook **"How Wide at P?"** (96 px, "P" in amber); figure 1 (off-scale) big with ticks, 76° / 148°
labels and a glowing "?" at P. No answer, no choice row, no captions.

## Title / thumb pairs (≤ 60 chars)
1. Equal Sides, Crossing Diagonals: Angle BPC? | AMC 8 Geometry (60) / How Wide at P? ← picked
2. 76° and 148°: What Angle at P? | AMC 8 Geometry (47) / Three Equal Sides
3. AB = BC = CD: Where Diagonals Cross | AMC 8 Geometry (52) / Find the X Angle?
4. Diagonals Cross at P: How Wide? | AMC 8 Geometry (48) / 76° and 148°…
5. Angle BPC From 76° and 148°? | AMC 8 Geometry (45) / Equal Sides Only!
Picked 1: it names the setup (equal sides, diagonals) a parent would search, and leaves the numbers for the figure; #2
is shorter but hides "equal sides", the one clue that makes the problem solvable.
