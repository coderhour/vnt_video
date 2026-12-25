# Brief: 2026-12-24-remainder-6-beats-4
Question `amc_practice_amc8_number_theory_template:c1-592` (Level 5). Answer **49** (choice C, index 2). Variant answer **29**.
Prompt (verbatim): "For how many whole numbers \(n\) from \(1\) to \(100\) is the remainder when \(n\) is divided by \(6\) larger than the remainder when \(n\) is divided by \(4\)?"
Choices: A 24, B 48, C 49, D 50, E 60. No figure in the bank. Parent `2026-11-16-remainder-7-vs-6` (TWIN: 7 vs 6, block 42).
Lines are 1-based per scene. Text ≥ 48 px, KaTeX rows ≥ 56 px, stage above y = 860. No "mod" on screen: write "÷ 6 leaves".

## Colours (parent's meanings)
win (÷ 6 leaves more) = green #0cc281 60% fill; lose = light red #ef4343 22% fill + red border; tie = grey #d9d9d9; not judged = white.
Remainder by 6 = violet #7b61ff; remainder by 4 = amber #f59f0a.

## Figure A: the strip (new; replaces the parent's 7 × 6 table everywhere)
12 columns, 3 rows. Row labels in x 60–330 ("n", "÷ 6 leaves", "÷ 4 leaves"); column k (0–11) x-left = 350 + 124k, cell 112 wide × 96 tall.
Rows y 250 / 360 / 470; a verdict row (> < =) at y 580. Digits 56 px.
n 1 2 3 4 5 6 7 8 9 10 11 12 | ÷6: 1 2 3 4 5 0 1 2 3 4 5 0 | ÷4: 1 2 3 0 1 2 3 0 1 2 3 0
verdict: tie tie tie WIN WIN lose lose WIN WIN WIN WIN tie.

## Never before it is spoken
49 (except as a choice), ✓ on C, "48 + 1", a running win counter, the coloured strip before sol1-strip. No tie total (35) at any time.
Variant: 29 or "27 + 2" before variant-answer L4–L5.

## Scenes
- **intro** L1: question card + choices from frame 0; parent's two duel chips "÷ 6" vs "÷ 4" with "?".
- **question** L2 mark "1 to 100"; L3 mark the comparison; L4 pulse the choices as read.
- **asked**: parent's three cards, new numbers. L1 card 10: 4 / 2. L2 "4 > 2 ✓ counts". L3 card 7: 1 < 3 ✗; card 2: 2 = 2 "tie ✗".
- **try1** pause card, countdown 5.
- **sol1-strip**: strip fills column by column as spoken. L1 empty strip with n. L2 cols 1–3 grey. L3 cols 4, 5 green.
  L4 cols 6, 7 red, violet "starts over" arrow at 6. L5 col 8 green, amber "starts over" arrow at 8. L6 cols 9–11 green.
  L7 col 12 grey, "12 = 2 × 6 = 3 × 4".
- **sol1-repeat**: L1 chip 13 → col 1 with "+ 12". L2 the 6 wins pulse one by one, bracket "block of 12 · 6 wins".
  L3 eight small block bars, "8 × 12 = 96", "8 × 6 = 48". L4 chips 97 98 99 100 drop onto cols 1–4. L5 three grey, 100 green "+ 1".
  L6 "48 + 1 =". L7 49, C ✓, chime at line end.
- **sol2** (new; the parent's partner trick is NOT true here): L1 title. L2 brackets join 4–5, 6–7, 8–9, 10–11. L3 even n row: ÷ 6 leaves 0, 2, 4;
  ÷ 4 leaves 0, 2. L4 "+ 1" on both rows (example 4 → 5: 4, 0 → 5, 1). L5 pairs coloured as one tile.
  L6 six pair tiles: 0·1 grey, 2·3 grey, 4·5 green, 6·7 red, 8·9 green, 10·11 green. The strip now starts at 0 and ends at 11.
  L7 "8 × 3 = 24 pairs → 48 numbers". L8 tiles 96·97, 98·99 grey, tile 100 green; "48 + 1 = 49 ✓".
- **traps** (one card per choice)
  - B 48 (L1): stopped at 96, last 4 forgotten.
  - D 50 (L2–3): half of 100; "leftover 4: 1 win, not 2".
  - A 24 (L4–5): blocks of 24 with 6 wins each, 4 × 6; the strip drawn twice shows 12 wins in 24 numbers.
  - E 60 (L6): 10 blocks of 10 × 6 wins; the pattern is 12 long.
  - L7 duel chips return: "÷ 6 leaves more: 49", "÷ 4 leaves more: 8 × 2 = 16".
- **variant** L1: card "From 1 to 50: ÷ 5 leaves more than ÷ 3?" + duel chips "n ÷ 5" ? "n ÷ 3" (no strip: 15 cells would give the block away). **try2** same, countdown 5.
- **variant-answer**: 15-column strip (cell 92 wide). ÷5: 1 2 3 4 0 1 2 3 4 0 1 2 3 4 0 | ÷3: 1 2 0 1 2 0 1 2 0 1 2 0 1 2 0.
  L1 "15 = 3 × 5 = 5 × 3". L2 wins 3 4 6 7 8 9 12 13 14 pulse; ties 1 2 15 grey, losses 5 10 11 red. L3 "3 × 9 = 27", chips 46–50 on cols 1–5.
  L4 cols 3, 4 pulse, "27 + 2 =". L5 29, chime.
- **recap** L1 the 12-strip as "one full block". L2 "× every full block, + the leftover". L3 SignOff "Keep dividing!".

## Thumb
Hook "Remainder Race" + two duel cards "n ÷ 6" and "n ÷ 4", each with a "remainder ?" slot. No counts, no coloured strip, no 49.
