# Build brief: 2026-11-18-point-in-square-areas

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-304` (difficulty 5). Answer **24, choice C**.
Variant answer **35** (never shown or said before `variant-answer` L4).
`narration.json` (47 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS,
and list every reworded line. `caption_digits` is on (captions show digits; the voice reads words), with three `captions` overrides in `narration.json`
(lone "one" in variant-answer L2/L3, "72s" in sol2 L8). Keep them.
Line numbers are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860.
Hook pattern: **trap-first** (12 = half the square minus both given areas, the trap of choice A).

Choices (letters fixed): **A 12, B 18, C 24, D 30, E 36**.
Question card text: "Point P is inside square ABCD of side 12. Triangle PAB has area 18 and triangle PBC has area 42.
What is the area of triangle PBD?"

## The figure (base = the bank's SVG; same orientation: A bottom-left, B bottom-right, C top-right, D top-left)
Maths coords (unit = 1, y up): A(0,0), B(12,0), C(12,12), D(0,12), **P(5,3)**. Bank SVG has P at (123.7,197) in a 32..252 box = exactly (5,3).
Frame layout, 52 px per unit (square 624 px), figure on the LEFT:
- A = (200, 800), B = (824, 800), C = (824, 176), D = (200, 176), **P = (460, 644)**. Px = 200 + 52·x, Py = 800 − 52·y.
- Draw: square outline, diagonal BD, segments PA, PB, PC, PD (as the bank SVG). Vertex labels A B C D P ≥ 48 px, outside the corners
  (P's label just below-right of P, clear of PA/PB).
- Right panel (x ≈ 920–1880) holds the equation rows, one idea per row, ≥ 48 px KaTeX.
- The figure is drawn to scale. Put area numbers as labels inside the triangles (centroids below), never a readout that animates through values.

Triangle centroids (for area labels, px): PAB (495, 748), PBC (703, 540), PCD (495, 332), PDA (287, 540), PBD (495, 540).
PBD is a thin sliver: keep its label small-boxed at its centroid (it IS inside PBD) and check it clears the PB / PD segments.

## Colours (one meaning each, whole video, fills at ~35% + label in the full colour)
- **PAB** = orange `#f59e0b` (given 18). **PBC** = violet `#7b61ff` (given 42). **PDA** = blue `#3b82f6` (30). **PCD** = teal `#14b8a6` (54).
- **PBD** (the target) = primary green `#0cc281`, shown with a "?" until it is found.
- **Heights** = dashed dark `#333333` lines with a little right-angle mark at the foot, number label beside them.
- **Half ABD** = a light grey `#9ca3af` 20% tint under everything when "half the square" is talked about; **half BCD** = same, on the other side.
- Answer = success `#21c45d`. Traps = error `#ef4343` card border + ✗. Text `#333333`.
- Don't stack more than two tints at one spot (a mesh nobody can read): when you shade a triangle, drop the half-tint.

## Scenes

**intro** (chapter "The question"; 1 line, figure on screen from frame 0)
- L1 figure. Tint half ABD grey (small label "½ square = 72"), shade PAB orange "18" and PBC violet "42". On "You get twelve" a row on the right:
  "72 − 18 − 42 = 12?" (12 big), then a red ✗ stamp over the WHOLE row on "That's a trap!".
  Shown: 12, 72, 18, 42 (all checkable on the figure). No 24.

**question** (no chapter) — the full question card must be up by ~8 s; poster time ~1 s into L4.
- L1 question card on the right with the prompt text; figure stays left (clear the intro shading, plain figure). Side label "12" under AB. Shown: 12.
- L2 Mark-sweep "PAB has area 18" (orange) and "PBC has area 42" (violet); shade those two triangles with their numbers. Shown: 18, 42.
- L3 Mark-sweep "area of triangle PBD?"; PBD outlined green with "?". 
- L4 choices row A–E: 12, 18, 24, 30, 36 (KaTeX ≥ 48 px).
- L5 name line, nothing new.

