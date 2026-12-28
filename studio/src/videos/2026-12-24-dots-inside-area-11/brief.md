# Build brief: 2026-12-24-dots-inside-area-11
AMC 8-style, `amc_practice_amc8_geometry_template:c1-384` (level 5). Answer **12** (choice E, index 4; 6 dots inside). Variant (area 14, edge dots = 4 × inside dots): **20** (5 inside).
Parent: `2026-12-14-twice-the-inside-dots` (Pick's rule; two shapes → ONE unknown shape). TWIN, app only.
Prompt (verbatim): "A shape has its corners on dots of dot paper, with the dots \(1\) unit apart. Its area is \(11\). The number of dots on its edges is twice the number of dots inside it. How many dots are on its edges?"
Choices A–E: 6, 8, 10, 11, 12. No bank figure.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920×1080, stage above y ≈ 860.
Colours: inside dots green `#0cc281`, edge dots violet `#7b61ff`, everywhere (figure, bars, rows). Use `lib/grid.tsx`.

## Figures (dot coordinates, y up; 90 px per unit)
- **Pre-pause** (intro, question, asked, try1): dot paper with a grey fogged card and a big "?" over it. **Never a drawn outline**: it could be counted.
- **Test square** (parent): (0,0) (2,0) (2,2) (0,2), 8 edge dots, 1 inside.
- **Real shape** (`sol1-shape` on): (0,0) (4,0) (4,2) (2,3) (0,3) = the 4 × 3 rectangle with its top right corner cut off (triangle (4,2) (4,3) (2,3)).
  Edge dots, in order: (0,0) (1,0) (2,0) (3,0) (4,0) (4,1) (4,2) (2,3) (1,3) (0,3) (0,2) (0,1) = 12. Inside: x 1–3, y 1–2 = 6. The slanted side hits no other dot.
- **Variant shape** (only on variant-answer L6, small): (0,0) (6,0) (6,2) (1,2) (1,4) (0,4): 20 edge dots, 5 inside (1..5, 1).

## Not on screen before
- `sol1-groups` L5: 12 as a count, ✓ on E, "6 inside" (L6). At L3 write `? − 1 = 11`, not the sum.
- `variant-answer` L5: 20; 15 and 5 only on L3. Variant and try2 cards: question only, no choices.

## Scenes (parent scene → change)
- **intro** (Intro): fogged card, clue chips "Clue 1", "Clue 2" still blank.
- **question** (Question): L1 card in, unit "1" between two dots. L2 chips fill: "area = 11", "edge = 2 × inside". L3 goal and choice row. L4 nothing new.
- **asked** (Asked): L1 rows "Area: 11", "Edge dots: 2 × inside dots", "Edge dots: ?". L2 a lone corner of an outline (two short strokes), its corner dot violet.
- **try1**: PauseCard, countdown 5.
- **sol1** (Sol1): unchanged. Rule: `Area = inside dots + ½ × edge dots − 1`.
- **sol1-groups** (new; the parent's block bars): L1 violet bar "edge dots" = two equal halves; one half matches the green "inside" bar in length.
  L2 green bar + equal violet bar − 1. L3 the two bars, braced `?`, `? − 1 = 11`. L4 both bars merge into the full violet "edge dots" bar. L5 `12` big, E green ✓, strong beat,
  chime at line end. L6 `12 ÷ 2 = 6`, `6 + 6 − 1 = 11`. Bars carry NO dots you can count before L5.
- **sol1-shape** (Sol1Shapes, new figure): L1 rectangle, "4", "3", `4 × 3 = 12`. L2 triangle snipped, slides away, `½ × 2 × 1 = 1`. L3 `12 − 1 = 11`.
  L4 edge dots light one by one to 12, inside dots to 6, `12 = 2 × 6`.
- **sol2** (new; table edge / inside / area, one row per choice): L2 row 11 crossed out "odd". L3 row 6 | 3 | 5. L4 rows 8 | 4 | 7 and 10 | 5 | 9. L5 row 12 | 6 | 11 green ✓.
  L6 arrows edge → area, "− 1" on every row. L7 pill "Few choices? Test them".
- **traps** (Traps): L1 A "6 inside". L2–L3 B `inside + ALL edge − 1`: three bars, `3 groups − 1 = 11`, 4 inside, 8 on the edges ✗. L4 C `11 − 1 = 10`, minus turns into plus.
  L5 D "area 11 ≠ edge dots".
- **variant** / **try2**: new fogged card; L1 "area = 14", L2 "edge = 4 × inside", "Edge dots = ?". Countdown 5.
- **variant-answer**: L1 four violet blocks, half of them kept: 2. L2 1 green + 2 violet blocks − 1 `= 14`. L3 `3 groups = 15`, `1 group = 5`. L4 `4 × 5 =`.
  L5 `20` green, chime at line end. L6 `5 + 10 − 1 = 14` ✓ + the L shape.
- **recap**: L1 rule row. L2 bars. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy dot counting!" />`.

## Traps, one line each
A 6 = inside count · B 8 = edge dots not halved · C 10 = 11 − 1 · D 11 = the area itself.

## Thumb
Chip "AMC 8 Practice", hook **"Crack the Shape"** (last word red). Dot paper, fogged card with "?", tags "area 11" and "edge = 2 × inside". No outline, no dot count.
The parent's thumb draws Nora's triangle (8 edge dots = trap B here): don't reuse it.

## As built (differs from the plan above)
- asked / pauses also show the question card, choices and fogged panel. Real shape at 140 px per unit, variant shape at 62.
- sol1-groups L3 also shows `? = 11 + 1`; the merged bar and the 12 stay through L6.
- sol2 L6: a fourth column `edge dots − 1` on every row instead of arrows. Trap B also shows `3 groups = 12, 1 group = 4`.
