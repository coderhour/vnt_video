# Builder brief: 2026-11-15-cevians-midpoint-third

Question `amc_practice_amc8_geometry_template:c1-624` (AMC 8 geometry, difficulty 5). Answer **D = 16**. Variant answer **24**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line).

Choices (letters fixed): A 10, B 12, C 15, D 16, E 18.

## Global rules
- Never show 16 (or "4/5 of 20" evaluated) before `sol1-ratio` L3. Never show 24 before `variant-answer` L3.
- No animation may slide P along AD through other positions (it would pass the choice values). P is fixed.
- Spoken "A D" = segment `AD` on screen (KaTeX `\overline{AD}` or plain AD), "A P" = `AP`, etc.
- Colours: triangle + labels `#333333`; segment AD **primary `#0cc281`**; segment BE **secondary `#7b61ff`**;
  helper line DF **orange `#f59e0b`, dashed**; unit ticks on AC in neutral dark. Traps: red `#ef4343` border + ✗; correct: `#21c45d`.
  Seesaw weights = round purple-ish badges (`#7b61ff` fill, white number ≥ 48 px) sitting on the vertices.
- Stage above y ≈ 860. Labels and maths ≥ 48 px. `\dfrac` for any fraction. Right panel (x ≈ 1050–1880) for equation rows.

## Figure (base = the bank's SVG, accurate; P really is 4/5 of the way down AD)
Bank SVG units → screen: `X = 80 + 3.6·x`, `Y = 20 + 3.6·y`.

| pt | SVG | screen |
|---|---|---|
| A | (91.8, 30) | (410.5, 128) |
| B | (30, 200) | (188, 740) |
| C | (246.4, 200) | (967, 740) |
| D = mid BC | (138.2, 200) | (577.5, 740) |
| E = A + 2/3(C−A) | (194.87, 143.33) | (781.5, 536) |
| F = A + 5/6(C−A) (mid EC) | (220.63, 171.67) | (874.3, 638) |
| P = A + 4/5(D−A) = B + 3/5(E−B) | (128.92, 166.0) | (544.1, 617.6) |

AD is not perpendicular to BE (checked), the triangle is scalene: nothing misleading. Label placement as in the SVG
(A above, B lower-left, C lower-right, D below, E right of AC, P left of the crossing, F right of AC).
Unit ticks on AC: AC is 6 units (EC = 2, AE = 4) → tick points at A + k/6(C−A), k = 0..6 (E at k = 4, F at k = 5).
For the scenes that need room (the seesaw), the figure may be scaled down (e.g. s = 3.0) and moved left; keep the same SVG coordinates.

## intro (2 lines, ≤ 8 s) — figure on screen from frame 0
- Frame 0: full figure (triangle, AD green, BE purple, labels).
- L0: a ghost dot at the MIDPOINT of AD (SVG (115, 115) → screen (494, 434)) with tag "P here? → AP = 10?" in red, then a red ✗ over it.
- L1: the real P pulses (ring) at the crossing; a small "?" badge on segment AP. No numbers for AP.

## question (5 lines) — poster/keyframe: ~1 s into L4 (prompt + figure + all choices visible)
- L0 (name line): figure stays left; question card slides in right.
- L1: prompt text line 1; tick marks showing BD = DC (one tick on each half of BC).
- L2: "AE = 2·EC": two tick marks on AE side vs one on EC (or label `AE = 2\,EC`).
- L3: P labelled; AD and BE thicken briefly.
- L4: `AD = 20` label along AD; "AP = ?" ; Choices row A–E: 10, 12, 15, 16, 18.

## asked (3 lines)
- L0: AC divided into 3 equal pieces (two between A and E, one between E and C), small brackets "2" and "1".
- L1: whole AD bracket "20" (green); then AP highlighted (thicker green) with "?".
- L2: goal chip: `AP : PD = \;?` (Mark sweep).

## try1 (pause, hold 5): PauseCard, countdown seconds = 5, prompt + figure + choices visible.

## sol1-line — Solution 1: a parallel line (7 lines). Key visual: dashed orange DF, then triangle CDF shaded inside CBE.
- L0: chip "Strategy: draw a helper line".
- L1: dashed orange line draws from D to F (parallel to BE, label F); small "∥" arrows on DF and on BE.
- L2: shade triangle CBE light purple, then triangle CDF a deeper orange tint inside it.
- L3: mark the shared angle at C (arc) and corresponding angles at D and B (equal-angle marks) → "same shape".
- L4: brackets: CD = `\tfrac12` CB (use `\dfrac{1}{2}`), ticks BD = DC.
- L5: equation row `CF = \dfrac{1}{2}\,CE`.
- L6: F gets a "midpoint of EC" tag; ticks EF = FC.

## sol1-units (3 lines)
- L0: unit ticks along AC (0..6). Label "EC = 2 units", "AE = 4 units" (brackets).
- L1: EF = 1, FC = 1 brackets.
- L2: row `AF = 4 + 1 = 5` units (bracket A to F).

## sol1-ratio (4 lines) — answer reveal = strong motion beat #1
- L0: highlight triangle ADF (outline A–D–F, light green fill), PE and DF both with ∥ arrows (PE is part of BE: draw P→E thicker purple).
- L1: triangle APE gets its own deeper fill: "shrunk copy".
- L2: rows `\dfrac{AP}{AD} = \dfrac{AE}{AF} = \dfrac{4}{5}`.
- L3: row `AP = \dfrac{4}{5}\times 20 = 16` (16 appears ON "sixteen"); choice D lights green with Answer + chime at end of line.

