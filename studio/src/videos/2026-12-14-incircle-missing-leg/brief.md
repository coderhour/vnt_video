# Build brief: 2026-12-14-incircle-missing-leg

AMC 8-style explainer, app-first, question `amc_practice_amc8_geometry_template:c1-813` (difficulty 5). Answer **15**
(fourth choice, index 3). Variant (BC = 7, radius 3) answer **24**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-29-inner-circle-knows`** uses the SAME 8-15-17 triangle with radius 3 (different question: legs sum
23 → outer diameter; its routes were "inscribed angle + equal pieces" and "test the choices with 4 triangle copies"). Keep
visuals different: no 4-copies square, no outer circle; our aha visuals are the **square border** (sol1) and the **three
slices from the center** (sol2). Same topic also as `2026-12-01-circle-splits-hypotenuse` (guess-and-check r) and this
batch's `2026-12-14-half-circle-on-leg`. Don't reuse their layouts.

Bank prompt (verbatim on the question card): "Right triangle \(ABC\) has a right angle at \(C\) and \(BC = 8\). The circle
inside the triangle that touches all three sides has radius \(3\). What is \(AC\)?"
Choices (in this order): 11, 12, 13, 15, 17. The bank has no figure: draw it (below).

Hook pattern: **trap-first** with 12 (the bank's "forgot the radius" trap; it is two slots from the answer, 13 sits between).
The hook says only that 12 is wrong, never why (no "short", "forgot", "piece"). Noa appears only in the hook, the traps L1
and the Thumb; no drawing of her needed (a small name pill "Noa: 12" is fine).

## LETTER COLLISION (most important rule)
Corners are A, B, C; choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Choice row: five value chips **without letters** (no A–E labels anywhere). Reveal and traps highlight chips by value.
- Corner letters A, B, C are labels on the figure only; segment names AC, AB, BC as KaTeX `AC` etc.

## Global rules
- Full question card AND the choice row on screen by ~8 s (question L4 at the latest; the card can come in on L1).
- Never show 15 (as AC, on a chip ✓, in a row), 17 as AB, 12 or 5 as tangent pieces, "AB = AC + 2", the corner square,
  touch-point marks or radii to touch points before sol1. 15 first appears on sol1-border L6 (after "AC is…").
  In sol1-border L5 show `4 × AC = 60` and `÷ 4`, NOT the result.
- Never show the variant's 24, its "AB = AC + 1", or the pieces 4/3 before variant-answer. Variant and try2 cards show
  only the variant question (no choices).
- Shown == said: numbers on screen per line = numbers spoken in that line (listed below).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Fractions `\dfrac{3}{2}` (never `\tfrac`). No chained false equations: one
  equality per row unless every part is true.
- Answer reveals (sol1-border L6, variant-answer L4): chime at the END of the line, the one strong motion beat.
- Traps in error red `#ef4343`, correct in success `#21c45d`. Brand primary `#0cc281` for the circle, secondary
  `#7b61ff` for the unknown x pieces.

## Figures
**Pre-pause figure (intro → try1, and the variant card) is OFF-scale on purpose** (true triangle 8 : 15 would let a kid
measure AC). Drawn legs ratio AC/BC = 1.2 with the circle truly tangent to the DRAWN triangle (verify.py §6: AC estimated
with BC=8 as ruler ≈ 9.6, with r=3 ≈ 11.3, with BC+r ≈ 10.0; none nearest 15; hypotenuse not nearest 17):
- C = (300, 780) (square-corner mark), B = (700, 780), A = (300, 300). AB is the slanted side.
- Incircle center (427.6, 652.4), radius 127.6 px, stroke `#0cc281`, pale fill.
- Labels: "8" under BC; a radius from the center going up-right at ~30° (NOT to a touch point) labelled "3"; "?" beside AC
  (left of the leg, purple). No touch-point dots.
- Variant card: the same drawing with "7" under BC and "3" on the radius (off-scale: AC est ≈ 8.4 / 11.3, far from 24).

