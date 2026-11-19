# Builder brief: 2026-11-16-right-angle-on-side

Question `amc_practice_amc8_geometry_template:c1-432` (difficulty 5). Answer **C = 35**. Variant answer **24**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 58 lines total. `caption_digits: true` and a `captions` map
(the three "one over two" lines show `1/2 × …`; render that as KaTeX `\tfrac12` or `\dfrac{1}{2}` on screen too).

Prompt (bank wording): "Rectangle ABCD has AB = 25 and BC = 12. Point P is on side AB so that ∠DPC is a right angle. What is DP + PC?"
Choices (letters fixed): A 24, B 25, C 35, D 37, E 50.

Hook pattern: **surprise** (intro L0: the sum can be found without locating P; that is solution 2, so sol2 L0 calls back to it).

## The figure (the bank has NO SVG; draw it with our helpers)
Maths coordinates, **y up**, 1 unit ≈ 28 px (figure ≈ 700 × 336 px, left half of the stage).
- A (0,0) bottom-left, B (25,0) bottom-right, C (25,12) top-right, D (0,12) top-left. Labels A, B, C, D outside the corners, ≥ 48 px.
- Side labels: "25" under AB, "12" right of BC (shown from the question scene on).
- P = (9,0) on AB. Segments DP and PC (the "slanted segments") in primary `#0cc281`, thick. Right-angle mark at P (small square
  turned to sit between PD and PC: unit vectors toward D (−0.6, 0.8) and toward C (0.8, 0.6)). Check: (−9,12)·(16,12) = 0, so it IS square.
- P is visibly left of the middle (9 vs 12.5). Don't add a midpoint tick or a centre line, so nothing suggests P is the midpoint.
- **No number at AP / PB before sol1b L5** ("So x is 9!"). Until then AP is labelled `x`, PB `25 − x` (from sol1 L0).
- Triangle DAP tint light purple `#7b61ff` @ 15%, triangle PBC tint light green @ 15% (sol1 L2/L3); triangle DPC tint light amber in sol2.
- Lengths 15 (DP) and 20 (PC) appear only at sol1b L7/L8, never earlier.
- Keep the stage above y ≈ 860 (captions). Equation rows / cards on the right panel (x 1000–1880), one idea per row.

## intro — chapter "The question" (1 line, 13 words). Figure on screen from frame 0.
- L0: rectangle + P + DP, PC drawn (self-drawing), right-angle mark pops at P. A chip near the figure: `DP + PC = ?`. No numbers yet
  (side labels 25 / 12 arrive in the question scene). Don't show any choice value.

## question (6 lines). Full prompt card + A–E choice chips up together at L0 (full question on screen by ~8 s).
- L0: "AMC 8-style" chip + full prompt text + Choices row A–E (24, 25, 35, 37, 50, KaTeX ≥ 48 px), all at once. Figure stays (left).
- L1: highlight "25" under AB and "12" beside BC (Mark sweep / pulse). Shown: 25, 12.
- L2: pulse P and the right-angle mark.
- L3: pulse DP and PC.
- L4: pulse the choice chips left to right on each number (24, 25, 35, 37, 50).
- L5: "Hi, I'm Vantee." — no new visual.

## asked (2 lines)
- L0: DP and PC glow; the right-angle mark pulses ("square corner").
- L1: a "?" on P's position (small "P = ?" arrow along AB), then goal row: `DP + PC = ?`.

## try1 — pause card, hold 5, `<Countdown seconds={5}>`, question + figure still visible.

