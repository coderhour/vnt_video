# Build brief: 2026-12-21-four-equal-links

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-088` (difficulty 5). Answer **20** (choice B,
index 1). Variant (same chain, angle ACB = 116°) answer **16**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-11-18-rays-18-zigzag` uses the SAME figure (four equal sticks from a
vertex: O,A,B,C,D there = B,E,D,C,A here) but asks the forward question (wedge given). `2026-11-29-wedge-equal-sticks`
also uses that figure. So: never draw two long rays / a "wedge" / "sticks", never say zigzag/wedge/steeper. Our picture is
a closed triangle ABC with two inner segments CD and DE; the visual language is **colored triangles** (one fill per
small triangle) and an **x-ladder** (x, 2x, 3x), not rays.

Bank prompt (verbatim on the question card): "In triangle \(ABC\), point \(D\) is on \(AB\) and \(E\) is on \(BC\), with
\(AC = CD = DE = EB\). If \(\angle ACB = 100^\circ\), what is \(\angle ABC\) in degrees?"
Choices (in this order): A 15, B 20, C 25, D 30, E 40.

Hook pattern: **trap-first** (assigned). The bank's trap 40 is not adjacent to the answer 20 in the choice row, so it is
allowed. Intro is one line, 14 words, names no method and makes no size claim. Character: **Ike** (only in the intro).

## Figure (REDRAWN, the bank SVG is exactly to scale: angle B measured 20.0° there)
Drawn as the true equal-segment chain for **x = 17°** (so the four segments really are equal and the ticks are honest),
which makes the drawn angle B ≈ 17° (nearest choice 15, not 20) and the drawn angle C ≈ 112° (labelled 100°, not a
ruler). `verify.py` §5 checks this, plus no near-right angle (drawn ACD = 78°, not 90°). Do not use the bank SVG coordinates.

Full-size figure (intro, question, asked, try1, traps), frame px:
- B (160, 700), E (481.5, 700), C (1014.6, 700) — BC horizontal
- D (748.0, 520.2) on AB, A (1135.0, 401.9)
- Lines: triangle A–B–C, plus C–D and D–E. Stroke `#333333`, 5 px. Point labels Nunito 52 px, outside the figure
  (A above-right, B left-below, C right-below, D above-left of D, E below).
- One tick mark on each of EB, DE, CD, CA (same single tick = all equal), 3.5 px, 26 px long.
- Angle C: an arc inside angle ACB (between rays C→A and C→B) labelled "100°" (≥ 48 px), placed below-left of C's
  interior so it doesn't hit D–C. Angle B: an arc labelled "?" before the solution, "x" from sol1-name L1.
- A small "not to scale" note under the figure from asked L2 on.
In solution scenes, scale the figure to ~0.85 and move it left (B at x≈110) so equation rows fit on the right
(x ≥ 1150, rows ≥ 56 px KaTeX, longest row ends before x ≈ 1880).

Triangle fills (Solution 1 + 2): BED = pale green `#0cc281` 18% alpha, DEC = pale purple `#7b61ff` 18%, ACD = pale amber
18%. Angle values written ON the figure as found (small KaTeX tags inside each angle, ≥ 48 px): x, 2x, 3x in purple
`#7b61ff` (the unknown's color).

## Global rules
- Never show 20 (as an answer), a ✓ on choice B, "4x = 80", or "equilateral" before sol1-close L4. The trap 40 is said in the
  intro: show "40°" only in the intro hook pill (red `#ef4343`, struck through only AFTER sol1-close, never before), never
  attached to any angle of the figure before traps L1.
- Never show the variant's answer 16 or "64" before variant-answer L2/L3 (64 on L2, 16 on L3). The variant and try2
  cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1) show no x, no 2x/3x, no angle values other than 100° and "?".
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s (keep angle tags on the figure once written).
- Equations: one per row; never chain two equalities with different values. Use `\dfrac` if any fraction (none planned).
- Answer reveals (sol1-close L4, variant-answer L3): the answer is its own line; chime at the END of the line; strong
  motion beat only there.