**Post-pause figure (sol1, sol2, traps) TO SCALE, 30 px per unit** (left half of stage; equations on the right, x ≥ 760):
- C = (300, 820), B = (540, 820), A = (300, 370). Center O = (390, 730), r = 90.
- Touch points: on BC T_B = (390, 820); on AC T_A = (300, 730); on AB T_H = (469.4, 687.6).
- Variant-answer figure to scale 18 px per unit: C = (300, 820), B = (426, 820), A = (300, 388), center (354, 766), r = 54.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the off-scale figure, big, centered-left. A pill "Noa: 12" fades in, with a red "?" / wobble on "it's wrong" (no
strike-through, no explanation). Numbers: 12.

### question, 4 lines
Figure shifts left (scale ~0.8); prompt card on the right comes in on L1 ("Hi, I'm Vantee.").
- L2: highlight "right angle at C" (square mark on C pulses) and "BC = 8" (the 8 label pulses). Numbers: 8.
- L3: highlight "touches all three sides" and "radius 3" (circle glows, the "3" pulses). Numbers: 3.
- L4: highlight "What is AC?" (the "?" on AC pulses); the five value chips slide in one per value: 11, 12, 13, 15, 17.

### asked, 2 lines
"What we know" panel (right): L1 rows `BC = 8`, `r = 3`, goal `AC = ?` (AC leg glows purple). Numbers: 8, 3.
L2: the hypotenuse AB glows; row `AB = ?`. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the figure + prompt + chips visible, calm.

### sol1-square (chapter "Solution 1: equal pieces"), 3 lines
Switch to the to-scale figure (a smooth morph is fine: same corner labels, the circle stays tangent through the morph or
cross-fade).
- L1: three touch-point dots pop in one by one (T_B, T_A, T_H). No numbers.
- L2: radii O→T_A and O→T_B drawn, each with a small right-angle mark at the touch point. No numbers.
- L3: the square C–T_B–O–T_A fills pale green; its four sides get "3"; then the two pieces from C (C→T_B and C→T_A)
  highlight, each labelled 3. Numbers: 3.

### sol1-pieces, 5 lines
- L1: rule card "From one corner, the two pieces to the circle are equal" (text, no numbers). Demo at C (the two 3s blink).
- L2: B→T_B piece highlighted; row `8 − 3 = 5`; then B→T_H gets a matching tick mark and label 5. Numbers: 8, 3, 5.
- L3: A→T_A and A→T_H in purple, each labelled `x`. No numbers.
- L4: rows `AC = x + 3` and `AB = x + 5` (brackets along the two sides). Numbers: 3, 5.
- L5: row `AB = AC + 2` boxed (small motion beat, the "aha"). Numbers: 2.

### sol1-border, 6 lines
Figure shrinks to the top-left corner; the square picture takes the stage.
- L1: row `AC² + 8² = AB²`. Numbers: 8.
- L2: a square labelled "AC" (side ~300 px, pale purple); it grows by a band of ~40 px on the right and on top into a
  bigger square labelled "AC + 2". Numbers: 2.
- L3: the band splits into two strips (each labelled `AC × 2`) and a small corner square (`2 × 2`), each a different tint.
  Numbers: 2.
- L4: rows `border = 4 × AC + 4` and `border = 8² = 64`. Numbers: 4, 8, 64.
- L5: rows `4 × AC = 60`, then `÷ 4` tag. **No result.** Numbers: 4, 60.
- L6: big `AC = 15`; the 15 chip turns green ✓ (chime at line end). Numbers: 15.

### sol1-check, 2 lines
Back to the full to-scale figure, labels filled in: x pieces become 12, AC = 15, AB = 17.
- L1: rows `x = 12`, `AB = 15 + 2 = 17`. Numbers: 12, 15, 2, 17.
- L2: row `64 + 225 = 289`, then `289 = 17²` ✓ (two rows, not chained). Numbers: 64, 225, 289, 17.

