# Build brief: 2026-12-28-fold-d-to-e-small-flap

Question `amc_practice_amc10_geometry_template:c1-864` (level 4). Answer **8/3** (fifth choice, index 4). Variant (E = middle of BC) answer **3/2**, said "one and a half".
Parent: `2026-12-14-fold-a-onto-m` (reuse its sheet, flap, crease and overhang drawing). `narration.json` (50 lines) and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac` never `\tfrac`. Badge "AMC 10-style · Level 4".
Both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. Captions with fractions are set in `captions`.

Prompt (verbatim): "Square \(ABCD\) has side length \(12\). Point \(E\) is on side \(BC\) with \(BE=8\). The paper is folded so that corner \(D\) lands on \(E\). Part of the folded flap then sticks out past side \(AB\) as a small triangle. What is the area of that triangle?"
Choices, in order: \(\tfrac{2}{3}\), \(\tfrac{4}{3}\), \(\tfrac{5}{3}\), \(\tfrac{7}{3}\), \(\tfrac{8}{3}\) (draw them with `\dfrac`).

**Letter collision:** A to E are points here. Show the choices as five value chips WITHOUT letters; the narration never says "choice A".

## What differs from the parent
- Side 12, not 18. D (top left) lands on E on the RIGHT side, 8 up from B. The parent's A landed on M on the top side.
- The crease runs from Q on the TOP side CD to P on the BOTTOM side AB. The LEFT part flips, and the overhang hangs BELOW AB (the parent's was right of BC).
- We want only the overhang, not the whole folded shape. No "part that stayed", no trapezoid area. Solution 2 is new (3k, 4k, 5k along AB), not grid steps.
- Same letters, other places: P is on AB, Q on CD, R on AB, K = landed corner A. No M, no Flint.

## Figure coordinates (checked in verify.py; x = 240 + 40x, y = 700 - 40y, 40 px per unit)
Main: A (240,700) · B (720,700) · C (720,220) · D (240,220) · E (720,380) · Q (506.7,220) · P (346.7,700) · R (480,700) · K (432,764).
Variant: same square, E (720,460) · Q (540,220) · P (300,700) · R (400,700) · K (336,748).
Paper that stays: P B C Q. Flap (folded A P Q D): quad K P Q E on top, pale purple. Crease PQ dashed. Overhang: triangle P K R, amber, square corner at K.
Labels: K below its corner (keep it above y 860), P above-left and R above-right of AB. Right panel x 900 to 1860 for the card and equation rows.
The figure is exact. In it R happens to be the middle of AB (BR = 6): never mark or say that. The overhang is only 64 px tall, so zoom about 3x on P K R from sol1-overhang L2.

## Not on screen too early
- intro to try1: only 12, 8 and A, B, C, D, E. No P, Q, R, K, no other lengths, no square-corner marks. The amber triangle may show, tagged "area = ?".
- During try1 the sheet is unfolded again (the bank figure: flat square, E, 8, 12) with a curved arrow from D to E, so nothing can be measured.
- No 3-4-5 before sol1-shape L0, 6 and 10 not before sol1-shape L5, 2 not before sol1-overhang L1. PK = 8/3 first at sol1-overhang L4; the 8/3 chip turns green only at sol1-answer L1.
- variant and try2: flat square, E in the middle, arrow D to E. No fold, no lengths but 12. 3/2 as the AREA only at variant-answer L5.

## Scenes
- **intro** L0: the flat square folds once (left part over the crease), the amber tip below AB glows.
- **question**: full card and five chips from L0. L0 side 12 and BE = 8 pulse. L1 D travels to E. L2 amber triangle pulses, "area" highlighted. L3 chips pulse as read. L4 nothing new.
- **asked**: L0 ghost arrow for corner A swinging to below AB. L1 bold outline on the amber triangle, "area = ?".
- **sol1-crease**: L0 a dot slides on the crease with two equal ticked dashes to D (faint, old place) and E. L1 label Q; `DQ = QE = x`, `CQ = 12 - x`. L2 `CE = 12 - 8 = 4`.
  L3 shade triangle QCE teal, square mark at C, `x^2 = (12 - x)^2 + 4^2`. L4 `x^2 = 144 - 24x + x^2 + 16` with a `\cancel` on BOTH x^2, `24x = 160`, `x = \dfrac{20}{3}`. L5 `CQ = 12 - \dfrac{20}{3} = \dfrac{16}{3}`.
- **sol1-shape**: L0 the sides as `\dfrac{12}{3}, \dfrac{16}{3}, \dfrac{20}{3}` (CE, CQ, QE), then "12 : 16 : 20 = 3 : 4 : 5". L1 square mark at E between EQ and the flap edge. L2 label R; teal arc CEQ, orange arc BER, "teal + orange = 90" along BC.
  L3 at Q an orange arc: "teal + orange = 90" in QCE too; shade EBR orange, tag "same shape". L4 the two equal orange arcs (at Q and at E) pulse, then CQ and EB, both tagged "4 side". L5 `EB = 8 = 2 × 4`, `BR = 2 × 3 = 6`, `ER = 2 × 5 = 10`.
- **sol1-overhang**: L0 label K, trace old DA (faint) and EK, both 12. L1 `RK = 12 - 10 = 2`. L2 label P, zoom, square mark at K. L3 equal arcs at R in PKR and EBR, tag "same shape".
  L4 `\dfrac{RK}{BR} = \dfrac{2}{6} = \dfrac{1}{3}`, `PK = \dfrac{8}{3}` (EB = 8, a third as long).
- **sol1-answer**: L0 `\dfrac{1}{2} × 2 × \dfrac{8}{3} = ?`. L1 `= \dfrac{8}{3}`, green chip, chime.
- **sol2**: L0 figure with only BR = 6 kept. L1 sides RK = 3k, PK = 4k, PR = 5k. L2 AP (faint old edge) and PK pulse together, AP = 4k. L3 bar under AB in three parts `4k | 5k | 6` (AP, PR, RB).
  L4 `9k + 6 = 12`, `9k = 6`, `k = \dfrac{2}{3}`. L5 `3k = 2`, `4k = \dfrac{8}{3}`, `\dfrac{1}{2} × 2 × \dfrac{8}{3} = \dfrac{8}{3}`. L6 pill "pieces along one known edge".
- **traps**: one red card per line, others dimmed (sums below).
- **variant**: L0 E slides from 8 up to the middle of BC, equal ticks on BE and EC. L1 card "Area of the small triangle?".
- **variant-answer** (variant coordinates): L0 `CE = 6`, `x^2 = (12 - x)^2 + 6^2`, `24x = 180`, `x = 7\dfrac{1}{2}`. L1 `CQ = 4\dfrac{1}{2}`; doubled sides `9, 12, 15`, `3 : 4 : 5`.
  L2 CQ and EB tagged "3 side"; `EB = 6, BR = 8, ER = 10`. L3 `RK = 12 - 10 = 2`, `\dfrac{2}{8} = \dfrac{1}{4}`. L4 `PK = \dfrac{6}{4} = 1\dfrac{1}{2}`, `\dfrac{1}{2} × 2 × 1\dfrac{1}{2} = ?`. L5 `= 1\dfrac{1}{2}`, chime.
- **recap**: L0 the main figure with the three same-shape triangles (teal, orange, amber). L1 `<SignOff text="Happy solving!" />`.

## Traps (the bank gives no notes: word them as "what you'd get if")
2/3: stops at k · 4/3: `1/2 × 1/2 × 2 × 8/3` · 5/3: `10/3 ÷ 2` (half of PR) · 7/3: `(2 + 8/3) ÷ 2`.

## Thumb
Chip "AMC 10 Practice", hook **"What Sticks Out?"** ("Out?" red). Figure: the folded square, big, flap purple, amber tip glowing; no lengths but 12 and 8, no P, Q, R, K, no choices.
Title: "Fold a Square: Area of the Extra Triangle? | AMC 10 Geometry" (it has the search words fold, square, area, triangle; the hook shares none of them).

## As built (Composition.tsx)
- Before the pause the figure is off-scale on purpose (`PRE` = fold with E 10 up, labels still say 8; asserted in verify.py); `sol1-crease` slides E from 10 to 8, then every figure is exact.
- try1 shows the flat square with a curved arrow D to E. The R label sits inside the flap (left of R), never on the flap edge.
- sol1-overhang zooms (2.5x, in a framed window x 40-920, y 130-836) on P K R for line 2 and zooms back out for line 3; sol2 draws the `4k | 5k | 6` bar under AB (K is not labelled there).
- sol1-shape L0 shows `CE, CQ, QE` as `\dfrac{12}{3}, \dfrac{16}{3}, \dfrac{20}{3}` rows, then `12 : 16 : 20 = 3 : 4 : 5`. Recap chapter is 9.6 s (tts warning; app-only, so left).
