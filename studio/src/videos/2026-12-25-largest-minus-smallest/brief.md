# Builder brief: 2026-12-25-largest-minus-smallest

Question `amc_practice_amc10_mock_test_template:c2-064` (AMC 10-style, level 4, counting).
Prompt: For each non-empty subset of \(\{1,2,\dots,10\}\), subtract its smallest element from its largest element. What is the sum of all these differences?
Choices: A 2036 | B 7168 | C 7181 | D 7191 | E 9217. Answer **C, 7181** (index 2).
Core trick: don't work subset by subset; count how many subsets have each number as largest / smallest, or cross each unit step.
Variant (1 to 6): **201**.
Contract: `narration.json` (`caption_digits: true` + `captions` map: if TTS forces a reword, update its `captions` key too) and `verify.py` (brute force for every number below).
Hook pattern: **surprise** (1,023 differences, five products; paid off in `sol2-total` L3). Sign-off: "Happy solving!".
Related but different: `2026-12-22-raffle-highest-minus-lowest` (average range of 4 numbers from 30, via equal gaps). Don't reuse its raffle tickets or gap brackets.

Title: "Largest Minus Smallest, 1,023 Times | AMC 10 Counting". **Thumb hook: "List Every Subset?"**
It beat the runner-up because the title says what is asked and the hook names the tempting slow way, with no shared word.
Others considered: "1,023 Subsets, One Giant Sum | AMC 10 Counting" + "Biggest − Smallest?" (runner-up; hook already used by the raffle video); "Five Products Replace 1,023 | AMC 10 Counting" + "Which Five?" (unclear in the feed); "Think It's 9217? Subtract! | AMC 10 Counting" + "Forgot Something?" (vague); "How Many Groups Cross Each Step? | AMC 10 Counting" + "Walk It" (gives the method away).

Lines are 0-based within a scene (L0 = first). Coordinates are px on 1920×1080, y down.

## Global rules
- Never show 7181 as a result, or highlight C, before `sol1-answer` L1. The neutral choices row on the question card is fine; so is the intro without any total.
- Don't show 9217 before `sol1-largest` L6 or 2036 before `sol1-smallest` L4. No total may count up through a choice value: totals appear whole, no odometer.
- In the variant, no 31, 45, 49 or 201 before `variant-answer`.
- Colours: largest = green `#0cc281`; smallest = purple `#7b61ff`; free ("in or out") tiles = white with dashed grey outline; out tiles = grey `#cfd6dc` at 50% with a small ✕; traps red `#ef4343`; correct `#21c45d`. When one number is both (the group {4}), split the tile half green, half purple.
- Maths ≥ 48 px (table digits may be 44 px). Stage above y = 860. Write counts as plain numbers, thousands without a comma in the maths (as the choices do).

