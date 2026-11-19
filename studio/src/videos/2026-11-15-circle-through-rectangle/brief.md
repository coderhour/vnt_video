# Builder brief: 2026-11-15-circle-through-rectangle

Contract: `narration.json` + `verify.py` (question `amc_practice_amc8_geometry_template:c1-442`, read it with
`python3 .claude/skills/math-explainer/scripts/pick_question.py --show amc_practice_amc8_geometry_template:c1-442`).
Don't change any maths or meaning. AMC 8-style, Level 5. Choices lettered A–E: A 8, B 15, C 17 (correct), D 25, E 30.
Model videos for structure/components: `2026-10-29-triangle-in-square` (geometry, y-up plane, equation rows on a right panel).

## THE ANSWER LEAK (most important)
The answer is r = 17 (choice C). Until sol1-solve line 7 ("...seventeen! That's choice C."):
- No "17" anywhere, no highlighted/ticked choice, no measured radius readout.
- Do NOT label the centre's height as "8" (8 = 25 − r gives the answer away). Before line 7 it is only "25 − r".
  The "8" label appears first on sol1-solve line 8.
- Don't show the bottom point P / the 9 below AB before sol3.
- Thumb: never 17, never 8.

## Figure (exact, checked in verify.py; units, maths y up)
- A (0,0), B (30,0), C (30,25), D (0,25). Labels: "30" on AB (or DC), "25" on AD, as in the bank SVG.
- Circle: centre O (15, 8), radius 17. It touches DC only at T (15, 25), the midpoint of DC.
  It ALSO crosses AD at (0, 16) and BC at (30, 16) (the bank SVG shows this; draw it truthfully: the arc pokes out of
  the rectangle on both sides between heights 0 and 16, out to x = −2 and x = 32 at height 8, and dips below AB to (15, −9)).
- M (15, 0) = midpoint of AB. Middle line = x = 15 (dashed), from T down through O and M to P (15, −9) (P only in sol3).
- Right triangle for sol1: O (15, 8), M (15, 0), A (0, 0); right angle at M; legs AM = 15, OM = 25 − r (later 8); hypotenuse OA = r.
- Bank SVG = base: viewBox "-15 0 215 225", 5 px per unit, A at (25,160), y down. Scaling it up is fine.
  Suggested video mapping: 16 px per unit, A at (250, 680) → B (730, 680), D (250, 280), O (490, 552), T (490, 280),
  P (490, 824), circle x-range 218..762. Everything stays above y ≈ 860. Equation rows (KaTeX, ≥ 48 px) on a right panel x ≥ 900.
  Same px scale on x and y (it must look like a circle).
- Variant figure: A (0,0), B (24,0), C (24,18), D (0,18). Centre (12, 5), radius 13, touches DC at (12, 18), crosses
  AD/BC at height 10 (5 + √(169 − 144) = 5 + 5), bottom point (12, −8). Labels "24" and "18" only; no "13"/"5" before
  variant-sol line 4 / line 5.

## Scenes (key visuals per line)
- intro (figure from frame 0): rectangle + circle drawn, "30" and "25" labels. L1 a red "15?" chip next to a red bracket on
  half of AB (A→M), with a red ✗ appearing as she says "It's wrong". L2 highlight the two bottom corners A, B (dots pulse)
  and the touching point T at the top (small pulse). No radius value.
- question: L1 name line (no special visual). L2 "AMC 8-style" pill. From L2 the full prompt card (right panel) is on screen
  by ~8 s: "Rectangle ABCD has AB = 30 and AD = 25. A circle passes through A and B and touches side DC at exactly one point.
  What is the radius of the circle?" L3–L5 highlight the matching phrases as they are read. L6 choice row A 8, B 15, C 17, D 25,
  E 30 (all neutral, same colour).
- asked: L1 A and B glow green (circle passes through them). L2 T glows; small label "touches DC"; then chip "radius = ?".
- try1: PauseCard, `<Countdown seconds={5}>`, question + figure visible.
- sol1-center: L1 a dot "center?" with a question mark. L2 draw OA and OB (equal tick marks, both "r"-coloured) and the dashed
  middle line x = 15. L3 bracket A→M labelled "15" (green this time, the honest job of 15: sideways distance). L4 at T, draw the
  radius O→T and a right-angle mark where it meets DC. L5 emphasise T is on the same dashed line. L6 label the vertical
  segment O→T "r". L7 bracket on the right side of the rectangle: total "25" from AB to DC split into "r" (top part, O to DC level)
  and "25 − r" (bottom part, AB level to O). Row: "center height = 25 − r".
- sol1-solve: L1 draw O→A (radius, labelled "r"). L2 shade triangle O M A, right-angle mark at M, legs "15" (AM) and "25 − r" (OM),
  hypotenuse "r". L3 row `r^2 = 15^2 + (25 - r)^2`. L4 row `15^2 = 225`. L5 row `(25 - r)^2 = 625 - 50r + r^2`. L6 row
  `r^2 = 225 + 625 - 50r + r^2` then the two r² terms strike out (fade, same colour), row `50r = 850`. L7 row `r = 850 ÷ 50 = 17`,
  Answer chip C 17, chime at END of the line. L8 relabel OM "8", row `8^2 + 15^2 = 64 + 225 = 289 = 17^2` with a ✓.
