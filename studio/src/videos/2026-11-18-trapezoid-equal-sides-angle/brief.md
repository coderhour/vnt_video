# Build brief: 2026-11-18-trapezoid-equal-sides-angle

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-037` (difficulty 5). Answer **60°, choice D**.
Variant (angle ACB = 120°) answer **40°** (never shown or said before `variant-answer` L5).
`narration.json` (50 lines) and `verify.py` are the contract. Don't change maths or meaning; reword only for TTS and list
every reworded line. `caption_digits` is on, and `captions` overrides the lines with segment names (AB, DC, ...) and degrees.
Keep them (if you reword a line, re-key its override).
Line numbers are 1-based within each scene. Coordinates: px on the 1920×1080 frame, y down. Stage above y ≈ 860.
Hook pattern: **trap-first** (30° is the first angle you find, and it's y, not x).
TTS says "A B", "angle C A B"; on screen always `AB`, `\angle CAB` (KaTeX). "y" and "x" are plain italic letters.

Choices (letters fixed): **A 30, B 45, C 54, D 60, E 72** (show as 30°, 45°, 54°, 60°, 72°).
Question card text: "In trapezoid ABCD, AB ∥ DC, AD = DC = CB, and AC ⊥ CB. What is the value of x?" plus a small
"Figure not drawn to scale" note under the figure (≥ 32 px, grey).

## Two figures (build both from one helper: `trap(A, s, baseDeg)`; legs lean inward, symmetric)
Bank SVG: A bottom-left, B bottom-right, D top-left, C top-right, diagonal A→C, one tick on each of AD, DC, CB, a right-angle
mark at C between CA and CB, arc "x°" at B (inside angle ABC). Labels at ≥ 48 px. Left stage; equations on a right panel
x ≈ 1020–1860.

**OFF-SCALE figure (intro → try1, and the trap card for E; also the Thumb).** Three equal sides of 380 px, base angle 72°
(so measuring it gives 72, which is trap E's story):
- A = (160, 780), B = (774.9, 780), C = (657.4, 418.6), D = (277.4, 418.6).
- Right-angle mark at C: a small box with arms along CA and CB (it will look slightly skewed; that's the "not to scale").
- Do NOT draw it at the true 60° before the pause: a to-scale figure lets the viewer measure the answer.
- Keep the base angle at EXACTLY 72°: trap E (traps L5) says "seventy-two is what you'd get if you measured our first picture".
  Any other off-scale angle makes that line false.

**TRUE figure (from sol1-name L1 on).** Three equal sides of 380 px, base angle 60°:
- A = (160, 780), B = (920, 780), C = (730, 450.9), D = (350, 450.9). AB = 760 = two sides. Midpoint M = (540, 780).
- Crossfade/morph the off-scale figure into this one on sol1-name L1 ("Here's the true shape"). The morph keeps A fixed and
  the three sides equal (interpolate the base angle 72° → 60°); no angle values shown during the morph.
- Angle CAB = y at A between AB and AC (arc r ≈ 90). Angle DAC = y at A between AC and AD (second arc, r ≈ 70).
  Angle DCA = y at C between CD and CA. Angle ACB = 90 (right-angle box, true square now).

Colors: y arcs primary green `#0cc281` with label "y"; x / "2y" in secondary violet `#7b61ff`; traps red `#ef4343`;
correct answer success `#21c45d`. Ticks on AD, DC, CB amber.

## Global rules
- No "60°" anywhere (figure label, choice highlight, Thumb) before sol1-sum L3. The answer chip **60° · Choice D** on sol1-sum L3
  with the chime at line END (the strong motion beat). Only then may the angle at B read "60°".
- Variant: no "40°" / variant chip before variant-answer L5.
- Shown == said: every number listed per line below must be on screen on that line, and no other numbers.

## intro (1 line) - chapter "The question"
- L1: OFF-SCALE figure from frame 0, with "x°" at B. A red "x = 30°?" sticker pops next to the x arc AT B on "Thirty degrees",
  then the "=" turns into a red "≠" on "isn't x". Shown: 30°. NEVER put 30° at A (inside angle CAB): with the right angle at C
  that gives x = 180 − 90 − 30 before the pause. Question card already sliding in at the end.