- Trap cards red `#ef4343`; the correct answer success `#21c45d`.
- Letter collision: points A–E and choices A–E share letters. The choice row shows "A 15 … E 40" as chips; when narration
  says "Choice B" etc., highlight the chip, not the point.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the full-size figure (ticks, 100° arc, "?" at B). A red pill "Ike: 40°" pops in on "forty degrees", then a
small magnifier/glint sweeps across the figure on "hiding here" (no angle highlighted). Numbers: 40.

### question, 5 lines
Figure shrinks to the left (scale 0.75); the prompt card appears on the right on L1 ("Hi, I'm Vantee.") and the five
choice chips under it at the same time, so the full question + choice row is on screen by ~5–8 s.
- L2: highlight "D is on AB", "E is on BC"; points D and E pulse. Numbers: none (8 in "AMC 8-style" is fine as text).
- L3: highlight "AC = CD = DE = EB"; the four ticks flash in order AC, CD, DE, EB. Numbers: none.
- L4: highlight "∠ACB = 100°" and the 100° arc; "?" at B pulses. Numbers: 100.
- L5: choice chips pulse one by one as read. Numbers: 15, 20, 25, 30, 40.

### asked, 2 lines
- L1: a dot travels B → E → D → C → A along the four equal segments as each letter is said, lighting each segment
  (`#0cc281`). Numbers: none.
- L2: the "?" at B gets a goal box "Goal: ∠B"; "not to scale" note. Numbers: none.

### try1 (pause, hold 5)
`<Countdown seconds={5}>`, figure + prompt + choices still visible, calm.

### sol1-name (chapter "Solution 1: name the angle"), 2 lines
- L1: "?" at B morphs into purple "x". Numbers: none.
- L2: a rule card at the right: "Two equal sides → the angles across from them are equal". Tiny demo: a small isosceles
  triangle icon with both base angles marked by matching arcs. Numbers: none.

### sol1-bed, 3 lines
- L1: fill triangle BED green; highlight EB and ED ticks; angle EDB gets tag "x". Row `∠EDB = x`.
- L2: angle BED gets tag "180° − 2x". Row `∠BED = 180° − 2x`. Numbers: 180, 2.
- L3: highlight the straight line B–E–C (a 180° half-disc at E); angle DEC gets tag "2x". Row `∠DEC = 2x`. Numbers: 2.

### sol1-dec, 2 lines
- L1: fill triangle DEC purple; highlight DE and DC ticks; angle DCE gets tag "2x". Row `∠DCE = 2x`. Numbers: 2.
- L2: angle EDC gets tag "180° − 4x". Row `∠EDC = 180° − 4x`. Numbers: 180, 4.

### sol1-adc, 5 lines
- L1: zoom on D; highlight straight line A–D–B with a 180° half-disc at D, its three angles (ADC, EDC, EDB) shaded.
  Numbers: 180.
- L2: row `∠ADC + (180° − 4x) + x = 180°`. Numbers: 180, 4.
- L3: row `∠ADC = 3x`; tag "3x" on angle ADC. Numbers: 3.
- L4: fill triangle ACD amber; highlight CA and CD ticks; angle at A gets tag "3x". Row `∠A = 3x`. Numbers: 3.
- L5: the x-ladder: three stacked chips at the right `x → 2x → 3x`, each glowing in turn with its matching angle pair on
  the figure (EDB/B, DEC/DCE, ADC/A). Numbers: 2, 3.

### sol1-close, 4 lines
- L1: outline the big triangle ABC (thick), its three angle tags 3x (A), x (B), 100° (C) glow. Numbers: 180.
- L2: row `3x + x + 100° = 180°`. Numbers: 3, 100, 180.
- L3: row `4x = 80°` (the 4x and 80 slide down from the row above). Numbers: 4, 80.
- L4 (reveal): big `x = 20°` in green; chip B (20) turns green ✓; the Ike "40°" pill (if still parked at top-left) gets a
  red strike. Chime at line end. Numbers: 20. Keep `x = 20°` on screen ≥ 2 s (hold 1.2).