### sol2 (chapter "Solution 2: area two ways"), 7 lines
To-scale figure left, label AC as "AC" again (unknown in this solution's logic).
- L1: title pill "Area, two ways". No numbers.
- L2: triangle fills pale; row `Area = \dfrac{1}{2} × 8 × AC = 4 × AC`. Numbers: 8, 4 (the 1/2 is "half").
- L3: segments O→A, O→B, O→C drawn; three slices in three tints. Numbers: 3.
- L4: in each slice, the radius to its side (O→T_A, O→T_B, O→T_H) shown as the height with "3"; row
  `Area = \dfrac{3}{2} × perimeter`. Numbers: 3, 2.
- L5: rows `perimeter = 8 + AC + (AC + 2) = 2AC + 10` and `\dfrac{3}{2} × (2AC + 10) = 3AC + 15`. Numbers: 8, 2, 10, 3, 15.
- L6: rows `4AC = 3AC + 15`, then `AC = 15` green. Numbers: 4, 3, 15.
- L7: "When to use it" pill: "Know the inside radius? Area = r × half the perimeter". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong value (chip value as the header), to-scale figure small on the left.
- L1–L2 (12): A's purple piece glows, label 12 ("Noa: 12" pill). L2: the 3 piece from C joins it: row `12 + 3 = 15`
  (green). Numbers L1: 12. L2: 3, 12, 15.
- L3 (17): hypotenuse AB glows red with 17; AC glows green. Numbers: 17.
- L4–L5 (13): pieces 5 and 12 glow; a ghost "5-12-13" triangle card appears red. L5: rows `AC = 13 → AB = 15`,
  `64 + 169 = 233`, `15² = 225`, a red "≠" between 233 and 225 (strike the 13 chip, not a true equation). Numbers L4: 13,
  5, 12. L5: 13, 15, 64, 169, 233, 225.
- L6–L7 (11): row `8 + 3 = 11` (true sum; red tag "not a side"). L7: rows `AC = 11 → AB = 13`, `64 + 121 = 185`,
  `13² = 169`, red "≠". Numbers L6: 11, 8, 3. L7: 13, 64, 121, 185, 169.

### variant (chapter "Your turn: a shorter leg"), 2 lines
Off-scale variant figure (see Figures) + a card "Right triangle ABC, right angle at C, BC = 7, radius 3. AC = ?".
L1 numbers: 7. L2 numbers: 3. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A shorter leg: the answer"), 4 lines
To-scale variant figure (18 px/unit).
- L1: corner square at C with pieces 3; row `7 − 3 = 4` (B's pieces); boxed `AB = AC + 1`. Numbers: 3, 7, 4, 1.
- L2: square on AC grows by a thin band of 1: two strips `AC × 1` and a `1 × 1` corner. Numbers: 2, 1.
- L3: rows `2 × AC + 1 = 49` and `7² = 49`; then `2 × AC = 48`, `÷ 2` tag. No result.
  Numbers: 2, 1, 7, 49, 48.
- L4: big `AC = 24` green badge (chime at line end). Numbers: 24.

### recap (chapter "Recap"), 3 lines
- L1: card "From any corner, the two pieces to the inside circle are equal" with the to-scale figure, tick marks on the
  three equal pairs. No numbers.
- L2: card "Name the unknown piece → write each side → Pythagoras". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy puzzling!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"12 Is a Trap"** (12 in red `#ef4343`). Figure: the OFF-scale pre-pause triangle,
big, circle in green, labels "8", "3" on the radius, a big purple "?" on AC. Never 15 or 17, no choice row, no touch points.

## Title + thumb options (picked #1)
1. `Radius 3 Circle, Leg 8: Find the Other Leg | AMC 8 Geometry` (59) + "12 Is a Trap"  ← picked
2. `Incircle Radius 3, Leg 8: The Other Leg? | AMC 8 Geometry` (57) + "Noa's 12?"
3. `One Leg and a Circle: Find AC | AMC 8 Geometry` (46) + "Not 12!"
4. `Leg 8, Inner Radius 3: How Long Is AC? | AMC 8 Geometry` (55) + "Where's the Slip?"
5. `Circle in a Right Triangle: Missing Leg | AMC 8 Geometry` (56) + "Spot Noa's Slip"
Why #1: plain search words ("radius", "circle", "leg") and both given numbers up front; #4 echoes the near-twin's
"Inner Radius 3" title, #2's "Noa's 12?" is the batch's "X Says N?" shape again.
Query test: "AMC 8 incircle problem", "circle inside right triangle radius 3", "inscribed circle right triangle find leg"
→ title has circle / radius / leg; description line 1 has "right triangle", line 4 has "inscribed circle (incircle)".
