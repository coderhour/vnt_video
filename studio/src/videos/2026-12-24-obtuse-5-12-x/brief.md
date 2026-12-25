# 2026-12-24-obtuse-5-12-x

Question `amc_practice_amc8_geometry_template:c1-567`. Answer **C, 6** (index 2): x = 8, 9, 10, 14, 15, 16. Variant (7, 10, x): **8**.

Prompt: A triangle has side lengths \(5\), \(12\) and \(x\), where \(x\) is a whole number. One of its angles is greater than \(90^\circ\). How many values of \(x\) are possible?
Choices: A 3, B 4, C 6, D 7, E 8.

Parent `2026-11-17-acute-triangle-6-8` (same hinge and two cases). Different: asks for obtuse, not acute, sides 5 and 12.

## Scenes
- intro / question / asked / try1: hinge triangle held at an off-scale opening, no angle marks; prompt and choices.
- hinge: side 12 flat, side 5 swings; 7 < x < 17, so x = 8 to 16.
- angleA: right angle at A when 25 + 144 = x², x = 13 (5-12-13); wider is obtuse: 14, 15, 16.
- angleC: right angle at C when x² = 144 - 25 = 119; closing further is obtuse: 8, 9, 10.
- angleB: faces the shortest side 5, never obtuse.
- count1: two groups of three = 6, C.
- longest / cases: obtuse means longest² > sum of the other squares; 12 longest (x² < 119) or x longest (x² > 169).
- traps: see below.
- variant / try2 / variant-ans: 3 < x < 17; x² < 51 gives 4 to 7; x² > 149 gives 13 to 16; 8 values.
- recap: (side across)² > side² + side², then sign-off.

## Traps
- A 3: only the x-longest case (14, 15, 16).
- B 4: leaves out 8 and 16, though both make real triangles.
- D 7: lets 13 in, but that angle is exactly 90.
- E 8: drops only 13; 11 and 12 give acute triangles.
