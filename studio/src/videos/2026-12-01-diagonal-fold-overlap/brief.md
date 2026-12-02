# Build brief: 2026-12-01-diagonal-fold-overlap

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-009` (difficulty 5). Answer **75** (third
choice, index 2). Variant (8 by 4 rectangle, same fold) answer **10**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for the fraction lines (shows `1/2`, `7/2`, ×).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860. App-first video (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "Rectangle \(ABCD\) has \(AB = 16\) and \(BC = 12\). It is folded along
diagonal \(AC\), so corner \(B\) lands at \(B'\). Segment \(AB'\) crosses side \(CD\) at \(E\). What is the area of the
shaded triangle \(ACE\), where the two layers overlap?"
Choices (in this order): 48, 72, 75, 84, 96.

Hook pattern: **real-world setup** (a person folds paper, then the question). No size claim, no method named, rules out
no choice. Near-twin note: `2026-11-17-fold-rectangle-a-to-c` (32×24, A folded onto C, crease length) finds the same
point E at double scale. This video asks a different question (overlap area); keep its look distinct (no crease line
through the rectangle, no "A onto C" fold).

## LETTER COLLISION (most important rule)
Points are A, B, C, D, E, the choices are normally lettered A–E. The narration NEVER says "choice A/B/C…".
- Choice row: five value chips **without letters**. The reveal (sol1-area L3) highlights the **75** chip by value.
- Point labels are the only letters on screen (italic, dark text, ≥ 48 px). B′ is written `B′`.

## TTS notes
- "A B", "C A E", "B prime" are read with spaces on purpose. If `--check` hears "a" for A, "see"/"sea" for C, "be" for
  B or "tea" for t, reword minimally (e.g. "point A", "the letter t") and list the change. No line starts with a bare letter.

## Global rules
- **Full question card AND the choice row on screen by ~8 s**: the card (prompt + figure + chips) appears at the start of
  `question` L1 ("Hi, I'm Vantee.") all at once; the voice then reads it.
- Never show 75, 7/2, 25/2, 21, "EA = EC" or a ✓ before the reveal (sol1-area L3, "Seventy-five!"). The lead-in line
  (sol1-area L2) shows `1/2 × 25/2 × 12 =` with the result slot EMPTY; `= 75` and the green ✓ on the 75 chip land on L3.
- Never show the variant's 3, 5 or 10 before `variant-answer`; the variant and try2 cards show only the variant question.
- Pre-pause scenes (intro, question, asked, try1): no t, no M, no angle marks that hint "isosceles", no tick marks on EA/EC.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac` for fractions
  (never `\tfrac`). Never write chained equations that are false: write `256 − 144 = 112` and `32t = 112` as two rows.
- Answer reveals (sol1-area L3, variant-answer L5): soft chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct value uses success `#21c45d`. Shaded (two-layer) region = primary
  `#0cc281` at ~35% fill; one-layer corners (ADE, CB′E) = light grey / pale red in traps.