## sol1 — chapter "Solution 1: Pythagoras three times"
- L0: label AP `x` (brace under A–P), PB `25 − x` (brace under P–B). Shown: x, 25 − x.
- L1: right-angle marks at A and B; tint triangles DAP and PBC.
- L2: row `DP² = x² + 12²` (DAP's legs x and 12 highlighted).
- L3: row `PC² = (25 − x)² + 12²` (PBC's legs highlighted).
- L4: triangle DPC outlined; DC (top side) highlighted with label "25", the right-angle mark at P pulses. Shown: 25.
- L5: row `DP² + PC² = 25² = 625`.

## sol1b (10 lines)
- L0: row `12² = 144`, then `144 + 144 = 288`. Shown: 12, 144, 288.
- L1: row `625 − 288 = 337`.
- L2: row `x² + (25 − x)² = 337` (this is "the squares of x and 25 − x add up to 337").
- L3: guess table starts (right panel), row 1: `10, 15 → 100 + 225 = 325` with a "too low" tag (amber). Leave the figure alone (don't move P).
- L4: text "more uneven split → bigger total" (small arrow), then row 2 starts: `9, 16 → ?`.
- L5: row 2 completes: `81 + 256 = 337` ✓ green; now AP gets label `9`, PB `16`. Shown: 81, 256, 337, 9.
- L6: a ghost mirror of the figure (P at 16) flickers in faintly, labelled 16, to show "same picture, flipped". Shown: 16.
- L7: row `DP² = 81 + 144 = 225`, so `DP = 15`; put "15" on DP in the figure.
- L8: row `PC² = 256 + 144 = 400`, so `PC = 20`; put "20" on PC.
- L9: answer reveal `15 + 20 = 35` → Answer badge "C · 35" (strong motion beat; chime at END of line).

## sol2 — chapter "Solution 2: the area trick" (fresh figure: P back to unlabeled, no 9/16/15/20)
- L0: tint triangle DPC amber; DC highlighted with "25". Shown: 25.
- L1: dashed vertical from P (9,0) up to (9,12) on DC, label "12". Shown: 12.
- L2: row `Area = ½ × 25 × 12 = 150`.
- L3: the triangle "rotates its viewpoint": highlight DP as base and PC as height (the right-angle mark pulses). No numbers.
- L4: row `Area = ½ × DP × PC = 150`.
- L5: row `DP × PC = 2 × 150 = 300`.
- L6: row `DP² + PC² = 625` (recalled from solution 1; small "from Pythagoras" tag).

## sol2b (6 lines) — the square of the sum (right panel or replace the figure)
- L0: a big square, side labelled `DP + PC` along the top (split into a `DP` piece and a `PC` piece) and down the left.
  Draw it with DP:PC = 3:4 proportions (that's the real 15:20) but **no numbers on the sides**.
- L1: cut lines appear: top-left square `DP²`, bottom-right square `PC²`, two rectangles `DP × PC`.
- L2: the two squares light up with a bracket `625`; each rectangle shows `300`. Shown: 625, 300.
- L3: row `(DP + PC)² = 625 + 600 = 1225` (600 = 300 + 300, show "300 + 300" collapsing to 600). Shown: 625, 600, 1225.
- L4: row `35 × 35 = 1225`, so `DP + PC = 35` → "Same answer!" badge on C · 35 (chime at end of line).
- L5: a small card "Pick it when P sits somewhere messy". No numbers.

## traps — chapter "Common traps" (red `#ef4343` cards, one per wrong choice, each card shows the sum)
- L0: card D: `25 + 12 = 37` with AB and BC highlighted red on the figure (sides, not slants). Shown: 37, 25, 12.
- L1: card A: `12 + 12 = 24` with a "12?" tag on DP and PC (and BC's 12 highlighted). Shown: 24, 12.
- L2: card B: `AP + PB = 25` with AP and PB (the flat pieces) highlighted red. Shown: 25.
- L3: check row `DP + PC > DC = 25` over triangle DPC; cards A and B get a red ✗. Shown: 25.
- L4: card E: `25 + 25 = 50`. Shown: 50, 25.
- L5: path D→A→B→C traced (dashed, arrows) on the figure, row `12 + 25 + 12 = 49`. Shown: 12, 25, 12, 49.
- L6: D→P→C traced solid over it ("cuts the corners"), row `DP + PC < 49`; card E gets ✗. Shown: 49.
- (Not spoken, don't show: 37 is also impossible; it's covered by L0's story.)

## variant — chapter "Your turn: a variant"
- New rectangle: A (0,0), B (18,0), C (18,7), D (0,7); same scale as the main figure; labels "18" under AB, "7" beside BC.
- P = (9 − √32, 0) ≈ (3.34, 0) (or the mirror 14.66). Right-angle mark at P. **No number at P, ever** (it's not a whole number).
- L0: rectangle draws, show 18 and 7. L1: P + DP, PC + right-angle mark; row `DP + PC = ?`.

## try2 — pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.

## variant-sol (6 lines)
- L0: tag "x is not a whole number" near P (no value); "area trick" chip.
- L1: height dashed from P up to DC labelled 7; row `½ × 18 × 7 = 63`. Shown: 18, 7, 63.
- L2: row `DP × PC = 2 × 63 = 126`.
- L3: row `DP² + PC² = 18² = 324`.
- L4: row `(DP + PC)² = 324 + 2 × 126 = 324 + 252 = 576` (a mini square-of-the-sum sketch is a nice touch). Shown: 126, 252, 576.
- L5: row `24 × 24 = 576` → Answer badge `DP + PC = 24` (chime at end of line).

## recap — chapter "Recap"
- L0: two rows: `DP² + PC² = DC²` (Pythagoras) and `½ · DP · PC = area of triangle DPC` ("area two ways").
- L1: the square-of-the-sum picture again (pieces DP², PC², two DP × PC) with `(DP + PC)²` → side `DP + PC`.
- L2: `<SignOff start={at("recap", 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px, 2–5 words): **"No need to find P"**. Figure big: the 25 × 12 rectangle with P, DP and PC in green,
  right-angle mark at P, labels 25 and 12, and a `DP + PC = ?` tag. Never 35, 15, 20, 9 or 16. No captions, no choice row.

## meta.json text
- title (65 chars): `AMC 8 Practice: Right Triangle in a Rectangle — No Need to Find P`
- description:
  ```
  AMC 8 practice problem on a right angle inside a rectangle, solved with the Pythagorean theorem and an area trick (Level 5 of 5)
  Point P sits on the long side of a 25 by 12 rectangle, and the two segments to the far corners meet at a right angle. How long are they together?
  Solve it with Pythagoras and guess-and-check, then with a slick area trick that never finds P. Then try a variant on your own!

  <chapter lines from tts.py>
  ```
- pinned_comment: `Rectangle ABCD has AB = 25 and BC = 12. Point P is on side AB, and angle DPC is a right angle. What is DP + PC? Comment your answer before you watch the solution!`
