# Builder brief: 2026-11-18-trapezoid-diagonals

Question `amc_practice_amc8_geometry_template:c1-318` (difficulty 5). Answer **D = 98**. Variant answer **75** (AB = 6, DC = 9, triangle APB = 12).
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). **49 lines.** `caption_digits: true`.
Hook pattern: **trap-first** (56 = "P halfway up").

Prompt (bank): "In trapezoid ABCD, AB = 4 is parallel to DC = 10. The diagonals meet at P, and triangle APB has area 8.
What is the area of the trapezoid?" Choices (letters fixed): A 56, B 70, C 84, D 98, E 112. The bank has no choice_notes:
all four trap stories are ours ("what you'd get if…"), each reproduced in verify.py.

Global rules
- Never show 98 before `sol1-area` L2. Never show 75, 18 or 27 before `variant-sol` (not even in traps).
- Never show 20 or 50 (the pieces) before `sol2` L3 / `sol2-add` L1. No running readout that sweeps through a choice value.
- Say "area of triangle APB" in words; on screen write "area(APB) = 8" or "△APB = 8", never bracket notation.
- Scale factor on screen: `\dfrac{10}{4} = 2\tfrac{1}{2}` the first time, then a chip `× 2\tfrac12` (voice: "two and a half"). Never 2.5.
- Colors: APB (the known piece) primary `#0cc281` @ 35%; CPD secondary `#7b61ff` @ 30%; the side pieces BPC / APD amber `#f5a524` @ 30%
  (only in Solution 2). Heights: dashed dark `#333333` vertical segments with a right-angle mark. Traps red `#ef4343` (red border + ✗ on trap cards).
- Math ≥ 48 px (`\dfrac`), stage above y ≈ 860, equation rows on the right panel (x 800–1880), one idea per row.

## The figure (to scale; use the bank SVG only for its labels and layout, NOT its proportions)
The bank SVG is squashed vertically (its height is drawn shorter than the 4-unit base). Solution 1 compares heights 4 and 10
with bases 4 and 10, so draw it **to scale** from verify.py's coordinates (units, maths y up):
A (1, 0), B (5, 0), C (10, 14), D (0, 14), P (25/7, 4) ≈ (3.571, 4). AB at the bottom, DC at the top, same left-right order as the bank
(D top-left, C top-right, A bottom-left, B bottom-right). Diagonals AC and BD.
Screen map: X = 200 + 46·x, Y = 770 − 46·y →
A (246, 770), B (430, 770), D (200, 126), C (660, 126), P (364.3, 586).
Feet of the heights through P: bottom (364.3, 770) on AB, top (364.3, 126) on DC.
Labels (48 px): A below-left (215, 820), B below-right (462, 820), D above-left (170, 112), C above-right (692, 112), P to the right (392, 580).
Side labels: "4" under AB at (338, 832); "10" above DC at (430, 96). Keep the figure on the left (x 150–720).
verify.py checks the figure isn't misleading: diagonals NOT perpendicular, legs NOT equal (not isosceles).
Four pieces: APB (bottom), BPC (right), CPD (top), APD (left).

## intro (1 line), chapter "The question"; figure on screen from frame 0
- L0: figure drawn (fast self-draw <= 0.6 s), APB shaded green. A red dashed horizontal line at mid-height (y = 7 units, Y = 448)
  labelled "halfway?" with a red chip "56?". On "But P doesn't!" the real P (Y = 586, well below the line) pulses and the red line strikes/fades.
  Words: 11. Don't repeat the hook in the question scene.

## question (6 lines)
- L0: question card (right panel) with the full prompt text + choices row A–E (56, 70, 84, 98, 112), all visible by ~1 s into L0
  (full question on screen by ~8 s). Figure stays left.
- L1: Mark-sweep "AB = 4" and "DC = 10"; parallel arrow ticks on AB and DC; labels 4, 10 on the figure.
- L2: Mark-sweep "triangle APB has area 8"; APB pulses, "8" written inside it (≈ (345, 720)).
- L3: Mark-sweep "area of the trapezoid"; trapezoid outline glows.
- L4: choices row highlight passes A→E in time with the words (no choice is singled out).
- L5: "Hi, I'm Vantee." (name line; no extra visual needed).
Numbers shown == said: L1 4, 10; L2 8; L4 56, 70, 84, 98, 112.