## The number row (used everywhere)
Tiles 1–10, 96×96, centre x = 240 + 160(k − 1): 1 → 240, 2 → 400, 3 → 560, 4 → 720, 5 → 880, 6 → 1040, 7 → 1200, 8 → 1360, 9 → 1520, 10 → 1680. Row y = 300 unless stated. The spacing is equal, so "steps" are true to scale.
Step j → j+1 = a short arc or line from tile j to tile j+1, middle x = 320 + 160(j − 1): 3→4 at 640, the middle step 5→6 at 960 (the frame's centre).

## Scenes
**intro**: the tile row from frame 0; tiles 2, 5, 9 lit, with "9 − 2" above, then quickly {3, 7} "7 − 3". L0 pill "1023 differences". L1 pill "5 products" (no values). ≤ 8 s.
**question**: full prompt as in the bank, with the choices row, up by ~8 s. L0 Mark "non-empty subset"; L1 Mark "smallest", "largest"; L2 Mark "sum of all these differences"; L3 name line, no wordmark.
**asked**: tile row. L0 tiles 2, 5, 9 lit, 2 purple and 9 green, `9 − 2 = 7`. L1 only tile 4, half and half, `4 − 4 = 0`. L2 all tiles flip in/out one after another, `2 × 2 × ⋯ × 2 = 2^{10} = 1024`. L3 an empty { } card slides out: `1024 − 1 = 1023`.
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-split** (chapter): table with three rows and columns group | largest | smallest | difference. Rows: {2, 5, 9} 9, 2, 7; {3, 7} 7, 3, 4; {4} 4, 4, 0.
 L0 groups and the difference column, `7 + 4 + 0 = 11`. L1 largest column in green, `9 + 7 + 4 = 20`. L2 smallest column in purple, `2 + 3 + 4 = 9`, then `20 − 9 = 11`; the two 11s link up. L3 goal card: "(all largest) − (all smallest)", green minus purple.
**sol1-largest**: tile row, below it a two-line table aligned under the tiles ("count" y ≈ 470, "product" y ≈ 580).
 L0 tile 7 green with a "largest" tag; 8, 9, 10 go out. L1 tiles 1–6 dashed, "×2" under each, `2^6`. L2 `2^6 = 64`, `7 × 64 = 448`; 64 and 448 land under tile 7. L3 counts 1, 2, 4 under tiles 1, 2, 3 as spoken; for 2, show {2} and {1, 2}. L4 the rest of the counts fill left to right: 8, 16, 32, (64), 128, 256, 512, each with a "×2" hop. L5 products fill: 1, 4, 12, 32, 80, 192, (448), 1024, 2304, 5120. L6 `1 + 4 + 12 + ⋯ + 5120 = 9217`, label "sum of the largest", green.
**sol1-smallest**: same layout, purple.
 L0 tile 7 purple "smallest"; 1–6 go out. L1 tiles 8, 9, 10 dashed with "×2", `2 × 2 × 2 = 8`; 8 lands under tile 7. L2 counts 1, 2, 4 under 10, 9, 8. L3 the rest fill right to left: (8), 16, 32, 64, 128, 256, 512 under 7, 6, …, 1. L4 products under 1 … 10: 512, 512, 384, 256, 160, 96, 56, 32, 18, 10; `= 2036`, label "sum of the smallest". The two 512s are right (1 × 512 and 2 × 256).
**sol1-answer**: L0 `9217 − 2036`, green minus purple. L1 `= 7181`, badge "C  7181", chime at line end.

**sol2-steps** (chapter): tile row with nine step arcs drawn in on L0, tag "9 steps". L1 tiles 2, 5, 9 lit; a dot walks from 2 to 9 lighting seven arcs, counter 1–7, `9 − 2 = 7`. The dot passes over 5 without stopping. L2 two cards: "steps in each group" fades, "groups across each step" stays.
**sol2-cross**: L0 dashed vertical cut at x = 640; left tiles 1–3 purple tint, right tiles 4–10 green tint; {2, 5, 9} shown crossing (2 | 5, 9). L1 `2^3 − 1 = 8 − 1 = 7` under the left side. L2 `2^7 − 1 = 128 − 1 = 127` under the right side (127 lands at the end of the line). L3 `7 × 127 = 889`, tag "groups cross 3 → 4".
**sol2-total**: the cut slides step to step and each product lands under its arc in two staggered rows (y ≈ 470 and 580), or in a five-row side list if the width gets tight.
 L0 `1 × 511 = 511` with `2^9 − 1 = 511` shown small. L1 `3 × 255 = 765`, `7 × 127 = 889`, `15 × 63 = 945`; under each, the number of tiles left | right: 2 | 8, 3 | 7, 4 | 6. L2 `31 × 31 = 961` at x = 960, 5 | 5. L3 the four products mirror over to the steps 6→7, 7→8, 8→9, 9→10 as 945, 889, 765, 511; pill "5 products". L4 `511 + 765 + 889 + 945 = 3110`, `2 × 3110 = 6220`. L5 `6220 + 961 = 7181`, chime at line end. L6 card "adding distances → count who crosses each step".
**traps** (chapter): one card at a time, choice letter in red.
 L0 E: `9217` = "largest only". L1 A: `2036` = "smallest only". L2 B: `9 × 1024 − 2 × 1024 = 9216 − 2048 = 7168`. L3 `9217 = 9216 + 1`, `2036 = 2048 − 12`, then `7168 + 13 = 7181`. L4 D: `7191 = 7181 + 10`; the group {10} missing from the smallest list: `9217 − 2026 = 7191`. L5 the {10} tile half green, half purple, `10 − 10 = 0`.
**variant** (chapter): card "For each non-empty subset of {1, 2, 3, 4, 5, 6}: largest − smallest. Sum of all the differences?" and six tiles, centre x = 560 + 160(k − 1) (560 … 1360). No arcs yet. No choices.
**try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**: six tiles with five arcs. L0 `1 × 31 = 31`. L1 `3 × 15 = 45`, then `7 × 7 = 49` at the middle step (x = 960). L2 mirror: 45, 31; `31 + 45 + 49 + 45 + 31 = 201`, chime at line end.
**recap** (chapter): L0 a pile of small group cards fades. L1 the 1–10 row: counts under the tiles, labelled "as the largest" / "as the smallest". L2 the arcs, the cut and the nine crossing counts. L3 `<SignOff start={at('recap', 3, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "List Every" / "Subset?" at 96 px ("Subset?" in red). Figure on the right (~600×440): three big rows of tiles, {2, 5, 9}, {3, 7}, {1, 4, 6, 10}, with the smallest tile purple and the largest green in each, and a fourth row fading out under "…". No totals, no choices, no counts.
meta.json: replace the `CHAPTERS` line with the chapter lines from tts.py.
