# Builder brief: 2026-11-18-double-angle-perimeter

Question `amc_practice_amc8_geometry_template:c1-073` (bank SVG figure). Answer **C = 24**. Variant answer **BC = 19**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: real-world setup (sail + seam + ribbon).

Choices (letters fixed): A `15`, B `21`, C `24`, D `27`, E `33`.
Prompt on screen (bank text): "In triangle ABC, point D is on BC with BD = 6 and DC = 9. Also AB = AD and ∠ADB = 2∠ACB.
What is the perimeter of triangle ABD?"

## Global rules
- Never show 24 or "C" as the answer before `sol1-sides` L5 (after the short pause). Never show AD = 9 / AB = 9 before
  `sol1-sides` L2. Never show 19, 11 or 22 for the variant before `variant-answer`. No readouts that tick through values.
- Colors: figure strokes `#333333`; the "y" angle marks primary green `#0cc281`; the "2y" mark purple `#7b61ff`;
  equal-side tick marks dark. Red `#ef4343` = trap cards only; success `#21c45d` = answer badge.
- Angle notation on screen: `\angle ADB`, `y^\circ`, `2y^\circ`, `180^\circ - 2y^\circ`. No "[ABD]" or other jargon.
  Segment labels without bars: `AB`, `AD`. Math ≥ 48 px. Stage above y ≈ 860; equation rows on a right panel (x ≈ 1100–1860).
- Shown == said: the numbers listed per line must be on screen during that line, nothing extra.

## The figure (base = the bank's SVG, redrawn big with our helpers)
Maths coordinates in units, y up. B = (0, 0), D = (6, 0), C = (15, 0). Suggested mapping: 56 px per unit, B at screen
(180, 760) → D (516, 760), C (1020, 760).
- **OFF-SCALE apex (everything before `sol1-sides` L6): A = (3, 5)** → screen (348, 480). The bank's SVG is drawn TO SCALE
  (its AD really measures 9), so do NOT trace it: with A = (3, 5), AD measures about 5.8 and nothing measures to a choice.
  Small grey tag "not to scale" near the figure's top-right until the true-shape morph.
- **TRUE apex (from `sol1-sides` L6 on): A = (3, √72 ≈ 8.485)** → screen (348, ≈285). AB = AD = DC = 9 exactly,
  AC ≈ 14.7 (never shown).
- Segments: triangle ABC plus the seam AD. Tick marks: one tick on AB, one tick on AD (equal). Length labels: "6" under BD,
  "9" under DC. Vertex labels A, B, C, D ≥ 48 px.
- Angle marks: at C between CA and CB, label `y°` (green). At D between DA and DB (the LEFT angle), label `2y°` (purple).
  Later: at D between DA and DC (the right angle at D) label `180° − 2y°`; at A between AD and AC label `y°` (green).
- "Sail" dressing for the intro only: the triangle filled with pale cloth color, AD drawn as a dashed stitched seam, a thin
  ribbon (purple, 4 px) tracing around triangle ABD. Fades to the plain figure on `question` L0.

## intro (1 line, chapter "The question")
- L0 (frame 0): sail triangle (off-scale), seam AD stitched; ribbon outline runs around the smaller piece ABD with a "?"
  tag on the ribbon. No numbers.

## question (6 lines) — full prompt + choices on screen by ~8 s
- L0 ("Here it is on paper"): plain figure (off-scale) + prompt card at top. Highlight point D and side BC. No numbers.
- L1: labels "6" (BD) and "9" (DC) pop; the two tick marks on AB and AD pulse. Shown: 6, 9.
- L2: `2y°` mark at D and `y°` mark at C. Show the row `\angle ADB = 2\angle ACB`. Shown: 2.
- L3: triangle ABD fills light green (the smaller piece); Mark-sweep "perimeter of triangle ABD". No new numbers.
- L4: choices row A–E: 15, 21, 24, 27, 33. Poster fallback ~1 s into L4.
- L5: name line (shared clip). Nothing new.

## asked (2 lines)
- L0: trace AB, BD, DA in turn on the figure; row `AB + BD + DA`. No numbers.
- L1: row becomes `AB + 6 + DA`; AB and AD glow together (same tick); big "AD = ?" chip. Shown: 6.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt, off-scale figure and choices visible.

## sol1, Solution 1: chase the angles (6 lines). Figure left (still off-scale), angle rows right.
- L0: marks `y°` at C and `2y°` at D re-highlight. Rows: `\angle C = y^\circ`, `\angle ADB = 2y^\circ`. Shown: 2 (in 2y).
- L1: zoom/highlight point D: the two angles ADB (purple) and ADC (new orange-ish neutral fill) side by side on line BC.
  No numbers.
- L2: straight-line arc over D labelled `180^\circ`; row `\angle ADC = 180^\circ - 2y^\circ`; label `180° − 2y°` at D (right
  side). Shown: 180, 2.
- L3: triangle ADC outlined (thick); row `\angle DAC + \angle C + \angle ADC = 180^\circ`. Shown: 3 (small chip "3 angles"), 180.
- L4: row `y^\circ + (180^\circ - 2y^\circ) = 180^\circ - y^\circ`. Shown: 180, 2, y.
- L5: row `\angle DAC = 180^\circ - (180^\circ - y^\circ) = y^\circ`; green `y°` mark appears at A (between AD and AC).
  Strong beat #1 (the "aha"). Shown: 180, y.

## sol1-sides (7 lines)
- L0: the two green `y°` marks (at A in ADC, at C) pulse together; chip "2 equal angles". Shown: 2.
- L1: arrow from the angle at C across to side AD; arrow from angle DAC across to side DC. Same color for each pair.
  No numbers.