## asked (2 lines)
- L0: the four pieces tint in turn (APB, BPC, CPD, APD), light grey with outlines, a "4 triangles" chip.
- L1: APB green with "8"; the other three get "?" in them; goal chip "total = ?".

## try1 (pause, hold 5): `<Countdown seconds={5}>`, the question card + figure visible.

## sol1, chapter "Solution 1: find the height"
- L0: dashed vertical through P (bottom part only first: P to foot on AB), right-angle mark.
- L1: row `\text{area} = \tfrac12 \times \text{base} \times \text{height}`; APB's base AB highlighted, label "4"; "8" inside.
- L2: rows `\tfrac12 \times 4 = 2`, `2 \times h = 8`, `h = 4`; the bottom dashed segment gets label "4" (just right of the segment, ≈ (385, 690)).
Numbers: L1 4, 8, ½; L2 ½, 4, 2, 8, 4.

## sol1-shape
- L0: CPD shades purple. Then a ghost copy of APB rotates 180° about P and scales up ×2.5 onto CPD (strong motion beat #1: the "aha").
  (Rotating APB 180° about P sends A's direction to C's and B's to D's: it lands exactly on CPD after scaling by 2.5 from P.)
- L1: matching-angle arcs: angle at A (between AB and AC) and angle at C (between CD and CA) get the same single arc; angle at B
  (between BA and BD) and angle at D (between DC and DB) get the same double arc. Parallel ticks on AB and DC stay.
- L2: the two vertical angles at P (inside APB and inside CPD) get matching triple arcs; text "same angles → same shape".
- L3: row `\dfrac{10}{4} = 2\tfrac12` with DC "10" and AB "4" highlighted.
- L4: row "every length × 2½"; the top dashed segment (P up to DC) draws now.
- L5: row `4 \times 2\tfrac12 = 10`; top segment label "10" (≈ (385, 360)).
- L6: a height bracket at the far right of the figure (x ≈ 700) from Y 770 to 126: `4 + 10 = 14`.
Numbers: L3 10, 4, 2½; L4 2½; L5 4, 2½, 10; L6 4, 10, 14.

## sol1-area
- L0: row `\text{area} = \dfrac{\text{top} + \text{bottom}}{2} \times \text{height}` (the voice says "average of its parallel sides").
- L1: `4 + 10 = 14`, `\dfrac{14}{2} = 7`.
- L2: `7 \times 14 = 98` (98 appears on "ninety-eight"), then Answer badge **D · 98**, choice D green, chime at END of line. Motion beat #2.
Numbers: L1 4, 10, 14, 7; L2 7, 14, 98, D.

## sol2, chapter "Solution 2: the four pieces"
Figure back to its plain state (no heights), APB green "8".
- L0: the other three pieces outlined with "?".
- L1: brackets along diagonal AC: AP short, PC long, chip `PC = 2\tfrac12 \times AP`; along BD: `PD = 2\tfrac12 \times BP`.
- L2: highlight APB and BPC (amber) together; their bases AP and PC on line AC thick; a dashed perpendicular from B to line AC
  (extend AC faintly if the foot falls outside; with these coordinates the foot is on segment AC) labelled "same height".
- L3: row `\triangle CPB = 8 \times 2\tfrac12 = 20`; "20" written in BPC.
- L4: APB and APD (amber): bases BP and PD on line BD, dashed perpendicular from A to line BD; row `\triangle APD = 8 \times 2\tfrac12 = 20`; "20" in APD.
Numbers: L1 2½ (twice); L3 8, 2½, 20; L4 2½, 20.

## sol2-add
- L0: CPB and CPD: bases BP and PD on BD, dashed perpendicular from C to line BD.
- L1: row `\triangle CPD = 20 \times 2\tfrac12 = 50`; "50" in CPD.
- L2: row `8 + 20 + 20 + 50 = 98` ("98" on "ninety-eight"), choice D chip again, chime at END.
- L3: card "Pick it when you need ONE piece" with a mini figure, CPD highlighted.
Numbers: L1 20, 2½, 50; L2 8, 20, 20, 50, 98.

## traps, chapter "Common traps". One red-bordered card per choice, the working inside; strike the WHOLE wrong row (result included).
All use the area formula `\dfrac{4+10}{2} \times h = 7 \times h` (keep a small reminder chip "average of sides = 7" at the top).
- L0: **A 56**: mini figure with P moved to mid-height (ghost), heights `4 + 4 = 8`, row `7 \times 8 = 56`, strike.
- L1: **B 70**: mini figure with only the top height (10) marked, row `7 \times 10 = 70`, strike; tag "only the top part".
- L2: **C 84**: row `10 - 4 = 6` next to the correct `\dfrac{4+10}{2} = 7` (green check on the 7).
- L3: row `6 \times 14 = 84`, strike; tag "add, then halve".
- L4: **E 112**: row `8 \times 14 = 112` (8 = area of APB, 14 = height), strike; tag "8 is an area, not a side".
- L5: habit card: "Don't guess where P sits. The parallel sides set the split: 4 : 10." (figure with the 4 / 10 heights).
Numbers: L0 56, 4, 4, 8, 7, 8; L1 70, 10, 7; L2 84, 10, 4, 6, 7; L3 6, 14, 84; L4 112, 8, 14; L5 (4 : 10 optional, matches "parallel sides").

## variant, chapter "Your turn: a new trapezoid"
Variant figure (to scale; verify.py prints it): A (1, 0), B (7, 0), C (9, 10), D (0, 10), P (4.2, 4).
Screen X = 200 + 58·x, Y = 760 − 58·y → A (258, 760), B (606, 760), D (200, 180), C (722, 180), P (443.6, 528).
- L0: figure draws, labels "6" under AB, "9" above DC, parallel ticks.
- L1: APB green with "12"; prompt card "Area of the trapezoid?" No other numbers. No choices.
Numbers: L0 6, 9; L1 12.

## try2 (pause, hold 5): `<Countdown seconds={5}>`, variant figure + prompt visible.

## variant-sol
- L0: dashed height P→AB; rows `\tfrac12 \times 6 = 3`, `3 \times h = 12`, `h = 4`; label "4".
- L1: `\dfrac{9}{6} = 1\tfrac12`, `4 \times 1\tfrac12 = 6`; top dashed segment label "6".
- L2: `4 + 6 = 10` (height bracket), `6 + 9 = 15`.
- L3: `\dfrac{15}{2} \times 10 = \dfrac{150}{2} = 75`, answer badge **75**, chime at END of line.
- L4: pieces written in: APB 12, BPC 18, APD 18, CPD 27 (each appears with a small "× 1½" arrow from the previous one:
  12 → 18 (BPC), 12 → 18 (APD), 18 → 27 (CPD)), row `12 + 18 + 18 + 27 = 75` ✓.
Numbers: L0 6, 3, 12, 4; L1 9, 6, 1½, 4, 6; L2 4, 6, 10, 6, 9, 15; L3 15, 10, 150, 75; L4 1½, 12, 18, 18, 27, 75.

## recap, chapter "Recap"
- L0: the main figure with APB green and CPD purple, "same shape" tag (ghost rotate-scale replay, quick).
- L1: rule card: "diagonals split 4 : 10", "height splits 4 : 10" → general "same ratio as the parallel sides" (words, no numbers needed).
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px, "56" in red): **"Think it's 56?"** Figure: the to-scale trapezoid, big, APB shaded green with "8",
labels 4 and 10, diagonals, P. No height marks, no 98, no choice row, no captions.

## meta.json text
- title (64 chars): `AMC 8 Practice: Trapezoid Diagonals and Area — Where Does P Sit?`
- description:
  ```
  AMC 8 practice problem on the area of a trapezoid from its diagonals, solved with same-shape triangles and the trapezoid area formula. (Level 5 of 5)
  The diagonals of a trapezoid cross at P, and you know the area of just one small triangle. Can you find the whole area?
  Find the height piece by piece, then check it by finding all four triangles.
  Then try a new trapezoid on your own.

  <chapter lines from tts.py>
  ```
- pinned_comment: `In trapezoid ABCD, AB = 4 is parallel to DC = 10. The diagonals meet at P, and triangle APB has area 8. What is the area of the trapezoid? Comment your answer before you watch the solution!`
