# Build brief: 2026-12-24-one-digit-repeats-forever

AMC 8-style, Level 4. Question `amc_practice_amc8_arithmetic_template:c1-141`. Answer **6** (choice D, index 3). Variant (n from 21 to 50) **5**.
Bank prompt (verbatim): "For how many whole numbers \(n\) from \(2\) to \(20\) does \(\frac{1}{n}\) repeat forever with a repeating part of just one digit, like \(\frac{1}{6} = 0.1\overline{6}\)?"
Choices A–E: 2, 3, 5, 6, 7.
Nearest video by wording `2026-12-21-two-power-plus-n` is a different problem (NEAR, new script). No figure, nothing to scale.
Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before the pause: no sorting of the tiles, no tally, no other decimal than 1/6 (and the generic teaser of the intro).
- Before sol1-rest L5: no count of the working tiles (no "6 found", no `4 + 2`); L4 shows "count = ?". The chip 6 has no ✓. The n = 6 tile is fine.
- No "3 or 9 × (2s and 5s)" before sol2. Before variant-answer L6: no 5 as a count, no list of the five numbers before L2.

## Shared visual
19 number tiles, n = 2 … 20. Three trays: "stops" (grey), "one digit repeats" (green #0cc281), "longer block" (violet #7b61ff).
Decimals: repeating digits coloured, with a bar on top and "…".

## Scenes
- intro L1: a decimal tape prints digits that run off the right edge, "0.????…"; a digit wheel sticks. No fraction named.
- question L1: prompt card in; L2: highlight "2 to 20"; L3: highlight "just one digit" and 1/6 = 0.16̅; L4: chips A–E light one by one.
- asked L1: 0.1666…, the 1 grey ("once"), the 6s coloured. L2: tag "may start later", "one digit, over and over".
- try1: PauseCard, countdown 5, prompt and choices visible.
- sol1-stop L1: tiles 2–20 in a row; `1/4 = 0.25`. L2: "only 2s and 5s → stops", `10 = 2 × 5`. L3: 2, 4, 5, 8, 10, 16, 20 drop into the grey tray.
- sol1-three L1: `1/3 = 0.333…`, `1/9 = 0.111…`. L2: `1/6 = 0.1666…`, `1/12 = 0.08333…`. L3: `1/15 = 0.0666…`, `1/18 = 0.0555…`. Each tile goes to the green tray.
- sol1-rest L1: 7, 11, 13, 14, 17, 19 light. L2: `1/11 = 0.0909…` (block 09), `1/7 = 0.142857…` (block 142857). L3: 13, 14, 17, 19 with
  "block length 6, 6, 16, 18"; all to the violet tray. L4: green tray, "count = ?". L5: `6`, chip D green (strong beat, chime at line end).
- sol2 L1: "What is it made of?". L2: `1/9 = 0.111…`, `2/9 = 0.222…`, "one digit = ninths". L3: `0.1666… = 1.666… ÷ 10`, `10 = 2 × 5`.
  L4: `n divides 9 × 10 × 10 …`, prime blocks 3, 3, 2, 5, 2, 5 …. L5: "3 or 9" × "only 2s and 5s" (none is fine too). L6: `1/12 = 75/900 = (75/9) ÷ 100`, point moves two places.
  L7: `3×1, 3×2, 3×4, 3×5` = 3, 6, 12, 15; `3 × 8 = 24` crossed. L8: `9×1, 9×2` = 9, 18; `9 × 4 = 36` crossed. L9: `4 + 2 = 6`. L10: tip pill "long list → factor".
- traps, red cards: L1 E the grey tray (7 tiles). L2 A tiles 3, 9; L3 `1/6 = 0.1666…` "starts late: still counts". L4 B tiles 3, 6, 9 with a wall after 10.
  L5 C the green tray with 6 missing, then 6 slides back.
- variant L1: card "n from 21 to 50". try2: PauseCard, countdown 5.
- variant-answer L1: "3 or 9 × only 2s and 5s". L2: `3 × 8 = 24`, `3 × 10 = 30`, `3 × 16 = 48`. L3: `9 × 4 = 36`, `9 × 5 = 45`; 60 and 72 crossed.
  L4: `21 = 3 × 7`, `27 = 3 × 3 × 3` crossed. L5: `3 + 2 = ?`. L6: `= 5`, green badge.
- recap L1: "only 2s and 5s → stops". L2: "3 or 9 × only 2s and 5s → one digit repeats". L3: `1 ÷ 18 = 0.0555…`, then `<SignOff text="Have fun!" />`.

## Traps (one line each; the bank gives no notes)
A 2: only 1/3 and 1/9 (repeat starts at once). B 3: stopped at n = 10. C 5: left out the example 6. E 7: counted the decimals that stop.

## Thumb
Chip "AMC 8 Practice". Hook "Same Digit Forever?". Figure: a big 0.1666… tape running off the edge. No tray, no tile count, never the answer as a count.

## As built
- Decimals are coloured digits (repeating ones green, or violet for longer blocks) with "…"; no overbar except in the question card's `0.1\overline{6}`. Fractions are written `1/n`.
- Tiles 2…20 sit in a row at the top; the three trays (y 575) fill from sol1-stop L3 (stops), sol1-three (one digit repeats) and sol1-rest L3 (longer block).
- sol2 uses two bands that alternate (A y 200–380: L2, L4, L6; B y 470–560: L3, L5, L8) so each block stays up until the next block in its band appears.
- traps: red chip + strike per choice; E shows the 7 stop tiles, A shows 1/3, 1/9 and 1/6 "starts late", B a tile strip with a red wall after 10, C the green tray with a dashed gap that 6 slides into.
- Thumb: "Same Digit Forever?" with `1/6 = 0.1666…` as a tape fading off the right edge.
- After review: grey-tray tiles are crossed out; sol1-rest shows "digits per block"; sol2 L6 shows the × 75 step and 8.333… ÷ 100; variant-answer ends the rows with 3 × 20 = 60 and 9 × 8 = 72 (numbers struck, "past 50").