- sol2: small table on the right panel: columns "guess r | center height 25 − r | distance to A". L2 animate the guess: centre dot
  on the middle line moves to height 25 − r (step, not tween through other values), dashed segment to A. L3 row "15 | 10 | ≈ 18 ✗"
  (centre at (15,10)). L4 row "17 | 8 | 17 ✓" (centre at (15,8)), triangle 8-15-17 highlighted. L5 two small triangle icons
  "3-4-5" and "8-15-17". L6 tip card "whole-number choices → test them". (Rows for 8, 25, 30 appear in traps, not here.)
- sol3: L1 dashed middle line extends from T through O down to P (15, −9); label it "diameter". L2 label M at (15, 0).
  L3 rule card "crossing chords: AM · MB = TM · MP" (piece × piece). L4 shade the two right triangles A M T (A, M, T) and
  P M B (P, M, B), right-angle marks at M, same colour pair. Highlight arc TB (the arc from T down to B, on the right) and mark
  the equal angles ∠TAB at A and ∠TPB at P with the same arc symbol (both stand on arc TB; A and P are on the same side of chord TB,
  checked). Side note `AM/MP = TM/MB` (symbols only, no 9 yet).
  L5 labels AM "15", MB "15", TM "25", MP "?". L6 rows `15 × 15 = 225`, `225 ÷ 25 = 9`; MP label becomes "9". L7 row
  `diameter = 25 + 9 = 34`, `r = 34 ÷ 2 = 17` ✓. L8 tip card "chord crosses a diameter → multiply pieces".
- traps: one card per wrong choice, red accents (#ef4343), each with the figure piece it misuses.
  L1 heading. L2 card B 15: red bracket A→M "15 = sideways distance". L3 dashed red circle centre M (15,0) radius 15: passes A and B,
  its top point (15, 15) labelled "15", and an unlabelled red gap arrow from (15,15) up to T (15,25). L4 card A 8: OM highlighted "8 = center height (a leg)".
  L5 card D 25: right-side bracket "25 = 17 + 8" (r on top, 8 below). L6 card E 30: centre dot at (15, −5) (5 below AB, NOT inside
  the rectangle), dashed segment to A "≈ 16", vs needed "30" ✗. L7 habit card "center → circle?".
- variant: L1 new rectangle 24 × 18 with the circle (variant figure), labels "24", "18". L2 prompt card "AB = 24, AD = 18. A circle
  passes through A and B and touches DC. Radius = ?" try2: PauseCard `<Countdown seconds={5}>`.
- variant-sol: L1 bracket "12" (half of AB), right-side split "r" / "18 − r". L2 row `r^2 = 12^2 + (18 - r)^2`, then the expanded
  row `r^2 = 144 + 324 - 36r + r^2`, then the two r² terms strike out. L3 row `36r = 144 + 324 = 468`. L4 row `r = 468 ÷ 36 = 13`, Answer chip 13, chime at END. L5 label centre height "5",
  triangle `5^2 + 12^2 = 13^2` ✓ ("5-12-13").
- recap: 3 rule rows: "1. Find the center first", "2. Middle line, one radius below the touched side", "3. Right triangle to a corner".
  Last line: `<SignOff start={at(scene, 3, 0.1)} text="Look straight down!" />`.

## Watch out
- "A B", "D C", "A D" are spoken letters; check TTS doesn't merge them ("abby"). If it does, reword minimally ("side A B") and report.
- "r" as a spoken letter ("r squared", "fifty r", "thirty-six r"): check it isn't heard as "are". If it slips, reword minimally and report.
- Direction words: "below" / "above" / "down" are in the maths sense and match the screen (DC is at the top, AB at the bottom).
- Captions: the longest lines are ~100 chars; keep each to 2 lines.

## Thumb (`Thumb` export, lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook in red, 96 px: "Think it's 15?". Figure big: rectangle + circle, labels "30" and "25", the radius
from O to A drawn and labelled "r = ?" (centre dot at (15, 8) is fine, no height label). Never 17 or 8, no choice row, no captions.

## Packaging (videos/<slug>/meta.json)
- title: `AMC 8 Practice: Radius of a Circle in a Rectangle — It's Not 15!` (64 chars)
- description:
  ```
  AMC 8 practice problem on a circle through two corners of a rectangle that touches the opposite side, solved with the Pythagorean theorem, testing the choices, and crossing chords. (Level 5 of 5)
  A circle passes through two corners of a 30 by 25 rectangle and just touches the top. Vantee finds the center first, then solves for the radius three ways.
  She also shows where each wrong answer comes from, then gives you a new rectangle to try yourself.

  <chapter lines from tts.py>

  Sound effects: Freesound (CC0).
  ```
- pinned_comment: `Rectangle ABCD has AB = 30 and AD = 25. A circle passes through A and B and touches side DC at one point. What is its radius? Comment your answer before you watch the solution!`
- created "2026-11-15", question_id "amc_practice_amc8_geometry_template:c1-442", posts []. No "status".
