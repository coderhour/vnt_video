# Build brief: 2026-12-24-pen-one-middle-fence
Question `amc_practice_amc8_mixed_template:c1-872`. Answer **416 (C, index 2)**, pen 16 by 26. Variant (70 m) answer **204**, pen 12 by 17.
Parent: none (NEAR 2026-10-29-triangle-in-square, unrelated). No bank figure.
Prompt (verbatim): A rectangular pen is made with exactly \(100\) meters of fence: the four sides, plus one fence across the middle, parallel to two of the sides, that splits it into two parts. Every side length is a whole number of meters. What is the largest possible area of the pen, in square meters?
Choices: A \(400\) · B \(414\) · C \(416\) · D \(450\) · E \(625\)

## Global rules
- Line numbers are 1-based within a scene; `narration.json` + `verify.py` are the contract. Stage above y = 860, numbers >= 48 px, badge "AMC 8-style · Level 4".
- Purple #7b61ff = unknown / in focus, green #0cc281 = found, red #ef4343 = trap or fails, #21c45d = correct choice. One `=` per row, no decimals.
- Question card and A-E choice row together from the "five choices" line at the latest and through try1 (Countdown 5 s). try2 keeps the variant question, no choices.
- Reveal lines: value and choice chip appear on that line only (one strong beat + chime). recap last line = SignOff card.
- W = up-and-down length (3 fences: left, middle, right), purple. L = left-to-right length (2 fences: top, bottom), green. Colors fixed everywhere.

## Figures (px, y down; pen on grass tint, wooden rails)
- **F1 off-scale** (intro to try1, thumb): x 160-904, y 300-610 (744 x 310), middle fence at x 532. Note "not drawn to scale". Labels only "100 m of fence", then W and L (asked L2). Measured as a ruler it gives nearest 400, not 416 (asserted).
- **F2 true**: 16 by 26 at 28 px per m: x 160-888, y 250-698 (728 x 448), middle fence x 524.
- **F3 variant off-scale**: F1 again with "70 m of fence". **F4 variant true**: 12 by 17 at 42 px per m: x 160-874, y 260-764 (714 x 504), middle x 517.
- **Table** (right half): columns W, L, area. Strips = 1-m-wide rectangles on the pen.

## Scenes
- **intro**: F1 fences draw in from a rolling fence coil; "100 m".
- **question**: L2 pen, L3 the four sides light up, then the middle fence drops in; L4 middle + left + right flash together; L5 choices.
- **asked**: L1 count badges 1-2-3 on the up-down fences, 1-2 on the others. L2 labels W, L; goal box "biggest W x L".
- **sol1-list**: L1 the five pieces slide into one long line, row 3W + 2L = 100. L2 "even" tags on 2L, 100, 3W, W. L3-4 table row 10 | 35 | 350. L5 arrows "W +2", "L -3". L6 rows 12 | 32 | 384 and 14 | 29 | 406.
- **sol1-peak**: at 14 by 29, true scale (25 px per m): L1 pen becomes 16 by 26, two green strips of 26 added, +52. L2 three red strips of 14 removed, -42, net +10. The new row shows 16 | 26 | ? until L7. L3 +46, L4 -48, red arrow down (row 18 | 23 with no area yet). L5 gain list 52, 46 shrinking and loss list 42, 48 growing, as arrows only. L6 F2 + "406 + 10". L7 reveal 416, chip C.
- **sol2**: L1 one bar of 100 cut into 3W | 2L. L2 row 3W x 2L = 6 x area. L3 bar cut 50 | 50, 2500; then cut moves by 2, "2500 - 4". L4 cut slides away in steps, product bar shrinks. L5 marks at the multiples of six 42, 48, 54 near 50; 48 lit. L6 48 | 52, 2496. L7 416.
- **traps**: red cards in the order A 20 x 20, B 18 x 23, D 6 x 450 = 2700 > 2500, E 25 x 25 (the four sides use all 100 m; middle fence missing, dashed).
- **variant / try2**: F3. **variant-answer**: L1 bar of 70 at 35 | 35. L2 36 lit. L3 F4 with W = 12, L = 17, "12 x 17". L4 reveal 204.
- **recap**: L1 F2 and its equation; L2 middle fence flashes, sign-off.

## Not on screen
416, "16" or "26" before sol1-peak L1 (416 before L7); 48 | 52 before sol2 L5; 414 only as a choice before traps; 204, 12, 17 before variant-answer L3.

## Traps
A square 20 x 20. B W = 18, one step past the peak. D too big: shares would multiply to 2700, max 2500. E middle fence forgotten.

## Thumb
Chip "AMC 8 Practice", hook "Most Room Wins?" (last word red), F1 with "100 m" on the fence. No W, L or areas.

## As built (differences from the plan above)
- question/asked/try1: question card left (x 60-1160), choices below it, small off-scale pen (520 x 217, same 744:310 shape) on the right with "100 m of fence" + "not drawn to scale"; asked adds count dots and a goal card; try1 adds a 0.65-scale countdown ring.
- sol1-list: grey 100 m bar turns into 3 W + 2 L pieces; table (W | L | area) on the right from L3. sol1-peak: true-scale pen (25 px/m) with green/red strips, table on the right, F2 at 28 px/m in L6-L7.
- sol2: bar cut 45/55 -> 50/50 -> 50-2 | 50+2 -> far steps with a shrinking product bar; zoomed number line of multiples of 6 (36-66).
- "416 m²" pill sits below the pen, "204 m²" ends the 12 × 17 row, so the middle fence stays visible; variant card is 4 lines with the pen below it.
- traps: pens all at 17 px/m; D compares a 2700 bar with a 2500 bar.
