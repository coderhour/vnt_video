# 2026-12-24-line-to-top-midpoint (amc_practice_amc8_geometry_template:c1-306)
**Answer:** 16, choice B (index 1). **Variant:** 40 (area 100, EC = 1/4 of DC).

**Prompt (verbatim):** Rectangle \(ABCD\) has area \(48\). \(E\) is the midpoint of \(DC\), and \(BE\) meets diagonal \(AC\) at \(F\). What is the area of triangle \(ABF\)?
**Choices:** A 12, B 16, C 18, D 20, E 24

**Parent:** 2026-11-29-midpoint-lines-diagonal (NEAR; same bowtie idea, other triangle). 2026-10-30-rectangle-midpoint-area draws this very figure with another region shaded: its rectangle, diagonal and crossing helpers fit, its numbers do not.

Colours: ABF green #0cc281, CEF violet #7b61ff, BCF amber #f5a524; traps red #ef4343. Fractions as \dfrac, no decimals. Line numbers start at 0 in each scene. Off-scale figures carry "not drawn to scale".

## Figures (px, y down): A (160, 780), B (880, 780), C (880, 240), D (160, 240); diagonal AC, segment BE, F = crossing
- **OFF-SCALE, intro to try1 and Thumb:** E (630, 240), F (694.4, 379.2). Measuring suggests 17.8 (nearest 18). Midpoint ticks on DE and EC stay.
- **TRUE, from sol1:0 (slide E):** E (520, 240), F (640, 420).
- **Variant, off-scale (variant, try2):** E (580, 240), F (668.2, 398.8). **Variant, true (variant-sol):** E (700, 240), F (736, 348).

## Not on screen before
- 2 : 1, 1/2: sol1:3. 2/3: sol1-area:1. 16 or choice B lit: sol1-area:4 (":3" ends in "= ?"). Pieces 4 and 8: sol2:6 / sol2-area:0. Variant 40: variant-sol:3.

## Scenes
- intro:0 off-scale figure, BE draws across the diagonal, ABF fills green.
- question:0 prompt card + choices at once; :1 "48" chip, ticks on DE and EC; :2 BE and AC pulse, F dot; :3 ABF glows; :4 choices pulse in order; :5 name line.
- asked:0 side AB thick; :1 dashed vertical from F to AB, "height?". try1:0 pause card, 5 s.
- sol1:0 morph to the true figure, ABF green, CEF violet; :1 parallel ticks on AB and DC, arcs: angle FAB = FCE, FBA = FEC; :2 ghost of ABF turns 180° about F
  and shrinks onto CEF (strong beat); :3 EC = half of DC, DC = AB, so EC = 1/2 AB; :4 "every length × 1/2", both heights dashed.
- sol1-area:0 vertical ruler at the right: 1 part (240 to 420), then 2 parts (420 to 780); :1 "3 parts", F at 2/3; :2 area = 1/2 × base × height, base × full height = 48;
  :3 2/3 × 48 = 32, 1/2 × 32 = ?; :4 reveal 16, badge B (strong beat).
- sol2:0 plain figure, segment DF draws; :1 DEF and CEF lit, bases DE = EC, tip F; :2 "1" in each; :3 BCF and DCF lit, base CF thick, equal dashed perpendiculars from B and D to AC;
  :4 "2" in both (DCF = DEF + CEF); :5 BCE outlined, base EC (half the top), 1/4 × 48 = 12; :6 2 + 1 = 3 pieces, 12 / 3 = 4.
- sol2-area:0 ABC outlined 24, BCF 2 × 4 = 8; :1 24 − 8 = 16, tick.
- traps:0 E: ABE filled, 24, F below E; :1 A: second diagonal BD, its crossing at half height, 12; :2 E at the midpoint, D at the corner, side by side; :3 C: 3/4 mark vs the true 2/3 mark, 18;
  :4 D: 24 − 4 = 20; :5 CEF sits above line AC; BCF (8) lifts out instead.
- variant:0 off-scale variant, "100", EC = 1/4 DC (four ticks on DC); :1 ABF green "?". No choices. try2:0 pause, 5 s.
- variant-sol:0 true variant, heights 4 : 1; :1 1 + 4 = 5 parts, 4/5; :2 4/5 × 100 = 80, half = ?; :3 reveal 40.
- recap:0 ABF and CEF lit; :1 height ruler replays; :2 SignOff "See you at the next one!".

## Traps
- A 12: F halfway up (where the diagonals cross). C 18: F three quarters up. D 20: 24 − 4, subtracting CEF instead of BCF. E 24: triangle ABE (bank note).

## Thumb
Chip "AMC 8 Practice", hook "Where's the crossing?" (last word red), off-scale figure, ABF shaded, "48" chip. No 2 : 1, no height marks, no 16.

## As built (Composition.tsx)
- Scenes as planned, ids = narration ids (intro, question, asked, try1, sol1, sol1-area, sol2, sol2-area, traps, variant, try2, variant-sol, recap). Figure left (A 160,780 … C 880,240), right column x 980; question card + choices (x 960, 920 wide) beside the figure in question/asked/try1.
- Differences: variant shows a DC bar (3 grey quarters + violet EC) at the right instead of four ticks on DC (E is off-scale, ticks would give away 700). Pause ring is scaled 0.7 with a "Pause & try it!" label at its left. Sol 2: the equal-distance dashed perpendiculars from B and D carry right-angle boxes. Traps: choice chip struck at the spoken wrong idea; ¾ (red dashed) above ⅔ (green) on the figure.
- Thumb: "Where's the crossing?" (last word red), off-scale figure, ABF shaded, "48" chip, F dot; no answer.
- After review: sol2 / sol2-area are drawn on a flatter true rectangle (y 330 to 690, F (640, 450)), so B's distance to AC is clear of BF; off-scale figures carry "not drawn to scale".
