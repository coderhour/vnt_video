# Builder brief: 2026-12-25-bisectors-pinch-the-midline

Question `amc_practice_amc10_geometry_template:c1-773` (AMC 10, level 4).
Prompt: Trapezoid ABCD shown has AB ∥ DC, AB = 35, DC = 10, AD = 15 and BC = 20. The bisectors of ∠A and ∠D meet at P, and the bisectors of ∠B and ∠C meet at Q. What is PQ?
Choices: **A 5 (correct)**, B 7, C 10, D 12, E 15. Variant (AB 30, DC 16, AD 13, BC 15): **9**. `verify.py` asserts every number and coordinate below.
Core trick: bisectors of the two angles on one leg meet at 90° on the midline, half a leg away from the leg's midpoint.
Hook pattern: **trap-first** (10, the short base). Sign-off: "Now go try the variant again without me!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py.

## Figure (maths units, y up; true to scale, same px per unit on both axes)
- A (0,0), B (35,0), C (19,12), D (9,12). P (12,6), Q (17,6).
- M (4.5,6) = midpoint of AD, N (27,6) = midpoint of BC. Midline M-P-Q-N: 7.5 + 5 + 10 = 22.5.
- E (15,0): where the bisector from D AND the bisector from C land on AB (AE = 15, EB = 20). P is the midpoint of DE, Q the midpoint of CE.
- Copy of triangle APD turned 180° about M: P goes to P' (-3,6), so A-P-D-P' is a rectangle.
- Midline-average inset: the trapezoid turned 180° about N gives the parallelogram (0,0), (45,0), (54,12), (9,12); its midline runs from (4.5,6) to (49.5,6), length 45.
- Base drawing (bank's figure): solid outline, thin segments AP, DP, BQ, CQ, dashed PQ. Labels 35 below AB, 10 above DC, 15 left of AD, 20 right of BC. P and Q labels go BELOW their points (above them the bisectors crowd in).
- View: x -4..37, y -2.5..14.5, about 27 px per unit (figure about 1110 px wide, on the left); rows in a right panel. PQ is only 135 px wide: put its number on a small brace or callout, not squeezed between P and Q. Nothing below y = 860 on the stage.
- This trapezoid's legs would meet at 90° if extended (15-20-25). It plays no part: never draw the legs extended and never mark a right angle between them.
- Colors, fixed all video: left leg family (AD, triangle APD, MP) purple #7b61ff; right leg family (BC, triangle BQC, NQ) orange; PQ green #0cc281; midline grey dashed until measured. Red only for traps.

## Never show X before line Y
- 90° at P or Q: not before sol1-right-angle line 4. M: not before sol1-half-leg line 1. 7.5: not before its line 4.
- The midline (line halfway up): not before sol1-height line 3. N: not before sol1-finish line 1; 22.5 not before its line 4.
- PQ = 5, or choice A highlighted: not before sol1-finish line 6. In `question` all five choices show, unmarked.
- E and any extension of a bisector past P or Q: not before sol2-land. Don't label the point "E" near the choice letters. From C the ray stops at 20 from B in line 4 with its own dot; the merge with E is the line 5 beat.
- In the intro the red "10?" is a guess with a question mark, never drawn as a measured length.
- During variant and try2 show only 30, 16, 13, 15: no midline, M, N, 23, 8 or 9.

## Scenes
- intro: frame 0 = full base figure. Line 1: DC glows red with "10", a red "10?" by the dashed PQ. Line 2: the "10?" gets a red cross, PQ pulses green with "?".
- question: full question text on a card from line 1, figure beside it. Line 1 parallel arrows on AB and DC; line 2 pulses each side with its number; line 3 AD's two bisectors then P, BC's two then Q; line 4 PQ pulses, choices A 5, B 7, C 10, D 12, E 15 pop in as read. Line 5 calm.
- asked: line 1 equal-angle arcs at A, D, B, C in turn (matching arcs on both halves; one arc style per corner). Line 2 P and Q pulse, brace "?" on PQ.
- try1: question, choices and figure visible, Countdown 5.
- sol1-right-angle: dim the right side. Line 1 AD glows. Line 2 full angle arcs at A and D, row "∠A + ∠D = 180°" (small side note: a straight line's angles, slid along AD). Line 3 the arcs split, row "½∠A + ½∠D = 90°". Line 4 fill triangle APD, row "180° − 90° = 90°", square mark at P.
- sol1-half-leg: line 1 M pops, equal ticks on AM and MD, MP drawn with "?". Line 2 the copy turns about M (a real rotation) to A-P'-D: rectangle A-P-D-P'. Line 3 both diagonals AD and PP' with four equal ticks meeting at M. Line 4 row "MP = ½ · 15 = 7.5", label 7.5 on MP. The rectangle fades in the hold.
- sol1-height: line 1 from P drop perpendiculars to AB and to AD, equal ticks (fold hint across AP). Line 2 add the perpendicular from P up to DC; the three distances (all 6 long, show ticks, not the number) match: P→AB = P→AD, P→AD = P→DC. The foot on AD is (7.2, 9.6), well above M (4.5, 6): it is NOT the midpoint. Keep MP faint while the perpendiculars show, and remove them before line 3. Line 3 the halfway line appears, dots at P and M. Line 4 MP lies on it, "midline" label.
- sol1-finish: line 1 the right side wakes up: N pops, triangle BQC filled with a square mark at Q, NQ lies on the midline. Line 2 row "NQ = ½ · 20 = 10". Line 3 inset: the upside-down copy joins on BC, the full width reads 10 + 35 = 45. Line 4 the inset's midline is two equal midlines, row "MN = 45 ÷ 2 = 22.5"; inset fades. Line 5 row "22.5 − 7.5 − 10", the purple and orange pieces lift off the midline bar one at a time. Line 6 "PQ = 5", Answer A, chime at line end.
- sol2-land: clean base figure. Line 1 DP extends to E. Line 2 zigzag C-D-E-A highlighted: ∠CDE = ∠DEA, same mark as ∠ADE. Line 3 triangle ADE filled, ticks on AD and AE, "AE = 15" on the base. Line 4 CQ extends to its landing dot, triangle BCE filled orange, "20" on the base from B. Line 5 row "15 + 20 = 35 = AB", the two dots merge into one pulse at E.
- sol2-half: line 1 AP splits triangle ADE, two halves flash (fold). Line 2 ticks DP = PE, then CQ = QE. Line 3 fill triangle DCE, fade the rest, PQ inside it. Line 4 row "PQ = ½ · DC = ½ · 10 = 5", check mark; quick picture: triangle EPQ is a half-size copy of triangle EDC. Line 5 pill "AD + BC = AB → land together".
- traps (one red card per line, choice value large): line 1 C "10 = DC", PQ slid up against DC covers half of it. Line 2 E "15 = AD", then "22.5 − 7.5 = 15" with P→N bracketed. Line 3 B "MP = 7.5 ≈ 7", MP highlighted as outside PQ. Line 4 D "height = 12", vertical arrow from AB to DC beside the horizontal PQ (small note "check: 9² + 12² = 15²" with the foot (9,0) under D).
- variant / try2: A (0,0), B (30,0), C (21,12), D (5,12), P (9,6), Q (18,6). View x -4..34, about 29 px per unit. Labels 30, 16, 13, 15, bisectors, dashed PQ "?". Countdown 5 in try2.
- variant-sol: M (2.5,6), N (25.5,6). Line 1 rows "30 + 16 = 46", "46 ÷ 2 = 23". Line 2 "6.5 + 7.5 = 14", pieces MP and NQ colored. Line 3 "23 − 14 = 9", chime at line end. Line 4 extend both bisectors to (13,0) and (15,0), gap "2"; red card "16 ÷ 2 = 8" crossed out.
- recap: base figure. Line 1 triangle APD with the square mark. Line 2 midline with M, P, "½ · AD"; note "PQ = midline − ½ AD − ½ BC". Line 3 `<SignOff text="Now go try the variant again without me!" />`.
- Fractions in rows use \dfrac at ≥ 48 px digits.

## Thumb
Chip "AMC 10 Practice". Hook "Mind the gap!" with "gap!" in red (#ef4343). Figure: base drawing, big, labels 35, 10, 15, 20, equal-angle marks at the four corners, P and Q as fat dots, PQ thick and dashed with "?". No midline, M, N, E, no right-angle marks, never the 5.

Title / thumb pairs considered:
1. "4 Angle Bisectors in a Trapezoid: Find PQ | AMC 10 Geometry" / "Mind the gap!" (chosen)
2. "Trapezoid 35, 10, 15, 20: Find PQ | AMC 10 Geometry" / "Mind the gap!"
3. "5 or 10? The Trapezoid Bisector Gap | AMC 10 Geometry" / "Same as the top?"
4. "The Midline Trick for This Trapezoid | AMC 10 Geometry" / "How far apart?"
5. "Two Points Inside a Trapezoid: How Far? | AMC 10 Geometry" / "Four half angles"
Pair 1 beats pair 2: it says what is special here (the bisectors) and carries both search terms, "angle bisectors" and "trapezoid".
Query test: "angle bisectors trapezoid problem", "AMC 10 trapezoid midsegment": covered by the title and the first description lines.
