# Builder brief: 2026-12-24-overlap-28-in-neither

Question `amc_practice_amc8_mixed_template:c1-722`. Answer **28** (index 1). Variant (rectangle 90, covered 71) answer **19**.
NEAR `2026-10-30-point-in-rectangle` (one point, four triangles). Nothing is reused.

Prompt: In rectangle \(ABCD\), \(P\) is on \(CD\) and \(Q\) is on \(AB\). The shaded overlap of triangles \(PAB\) and \(QCD\) has area \(28\). What is the total area of the parts of the rectangle that are in neither triangle?
Choices: 14, 28, 32, 60, 92.

## Rules for every scene
- Point letters collide with choice letters: the choice row shows VALUES ONLY, no A to E on the chips. The voice names a choice by its value.
- New numbers appear on the line that says them. Maths at least 48 px. Wrong choices red #ef4343, right answer #21c45d, shaded area #0cc281, helper lines #7b61ff.
- Reveal: green tick on the right chip, one strong beat, soft chime at the end of the line. Pause cards: Countdown 5, question still visible.
- **28 is both a given and the answer.** The given 28 sits on the overlap in green from question L3. The white parts carry "?" until sol1b L6: never "28" or "equal" on them earlier.

## Figure
A bottom left, B bottom right, C top right, D top left, 864 × 720 px. P 1/4 of the way from D to C, Q halfway from A to B (the bank figure).
Units (width 12, height 10, y up): P (3, 10), Q (6, 0), X = AP ∩ DQ = (2, 20/3), Y = BP ∩ CQ = (42/5, 4). Overlap P X Q Y. White triangles: D A X (left), C B Y (right).
No length is labelled, so there is no ruler. The white and green areas are equal in every drawing, so this one may be exact. Do not print any other area before the traps.
PAB tint #0cc281 light, QCD tint #7b61ff light, overlap strong green, parts in neither white.

## Scenes (lines 1-based)
- **intro**: PAB slides up, QCD slides down, overlap turns green. No numbers.
- **question**: card and figure. L2 rectangle, dots P and Q. L3 both triangles, 28 on the overlap. L4 white parts blink with "?". L5 chips.
- **asked**: L1 PAB flashes, then QCD. L2 white parts blink.
- **sol1**: L1 PAB alone, base and height arrows. L2 "½ × base × height = ½ of the rectangle"; P slides along the top, the tint keeps "½". L3 QCD alone, "½". L4 ½ + ½ = 1 whole rectangle.
- **sol1b**: L1 full figure, white parts blink. L2 "counted twice" on the overlap. L3 a bed and two blankets, each half the bed (tidy side-by-side first). L4 one blanket slides over the other: the doubled strip and the bare strip have the same width. L5 back to the figure, "bare = doubled". L6 28 on the white parts, tick.
- **sol2**: L1 segment PQ. L2 dot X. L3 triangles DAQ and PAQ outlined, shared base AQ, equal height arrows. L4 AXQ hatched in both. L5 it lifts away; DAX and PXQ glow in one colour. L6 mirror: base QB, CBY and PYQ glow in a second colour. L7 both pairs, 28. L8 when-card.
- **traps**: L1 14, half of the overlap struck through. L2 rectangle "120", each triangle 60. L3 60 = one triangle; 60 − 28 = 32. L4 60 + 32 = 92, the covered part. L5 120 − 92 = 28 on the white parts. (120 is an example we chose, tag it "say, 120"; the bank figure happens to fit it.)
- **variant**: rectangle, P 13.3% from D towards C, Q in the middle (true for 19 of 90); labels "rectangle 90", "covered 71", overlap "?".
- **variant-sol**: L1 45 is not said: show ½ + ½ = 90. L2 71 covered. L3 90 − 71 = (empty slot). L4 19 on the overlap. L5 19 on the white parts.
- **recap**: L1 "adds up to the whole → overlap = uncovered". L2 SignOff, text "Happy puzzling!".

## Traps
14 half of the overlap; 60, 32 and 92 are, in a 120 rectangle, one triangle, that triangle without the overlap, and the covered part.

## Not on screen too early
PQ, X, Y before sol2; 28 on white parts before sol1b L6; 60, 32, 92, 120 before the traps (chips excepted); 19 before variant-sol L4.

## Thumb
Chip "AMC 8 Practice". Hook "How Much Stays Bare?". The figure, 28 on the green overlap, "?" on the white parts. No PQ.

## As built (differs from the plan above)
- Choices are on screen from the first frame of the question card. The 28 stays on the overlap through the main video; the white parts keep "?" until the answer, then it fades and the row `both bare parts = 28` gives their total (no single "28" sits on either).
- sol1b blankets: bed and two blankets fill the stage (figure hidden L3-L4 of the scene); doubled strip and bare strip are both 200 px wide.
- sol2: pair colours blue (DAX = PXQ) and amber (CBY = PYQ); "overlap = 28" label stays bottom-left. When-card is a panel "Pick it when you want to see which pieces match".
- traps L1 card is "bare = half the overlap" struck through (the wrong idea), not the chip.
- variant-sol: "19" fills the empty slot and a tick pops at the end of the line; the white parts only blink (the 19 is their total).
- variant-sol L1 shows `each = half of the rectangle`, then `PAB + QCD = 90` (never "1/2 + 1/2 = 90"). Working figures are 60 px per unit, so Q clears a two-line caption.
