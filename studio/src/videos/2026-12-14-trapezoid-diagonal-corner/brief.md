# Build brief: 2026-12-14-trapezoid-diagonal-corner

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-365` (difficulty 5). Answer **192** (choice C,
index 2). Variant (AB = 50, legs 30, AC ⟂ BC) answer **768**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-trapezoid-equal-sides-angle`** (same "diagonal AC ⟂ leg BC" trapezoid, but it asks an ANGLE and
uses equilateral triangles). Keep visuals different: no equilateral-triangle tiling, no angle-chase "y" labels; this video's
look is lengths + the two 3-4-5 triangles (colour-coded) + area pieces.

Bank prompt (verbatim on the question card): "Isosceles trapezoid \(ABCD\) has \(AB\) parallel to \(DC\), \(AB = 25\) and
\(AD = BC = 15\). Diagonal \(AC\) is perpendicular to \(BC\). What is the area of the trapezoid?"
Choices (in this order): (A) 96, (B) 150, (C) 192, (D) 240, (E) 300.

Hook pattern: **real-world setup** ("Hamid sketches a trapezoid with one right angle tucked inside. What's its area?").
Trap-first was assigned but the bank's tempting traps (240 = D, 150 = B) are both NEXT to the answer C, so it would leak.
The hook makes no size claim, names no method, rules out no choice.

## Global rules
- **Full question card AND the answer-choice row on screen by ~8 s**: the card + choice row appear at question L1
  ("Hi, I'm Vantee."); question L4 only highlights each choice as it is said.
- Never show 192, a ✓ on choice C, "7" as the top, "12" as the height, "9" as EB, or "20" as AC before their lines:
  AC = 20 first in sol1-diag L4; height 12 in sol1-height L5; EB = 9 in sol1-top L2; top 7 in sol1-top L4; 192 + ✓ on C in sol1-area L3.
- Pre-pause scenes (intro, question, asked, try1) show ONLY the labels 25, 15, 15 and the right-angle mark at C, plus a
  "Not drawn to scale" tag (from asked L2 on; small, grey). No E, no height line, no 3-4-5.