## sol2 — Solution 2: balance a seesaw (6 lines). Figure shrinks left; a small seesaw icon top-right.
- L0: seesaw sketch (plank on a triangle pivot) with chip "Strategy: balance".
- L1: rule row `\text{weight} \times \text{distance}` left = right; on the icon, a heavy weight sits closer to the pivot.
- L2: badges "2" on B and "2" on C; D as pivot of BC (ticks BD = DC).
- L3: AC as a plank, pivot at E: EC bracket "1", AE bracket "2".
- L4: badge "1" on A; check row `1 \times 2 = 2 \times 1`.
- L5: badge "4" on D (B and C badges slide into D and sum): `2 + 2 = 4`.

## sol2-balance (5 lines)
- L0: AD as a plank, pivot at P; badges A = 1, D = 4.
- L1: row `AP : PD = 4 : 1` (heavier end D is closer to P: arrow showing short PD).
- L2: AD split into 5 equal parts of 4 (tick marks on AD, at A + k/5(D−A)); AP covers 4 parts: `4 \times 4 = 16`.
  (P sits exactly on the 4th tick — that is the check.)
- L3: BE as a plank: B = 2, E badge `1 + 2 = 3`.
- L4: row `BP : PE = 3 : 2`, so `BP = \dfrac{3}{5}\,BE` (BE ticks into 5 parts, BP = 3). Keep this row visible: the traps reuse it.

## sol2-pick (2 lines)
- L0: chip "Pick it when: lines from two corners cross inside a triangle".
- L1: two small cards side by side: "Parallel line → shows WHY" / "Seesaw → fast".

## traps — Common traps (7 lines). Small figure left; trap cards right, one per choice.
- L0: card A "10": ghost P at midpoint of AD (as in intro) ✗ "P is lower".
- L1: card B "12": `\dfrac{3}{5}\times 20 = 12` with "3/5 belongs to BE" ✗.
- L2: under B: `AD: 4:1` vs `BE: 3:2` side by side.
- L3: card C "15": badges B = 1 (red), C = 2, D = 3 → `\dfrac{3}{4}\times 20 = 15` ✗.
- L4: B badge corrects to 2 (green), D to 4.
- L5: card E "18": `PD = 20 - 18 = 2`, ratio `18 : 2 = 9 : 1` ✗ "too close to D" (true split 4 : 1).
- L6: habit card: "Don't guess a split from the picture. Prove it."

## variant — Your turn: a variant (2 lines)
- L0: new figure, same triangle shape but E moved to AE = 3·EC: E = A + 3/4(C−A) → SVG (207.75, 157.5) → screen (827.9, 587).
  New P = A + 6/7(D−A) → SVG (131.57, 175.71) → screen (553.6, 652.6). D still midpoint (ticks).
- L1: labels `AE = 3\,EC`, `AD = 28`, `AP = ?`.

## try2 (pause, hold 5): PauseCard with the variant figure and its text; countdown seconds = 5.

## variant-answer (6 lines)
- L0: badges B = 3, C = 3.
- L1: badge A = 1; row `1 \times 3 = 3 \times 1`.
- L2: D badge `3 + 3 = 6`; row `AP : PD = 6 : 1`.
- L3: AD ticks into 7 parts of 4; `6 \times 4 = 24` (24 on "twenty-four"), green answer chip + chime at end of line.
- L4: dashed orange DF on the variant figure (F = A + 7/8(C−A) → SVG (227.07, 178.75) → screen (897.5, 663.5));
  AC units: EC = 2, AE = 6, AF = 7.
- L5: row `\dfrac{6}{7}\times 28 = 24` ✓ "matches".

## recap (4 lines)
- L0: key-idea card: original figure with dashed DF: "Lines cross in a triangle → draw a parallel line through a midpoint".
- L1: triangles APE ⊂ ADF shaded, row `\dfrac{AP}{AD} = \dfrac{AE}{AF}`.
- L2: seesaw icon with badges 1 / 4, "Two tools, one answer".
- L3: `<SignOff start={at(scene, 3, 0.1)} text="See you at the next one!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Is P the midpoint?"** (alt: "Not 10. So what?" with "10" in red).
- The figure big (right ~60%): triangle, AD green, BE purple, P with a pulsing ring, ticks BD = DC, "AE = 2·EC" and `AD = 20`.
  No answer, no 4:1, no choice row, no helper line DF.

## meta.json
- title (61 chars): `AMC 8 Practice: Crossing Lines in a Triangle — Where Is P?`
- description:
  ```
  AMC 8 practice problem on two cevians crossing in a triangle, solved with a parallel line (similar triangles) and with mass points (a seesaw). (Level 5 of 5)
  D is the midpoint of BC, E splits AC two to one, and AD = 20. How long is AP?
  It looks like a guess, but one helper line makes it exact. We solve it two ways, show every trap, and leave you a variant to try.

  <chapter lines from tts.py>
  ```
- pinned_comment: `In triangle ABC, D is the midpoint of BC, AE = 2·EC, and AD meets BE at P. If AD = 20, what is AP? Comment your answer before you watch the solution!`
- created `2026-11-15`, question_id `amc_practice_amc8_geometry_template:c1-624`, posts `[]`.