## The figure (OFF-SCALE on purpose, keep it so in every scene)
The true 16:12 figure is to scale and would let a kid measure 75. Draw the rectangle **640 × 360 px (16:9)** with the
fold geometry exact for THAT drawing (verify.py, section 6: a kid measuring with the 16 and 12 labels reads ~63, nearest
choice 72, not 75). Add a small grey note "not to scale" under the figure (≥ 32 px is fine for this note, it's not maths).
Frame coordinates (main figure, left half):
- A (140, 800), B (780, 800), C (780, 440), D (140, 440)
- E (358.75, 440) on DC, B′ (472.34, 253.06) above DC
- M (460, 620) = middle of AC (used from sol2)
- Labels: "16" under AB, "12" right of BC. Shaded triangle A–C–E. Flap outline A–B′–C (solid), original B corner shown as
  a dashed outline A–B–C (the "before fold" ghost) only in intro / question.
- Right angles to mark when said: D (corner of ADE), B′ (corner of CB′E), M (EM ⊥ AC). These are true in the drawing.
- Equations live in a right panel, x 900–1880.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the rectangle (no labels yet except A B C D), and the flap folding over: animate triangle ABC reflecting across
AC (a 3D-ish flip or a sweep) so B travels to B′ by ~60% of the line; then the overlap triangle ACE fills green and
gently pulses on "two layers thick". A small "Amara" tag is NOT needed. No numbers.

### question, 6 lines
L1: full question card: prompt text (top right) + the figure (left, labels 16, 12, A–E, B′) + the five choice chips (no
letters) along the bottom-right. All on screen by ~8 s.
- L2: highlight "AB = 16" and "BC = 12" in the prompt and the 16 / 12 labels on the figure. Numbers: 16, 12.
- L3: highlight "folded along diagonal AC"; trace AC; B's ghost → B′ arrow.
- L4: highlight "AB′ crosses CD at E"; dot on E.
- L5 ("What is the area…"): shaded triangle ACE outline pulses.
- L6: chips pulse one by one as said: 48, 72, 75, 84, 96.

### asked, 2 lines
- L1: everything outside ACE dims slightly; ACE glows; row "two layers = triangle ACE → its area?". No numbers.
- L2: B′C gets label "12" (copied from BC with a small travelling "12"), a right-angle mark at B′. Row "fold keeps
  lengths & angles". Numbers: 12.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the question card + chips still visible, calm.

### sol1-angles (chapter "Solution 1: equal angles, equal sides"), 4 lines
Figure left (no chips). Use one angle colour (secondary `#7b61ff`) for the three equal angles.
- L1: arc at A between AB and AC (angle CAB, the "before" angle, on the ghost B side), then a copy of the arc flips across AC
  to sit between AC and AE (angle CAE). Both purple, one tick each.
- L2: highlight AB and DC (thick, parallel arrows ►► on both), then a Z-shape trace A→C… along AB, AC, CD; the arc at C
  (angle ACE, between CA and CE) appears in purple with one tick.
- L3: triangle ACE outlined; the arcs at A (CAE) and C (ACE) pulse together. Row "∠CAE = ∠ACE".
- L4: tick marks on EA and EC (same mark), row "EA = EC", pill "isosceles!". No numbers.

### sol1-pyth, 6 lines
- L1: label DE as `t` (purple); EC label `16 − t`; EA label `16 − t` (on the slanted side). Numbers: 16.
- L2: triangle ADE highlighted, right-angle mark at D; legs `t`, `12`, hypotenuse `16 − t`. Numbers: 12, 16.
- L3: row `t² + 144 = (16 − t)²`. Numbers: 144, 16.
- L4: row `(16 − t)² = 256 − 32t + t²`. Numbers: 16, 256, 32.
- L5: row `t² + 144 = 256 − 32t + t²` with both t² struck through (both sides, `\cancel` on each), then rows
  `32t = 256 − 144` and `256 − 144 = 112` → `32t = 112` (separate rows, no chain). Numbers: 32, 256, 144, 112.
- L6: rows `t = 112/32 = 7/2` (`\dfrac`); figure label DE becomes `7/2`; row `EC = 16 − 7/2 = 25/2`; EC label becomes
  `25/2`. Numbers: 112, 32, 7/2, 16, 25/2.

### sol1-area, 3 lines
- L1: EC thick as "base"; a dashed vertical from A up to line DC (it is AD itself) labelled "height 12". Numbers: 12.
- L2: row `\dfrac12 × \dfrac{25}{2} × 12 =` with an empty slot. Numbers: 1/2, 25/2, 12.
- L3: `75` drops into the slot (strong motion beat), shaded triangle flashes green, the 75 chip (choice row slides back in)
  turns green with ✓. Chime at line end. Numbers: 75.

### sol2 (chapter "Solution 2: the diagonal as the base"), 7 lines
Fresh figure (same coordinates), ACE shaded, EA/EC tick marks kept.
- L1: dot M (460, 620) on AC, label "M", equal ticks on AM and MC. No numbers.
- L2: segment EM drawn, right-angle mark at M; label "height". No numbers.
- L3: rows `AC² = 144 + 256 = 400` (two rows if it runs long: `AC² = 144 + 256` then `= 400`), `AC = 20`, `MC = 10`;
  labels 20 on AC, 10 on MC. Numbers: 144, 256, 400, 20, 10.
- L4: triangle CME (green outline) and triangle CDA (purple outline) highlighted; right-angle marks at M and D; arc at C
  shared. Optional: a small copy of CME rotates to sit inside CDA, matching the angle at C. No numbers.
- L5: rows `DA/DC = 12/16 = 3/4`, `ME = 3/4 × 10 = 15/2`; label ME `15/2`. Numbers: 12, 16, 3/4, 10, 15/2.
- L6: row `1/2 × 20 × 15/2 = 75` (75 green). Numbers: 1/2, 20, 15/2, 75.
- L7: "When to use it" pill: "the diagonal is a whole number (here 20)". Numbers: 20.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, others dimmed. Mini figure on the left.
- L1 (96): triangle ACD shaded pale red (the whole half); card "96 = half the rectangle = triangle ACD". No product row
  (the voice says none). Numbers: 96.
- L2: corner ADE turns grey with "1 layer"; row `1/2 × 7/2 × 12 = 21`. Numbers: 1/2, 7/2, 12, 21.
- L3: row `96 − 21 = 75` (75 green), tag "a third way". Numbers: 96, 21, 75.
- L4 (84): rows `96 − 84 = 12` → "corner = 12 → DE = 2" in red, beside it "DE = 7/2" in green. Strike the "DE = 2" row.
  Numbers: 84, 12, 2, 7/2.
- L5 (72): EC relabelled `12?` in red next to B′C `12`; row `1/2 × 12 × 12 = 72` (trap product, red). Numbers: 72, 12.
- L6: triangle CB′E highlighted, right-angle mark at B′, EC thick = "longest side"; row "EC > 12"; strike the 72 row.
  Numbers: 12.
- L7 (48): E slides (dashed ghost) to the middle of DC, labels 8 | 8; row `1/2 × 8 × 12 = 48` (red); then the ghost
  vanishes and E returns, strike the 48 row. Numbers: 48, 1/2, 8, 12. (Don't show 25/2 again: not said here.)

### variant (chapter "Your turn: an eight by four rectangle"), 2 lines
Variant figure, also OFF-SCALE (drawn 400 × 250 px, i.e. 8:5, not 8:4; verify.py section 6), exact fold for that drawing:
- A (760, 800), B (1160, 800), C (1160, 550), D (760, 550), E (881.88, 550), B′ (935.28, 440.45).
- Labels "8" under AB, "4" right of BC, "not to scale" note.
- L1: rectangle + labels. Numbers: 8, 4. L2: the flap folds over, ACE shaded, "Area?". No other numbers.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Eight by four: the answer"), 5 lines
- L1: EA/EC ticks, DE = `t`, EA = `8 − t`. Numbers: 8.
- L2: rows `t² + 16 = (8 − t)²` and `(8 − t)² = 64 − 16t + t²`. Numbers: 16, 8, 64.
- L3: t² struck on both sides; rows `16t = 48`, `t = 3`, `EC = 8 − 3 = 5`; labels DE 3, EC 5. Numbers: 16, 48, 3, 8, 5.
- L4: base EC 5 thick, height AD 4 dashed; row `1/2 × 5 × 4 =` (empty slot). Numbers: 5, 4, 1/2.
- L5: `10` drops in, green badge, chime at line end. Numbers: 10.

### recap (chapter "Recap"), 3 lines
- L1: card "A fold copies an angle. + parallel sides → isosceles triangle" with a tiny Z-angle icon. No numbers.
- L2: card "Pythagoras → hidden length, then 1/2 × base × height". Numbers: 1/2 (said "one over two").
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy creasing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Two Layers Thick?"**. Figure: the off-scale folded rectangle big (labels 16, 12,
flap A–B′–C, overlap ACE shaded green with a "?" in it). Never 75, no choice row, no 7/2 or 25/2.

## Title options (title + thumb hook)
1. `Fold a 16×12 Rectangle: Overlap Area? | AMC 8 Geometry` (54) + "Two Layers Thick?"  ← picked
2. `Folded on Its Diagonal: Find the Shaded Area | AMC 8 Geometry` (61, too long) + "Where's the Overlap?"
3. `Fold Corner B Over: Area of Triangle ACE? | AMC 8 Geometry` (58) + "Double Layer?"
4. `16 by 12, Folded Corner to Corner: Overlap? | AMC 8 Geometry` (60) + "How Much Overlaps?"
5. `One Diagonal Fold: How Big Is the Overlap? | AMC 8 Geometry` (59) + "Two Layers Thick?"
Picked 1 over 5: it has the problem's numbers and the search words "fold", "rectangle", "overlap area" in the hook.
Query test: "AMC 8 folded rectangle problem", "rectangle folded along diagonal overlap area" → title + description line 1.
