# Brief: 2026-12-24-two-cevians-area-21

Question `amc_practice_amc8_geometry_template:c1-314`. Answer **6, choice A (index 0)**. Variant answer **27**.
Parent `2026-10-30-cevian-area-ratio` (TWIN). The parent has other letters, ratios and area (D on BC, E on AC, triangle ABP, area 60),
so its helpers are reusable but **every coordinate, label and number changes**. Lines are 1-based within each scene.

Prompt (verbatim): "Triangle \(ABC\) has area \(21\). \(D\) is on \(AB\) with \(AD : DB = 1 : 2\), and \(E\) is on \(BC\) with
\(BE : EC = 1 : 2\). Segments \(CD\) and \(AE\) meet at \(P\). What is the area of triangle \(APC\)?"
Choices A–E: 6, 7, 8, 12, 14. Bank figure: triangle ABC with CD, AE, P and APC shaded.

## Figure (px on the 1920 × 1080 stage, y down; printed and checked by verify.py)
A (426, 194), B (260, 776), C (1008, 776) always.
- **Off-scale**, for intro, question, asked, try1, Thumb: D (353, 450.1), E (559.2, 776), P (501.5, 524). Here AD is 44% of AB and BE is 40% of
  BC, so the drawn slice measures about 7.1 of 21 (nearest the trap 7, not the answer). Small tag "Not to scale". Don't copy the bank SVG
  here: it is drawn true.
- **True**, from rule L1 (points glide there on "Welcome back"; the tag goes): D (370.7, 388), E (509.3, 776), P (461.7, 443.4), F (426.2, 776).
- **Variant true**, from variant-answer L1: D (370.7, 388), E (447, 776), P (434.4, 426.8), F (384.7, 776).
  variant and try2 use the off-scale points again, with the tag.
Slice APC is light green. Ratio marks: AD one tick, DB two; BE one tick, EC two.

## Not on screen too early
- 6 as an area, ✓ on chip A, CP : PD = 6 : 1: not before solve L4. Slice label stays "?".
- x = 1 at solve L2, y = 4 at solve L5. The line DF and point F only from parallel L3. The line BP only from pieces L1.
- Variant: 27 and 9 : 1 only in variant-answer.

## Scenes
- **intro** L1: triangle draws itself, AE and CD cut across, slice shades, "?".
- **question** L1: full card + choice row by frame 240, figure beside it. L2 mark area 21. L3 D and its 1 : 2 ticks. L4 E and its ticks. L5 P, then
  the slice pulses.
- **asked** L1: D and E pulse with "1/3 of the way". L2: P pulses; a "?" beside P on each cut (CD and AE), no ratio shown.
- **try1**: pause card with the off-scale figure, 5 s.
- **rule** (parent `rule`) L2–L3: side demo, two triangles with one apex and one base line. L4: ADC tinted, 1/3 × 21 = 7.
  L5: DBC = 14, then ABE = 7.
- **pieces** (parent `pieces`) L1: dashed line BP; five pieces APD, DPB, BPE, EPC, APC. L2: APD and DPB lit. L3: labels x and 2x.
  L4: labels y (BPE) and 2y (EPC).
- **equations** (parent `equations`) L1: ABE lit, pieces x, 2x, y. L2: 3x + y = 7. L3: DBC lit, pieces 2x, y, 2y. L4: 2x + 3y = 14.
- **solve** (parent `solve`) L1: 9x + 3y = 21. L2: second row under it, subtract: 7x = 7, x = 1. L3: ADC = 7, APD = 1, 7 − 1. L4: 6 and ✓ on
  chip A, chime at line end. L5: labels 1, 2, 4, 8, 6 and the sum 21.
- **parallel** (parent `parallel`) L1: clean true figure, no BP. L2: rule demo. L3: dashed DF ∥ AE with arrow marks. L4: triangle ABE lit, F one
  third of the way from E to B. L5: steps on BC: BF 2, FE 1, EC 6. L6: triangle CDF lit, PE ∥ DF, CP : PD = 6 : 1. L7: 6/7.
  L8: 6/7 × 7 = 6. L9: "when to use" note.
- **traps**: one card per line, with that triangle lit on the figure.
- **variant** L1: area 90. L2: AD : DB = 1 : 2, BE : EC = 1 : 3. L3: slice "?". No choices. **try2**: pause card, 5 s.
- **variant-answer** (parent `variant-answer`) L1: DF ∥ AE, steps BF 2, FE 1. L2: EC = 9 steps, CP : PD = 9 : 1. L3: ADC = 90 ÷ 3 = 30, 9/10 × 30.
  L4: 27, chime.
- **recap** L1: key idea card. L2: SignOff "Keep exploring!".

## Traps
- B 7: triangle ADC (bank note), which contains APC. E 14: triangle AEC (bank note), which also contains it.
- C 8: what you'd get if you picked EPC next door, 2y. D 12: what you'd get if you picked BPC, 4 + 8.

## Thumb
Hook "Guess the Green!", the off-scale figure with "21" beside it and "?" in the slice. No helper line, no choices, no 6.
