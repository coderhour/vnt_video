# Build brief: 2026-12-21-one-cut-two-isosceles

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-845` (difficulty 5). Answer **108** (choice D,
index 3). Variant (no AB = AC, same cut, top angle 105°, find angle B) answer **35**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):**
- `2026-10-31-isosceles-angle-chase`: AB = AC with D on side AC, BD = BC, a given 24°; it uses tick marks + colored arcs
  + equation rows, and mentions the 36-72-72 triangle in its traps.
- `2026-12-21-four-equal-links` (this batch): a chain of equal segments, colored triangle fills (green/purple/amber), an
  x → 2x → 3x "ladder" of chips and a "test a choice" card.
So here: **no ladder chips, no green/purple/amber triangle fills, no "test a choice" card**. Our visual language is
**angle wedges built from x-slices**: every angle is drawn as a fan of equal purple "x-slices" (1 slice = x), so x, 2x
and 3x are literally one, two and three slices; Solution 2 lays all five slices into a 180° half-disc. Left triangle ABD
and right triangle ADC are told apart by an outline glow (left = teal `#0cc281` outline, right = violet `#7b61ff`
outline), not by fills.

Bank prompt (verbatim on the question card): "In triangle \(ABC\), \(AB = AC\). Point \(D\) is on side \(BC\) so that
\(AD = BD\) and \(CD = CA\). What is the measure of angle \(BAC\) in degrees?"
Choices (in this order): A 72, B 90, C 100, D 108, E 120.

Hook pattern: **trap-first** (assigned). The trap 72 is choice A, the answer 108 is choice D: not adjacent, so allowed.
Intro is one line, 14 words, no method, no size claim. Character: **Irene** (intro and traps L2 only).

## Figure (REDRAWN OFF-SCALE; the figure is rigid, so the true drawing would show 108° at the top)
Drawn with top angle 96° (nearest choice 100, not 108) and angle BAD 33°. `verify.py` §6 checks it: drawn angles
B = C = 42°, BAD = 33°, CAD = 63°, ADB = 105°, ADC = 75° (no near-right angle anywhere). The ticks are therefore NOT
honest (drawn BD/AD = 0.81, CD/CA = 0.92): that's expected; show the "not to scale" note from the question card on.
Do not use the bank SVG.

Full-size figure (intro, question, asked, try1), frame px:
- B (260, 760), C (1100, 760) (BC horizontal), A (680, 381.8), D (578.7, 760) on BC.
- Lines: triangle A–B–C plus the cut A–D. Stroke `#333333`, 5 px. Point labels Nunito 52 px outside the figure
  (A above, B left-below, C right-below, D below).
- Ticks: AB and AC one tick each; AD and BD two ticks each; CD and CA three ticks each. Problem: CA carries BOTH one
  tick (= AB) and three ticks (= CD). Draw CA's single tick and its triple tick at two separate spots along CA (single
  near A at 30% of the way from A, triple at 65%), 3.5 px, 26 px long, gap 9 px.
- "?" at the top angle (arc inside angle BAC, radius 70). No other angle marks before the pause.
In solution scenes scale the figure to 0.85 and move it left (B at x≈110) so equation rows fit on the right
(x ≥ 1150, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880).

Slice style (all solution scenes): an angle of value kx is drawn as k adjacent purple wedges (`#7b61ff`, 35% alpha,
radius 85, white 2 px separators), each wedge spanning (drawn angle)/k. A small KaTeX tag (≥ 48 px) next to the fan:
"x", "2x", "3x". Base angle C gets one slice too.

## Global rules
- Never show 108 as an answer, "3 × 36", a ✓ on choice D, or the slice half-disc before sol1-close L5. Never show 36 or
  "5x = 180" before sol1-close L1/L2 (180 = 5x on L1, x = 36 on L2).
- 72: only in the intro pill (red `#ef4343`, "Irene: 72°") until the traps. Never attach 72 to an angle of the figure
  before sol1-famous L1 (and the "2x" tag stays "2x" until then).
- Never show the variant answer 35 before variant-answer L3, and never show "3x = 105" before variant-answer L2.
  The variant and try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1) show no x, no slices, no angle values other than "?".
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s (angle tags stay on the figure once written).
- Equations: one per row; never chain two equalities with different values. Use `\dfrac` if a fraction is needed (none planned).
- Answer reveals (sol1-close L5, variant-answer L3): the answer is its own line; chime at the END of the line; the one
  strong motion beat goes there.
