# Builder brief: 2026-11-19-rectangle-three-triangles

Question `amc_practice_amc8_geometry_template:c1-316` (difficulty 5). Answer **C = 24**. Variant answer **14** (ABE = 8, ADF = 9, ECF = 5).
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). **49 lines.** `caption_digits: true`.
Hook pattern: **trap-first** (36 = the three corner areas added, the bank's choice_note).

Prompt (bank): "Points E and F are on sides BC and DC of rectangle ABCD. Triangles ABE, ECF and ADF have areas 15, 9 and 12.
What is the area of triangle AEF?" Choices (letters fixed): A 18, B 21, C 24, D 27, E 36.
The bank explains only 36; the 18 story and the A/B/D test are ours (reproduced in verify.py).

## Global rules
- Never show 24 (as AEF's area) or 60 (the rectangle) before `sol1-area` (60 first appears on L0, 24 on L1); the overlap box's 12 only from `sol2-product` L3 (the 12 corner-area label is fine everywhere).
  No slider or readout that sweeps through a choice value.
- Never show 14, 36-as-variant-rectangle or 8-as-variant-box before `variant-sol`. The variant's numbers 16, 18, 10, 44, 288 also only in `variant-sol`.
- Say/write "area of triangle ABE" or "△ABE = 15"; never bracket area notation.
- Colors: ABE primary `#0cc281` @ 30%, ADF secondary `#7b61ff` @ 30%, ECF amber `#f5a524` @ 30%, middle AEF grey `#dddddd`
  (the bank's shading) with a "?" until the answer. Overlap box (Solution 2): red-pink `#ef4343` @ 25% with a hatched/striped fill
  so it reads as "counted twice". Traps: red `#ef4343` border + ✗, strike the WHOLE row (result included).
- Math ≥ 48 px (`\dfrac`), stage above y ≈ 860, equation rows on a right panel (x 820–1880), one idea per row.
- Area formula for the right triangles is always written `\dfrac{\text{leg} \times \text{leg}}{2}` with numbers, e.g. `\dfrac{10 \times BE}{2} = 15`.

## Figure 1: the question figure (OFF-SCALE, used before the pause, in traps and in the Thumb)
The bank SVG is drawn TO SCALE (BE/BC = 1/2, DF/DC = 2/5 give AEF exactly 24 by measuring). Do NOT use its E and F.
Use the bank's rectangle and labels, but move E and F (verify.py prints them, bank SVG units): A (32,164), B (252,164), C (252,32),
D (32,32), **E (252, 82.2)**, **F (93.6, 32)** (BE/BC drawn 0.62, DF/DC drawn 0.28). Measuring this drawing gives about 20, 35 or 27
for AEF depending on which label you scale from, never nearest 24 (checked in verify.py).
Screen map (bank units → px): X = 160 + 2.6·(x − 32), Y = 220 + 2.6·(y − 32) →
A (160, 563), B (732, 563), C (732, 220), D (160, 220), E (732, 350), F (320, 220).
Vertex labels 48 px: A below-left (130, 610), B below-right (765, 610), C above-right (765, 200), D above-left (130, 200),
E right (770, 365), F above (320, 185). Area labels 48 px at centroids: "15" in ABE (560, 500), "9" in ECF (600, 262),
"12" in ADF (205, 340), "?" in AEF (410, 385). Segments AE, EF, FA dark, rectangle outline dark.

## Figure 2: the to-scale rectangle (Solution 1 from sol1 L3 on, Solution 2)
Units, maths y up: A (0,0), B (10,0), C (10,6), D (0,6), E (10,3), F (4,6).
Screen map: X = 160 + 57·x, Y = 600 − 57·y → A (160,600), B (730,600), C (730,258), D (160,258), E (730,429), F (388,258).
Side labels 48 px: "10" under AB (445, 650); "3" right of BE (765, 520); "3" right of EC (765, 345); "4" above DF (274, 225);
"6" above FC (559, 225); "6" left of AD (120, 430) only when BC = 6 is said. Corner areas at centroids: 15 (540, 545), 9 (616, 315), 12 (236, 372).
Guess state (sol1-try L0–L2): BC = 4 → C (730, 372), D (160, 372), E (730, 429), F (502, 372) (DF = 6, FC = 4, EC = 1).
Switch from BC = 4 to BC = 6 with a crossfade (or a cut), not a smooth height tween (in-between heights don't fit the areas).

## intro (1 line), chapter "The question"; Figure 1 on screen from frame 0
- L0 (14 words): figure drawn (fast self-draw ≤ 0.6 s) with 15, 9, 12. On "Fifteen plus twelve plus nine is thirty-six" the three labels
  fly into a row `15 + 12 + 9 = 36` above the figure (red). On "the shaded triangle is NOT thirty-six" AEF pulses grey with "?",
  and the "36" gets a red ✗ (it's only the corners). Don't repeat the hook in the question scene.
Numbers shown == said: 15, 12, 9, 36.

## question (5 lines)
- L0: question card (right panel, header chip "AMC 8-style") with the full prompt + choices row A–E (18, 21, 24, 27, 36), all
  visible by ~1 s into L0 (full question on screen by ~8 s). Mark-sweep "E on BC, F on DC"; E and F pulse on the figure.
- L1: Mark-sweep the three areas; ABE (green), ECF (amber), ADF (purple) tint in turn as they are named, numbers pulse.
- L2: Mark-sweep "area of triangle AEF"; AEF glows, "?" pulses.
- L3: choices row highlight passes A→E in time with the words (no choice singled out).
- L4: "Hi, I'm Vantee." (name line; no extra visual).
Numbers: L1 15, 9, 12; L3 18, 21, 24, 27, 36.

## asked (2 lines)
- L0: the three corners tint (colors above, their numbers stay on the figure); goal chip "AEF = ?" by the middle triangle.
- L1: chip "no side lengths, only areas"; the four sides of the rectangle get grey "?" marks.

## try1 (pause, hold 5): `<Countdown seconds={5}>`, question card + Figure 1 visible.

## sol1, chapter "Solution 1: pick a friendly rectangle"
- L0: a mini copy of Figure 1 (about 300 × 180 px, same shape) stretches to twice as wide and half as tall (600 × 90): the strong
  motion beat #1. Labels "× 2 wide", "÷ 2 tall". The area labels 15, 9, 12 ride along unchanged.
- L1: highlight one corner triangle at a time (ABE: flat leg AB, upright leg BE), leg labels "× 2" on the flat leg, "÷ 2" on the upright leg.
- L2: row `\text{flat} \times 2,\ \text{upright} \div 2 \Rightarrow \text{same area}`; check marks by 15, 9, 12, the rectangle outline, and the middle "?".
- L3: crossfade to Figure 2's outline (width only): AB labelled "10" (no height yet; draw the top side dashed / faint).
- L4: rows `\dfrac{10 \times BE}{2} = 15`, `BE = 3`; label "3" on BE.
Numbers: L0 (twice/half shown as × 2, ÷ 2); L3 10; L4 10, 2, 15, 3.

## sol1-try
- L0: BC drawn at 4 (guess state); label "BC = 4?" and a note `BC > 3`.
- L1: rows `\dfrac{4 \times DF}{2} = 12`, `DF = 6`; F placed at DF = 6, label "6".
- L2: rows `EC = 4 - 3 = 1`, `FC = 10 - 6 = 4`, `\triangle ECF = \dfrac{1 \times 4}{2} = 2`; ECF shaded amber, tag "too small" red with ✗ next to "need 9"
  (strike the whole ECF row including the 2).
- L3: crossfade to BC = 6 (Figure 2 full). Rows `\dfrac{6 \times DF}{2} = 12`, `DF = 4`; labels "6" on AD, "4" on DF.
- L4: rows `EC = 6 - 3 = 3`, `FC = 10 - 4 = 6`, `\triangle ECF = \dfrac{3 \times 6}{2} = 9` ✓ (green check).
- L5: small arrows on the figure: "taller → EC ↑, DF ↓, FC ↑" and "shorter → the opposite"; chip "BC = 6 is the only fit".
Numbers: L0 3, 4; L1 4, 2, 12, 6; L2 4, 3, 1, 10, 6, 4, 2; L3 6, 2, 12, 4; L4 6, 3, 3, 10, 4, 6, 9; L5 6.

## sol1-area
- L0: row `10 \times 6 = 60` (rectangle glows); row `15 + 9 + 12 = 36`.
- L1: row `60 - 36 = 24` ("24" on "twenty-four"); "24" replaces "?" in AEF; Answer badge **C · 24**, choice C green, chime at END of line.
  Motion beat #2.
Numbers: L0 10, 6, 60, 15, 9, 12, 36; L1 60, 36, 24, C.

## sol2, chapter "Solution 2: double the triangles"
Figure 2 without side labels (clean), corner areas 15, 9, 12 shown, AEF "?" hidden away (only the outer triangles matter here).
- L0: chip "double each corner triangle".
- L1: ABE's mirror copy fills the bottom strip (A,B,E + point (160,429)): strip green, "30" in it. Then ADF's copy fills the left strip
  (A, D, F + point (388,600)): purple, "24" in it. The two strips are semi-transparent, so their overlap at A looks darker.
- L2: ECF's copy fills the corner box at C (F, C, E + point (388,429)): amber, "18" in it.
- L3: the darker overlap box at A (160,429)–(388,600) gets the hatched red fill, label "overlap box"; tag "counted twice".
- L4: row `30 + 24 + 18 = 72`; row `\text{rectangle} + \text{box} = 72`.
Numbers: L1 30, 24; L2 18; L4 30, 24, 18, 72.

## sol2-product
- L0: side labels as letters: AB along the bottom, AD up the left, BE and DF on the overlap box's sides (the box's height = BE, its width = DF;
  draw small brackets). Rows `\text{rectangle} = AB \times AD`, `\text{box} = BE \times DF`.
- L1: row `(AB \times AD) \times (BE \times DF) = (AB \times BE) \times (AD \times DF)` with the swapped partners color-matched to the strips;
  under it `= 30 \times 24`.
- L2: row `\text{rectangle} \times \text{box} = 30 \times 24 = 720`.
- L3: puzzle card: `? + ? = 72`, `? \times ? = 720` → `60 + 12 = 72` ✓, `60 \times 12 = 720` ✓.
- L4: row `\text{rectangle} > 36 \Rightarrow 60`, row `60 - 36 = 24` ✓ (choice C chip again, chime at END).
- L5: card "Pick it when guessing gets messy: areas only".
Numbers: L1 30, 24; L2 30, 24, 720; L3 72, 720, 60, 12; L4 36, 60, 60, 36, 24.

## traps, chapter "Common traps". One red-bordered card per choice; strike the whole wrong row.
Figure 1 small on the left for reference.
- L0: **E 36**: row `15 + 12 + 9 = 36` with the three corners tinted, tag "that's the OUTSIDE", AEF stays grey; ✗.
- L1: same card, second row: `30 + 24 + 18 = 72` (box forgotten, box greyed out), `72 - 36 = 36`, strike.
- L2: **A 18**: row `36 \div 2 = 18`, tag "a guess", strike.
- L3: test table header: choice | rectangle | box | rect × box. Rows appear: A 18 → 54, B 21 → 57, D 27 → 63 (choice + 36).
- L4: box column fills: 18, 15, 9 (72 − rectangle).
- L5: product column: 972, 855, 567, each ≠ 720 in red, strike each row; the C row (24 → 60, 12, 720 ✓) may stay as a faint green reference
  row ONLY if it was already shown (it was, in sol2): fine to show it here.
Numbers: L0 36, 15, 12, 9; L1 36, 30, 24, 18, 72, 36; L2 18, 36; L3 36, 54, 57, 63 (+ 18, 21, 27 as choice labels); L4 72, 18, 15, 9;
L5 972, 855, 567, 720.

## variant, chapter "Your turn: new corner areas"
Variant figure (OFF-SCALE; true BE/BC = 4/9, DF/DC = 1/2; draw BE/BC = 0.70, DF/DC = 0.25, verify.py checks it isn't measurable):
same screen frame as Figure 1: A (160, 563), B (732, 563), C (732, 220), D (160, 220), **E (732, 323)**, **F (303, 220)**.
Labels: "8" in ABE (~(560, 480)), "5" in ECF (~(590, 255)), "9" in ADF (~(205, 335)), "?" in AEF (~(400, 370)).
- L0: figure draws; the three areas appear as said (8, 9, 5).
- L1: prompt card "Area of triangle AEF?". No choices.
Numbers: L0 8, 9, 5.

## try2 (pause, hold 5): `<Countdown seconds={5}>`, variant figure + prompt visible.

## variant-sol
- L0: rows `8 \times 2 = 16`, `9 \times 2 = 18`, `5 \times 2 = 10`; `16 + 18 + 10 = 44`; `\text{rectangle} + \text{box} = 44`.
- L1: `\text{rectangle} \times \text{box} = 16 \times 18 = 288`; puzzle `36 + 8 = 44`, `36 \times 8 = 288`.
- L2: `8 + 9 + 5 = 22`; `\text{rectangle} > 22 \Rightarrow 36` (8 struck).
- L3: `36 - 22 = 14` ("14" on "fourteen"), answer badge **14**, chime at END of line.
Numbers: L0 16, 18, 10, 44; L1 16, 18, 288, 36, 8; L2 8, 9, 5, 22, 36, 8; L3 36, 22, 14.

## recap, chapter "Recap"
- L0: Figure 2 with the three doubled pieces (two strips + corner box) re-filling quickly.
- L1: rule card: `\text{rectangle} + \text{box} = 2 \times (\text{all three corners})` and
  `\text{rectangle} \times \text{box} = (2 \times ABE) \times (2 \times ADF)` (both are exactly true for any E on BC, F on DC).
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy puzzling!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px, red): **"NOT 15 + 12 + 9"**. Figure: Figure 1 (off-scale), big, corners tinted with 15, 9, 12,
middle grey with a big "?". No 24, no 60, no strips, no choice row, no captions.

## meta.json text
- title (55 chars): `15 + 12 + 9 = 36... But Not the Answer | AMC 8 Geometry`
- description:
  ```
  Three corner triangles of a rectangle have areas 15, 9 and 12. What is the area of the triangle left in the middle?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on the area of a triangle inside a rectangle, solved by stretching to a friendly rectangle and by doubling the corner triangles into strips (Level 5 of 5)
  ```
  (then the chapter lines from tts.py)
- pinned_comment: `Points E and F are on sides BC and DC of rectangle ABCD. Triangles ABE, ECF and ADF have areas 15, 9 and 12. What is the area of triangle AEF: 18, 21, 24, 27 or 36? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_geometry_template:c1-316"`, `"created": "2026-11-19"`, `"posts": []`.