- L2: row `AD = DC = 9`; label "9" appears on AD. Shown: 9.
- L3: tick marks AB = AD pulse; "9" appears on AB; row `AB = AD = 9`. Shown: 9.
- L4: row `AB + BD + DA = 9 + 6 + 9`; trace the ribbon around ABD. Shown: 9, 6, 9.
- L5: `= 24` lands after the short pause; answer badge **C · 24**, chime at the END of the line. Strong beat #2.
- L6: morph A from (3, 5) up to the TRUE apex (3, √72); the "not to scale" tag fades; AD and DC both glow with "9".
  Shown: 9 (both labels). Keep this to-scale figure for the rest of the main question.

## sol2, Solution 2: the outside angle (7 lines). Figure true-scale, rows right.
- L0: purple `2y°` angle at D glows; label "outside angle" outside triangle ADC; triangle ADC outlined. Shown: 2 (in 2y).
- L1: the two far angles (at A: DAC; at C: y) glow; rule card: "outside angle = far angle + far angle". Shown: 2 ("two far").
- L2: two stacked rows `\angle ADC + \text{outside} = 180^\circ` and `\angle ADC + \text{far} + \text{far} = 180^\circ`;
  then morph them into ONE row `\angle ADC + \text{outside} = \angle ADC + \text{far} + \text{far}` (both are 180°),
  strike `\angle ADC` on BOTH sides of that row, leaving `\text{outside} = \text{far} + \text{far}`. Never strike inside a
  row that still ends in `= 180^\circ` (it would read false). Shown: 180, 2.
- L3: row `2y^\circ = \angle DAC + y^\circ`. Shown: 2, y.
- L4: subtract y both sides: show the step `2y^\circ - y^\circ = \angle DAC`, then `\angle DAC = y^\circ`; green mark at A.
- L5: tag card "outside angle = 2 × far angle". Shown: 2 (twice).
- L6: "→ the other far angle matches → 2 equal sides" with the AD/DC pair glowing. Shown: 2.

## traps (9 lines). Red trap cards, choice chip at the card's left; true-scale figure small at left.
- L0: card A `15`: row `6 + 9 = 15`. Shown: 15, 6, 9.
- L1: highlight BC (whole bottom) red; ribbon around ABD in green for contrast; strike the WHOLE `6 + 9 = 15` row.
- L2: card B `21`: AB relabelled "6" in red; row `6 + 6 + 9 = 21`. Shown: 21, 6, 6, 9.
- L3: tick marks on AB and AD flash; a red "×" between AB and BD. Strike the whole B row. No new numbers.
- L4: card D `27`: BD relabelled "9" in red; row `9 + 9 + 9 = 27`. Shown: 27, 9, 9, 9.
- L5: BD back to "6", AB and AD "9" glow. Strike the whole D row. Shown: 6, 9.
- L6: card E `33`: DC traced red; row `24 + 9 = 33`. Shown: 33, 24, 9.
- L7: triangle ADC shaded light grey "other piece"; strike the whole E row.
- L8: habit card: "outside angle = 2 × far angle → look for 2 equal sides next to it". Shown: 2.

## variant (2 lines, chapter "Your turn: find BC")
- Variant figure, units: B = (0, 0), D = (8, 0). **OFF-SCALE before the pause: A = (4, 5), C = (16, 0)** (true C is at 19,
  true A at (4, √105 ≈ 10.25); the off-scale drawing must not measure to 19). Tag "not to scale". Suggested 45 px/unit.
- L0: new card: "AB = AD, ∠ADB = 2∠ACB". Tick marks on AB, AD; `2y°` at D, `y°` at C. Shown: 2.
- L1: card adds "BD = 8, perimeter of ABD = 30. BC = ?"; "8" under BD; "?" under the whole BC. Shown: 8, 30.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card + off-scale figure visible.

## variant-answer (4 lines, chapter "BC: the answer")
- L0: green `y°` at A appears; rows `\angle DAC = \angle C`, `AD = DC`. No numbers.
- L1: row `AB + AD = 30 - 8 = 22`. Shown: 30, 8, 22.
- L2: row `AD = 22 \div 2 = 11`; "11" on AB, AD and DC; morph to the TRUE shape (A → (4, √105), C → (19, 0)). Shown: 22, 2, 11.
- L3: row `BC = BD + DC = 8 + 11 = 19` (19 after the short pause); green badge **19**, chime at END. Shown: 8, 11, 19.

## recap (3 lines, chapter "Recap")
- L0: card "Outside angle = the 2 far inside angles, added together", with the true-scale main figure, 2y° at D, y° at A
  and at C. Shown: 2.
- L1: second card line: "Outside angle = 2 × far angle → 2 equal angles → 2 equal sides"; AD and DC glow. Shown: 2.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy angle hunting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Twice the Angle?"** (2y in purple).
- Figure: the OFF-SCALE main figure, big: ticks on AB and AD, "6" and "9" on the base, `2y°` at D (purple), `y°` at C
  (green), AD highlighted with a "?" on it. Never 24, never "9" on AD/AB, no choice row, no captions.

## meta.json text (step 7 format)
- **title** (61 chars): `One Angle Twice Another: Find the Perimeter | AMC 8 Geometry`
- **description**:
  ```
  In triangle ABC, BD = 6, DC = 9, AB = AD, and angle ADB is twice angle ACB. What is the perimeter of triangle ABD?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on triangle angles, solved with a straight-line angle chase and the exterior angle theorem. (Level 5 of 5)
  Vantee solves it two ways, explains every wrong choice, and gives you a variant to try.
  Plus: why an outside angle always equals the two far angles added together.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `In triangle ABC, point D is on BC with BD = 6 and DC = 9. Also AB = AD and angle ADB = 2 × angle ACB. What is the perimeter of triangle ABD? Comment your answer before you watch the solution!`
