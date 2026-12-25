# Builder brief: 2026-12-24-fold-8-by-4-area

Question `amc_practice_amc8_geometry_template:c1-951`, answer **D, 22** (index 3; 32 − 10). Variant (18 × 6) answer **78** (108 − 30).
Parent `2026-11-17-fold-rectangle-a-to-c` (same fold, 32 × 24, asks for the crease LENGTH; here the AREA of the folded shape).

Prompt: Rectangle \(ABCD\) has \(AB = 8\) and \(BC = 4\). It is folded so that corner \(A\) lands exactly on corner \(C\). What is the area of the folded shape?
Choices: A 10, B 12, C 16, D 22, E 32. No bank figure.

## Figure (parent's fold helper, new numbers; y up; 1 unit about 80 px; leave 2.6 units free ABOVE the paper)
A (0,0), B (8,0), C (8,4), D (0,4). Crease 2x + y = 10: **E (5,0)** on AB, **F (3,4)** on CD. Middle M (4,2).
Flap A-E-F-D lands as C-E-F-D′ with **D′ = (4.8, 6.4)** (right angle there). Folded outline: E, B, C, D′, F.
- Triangle EBC: legs 3, 4, area 6 (single layer). Triangle C D′ F: legs 4 (CD′), 3 (D′F), area 6 (single). Triangle ECF: base CF 5, height 4, area 10 (DOUBLED).
- **Before the pause (intro, question, asked, try1, Thumb): FLAT paper drawn 8 : 4.6**, labels 8 and 4, curved arrow A → C, corner A may lift a little.
  No crease, no landed fold, no E or F (the outline gives the answer away). Redraw to true 8 : 4 at sol1 L1.

## Scenes (lines 1-based; parent scene → changes)
- **intro**: flat rectangle, corner letters, arrow A → C; no numbers. **question**: card, L2 labels 8, 4; L3 arrow; L4 choices.
- **asked** (new): eye icon looking down, tag "seen from above"; L2 generic two-sheet icon "doubled = counted once" (NOT this figure).
- **try1**: Countdown 5.
- **sol1** (parent `sol1`): L1 a crease point with equal ticks to A and C. L2 E, AE = x. L3 EC = x, EB = 8 − x. L4 tint EBC, right angle at B, legs 8 − x and 4. L5 (8 − x)² + 4² = x².
- **sol1b** (parent `sol1b`): L1 64 − 16x + x². L2 4² = 16; x² cancels on both sides → 64 − 16x + 16 = 0. L3 16x = 80, x = 5; label AE, EC 5.
- **sol1c**: L1 label F; flat paper starts the half-turn about M (parent `sol1c` L0). L2 A and C swapped, CF = 5.
  - L3 fold for real; tint ECF darker "2 layers". L4 base 5, height 4 (dashed drop from CD to E), ½ × 5 × 4 = 10. L5 8 × 4 = 32, 32 − 10. L6 22, Answer badge "D  22", chime, confetti.
- **sol2** (new; folded shape, three colours):
  - L1 three triangles separate slightly. L2 EBC: EC = EA, EB + EC = 8. L3 leg 4; 3, 4, 5 with 3 + 5 = 8 ✓. L4 "only one fits": EB longer → EC longer → sum > 8. L5 ½ × 3 × 4 = 6.
  - L6 flap tip C D′ F, right angle at D′ (show D travelling to D′; label it D). L7 legs 4 and 8 − 5 = 3, area 6. L8 ECF ½ × 5 × 4 = 10. L9 6 + 6 + 10 = 22 ✓. L10 when-card.
- **traps** (red cards):
  - L1 A 10: only ECF lit. L2 E 32: flat paper.
  - L3 C 16: 32 ÷ 2. L4 folded figure: the still half EBCF (area 16) solid, tip C D′ F sticking out "+ 6".
  - L5 B 12: 32 − 10 − 10. L6 the two single triangles 6 + 6 lit, ECF put back on top "+ 10".
- **variant**: flat rectangle 18 × 6 (labels only, arrow A → C, no crease). **try2**: Countdown 5.
- **variant-sol**: true figure E (10,0), F (8,6), D′ (14.4, 10.8); 1 unit about 45 px.
  - L1 (18 − x)² + 6² = x². L2 18² = 324, 2 × 18 = 36, 6² = 36. L3 36x = 324 + 36 = 360, x = 10. L4 ½ × 10 × 6 = 30 (CF = 10). L5 18 × 6 = 108, 108 − 30. L6 badge 78.
- **recap**: L1 main folded figure, "whole − doubled part". L2 parent's SignOff (`start={at(scene, 1, 0.1)}`, "Happy folding!").

## Never on screen too early
- Crease, E, F, folded outline before sol1; 5 before sol1b L3; 10 before sol1c L4; 22 before sol1c L6 (choices row excepted). 78, 30, 10 of the variant before their lines.
- Never print D′ coordinates or decimals.

## Thumb
Chip "AMC 8 Practice". Hook "What's still showing?". Flat 8 : 4.6 paper with labels 8 and 4, arrow A → C, corner A just lifting. No crease, no answer.
