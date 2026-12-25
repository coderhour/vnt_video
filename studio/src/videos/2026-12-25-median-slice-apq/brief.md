# Builder brief: 2026-12-25-median-slice-apq

Question: `amc_practice_amc10_geometry_template:c1-247` (AMC 10-style, level 4). **Answer C = 9.** Choices A 6, B 8, C 9, D 10, E 12.
Prompt: Triangle ABC has area 60. Points D and E are on BC with BD = DE = EC, and F is the midpoint of AC. Segment BF meets AD at P and AE at Q. What is the area of triangle APQ?
Core trick: equal thirds on the base become slices 15, 9, 6 of triangle ABF (30), because P and Q cut BF at 1/2 and 4/5.
Variant: area 70, base in four equal parts, D first mark, E third mark, F midpoint of AC. **16** (slices 14, 16, 5).
Hook pattern: surprise (equal parts on the base, unequal parts on BF; true and checked). Sign-off: "See you at the next one!". Chip "AMC 10-style".
App-first: `mp4: pending`, no mp4 render. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py.
`captions` overrides are keyed by the exact line text: if a line is reworded, move its override too. Re-run `verify.py` after any reword.

## Main figure (one component, screen pixels, y DOWN; exact, checked in verify.py)
A (260, 220), B (120, 780), C (1020, 780), D (420, 780), E (720, 780), F (640, 500), P (380, 640), Q (536, 556).
Use these instead of the bank SVG: there AE looks perpendicular to BF, which is false. Here BF meets AD at 102° and AE at 79°; draw no right-angle marks.
The figure fills x 120–1020; equations and rows go in the right panel, x 1120–1880. All above y = 860. Do not stretch it unevenly.
Labels ≥ 48 px: A above, B left-below, C right-below, D and E below the base, F right-above, P left-above of the point, Q right-below of it.
Helper lines (dashed): Q–C and P–C for solution 1, F–E for solution 2. Show only one set at a time.
Slices of ABF: ABP, APQ, AQF. Put each area number near the slice's centroid: ABP (253, 547), APQ (392, 472), AQF (479, 425). AQF is thin (about 80 px there), so its "6" goes at 48 px or on a leader line.
Variant figure: same A, B, C, F, but D (345, 780), E (795, 780), P (328, 668), Q (566, 540).
Colours all through: APQ green, ABP violet, AQF amber, BF thick ink, AD and AE blue-grey, traps red.

## Never show early
- 9 as an area of APQ (or a green choice mark) before `sol1-answer` L1. The slice carries "?" until then.
- 24 not before `sol1-q` L4; 15 not before `sol1-p` L4; 6 not before `sol1-q` L4 (the choice row excepted).
- No lengths or ratios on BF before solution 1. Intro and question: only tick marks (BD, DE, EC single ticks; AF, FC double ticks).
- Solution 2: P's "midpoint" tag not before `sol2-p` L3, 3 : 2 not before `sol2-q` L2.
- Variant: 35, 30, 14, 16 only on their own lines in `variant-sol`. Pause cards show no working.
- Never write areas as lengths on BF. The slices 15, 9, 6 are areas.

## Scenes (L1 = first line)
**intro**: full figure from frame 0, no areas. L1 AD and AE pulse from A down to the base, the three base parts light one after another in one colour with ticks. L2 BP, PQ, QF light in three different colours and are lifted out as three bars side by side, lengths 295, 177, 118 px (true lengths), unlabelled.

**question**: full prompt card and choice row up from L1 (figure left, card right). L1 "area 60" chip, D, E and base ticks. L2 F dot and its ticks. L3 P then Q pop. L4 APQ shades green with "?".

**asked**: L1 small name moment, no wordmark. L2 chips "area 60", "BD = DE = EC", "AF = FC". L3 APQ pulses, goal chip "area of APQ = ?".

**try1**: `<Countdown seconds={5}>`, figure, question and choices visible.

**sol1-plan**: L1 `ABF = 60 ÷ 2 = 30`, ABF tinted, FBC faded, ticks on AF and FC. L2 ABQ outlined, made of ABP (violet) and APQ (green). L3 row `APQ = ABQ − ABP`; keep it pinned at the top of the panel through solution 1.

**sol1-rule**: L1 brackets under the base: BE "2 parts", EC "1 part". L2 ABE and AEC tinted, dashed height from A to BC (foot (260, 780)) labelled "same height"; row `ABE = 2 · AEC` (no 40 and 20: the voice does not say them). L3 dashed QC draws; QBE and QEC tinted, row `QBE = 2 · QEC`. L4 the two bottom triangles slide or fade away, leaving ABQ and ACQ. L5 row `ABQ = 2 · ACQ`, both outlined.

