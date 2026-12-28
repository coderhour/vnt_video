# 2026-12-24-one-to-five-no-neighbors (amc_practice_amc8_counting_template:c1-702)
**Answer:** 14, choice C (index 2). **Variant** (1, 3, 4, 5, 7 in a row, same rule): 36.
**Prompt (verbatim):** How many ways can the numbers \(1\) to \(5\) be written in a row so that no two consecutive numbers, like \(3\) and \(4\), are next to each other?
**Choices:** A 10, B 12, C 14, D 16, E 20. No bank figure.
**Parent:** 2026-11-15-no-neighbor-digits (TWIN: same count, but asked as a five-digit number, choices 8, 10, 12, 14, 16, answer letter D there).
Reuse its tiles (colors 1 green, 2 violet, 3 amber, 4 blue, 5 pink), "found" tray, tree, block and friendship map. Lines are scene:line, counted from 0. 50 lines.

## Not on screen early
- 14 only in the choice row before sol1-middle:7; the tray never shows a total except 4, 8 and 6 as spoken.
- The pentagon only from sol2:3. The parent's intro moved the tiles into a pentagon: drop that, it gives away solution 2.
- 36 only from variant-sol:5. Parent's trap 8, variant 1 2 3 4 6 and its answer 20 as a variant are gone (20 is choice E here).

## Scenes
- intro:0 tiles 1 2 3 4 5 in a row; 3 and 4 bump, red ✗ between them.
- question:0 name line, card up; :1 full prompt, mark "no two consecutive numbers"; :2 the five choices pulse.
- asked: question and choices stay on screen. :0 parent asked:0 (red pair chips 1–2, 2–3, 3–4, 4–5); :1 row 1 3 5 2 4 with green ✓ in each gap; :2 no new visual, tiles nod.
- try1:0 pause card, question + choices.
- sol1:0-3 parent sol1 as is (neighbor table 1: 3 4 5 · 2: 4 5 · 3: 1 5 · 4: 1 2 · 5: 1 2 3; then 3 hops to an end and the middle).
- sol1-ends:0-4 parent's tree as is: 31425, 31524, 35142, 35241. Each "forces" shows its clash beside the row (5–4, 4–5, 2–1, 1–2). :5 "4 rows" into the tray, then all four flip (52413, 42513, 24153, 14253), "ends: 8" (parent lines 5 and 6 merged).
- sol1-middle:0-5 parent as is: block 1 3 5 / 5 3 1; front 13524, 53142; center 41352, 25314; back 42531, 24135; `2 + 2 + 2 = 6`. :6 `8 + 6`. :7 reveal 14, chip C green, chime at line end.
- sol2:0 tiles 1 to 5 in a row until the dots appear; then parent L0–L4 as is (six lines 1–3, 1–4, 1–5, 2–4, 2–5, 3–5; dots glide to the ring 1 3 5 2 4; shortcut 1–5 violet);
  :5 a marker walks one full ring trip, then `5 × 2 = 10`; :6 shortcut glows, tile 3 bumps the glued "1 5", red ✗, then goes to the front spot of the row; :7 amber trips 31524 and 35142 on the map, then backwards 42513 and 24153, "4"; :8 `10 + 4 = 14` ✓, tip chip.
- traps (red cards):0 A 10, map with the shortcut dashed red; :1 B 12, tray without 41352 and 25314; :2 D 16, `8 + 8`, then `2 + 2 + 2` over the three middle spots;
  :3 E 20, `5 × 4`, then rows that start with 1: 13524 and 14253 only (rows per first digit 1 to 5: 2, 3, 4, 3, 2).
- variant:0 tiles 1 3 4 5 7 (7 slate), rule chip "no consecutive numbers side by side". try2:0 pause.
- variant-sol (new):0 tile 4 glows, 3 and 5 crossed, friends 1 and 7; :1 `4 1 _ _ _` and `4 7 _ _ _`, then all 6 rows listed under each, "6 orders"; :2 `2 × 6 = 12`, every row flips backwards in place ("4 last"), `12 + 12 = 24`;
  :3 blocks `1 4 7` and `7 4 1`; :4 block + 3 + 5: all 6 orders listed under each block, `2 × 6 = 12`, then `24 + 12`; :5 reveal 36.
- recap:0-1 parent's two rule rows (beside them, tile 3 tries both ends, then the middle of 5 slots); :2 `<SignOff text="See you next time!" />`.

## Traps
- A 10: ring trips only, no 1–5 shortcut. - B 12: forgot the block in the center. - D 16: middle counted like the ends, 8 + 8. - E 20: four rows for every starting digit, 5 × 4.

## Thumb
Chip "AMC 8 Practice", hook **"Keep Them Apart!"** (last word red). Figure: five tiles 1 to 5 in a row, red ✗ between 2 and 3. Drop the parent thumb's pentagon of dots (key insight). No choices, no 14.