**asked** (no chapter)
- L1 goal chip: "know: PAB = 18, PBC = 42 → find PBD", PBD green "?" pulses; diagonal BD glows. Shown: 18, 42 (on the chip).
- L2 the four sides AB, BC, CD, DA each flash with a "12" base tag (one at a time is fine). Shown: 12.

**try1** pause card `<Countdown seconds={5}>`, question + figure + choices visible. No answer.

**sol1** (chapter "Solution 1: find where P is")
- L1 chip "use heights". P pulses.
- L2 shade PAB orange; base AB tagged "12"; a dashed height from P straight down to AB (foot (460, 800)), label "h". Shown: 12.
- L3 rows: `\tfrac12 \times 12 \times h = 18` → `6h = 18` → `h = 3`; the height label becomes "3". Shown: 12, 18, 6, 3.
  (Use `\dfrac{1}{2}` in rows so the digits stay ≥ 48 px.)
- L4 shade PBC violet; base BC tagged "12"; dashed height from P right to BC (foot (824, 644)), label "7"; row `6h = 42 → h = 7`. Shown: 12, 6, 42, 7.
- L5 a bracket along the top of the dashed line from AD to P labelled "12 − 7 = 5" (from x=200 to 460 at y = 644); row `12 - 7 = 5`.
  Shown: 7, 12, 5. Keep a small "P: 5 across, 3 up" chip near P after this line (used in sol1-cut L4).
- L6 shade PDA blue; base DA tagged "12", height = the 5 bracket; row `\tfrac12 \times 12 \times 5 = 6 \times 5 = 30`, label "30" in PDA.
  Shown: 12, 5, 6, 30.

**sol1-cut** (no chapter)
- L1 whole square tinted light grey; row `12 \times 12 = 144`. Shown: 12, 144.
- L2 diagonal BD draws; the two halves ABD and BCD each get "72"; row `144 \div 2 = 72`. Shown: 144, 72.
- L3 two sample points ON BD with their distances: the midpoint (512, 488) "6 + 6 = 12" and (304, 280) [= (2,10)] "2 + 10 = 12"
  (tiny dashed legs to AB and AD). Shown: 12, 6, 2, 10 (6/2/10 are the examples; keep them small).
- L4 P's chip "5 + 3 = 8 < 12"; half ABD glows (grey tint), P is inside it. Shown: 5, 3, 8, 12.
- L5 ABD split into three: PAB orange "18", PDA blue "30", PBD green "?". Equation `PAB + PDA + PBD = 72` in words:
  "18 + 30 + ? = 72". Shown: 18, 30, 72.
- L6 row `72 - 18 - 30 = 24`; PBD label "?" → "24" in success green; choice C chip lights green (strong motion beat #1, chime at the END
  of the line). Shown: 72, 18, 30, 24, C.

**sol2** (chapter "Solution 2: opposite triangles"; clear all labels except the given 18 and 42)
- L1 chip "no need to find P".
- L2 shade PAB orange and PCD teal; their two heights as ONE vertical dashed line through P (x = 460) from AB to CD, split at P,
  bracket on the full line "12". No 3 or 9 (the line says "the full twelve" only). Shown: 12.
- L3 row `PAB + PCD = \tfrac12 \times 12 \times 12 = 6 \times 12 = 72`, tag "half the square!".
  Shown: 6, 12, 72.
- L4 row `PCD = 72 - 18 = 54`; PCD label "54". Shown: 72, 18, 54.
- L5 outline the quadrilateral P-B-C-D (thick green-grey outline), split along PC into violet PBC "42" + teal PCD "54"; row `42 + 54 = 96`.
  Shown: 42, 54, 96.