**sol1-q**: L1 AQF and CQF tinted as equal halves, ticks on AF and FC. L2 "x" in AQF and in CQF, `ACQ = 2x`, "4x" in ABQ. L3 `ABF = 4x + x = 5x = 30`. L4 `x = 6`, `ABQ = 24`; "6" replaces x in AQF.

**sol1-p**: QC fades, dashed PC draws. L1 brackets BD "1", DC "2"; row `ACP = 2 · ABP`. L2 APF and CPF tinted as equal halves; rows `APF = CPF = ABP`. L3 `ABP + APF = 30`, then `ABP = 15` in the violet slice.

**sol1-answer**: L1 pinned row fills in: `APQ = 24 − 15 = 9`; `Answer` badge "C · 9", chime at line end (the strong beat). L2 slices show 15, 9, 6; row `15 + 9 + 6 = 30 ✓`.

**sol2-line**: clean figure, helper lines gone. L1 FE draws. L2 double ticks on AF, FC; ticks on DE, EC. L3 triangle ADC tinted, rule card "midpoint to midpoint: parallel to the third side, half as long". L4 parallel arrows on FE and AD; row `FE = ½ AD`.

**sol2-p**: L1 triangle BEF tinted, ticks on BD, DE, parallel arrows on DP and EF. L2 a line parallel to EF slides out of D and lands on P. L3 P tagged "midpoint of BF", equal ticks on BP and PF; row `PD = ½ FE`. L4 step marks: PD 1, FE 2, AD 4 (outside bracket), then `AP = 4 − 1 = 3`.

**sol2-q**: L1 bow tie: triangles APQ and EFQ tinted, matching angle marks (A with E, P with F) from the parallel lines. L2 `AP : FE = 3 : 2`, then `PQ : QF = 3 : 2`; PF splits into 3 + 2 equal steps. L3 APF tinted, `APF = 30 ÷ 2 = 15`. L4 APF split into five equal thin triangles from A, three of them green: `3/5 × 15 = 9`; badge "9", soft chime. L5 two small cards: "Midpoints joined: new line" / "Other cuts: compare areas".

**traps**: one red card per choice, small figure beside it. Word 10, 12 and 8 on screen as "what you'd get if…".
L1 D: `30 ÷ 3 = 10`, BF with three false equal thirds in red. L2 the true P at the middle of BF, "first slice = 15". L3 A: AQF lit amber, "6 = next door". L4 E: `24 ÷ 2 = 12`, BQ with a red false midpoint next to the true P. L5 B: `24 ÷ 3 = 8` ✕, ABQ (24) with the green slice in it: `9 of 24 = 3/8`, next to `1/3 = 8/24`.

**variant**: variant figure and card. L1 "area 70", four base ticks. L2 D, E, F pop. L3 APQ shaded with "?".
**try2**: `<Countdown seconds={5}>`, variant card visible.
**variant-sol**: L1 `ABF = 35`. L2 brackets BE 3, EC 1, dashed QC, `ABQ = 3 · ACQ`. L3 `ACQ = 2x`, `ABQ = 6x`, `6x + x = 7x = 35`, `x = 5`, `ABQ = 30`. L4 QC out, dashed PC in, brackets BD 1, DC 3, `ACP = 3 · ABP`. L5 `ABP = 2y`, `ACP = 6y`, `APF = 3y`. L6 `2y + 3y = 5y = 35`, `y = 7`, `ABP = 14`. L7 `APQ = 30 − 14 = 16`; badge "16", chime at line end.

**recap**: L1 main figure, equal ticks on the base, three unequal coloured parts on BF. L2 strip "compare areas → subtract", `24 − 15 = 9`. L3 `<SignOff text="See you at the next one!">`.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook: "Fair / Split?" at 96 px, "Split?" in red. Figure big on the right: the main figure with the base in three equal coloured parts, APQ solid green with a big "?", no other numbers and no vertex labels.

## Title + thumb pairs considered
1. "Equal Thirds, So the Slice Is 10? | AMC 10 Triangle Area" + "Fair Split?" (chosen: names the real trap with its number, and ends in the search words)
2. "Is the Middle Slice 10? | AMC 10 Triangle Area Ratios" + "Equal Cuts?" (runner-up: shorter, but nothing says why 10 is tempting)
3. "Three Lines, One Shaded Slice | AMC 10 Geometry" + "How Big?" (no trap)
4. "Area 60, Cut by a Median | AMC 10 Triangle Area" + "Not a Third!" (needs the word median)
5. "One New Line Solves This Triangle | AMC 10 Geometry" + "Draw What?" (gives away the method)
Query test: "AMC 10 triangle area problem", "triangle area ratios midpoint", "shaded triangle area median": covered by the title and the first description lines.
