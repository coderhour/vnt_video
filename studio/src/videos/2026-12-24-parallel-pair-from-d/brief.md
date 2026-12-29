# 2026-12-24-parallel-pair-from-d (amc_practice_amc8_geometry_template:c1-612)
**Answer:** 28, choice C (index 2). **Variant** (15, 20, BD 4, DC 6): 34.

**Prompt (verbatim):** In triangle \(ABC\), \(AB = 12\) and \(AC = 18\). Point \(D\) is on \(BC\) with \(BD = 5\) and \(DC = 10\). Segment \(DE\) is parallel to \(AB\) with \(E\) on \(AC\), and \(DF\) is parallel to \(AC\) with \(F\) on \(AB\). What is the perimeter of \(AFDE\)?
**Choices:** A 14, B 24, C 28, D 30, E 32

**Nearest video:** 2026-12-14-three-parallel-paths (NEAR: a zigzag path, one length asked). Its triangle and parallel-tick helpers can be adapted.
Colours: main shape outline #333, green #0cc281, violet #7b61ff, amber #f5a524, traps red #ef4343. Px, y down. Fractions as \\dfrac. Line numbers start at 0 in each scene.
DE and AF green, DF and AE violet, AFDE light grey fill.

## Figures (A top, B bottom-left, C bottom-right). For D at fraction p of BC: E = A + p(C - A), F = B + p(A - B)
- **OFF-SCALE, intro to try1 and Thumb:** A (235,164.7), B (160,760), C (910,760), D (482.5,760), E (525.2,420.7), F (192.2,504). "Not drawn to scale" from question:2.
- **TRUE, 50 px a unit, from sol1:0 (D slides):** D (410,760), E (460,363.1), F (185,561.6).
- **Variant off-scale (variant, try2):** A (160,179.1), B (310,760), C (710,760), D (550,760), E (490,527.6), F (220,411.5).
- **Variant true, 40 px a unit (variant-sol):** D (470,760), E (380,411.5), F (250,527.6).
The bank SVG is to scale: don't use it before the pause.

## Not on screen before
- 8: sol1:5. 6: sol1-other:2. 28 or choice C lit: sol1-answer:1 (2 × 14 = ? on :0).
- Variant 9, 8: variant-sol:1, :2. 34: variant-sol:4.

## Scenes
- intro:0 a dot walks once around AFDE, trail lights up, "?".
- question:0 title card; :1 12 and 18; :2 D, 5 and 10; :3 DE then DF draw in with parallel ticks; :4 AFDE pulses; :5 choices pulse in order; :6 name line.
- asked:0 the four sides light in the order AF, FD, DE, EA; :1 "?" on each, then D pulses. try1:0 pause card, 5 s.
- sol1:0 D slides to the true figure, parallel ticks on both pairs; :1 equal ticks, AF = DE, AE = DF; :2 triangle EDC tinted, angle arcs at D and B, shared arc at C;
  :3 a ghost of ABC shrinks onto EDC; :4 BC = 15, DC = 10; :5 10/15 = 2/3, 2/3 × 12 = 8 on DE.
- sol1-other:0 triangle FBD tinted, arcs at D and C, shared arc at B; :1 5/15 = 1/3; :2 1/3 × 18 = 6 on DF.
- sol1-answer:0 8, 8, 6, 6 around the shape, 8 + 6 = 14, "2 × 14 = ?"; :1 reveal 28, badge C (strong beat).
- sol2:0 D slides back and forth, E and F follow; :1 D at B, shape flat on AB, 24; :2 D at C, flat on AC, 36; :3 straight line graph from 24 to 36 as D moves;
  :4 D stops at 1/3, climb 12 × 1/3 = 4; :5 24 + 4 = 28.
- traps:0 half the outline, 8 + 6 = 14; :1 1/3 × 12 = 4, 2/3 × 18 = 12, doubled 32; :2 triangle EDC with DC lit; :3 D at the midpoint (535,760), sides 6 and 9, 30; :4 6 × 4 = 24, DE = 8.
- variant:0 off-scale figure, 15, 20, 4, 6; :1 parallel ticks, "perimeter = ?", "not drawn to scale". No choices. try2:0 pause, 5 s.
- variant-sol:0 true figure, BC = 10; :1 6/10 = 3/5, 9 on DE; :2 4/10 = 2/5, 8 on DF; :3 9 + 8 = 17, "2 × 17 = ?"; :4 reveal 34.
- recap:0 small copy EDC inside ABC; :1 2/3 on the bottom, then on AB; :2 D slides to a new spot, SignOff "Walk around again!".

## Traps
- A 14: not doubled (bank note). E 32: the two fractions swapped. D 30: D at the midpoint of BC. B 24: all four sides taken as 6.

**Thumb:** chip "AMC 8 Practice", hook "How far around?" (last word red), off-scale figure with 12, 18, 5, 10, AFDE shaded. No lengths inside.

## As built (differences from the plan above)
- Question / asked scenes: question card + choices (letter + value chips) on the right, figure left; givens 12, 18 beside AB, AC and 5, 10 below the base. "Not drawn to scale" from question:2 on, in every off-scale scene.
- Pause (try1): full-width question card, choices in the top band, figure at scale 0.66 (labels rendered at 58 px), countdown ring right, above the caption; figure scale is now 0.64.
- sol1 is one component: line 0 D slides from the off-scale spot to the true figure (1/3), chevrons, then equal-side ticks; arcs and ghost copies for EDC (pivot C, 2/3) and FBD (pivot B, 1/3).
- sol2: D slides along BC (kf keyframes), a graph on the right (24 at B, 36 at C, +4 at 1/3); E and F names are hidden while sliding.
- traps: four red cards (14, 32, 30, 24) with the wrong value struck, plus the green tip about triangle EDC between 32 and 30; the 30 card slides D to the midpoint (labels 6 and 9).
- variant / try2 / variant-sol: off-scale variant figure (p = 0.6), true figure at p = 0.4 for the answer. try2 has no choices.
- recap: EDC copy, 2/3 on the base then on AB, D slides to a new spot and a dot walks around AFDE before the sign-off.
- After review: in sol2:3 D returns to B and climbs to C (the graph line grows from 24 to 36), then slides back to 1/3. Card 32 has the note first and its two equations below; card 24 is one line. The variant's scale note starts with BD = 4.