- L6 same outline, now split along BD instead: BCD (grey) + PBD (green "?"). Small note "P is on A's side of BD" with P glowing. No numbers.
- L7 BCD label "72"; row `96 - 72 = 24`, PBD "24" green check. Shown: 72, 96, 24.
- L8 (strong motion beat #2) the combined row morphs: `42 + (72 - 18) - 72` → the two 72s cancel (strike BOTH 72s with `\cancel`)
  → `42 - 18 = 24`. Keep `= 24` on the row so the struck row stays a true equation. Shown: 72, 42, 18, 24.
  Then tag in small text: "PBD = PBC − PAB (P in triangle ABD)".
- L9 side note "pick this when finding P would take extra work". No numbers.

**traps** (chapter "Common traps"; one red-bordered trap card per choice, ✗ icon, choice letter on the card; mini figure on each card)
- L1 card **A 12**: row `72 - 18 - 42 = 12`; mini figure with ABD grey, PAB orange, PBC violet. Shown: 12, 72, 18, 42.
- L2 same card: PBC's part on the far side of BD (the bit inside BCD) flashes red, arrow "crosses BD"; then a corrected row
  `72 - 18 - 30 = 24` in green below. Strike the WHOLE wrong row including "= 12". Shown: 30 (and 24 in the corrected row: 24 is already revealed).
- L3 card **B 18**: PAB orange "18" with tag "given, not asked". Shown: 18.
- L4 card **D 30**: PDA blue "30" with tag "wrong triangle" and an arrow to PBD green. Shown: 30.
- L5 card **E 36**: row `72 \div 2 = 36` struck through whole; tag "nothing says PBD is half". Shown: 36, 72.
- L6 habit card (green outline): "Before you subtract: is every piece inside the shape?" No numbers.

**variant** (chapter "Your turn: a variant")
- L1 card "Your turn!"; a NEW square, side tagged "10". Draw it at 60 px per unit: A (220, 800), B (820, 800), C (820, 200), D (220, 200),
  P = (1,2) → (280, 680). Diagonal BD and PA, PB, PC, PD as before. Shown: 10.
- L2 PAB orange "10", PBC violet "45", PBD green "?". Shown: 10, 45.

**try2** pause card `<Countdown seconds={5}>`, the variant card + figure visible. No answer, no heights.

**variant-answer** (no chapter)
- L1 rows `\tfrac12 \times 10 = 5`, `10 \div 5 = 2`, `45 \div 5 = 9`; dashed heights from P: down to AB "2", right to BC "9". Shown: 10, 5, 2, 45, 9.
- L2 bracket AD→P "10 − 9 = 1"; PDA blue, row `5 \times 1 = 5`, label "5". Shown: 10, 9, 1, 5.
- L3 chip "1 + 2 = 3 < 10"; half ABD grey, row `\tfrac12 \times 10 \times 10 = 50`. Shown: 1, 2, 3, 10, 50.
- L4 row `50 - 10 - 5 = 35`; PBD "35" success green, chime at the END of the line. Shown: 50, 10, 5, 35.
- L5 row `45 - 10 = 35` with a green check. Shown: 45, 10, 35.

**recap** (chapter "Recap")
- L1 card: "Diagonal → two equal halves. Split the half that holds P into triangles around P." Mini figure with ABD split in three.
- L2 card: "Any point inside: opposite triangles add to half the square" with PAB + PCD shaded (orange + teal) and PBC + PDA (violet + blue)
  side by side, each pair "= ½ square". No numbers.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go cut up some squares!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px, red: **"Think it's 12?"**
- The figure big on the right: square, diagonal BD, P with its four segments; PAB orange "18", PBC violet "42", PBD green "?".
  Never 24, no 30/54/72, no choice row, no captions.

## meta.json (step 7)
- **title**: `AMC 8 Practice: Triangle Areas Inside a Square — Why Isn't It 12?` (65 chars)
- **description** (line 1, then 2–3 lines, then the chapter lines from `tts.py`):
  ```
  AMC 8 practice problem on the areas of triangles around a point inside a square, solved with triangle heights and the square's diagonal. (Level 5 of 5)
  Point P is inside a square of side 12. Triangle PAB has area 18 and triangle PBC has area 42. What is the area of triangle PBD?
  Vantee finds where P is from the heights, then solves it a second way with opposite triangles, and explains every wrong choice.
  Then try the variant: a square of side 10.
  ```
- **pinned_comment**: `Point P is inside square ABCD of side 12. Triangle PAB has area 18 and triangle PBC has area 42. What is the area of triangle PBD? Comment your answer before you watch the solution!`
- `created`: 2026-11-18, `question_id`: `amc_practice_amc8_geometry_template:c1-304`, `posts`: [].