## question (6 lines)
- Full question card (right panel) up by the end of intro / start of L1 (~5 s).
- L1: highlight AB and DC (both glow violet, "∥" chip). L2: tick marks on AD, DC, CB pulse amber. L3: diagonal AC + right-angle
  mark at C pulse. L4: x arc at B pulses; "Figure not drawn to scale" note glows. L5: choices row 30°, 45°, 54°, 60°, 72°
  (letters A–E), no highlight. L6 (name line): nothing new.

## asked (2 lines)
- L1: three fact chips on the right: "AB ∥ DC", "AD = DC = CB", "AC ⊥ CB (90°)". Shown: 90°.
- L2: goal chip "Find x = ∠ABC", the x arc at B pulses.

## try1 (pause, hold 5): `<Countdown seconds={5}>`, OFF-SCALE figure + question card still visible.

## sol1-name - chapter "Solution 1: name one angle"
- L1: morph to the TRUE figure (see above). Strategy chip "Name one angle".
- L2: green arc + "y" at A for angle CAB (between AB and AC).
- L3: draw the Z: highlight DC (top), the diagonal CA, and AB (bottom) as one bold green Z path D→C→A→B.
- L4: green arc + "y" at C for angle DCA (inside the Z's top corner). Row: `\angle DCA = \angle CAB = y`.

## sol1-iso
- L1: shade triangle ADC light green; ticks on DA and DC pulse. Label "isosceles".
- L2: green arc + "y" at A for angle DAC (between AD and AC). Row `\angle DAC = y`.
- L3: the two y arcs at A merge into one violet arc labelled "2y" (angle DAB). Row `\angle DAB = 2y`. Shown: 2y.
- L4: dashed vertical mirror line x = 540 through the middle (from y ≈ 420 to 800); ticks on AD and CB pulse.
- L5: the "2y" arc at A reflects across the mirror to B (replacing "x°" with "x = 2y"). Row `x = 2y`.

## sol1-sum
- L1: shade triangle ABC; equation row `y + 90° + 2y = 180°`. Shown: 90, 180.
- L2: row `3y = 90°` (in-between row: `3y = 180° − 90°` first, then `= 90°`), then `y = 30°`. Shown: 90, 30.
- L3: row `x = 2y = 60°`; red-ish "30° = y, not x" note on "But thirty is y"; answer chip **60° · Choice D** (chime at line
  end); choice D lights green. Arc at B now reads "60°", arc at A "30°" each half.
- L4: check row `30° + 90° + 60° = 180° ✓`.

## sol2 - chapter "Solution 2: three triangles"
- Use the TRUE figure split by M = (540, 780): triangles AMD, MCD, MBC (draw MD and MC). Build them one at a time
  (slide in from the left, amber outlines), each corner marked "60°".
- L1: three equilateral triangles appear; "60°" in a corner of each (shown: 60).
- L2: highlight DC, AD, CB (one triangle side each; ticks).
- L3: highlight AM and MB together as AB (two sides), "∥" chip on DC/AB.
- L4: at C, two 60° arcs (from MCD and MBC) merge into "120°". Row `\angle DCB = 60° + 60° = 120°`.
- L5: at D, the same: "120°". Shade triangle ADC (keep diagonal AC drawn); ticks on DA, DC. Row `\angle ADC = 60° + 60° = 120°`.
- L6: row `180° − 120° = 60°`, then `60° ÷ 2 = 30°`; arcs "30°" at A (angle DAC) and at C (angle DCA).

## sol2-check
- L1: row `\angle ACB = 120° − 30° = 90°` and the right-angle box at C turns green ✓.
- L2: small side animation (inset or ghosts): the same three equal sides with the base angle stepping 60° → 66° → 72° ("steeper",
  readout "∠ACB smaller") and 60° → 54° → 48° ("flatter", "∠ACB bigger"). Show only the words "smaller" / "bigger", no
  angle numbers (none are said). Step between shapes, then return to 60°.
- L3: arc at B "60°" pulses green.
- L4: tip chip "Equal sides → a shape you know?".

## traps - chapter "Common traps"
One red card per choice, figure small on the left (TRUE figure for A–C, OFF-SCALE for E).
- L1: card A "30° = y (half of corner A)", the y arc at A in red, "stopped early". Shown: 30.
- L2: card B: row `x = y ?` (red).
- L3: row `y + 90° + y = 180° → x = y = 45°` (red, labelled "if x = y"); then a red ✗ on the premise `x = y ?` (it is false:
  x is 2y). Don't strike half a row. Shown: 90, 180, 45.
- L4: card C: `x = 54° → y = 27°`, `27° + 90° + 54° = 171° ≠ 180°` (red ✗). Shown: 54, 27, 90, 171.
- L5: card E: the OFF-SCALE figure with a protractor icon at B reading "72°" and "not to scale!" sticker. Shown: 72.
- L6: `x = 72° → y = 36°`, `36° + 90° + 72° = 198° ≠ 180°` (red ✗). Shown: 36, 90, 72, 198.

## variant - chapter "Your turn: a wider angle"
- L1: new card: "Same trapezoid, AD = DC = CB, AB ∥ DC, but ∠ACB = 120°. Find x." Figure drawn OFF-SCALE: three equal sides
  of 380 px at base angle 55° (A = (160, 780), D = (378.0, 468.7), C = (758.0, 468.7), B = (976.0, 780)); obtuse-angle arc at C
  labelled "120°", "x°" at B, "not to scale" note. Shown: 120.
## try2 (pause, hold 5): `<Countdown seconds={5}>`, variant card visible.

## variant-answer - chapter "Wider angle: the answer"
Morph the variant figure to its true shape: base angle 40°, sides 380 px: A = (160, 780), D = (451.1, 535.7),
C = (831.1, 535.7), B = (1122.2, 780). Put the equation rows in the upper right (x ≈ 1200–1860, y ≈ 150–450) so they clear
the figure (B reaches x ≈ 1122 at y = 780).
- L1: green arc "y" at A (CAB), Z path, y at C, y at A (DAC), merge to "2y" at A.
- L2: mirror line, "2y" reflects to B: row `x = 2y`.
- L3: row `y + 120° + 2y = 180°`. Shown: 120, 180.
- L4: row `3y = 180° − 120° = 60°`, then `y = 20°`. Shown: 120, 60, 20.
- L5: row `x = 2y = 40°`, answer chip **40°** (chime at line end); arc at B reads "40°".

## recap - chapter "Recap"
- L1: card "Name one angle → parallel lines + equal sides copy it" with the true figure and its three green y arcs.
- L2: `y + 90° + 2y = 180°` row from Solution 1 (shown: 90, 180).
- L3: "Found y? Is y what they asked?" with "y ≠ x" sticker.
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Go chase some angles!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"30°? That's Not x!"** with "30°" in red. Figure: the OFF-SCALE figure, big, with the
three ticks, diagonal, right-angle box and "x°" at B. The red "30°?" sits in the hook text only, never on the figure at A
(30° at A plus the right angle gives the answer away). Never 60°, no choices, no captions.

## meta.json (write as-is; chapters from tts.py appended to the description)
- title: `30° Shows Up First, But It's Not x | AMC 8 Geometry Angles`
- description:
```
Trapezoid ABCD has three equal sides and a right angle at C. Can you find angle x?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on angles in a trapezoid, solved by angle chasing with parallel lines and isosceles triangles, plus a picture check. (Level 5 of 5)
Name one angle, let the parallel sides and equal sides copy it, then finish with a triangle's angle sum.
Then try a variant on your own.

<chapters>
```
- pinned_comment: `In trapezoid ABCD, AB ∥ DC, AD = DC = CB, and AC ⊥ CB. What is angle x at corner B? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_geometry_template:c1-037`, created `2026-11-18`, posts `[]`.
