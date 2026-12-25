# 2026-12-24-point-p-three-lengths (amc_practice_amc8_mock_test_template:c2-491)
**Answer:** 7, choice C (index 2). **Variant** (PA = 3, PB = 7, PD = 9, find PC): 11.

**Prompt (verbatim):** Point \(P\) is inside rectangle \(ABCD\), as shown, with \(PA = 2\), \(PB = 6\) and \(PC = 9\). What is \(PD\)?
**Choices:** A 5, B 6, C 7, D 9, E 13

**Parent:** 2026-11-17-point-in-rectangle (TWIN): 5, 9, 15 → 13. Same scenes, same colours for x, y, h, k. All numbers, the traps and the variant change
(the parent's variant IS this question, so don't reuse it). Lines are numbered scene:line from 0.

## Figure, maths units, y up. A (0,0), B (x+y, 0), C (x+y, h+k), D (0, h+k), P (x, h)
- **Off-scale (intro, question, asked, try1, variant, try2, Thumb):** x 3.2, y 4.4, h 1.6, k 7.0, so a 7.6 by 8.6 rectangle with P (3.2, 1.6). Tag
  "not to scale". With PA, PB or PC as a ruler, PD measures about 4.3, 9.9 or 8.4, never nearest 7 (asserted in verify.py).
- **True (sol1 to traps, recap; = bank figure):** x 1.41, y 5.83, h 1.41, k 6.85, so 7.24 by 8.26 with P (1.41, 1.41). Never show these decimals and never mark
  x = h: on screen they are only letters.
- **Variant, true (variant-sol):** x 2.4, y 6.76, h 1.8, k 8.67. No decimals on screen.
- Labels at the segment middles: 2 on PA, 6 on PB, 9 on PC, "?" on PD. The bottom-left piece is small in the true figure: zoom in for sol1:4.

## Scenes
- intro:0 rectangle, P, four segments; 2, 6, 9 pop in, "PD = ?".
- question:0 prompt card + choices all up at once; :1 outline and P pulse; :2 PA, PB, PC, then "?" pulse; :3 chips pulse; :4 name line.
- asked:0 segments glow; :1 three "known" ticks, PD "?"; :2 "width ?", "height ?", "where ?". try1:0 pause card, figure + choices.
- sol1 as the parent: :0 two dashed lines through P; :1 four tints; :2 braces x, y; :3 braces h, k; :4 bottom-left triangle; :5 PA² = x² + h²; :6 the other three rows.
- sol1b as the parent: :0 PA² + PC²; :1 PB² + PD²; :2 boxed balance; :3 2² + 9² = 4 + 81 = 85; :4 PD² = 85 − 36 = 49;
  :5 PD × PD = 49; :6 reveal PD = 7, C.
- sol2 as the parent: :0 A and B glow; :1 shared h; :2 PB² − PA² = y² − x² (strike h² twice); :3 shared k; :4 PC² − PD² = y² − x² (strike k² twice);
  :5 36 − 4 = 32; :6 81 − PD² = 32; :7 PD² = 81 − 32 = 49, PD = 7; :8 card "2 subtractions".
- traps (NEW order, the balance check comes early; no midline scene): :0 cards D (PC = 9) and B (PB = 6), corners C and B glow, "asked for D";
  :1 habit row 6² + PD² = 85; :2 36 + 81 = 117 ✗ on D; :3 36 + 36 = 72 ✗ on B; :4 card A, 2 + 9 − 6 = 5, "lengths, not squares";
  :5 card E, PA + PD = PB + PC, 6 + 9 − 2 = 13, corners A and D glow; :6 green 36 + 49 = 85 ✓.
- variant:0 off-scale rectangle; :1 3 on PA, 7 on PB, 9 on PD, "?" on PC. try2:0 pause.
- variant-sol:0 A and C glow, balance row; :1 49 + 81 = 130; :2 130 − 9 = 121; :3 ? × ? = 121; :4 11 × 11 = 121, reveal PC = 11.
- recap:0 opposite corners colour-matched; :1 boxed balance; :2 `<SignOff text="See you at the next one!" />`.

## Traps
- A 5: 2 + 9 − 6, balancing plain lengths.
- B 6: that is PB; the balance gives 72, not 85.
- D 9: that is PC; the balance gives 117, not 85.
- E 13: 6 + 9 − 2, pairing A with D and using plain lengths.

## Not on screen before
Dashed lines or x, y, h, k: sol1. Squares: sol1:5. 49: sol1b:4. 7 as the answer: sol1b:6. 121: variant-sol:2. 11: variant-sol:4.

## Thumb
Chip "AMC 8 Practice", hook **"How far to D?"**, off-scale figure with 2, 6, 9 and a big "?" on PD. No choices, no 7.