### sol2 (chapter "Solution 2: test a choice"), 7 lines
Fresh figure (scale 0.85, left), no tags. Right side: a "Test: ∠B = 20°" card.
- L1: card title "Pick a choice → build forward → check ∠C". Numbers: none.
- L2: tags appear one per spoken number: B and EDB "20°", DEC and DCE "40°", ADC and A "60°". Numbers: 20, 40, 60.
- L3: angle ACD gets the tag "60°" and the row `∠ACD = 60°` (no 180 row: 180 isn't said here). Numbers: 60.
- L4 (aha): triangle ACD fills amber and its three 60° tags pulse; label "equilateral!" Numbers: 60 (three sixties).
  Note: the drawn ACD is not equilateral (figure is to the x = 17 chain); that's fine, the "not to scale" note stays.
- L5: row `∠C = 60° + 40° = 100°` with a green ✓ next to the 100° arc. Numbers: 60, 40, 100.
- L6: row `∠C = 180° − 4 × ∠B` (general rule, purple). Numbers: 180, 4.
- L7: tip card "Pick this when checking a choice is quicker than solving." Numbers: none.

### traps (chapter "Common traps"), 6 lines
Full figure left (scale 0.8), trap cards right, one per line, red.
- L1: chip E (40) red; on the figure, angle DCE lights up red with "40°" and angle B with "20°" in green; card
  "40° = ∠DCE = 2x, not ∠B". Numbers: 40, 2.
- L2: chip C (25) red; card `4x = 100° → x = 25°` with the 100 crossed and "should be 80" next to it. Numbers: 4, 100,
  25, 80.
- L3: card `∠C = 180° − 100° = 80°` with "≠ 100°". Numbers: 25, 180, 100, 80.
- L4: chip A (15) red; card `∠C = 180° − 60° = 120°` "too big". Numbers: 15, 180, 60, 120.
- L5: chip D (30) red; card `∠ADC = 90°`; a mini-animation of triangle ACD squashing flat as A slides onto D (small
  inset copy of the figure, not the main one). Numbers: 30, 90.
- L6: habit card "Write each angle on the picture as you find it." Numbers: none.

### variant (chapter "Your turn: a new angle C"), 2 lines
Same figure shape (fresh, no tags), the 100° label replaced by "116°", "?" at B. Card: "AC = CD = DE = EB,
∠ACB = 116°. ∠ABC = ?" No choices. Numbers: 116.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "New angle C: the answer"), 3 lines
- L1: tags x (B), 3x (A) on the figure; row `x + 3x + 116° = 180°`. Numbers: 3, 116, 180.
- L2: row `4x = 64°`. Numbers: 4, 64.
- L3: big `x = 16°` green. Chime at end. Numbers: 16.

### recap (chapter "Recap"), 3 lines
- L1: recap card "Name the unknown angle. Pass it along each triangle with two equal sides." Figure small at left with
  the three colored triangles.
- L2: the x-ladder chips `x, 2x, 3x`, then a loop arrow around triangle ABC labelled "angle sum". Numbers: 2, 3.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Label as you chase!" />`. Sign-off line text: "Label as you chase,
  and I'll catch you on the next puzzle!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook "What's at B?" at 96 px; the figure big (ticks, 100° arc, a big purple "?" at B). No answer,
no 40, no choices, no captions.

## Title + thumb pairs (picked #1)
1. "Four Equal Segments and a 100° Angle | AMC 8 Geometry" + "What's at B?"  ← picked
2. "Think Angle B Is 40°? Look Again | AMC 8 Geometry" + "Ike Says 40°"
3. "One 100° Angle, Four Equal Segments: Find B | AMC 8 Geometry" + "Chain to B"
4. "Four Equal Links From B to A | AMC 8 Geometry" + "Only 100° Given"
5. "A 100° Corner and a Chain of Equal Sides | AMC 8 Geometry" + "Find Angle B"
#1 beat #2: it carries the problem's own numbers (four, 100°) as search words, and doesn't rule out a choice in packaging.
Query test: "AMC 8 angle problem equal segments", "isosceles triangle angle chasing 100 degrees" — key words (equal
segments, 100°, triangle angles, isosceles, AMC 8 Geometry) are in the title or description lines 1–4.