- Never show the variant's answer 768, nor 40 / 24 / 18 / 14, before variant-answer. The variant and try2 cards show the
  variant question + off-scale figure only (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row; never chain
  (`7 + 25 = 32` and `32 ÷ 2 = 16` are separate rows). Fractions with `\dfrac` only (never `\tfrac`).
- Answer reveals (sol1-area L3, variant-answer L5): chime at the END of the line, answer in success `#21c45d`.
- Trap cards use error red `#ef4343`.
- Colours: triangle ABC fill pale purple (`#7b61ff` @ 15%), small triangle CEB fill pale green (`#0cc281` @ 20%), triangle
  ACD fill pale orange/amber; height CE dashed `#0cc281`; right-angle marks in text colour.

## Figures (units → px: x = X0 + 36·u, y = Y0 − 36·v; pick X0/Y0 to place)
**Off-scale figure (pre-pause and variant question)** — NOT the bank SVG (the bank SVG is exactly to scale: top 7, height 12).
Units: A(0,0), B(25,0), C(19,12), D(6,12). Top drawn 13 wide, corner offset 6 (truth: 7 and 9). Angle at C is drawn ≈ 84°,
with the right-angle mark. Labels: "25" under AB, "15" on AD and BC; diagonal AC drawn. Checked in verify.py: measuring
this drawing with any ruler (AB, a leg, or mixed) gives 228 / 285 / 255 → nearest choices 240 / 300 / 240, never 192.
**True shape (sol1-diag L1 onward)**: A(0,0), B(25,0), C(16,12), D(9,12), foot E(16,0). Morph the off-scale figure into it on
sol1-diag L1 ("Here's the true shape") — vertices slide, labels follow; drop the "not to scale" tag.
**Variant figure**: the off-scale proportions again, labels "50" and "30". Variant answer: true shape (same proportions as
the main true shape), labels 50, 30, then 40, 24, 18, 14 on their lines.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: off-scale trapezoid big, centre stage, with diagonal AC and the right-angle mark at C pulsing gently once.
Labels 25, 15, 15. A small "Area = ?" chip fades in on "What's its area?". Numbers: none spoken (labels are the problem's).

### question, 4 lines
Figure slides left (scale ~0.7); prompt card on the right + choice row (96 · 150 · 192 · 240 · 300, lettered A–E) along the
bottom, all in on L1.
- L2: highlight "AB parallel to DC" (draw parallel tick arrows on AB and DC) and "AB = 25". Numbers: 25.
- L3: highlight "AD = BC = 15" (both legs flash) and "AC ⟂ BC" (right-angle mark flashes). Numbers: 15.
- L4: each choice chip pops as said. Numbers: 96, 150, 192, 240, 300.

### asked, 2 lines
Right panel "What we know / What we need".
- L1: Know: "long base 25", "slanted sides 15", "right angle at C". Numbers: 25, 15.
- L2: Need: "height ?" and "top DC ?" with "?" on the top side of the figure; "Not drawn to scale" tag appears.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`: off-scale figure + prompt + choice row still visible, calm.

### sol1-diag (chapter "Solution 1: Pythagoras and two areas"), 4 lines
- L1: morph to the TRUE shape (see Figures). Then shade triangle ABC pale purple, right-angle mark at C bold.
- L2: label BC = 15, AC = "?", AB = 25 (hypotenuse, bold). Numbers: 15, 25.
- L3: rows `15² + AC² = 25²` then `225 + AC² = 625`. Numbers: 15, 225, 25, 625.
- L4: rows `AC² = 400`, `AC = 20`; label 20 on AC. Numbers: 400, 20.

### sol1-height, 5 lines
- L1: dashed height CE grows from C down to AB; E labelled, right-angle mark at E. Height labelled "h".
- L2: title chip "Area of triangle ABC, two ways".
- L3: row `\dfrac{15 \times 20}{2} = 150` (legs BC and AC glow). Numbers: 15, 20, 2, 150.
- L4: row `\dfrac{25 \times h}{2} = 150` (AB and CE glow). Numbers: 25, 2, 150.
- L5: rows `25 \times h = 300` and `h = 12`; label 12 on CE. Numbers: 25, 300, 12.

### sol1-top, 4 lines
- L1: triangle CEB shaded pale green, hypotenuse 15 highlighted.
- L2: rows `EB² = 15² − 12²` and `EB² = 81`, then `EB = 9`; label 9 on EB. Numbers: 15, 12, 81, 9.
- L3: mirror flip: a copy of the green triangle flips to the left end (foot F under D, A to F); label 9 there. Numbers: 9.
- L4: row `DC = 25 − 9 − 9`, then row `DC = 7`; label 7 on DC. Numbers: 25, 9, 9, 7.

### sol1-area, 3 lines (hold 1.2)
- L1: formula row `\text{Area} = \dfrac{\text{top} + \text{bottom}}{2} \times h`.
- L2: rows `7 + 25 = 32`, `32 ÷ 2 = 16`, `16 × 12 = ?`. Numbers: 7, 25, 32, 16, 12.
- L3: `?` → **192** (success green, strong motion beat), choice C chip ✓. Chime at line end. Numbers: 192.

### sol2 (chapter "Solution 2: 3-4-5 triangles"), 8 lines
Fresh true-shape figure (no old labels except 25, 15).
- L1: triangle ABC sides labelled 15, 20, 25 with a side card `3 · 4 · 5  × 5`. Numbers: 15, 20, 25, 3, 4, 5.
- L2: height from C splits ABC; the two pieces (CEB green, AEC purple) pulse — "same shape".
- L3: CEB pops out large to the right: hypotenuse 15, card `3 · 4 · 5  × 3`. Numbers: 15, 3, 4, 5.
- L4: its sides fill: 9 and 12 (`3×3 = 9`, `4×3 = 12` as two rows). Numbers: 12, 9.
- L5: trapezoid split by AC: ABC purple, label "150". Numbers: 150.
- L6: ACD shaded amber, base 7, height 12 (dashed from D), row `\dfrac{7 \times 12}{2} = 42`. Numbers: 7, 12, 2, 42.
- L7: row `150 + 42 = 192` (192 in green). Numbers: 150, 42, 192.
- L8: chip "Use it when: right-triangle sides are a multiple of 3 · 4 · 5". Numbers: 3, 4, 5.

### traps (chapter "Common traps"), 5 lines
Trap card per choice (red), small true-shape figure on the left.
- L1–L2 (D, 240): row `\dfrac{25 + 15}{2} = 20` (a leg glows red, used as a base), then `20 × 12 = 240`, red ✗ "a slanted side
  isn't a base". Numbers: 240, 25, 15, 20, 12.
- L3 (E, 300): row `25 × 12 = 300`; draw the 25×12 rectangle around the trapezoid, corners outside shaded red. Numbers: 300, 25, 12.
- L4 (B, 150): only triangle ABC shaded, triangle ACD outline dashed red "missing". Numbers: 150.
- L5 (A, 96): row `\dfrac{16 \times 12}{2} = 96`, the extra "÷ 2" in red. Numbers: 96, 16, 12, 2.

### variant (chapter "Your turn"), 2 lines
Off-scale figure with labels 50, 30, 30, right-angle mark at C, AC drawn; question card.
- L1: numbers 50, 30. L2: "Area = ?" chip.

### try2 (pause, hold 5)
Countdown 5 over the variant card. No choices.

### variant-answer, 5 lines (hold 1.0)
Morph to the true shape (same proportions as the main true shape).
- L1: card `30 · 40 · 50 = 3 · 4 · 5 × 10`, label AC = 40. Numbers: 30, 40, 50, 3, 4, 5, 10.
- L2: small triangle card `× 6`: height 24, EB 18. Numbers: 3, 4, 5, 6, 24, 18.
- L3: rows `DC = 50 − 18 − 18`, `DC = 14`. Numbers: 50, 18, 14.
- L4: rows `14 + 50 = 64`, `64 ÷ 2 = 32`, `32 × 24 = ?`. Numbers: 14, 50, 64, 32, 24.
- L5: `?` → **768** green, chime at line end. Numbers: 768.

### recap (chapter "Recap"), 3 lines (hold 1.5)
- L1: true shape: CEB glows ("height"), then the two corner pieces glow ("short top").
- L2: two chips: "one triangle, area two ways → height" and "average the BASES, not a slanted side".
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Spot a right angle hiding in a shape, and go hunting for its height. See you soon!" />`
  Sign-off line (spoken, exact): "Spot a right angle hiding in a shape, and go hunting for its height. See you soon!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook **"Where's the Height?"** (96 px); the OFF-SCALE trapezoid big with labels 25, 15, 15, diagonal
AC and a bold right-angle mark at C, a dashed "?" height line. No answer, no 12, no choices.

## Title + thumb pairs
1. "Trapezoid 25 and 15, One Right Angle: Area? | AMC 8 Geometry" (60) + "Where's the Height?"  ← picked
2. "Base 25, Sides 15, One Right Angle: Area? | AMC 8 Geometry" (58) + "How Big Inside?"
3. "A Right Angle Inside a Trapezoid: Area? | AMC 8 Geometry" (56) + "Only 3 Lengths?"
4. "Trapezoid With a Hidden Right Angle: Area? | AMC 8 Geometry" (59) + "Find the Top!"
5. "Sides 15, 15, 25 and One Right Angle | AMC 8 Geometry" (53) + "Area = ?"
Picked 1 over 2: it carries both the problem's numbers and the search word "trapezoid" within 60 chars.