- Trap cards red `#ef4343`; the correct answer success `#21c45d`.
- Letter collision: points A–E vs choices A–E. When narration says "Choice A/B/C/D/E", highlight the CHIP, never the point.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the full-size figure with ticks and the "?" at A. On "seventy-two degrees" a red pill "Irene: 72°" pops in at
top-left; on "Not so fast!" the pill wobbles once. No angle highlighted. Numbers: 72.

### question, 5 lines
Figure shrinks left (scale 0.75); on L1 ("Hi, I'm Vantee.") the prompt card appears right AND the five choice chips
under it, so the full question + choice row is on screen by ~5–8 s. The "not to scale" note appears under the figure.
- L2: highlight "AB = AC"; the single ticks on AB and CA flash. Numbers: none (8 in "AMC 8-style" is fine).
- L3: highlight "D on BC", "AD = BD", "CD = CA"; D pulses, then the double ticks, then the triple ticks flash. Numbers: none.
- L4: highlight "angle BAC"; the "?" pulses. Numbers: none.
- L5: chips pulse one by one as read. Numbers: 72, 90, 100, 108, 120.

### asked, 3 lines
- L1: the cut A–D draws itself again from A down to D (thicker, teal), the two halves get the left/right outline glows. Numbers: none.
- L2: three small outline icons at right as each is named: ABC (single ticks), ABD (double ticks), ADC (triple ticks),
  each with a ✓ "2 equal sides". Numbers: none ("three" = the three icons).
- L3: goal box "Goal: ∠BAC" next to the "?"; "not to scale" note pulses. Numbers: none.

### try1 (pause, hold 5)
`<Countdown seconds={5}>`, figure + prompt + choices still visible, calm.

### sol1-name (chapter "Solution 1: one letter, x"), 2 lines
- L1: one purple slice at B with tag "x". Row `∠B = x`. Numbers: none.
- L2: the single ticks on AB, AC glow; one slice at C, tag "x". Row `∠C = x`. Numbers: none.

### sol1-abd, 3 lines
- L1: left triangle ABD outline glows teal; double ticks glow; one slice at A on the BAD side, tag "x". Row `∠BAD = x`.
- L2: angle ADC (at D, on the C side) gets an outline arc; the two "far" angles (B and BAD) flash; rule card
  "outside angle = the two far angles added". Numbers: 2 ("the two far angles").
- L3: the two x-slices (from B and from BAD) fly into angle ADC and become a 2-slice fan, tag "2x". Row `∠ADC = x + x = 2x`.
  Numbers: 2.

### sol1-adc, 2 lines
- L1: right triangle ADC outline glows violet; triple ticks glow; the 2-slice fan at D copies over to angle CAD
  (tag "2x"). Row `∠CAD = 2x`. Numbers: 2.
- L2: the three fans of triangle ADC (C: 1, D: 2, A: 2) pulse in turn; row `x + 2x + 2x = 5x`. Numbers: 2, 5.

### sol1-close, 5 lines
- L1: row `5x = 180°`. Numbers: 180, 5.
- L2: row `x = 36°`; tag at B becomes "x = 36°". Numbers: 5, 36.
- L3: at A, the 1-slice fan (BAD) and the 2-slice fan (CAD) glow together as one 3-slice fan; row `∠BAC = x + 2x = 3x`.
  Numbers: 2, 3.
- L4: row `3 × 36° = ` with an empty box. Numbers: 3, 36. (No 108 yet.)
- L5 (reveal): the box fills with big green `108°`; chip D turns green ✓; the "?" at A becomes "108°"; Irene's pill
  (still top-left) gets a red strike. Chime at line end. Numbers: 108. Keep on screen ≥ 2 s (hold 1.2).

### sol1-famous, 2 lines
- L1: triangle ADC lifts out to the right as a small copy with tags 36°, 72°, 72°; next to it a small regular
  five-point star (pentagram) with one tip triangle shaded the same, matching the copy. Numbers: 36, 72.
- L2: triangle ABD lifts out with tags 36°, 36°, 108°; next to it a small regular pentagon with one diagonal cutting off
  the matching corner triangle (shaded). Numbers: 36, 108.

### sol2 (chapter "Solution 2: five equal slices"), 5 lines
Fresh figure (scale 0.85, left), the slice fans already in place: B 1, C 1, A 3 (1 + 2 in two shades of purple).
- L1: the fans at B, C, A glow in turn as named. Numbers: 2 ("two x").
- L2: all five slices fly off the figure into a 180° half-disc at the right, filling it as five equal wedges; counter
  "1 + 1 + 3 = 5". Label "180°" on the half-disc. Numbers: 1, 3, 5, 180.
