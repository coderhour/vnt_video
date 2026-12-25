# 2026-12-24-shaded-corner-pdce (amc_practice_amc8_geometry_template:c1-319)
**Answer:** 19, index 3 (x = PDC = 9, y = PEC = 10). **Variant** (ABP 15, BPD 5, APE 9): 11 (x = 5, y = 6).

**Prompt (verbatim):** In triangle \(ABC\), \(D\) is on \(BC\) and \(E\) is on \(AC\). Segments \(AD\) and \(BE\) meet at \(P\). Triangles \(ABP\), \(BPD\) and \(APE\) have areas \(12\), \(6\) and \(8\). What is the area of the shaded region \(PDCE\)?
**Choices:** 14, 16, 18, 19, 20 (value-only chips, no A-E letters: A to E are points here)

**Parent:** 2026-12-01-crossing-lines-shaded (TWIN). Same scenes and layouts, but the shaded corner is C, not A. Letter map parent -> here:
A -> C, B -> B, C -> A, F -> D, E -> E, P -> P. So AFP (x, green #0cc281) -> PDC, APE (y, violet #7b61ff) -> PEC,
BPF 2 -> BPD 6, BPC 6 -> ABP 12, CPE 9 -> APE 8. Drop the "Juniper's triangle" chip.

## Figure (OFF-scale; the bank SVG is to scale, don't use it)
Figure px, y down: A (300, 0), B (0, 520), C (820, 520), D (369, 520) = 0.45 of BC from B, E (586, 286) = 0.55 of AC from A,
P (350.4, 380.1) = AD meets BE. Labels: A above, B and C below outside, D below BC, E right of AC, P up-left of the crossing.
Area labels: 12 in ABP (246, 240; small figures 170, 377), 6 in BPD (285, 464), 8 in APE (440, 224). Shaded PDCE light grey, "?" near (530, 430).
After the split: x at (480, 475), y at (586, 383). Keep the "not to scale" note.
verify.py: measured with 12, 6, 8 or 26 as ruler the shaded part reads 12.0 / 16.3 / 11.9 / 12.7, never nearest 19 (variant 13.4 to 15, not 11).

## Not on screen before
- Line CP, x, y, any ratio: sol1-split:0. 1 : 2: sol1-ratio1:1. 2 : 3: sol1-ratio2:1. y = 10: sol1-solve:1. x = 9: sol1-solve:2.
- 19 as an answer (tick on its chip): sol1-solve:4; line :3 shows `9 + 10 =` with an empty box.
- Variant x = 5, y = 6: variant-answer:3. 11: variant-answer:5; line :4 shows `5 + 6 =` with an empty box.

## Scenes (scene:line, lines from 0)
- intro:0 figure at frame 0, labels 12, 6, 8, "?" on PDCE; the three known pieces flash, then the shaded one.
- question:0 full prompt card and chips; :1 trace AD and BE, pulse P; :2 ABP, BPD, APE tint as named; :3 chips pulse 14, 16, 18, 19, 20.
- asked:0 ticks on the three known pieces, "want ?" on PDCE at C; :1 "?" tags at D on BC and E on AC. try1:0 pause card.
- sol1-split:0 dashed line C to P draws in; :1 PDC green "x", PEC violet "y", row `shaded = x + y`.
- sol1-ratio1:0 highlight BPD and ABP, dashed height from B to line AD, "same height"; :1 bases DP and PA thick, rows `DP : PA = 6 : 12`,
  `DP : PA = 1 : 2`; :2 highlight PDC and APC (APC = PEC + APE, one outline), dashed height from C to line AD;
  :3 rows `x = \dfrac{1}{2} APC`, `APC = y + 8`, boxed `2x = y + 8`.
- sol1-ratio2:0 highlight APE and ABP, dashed height from A to line BE; :1 rows `EP : PB = 8 : 12`, `EP : PB = 2 : 3`; :2 highlight PEC and
  BPC (= PDC + BPD, one outline), height from C to line BE, rows `y = \dfrac{2}{3} BPC`, `BPC = x + 6`; :3 rows `3y = 2(x + 6)`, boxed `3y = 2x + 12`.
- sol1-solve:0 `2x` slides out, `y + 8` slides in: `3y = y + 8 + 12`; :1 rows `2y = 20`, `y = 10`; :2 rows `2x = 10 + 8`, `x = 9`;
  :3 `9 + 10 =` empty box; :4 box fills 19, chip 19 ticks green, chime at line end.
- sol2:0 fresh figure, whole shaded piece "S"; :1 outline ADC (PDC + APC), rows `ADC = x + y + 8`, `ADC = S + 8`; :2 CP cuts ADC 1 : 2, row
  `x = \dfrac{S + 8}{3}`; :3 outline BEC (PEC + BPC), `BEC = S + 6`, `y = \dfrac{2(S + 6)}{5}`; :4 `\dfrac{S + 8}{3} + \dfrac{2(S + 6)}{5} = S`, tag "x 15";
  :5 rows `5S + 40 + 6S + 36 = 15S`, `11S + 76 = 15S`, `4S = 76`; :6 `S = 19`, pill "One equation instead of two".
- traps:0 card 14: `6 + 8 = 14`, BPD and APE outlined; :1 card 16: `12 = 2 x 6`, `2 x 8 = 16`; :2 same card: APC outlined against PDC,
  `APC = 2x`, strike `2 x 8`; :3 card 18: outline ABD, `12 + 6 = 18`; :4 card 20: outline ABE, `12 + 8 = 20`; :5 ABD and ABE outlined, PDCE untouched;
  :6 green rows `9 = \dfrac{1}{2}(10 + 8)`, `10 = \dfrac{2}{3}(9 + 6)`.
- variant:0 same off-scale figure, labels 15 (ABP), 5 (BPD), 9 (APE) pop as said; :1 `PDCE = ?`. No choices. try2:0 pause card.
- variant-answer:0 `DP : PA = 5 : 15`, `1 : 3`, boxed `3x = y + 9`; :1 `EP : PB = 9 : 15`, `3 : 5`, `5y = 3(x + 5)`; :2 `5y = 3x + 15`,
  `5y = y + 9 + 15`, `5y = y + 24`; :3 `4y = 24`, `y = 6`, `3x = 15`, `x = 5`; :4 `5 + 6 =` empty box; :5 box fills 11, chime.
- recap:0 CP glows from corner C to P; :1 cards "same height: base ratio = area ratio", "2 ratios, 2 equations"; :2 SignOff "See you at the next puzzle!".

## Traps
- 14: BPD + APE, 6 + 8. - 16: "12 is double 6, so double 8"; the doubling is APC = 2x.
- 18: triangle ABD, 12 + 6. - 20: triangle ABE, 12 + 8.

**Thumb:** chip "AMC 8 Practice", hook "How Much Shaded?" (last word red), the off-scale figure with labels 12, 6, 8 and a big "?" on PDCE. No line CP.