- L3: each wedge labelled "36°"; the three wedges that came from A glow and a brace says "3 × 36° = 108°". Numbers: 36, 108.
- L4: rule card "top = 3 × base"; under it one row `108° = 3 × 36°` ✓ (green; no other choice rows here, the
  100 check comes in the traps). Numbers: 3, 108 (36 already on screen from L3).
- L5: tip card "Count slices instead of solving equations". Numbers: none.

### traps (chapter "Common traps"), 8 lines
Full figure left (scale 0.8), trap cards right, one per line.
- L1: chip A (72) red; on the figure the CAD fan lights red, tag "72°"; card "72° = ∠CAD, only part of ∠A". Numbers: 72.
- L2: Irene's pill returns next to the card; the BAD fan (one slice) lights up with "+36°". Numbers: 36.
- L3: chip E (120) red; card "if ∠ADC = x (not 2x)". Numbers: 120, 2.
- L4: triangle ADC with three "x" tags; rows `3x = 180°`, `x = 60°`, `60° + 60° = 120°`. Numbers: 3 (three angles), 60, 120.
- L5: chip B (90) red; a mini inset triangle with AD drawn perpendicular to BC (right-angle box), card "if AD ⊥ BC". Numbers: 90.
- L6: inset tags 45° at B and at BAD, top "90°"; then CD and CA in the inset flash with a "CD < CA ✗" note. Numbers: 45, 90.
- L7: chip C (100) red; card `base = 40°`, `3 × 40° = 120° ≠ 100°`. Numbers: 100, 40, 3, 120.
- L8: tip card "Two equal sides → mark the two matching angles now." Numbers: 2.

### variant (chapter "Your turn: a new top angle"), 3 lines
A DIFFERENT, visibly scalene figure (no single ticks on AB/AC): B (260, 760), C (1100, 760), A (821.6, 461.4),
D (604.6, 760). Drawn B = 28°, C = 47° (off-scale: true B is 35), top labelled "105°". Double ticks on AD, BD, triple on CD, CA.
- L1: the cut and ticks flash. Numbers: none.
- L2: the "105°" arc at A appears; a small "AB ≠ AC (allowed)" note. Numbers: 105.
- L3: "?" at B. Card: "AD = BD, CD = CA, ∠BAC = 105°. ∠B = ?" No choices. Numbers: none.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "New top angle: the answer"), 4 lines
- L1: slice fans: B 1 ("x"), BAD 1 ("x"), CAD 2 ("2x"). Numbers: 2.
- L2: rows `∠BAC = 3x`, `3x = 105°`. Numbers: 3, 105.
- L3: big green `x = 35°`. Chime at end. Numbers: 35.
- L4: tags C "40°", CAD "70°", ADC "70°"; row `40° + 70° + 70° = 180°` ✓. Numbers: 40, 70.

### recap (chapter "Recap"), 3 lines
- L1: recap card "Give one unknown angle a letter. Let the equal sides copy it around." Figure small at left with the
  slice fans.
- L2: the outside-angle step replays (two slices merging into ADC), then the five-slice half-disc. Numbers: none.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Hunt for these triangles!" />`. Sign-off line text: "Draw a regular
  pentagon and its diagonals, and hunt for these two triangles. Take it easy!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook "Stuck at 72°?" at 96 px, "72°" in red `#ef4343`; the full figure big (all three tick
styles, big purple "?" at A). No answer, no choices, no captions.

## Title + thumb pairs (picked #1)
1. "No Angles Given, Only Equal Sides | AMC 8 Geometry" + "Stuck at 72°?"  ← picked
2. "One Cut, Two Isosceles Triangles: Top Angle? | AMC 8 Geometry" + "Find the Top"
3. "AD = BD and CD = CA: Find the Top Angle | AMC 8 Geometry" + "Stuck at 72°?"
4. "Think It's 72°? One Cut Splits This Triangle | AMC 8 Geometry" + "Only Equal Sides"
5. "Three Isosceles Triangles in One | AMC 8 Geometry" + "What's on Top?"
#1 beat #2: the "no angles given" puzzle is the hook (zero numbers yet an exact angle), and it leaves "isosceles" for the
description so the thumb + title don't repeat. Query test: "AMC 8 isosceles triangle angle problem", "find angle equal
sides triangle no angles given": isosceles/angle/equal sides/AMC 8 Geometry are in the title or description lines 1–3.
