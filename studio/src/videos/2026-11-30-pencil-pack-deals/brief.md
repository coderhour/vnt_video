# Builder brief: 2026-11-30-pencil-pack-deals

Question `amc_practice_amc10_algebra_template:c7-016` (AMC 10, level 5). Answer **13** (choice D).
Beaten n: 6, 19, 32, 45, 58 (leftover 6) + 11, 24, 37, 50 (leftover 11) + 12, 25, 38, 51 (leftover 12).
Variant (singles 10¢, 6-pack 45¢, 10-pack 70¢, n = 1..45): **9** (5, 15, 25, 35, 45 and 9, 19, 29, 39).
`verify.py` asserts every number below. 60 lines. Hook pattern: real-world setup. Sign-off on the last recap line:
`<SignOff text="See you at the next one!" />`.

Title: "Seven Pencils Cheaper Than Six? | AMC 10 Word Problem". **Thumb hook: "Buy MORE, Pay Less?"** (shares no key word with the title).

## Visual language
No geometry figure. Recurring visuals:
- **Price cards**: three shop "tags" (rounded cards) at the top: `1 pencil 10¢` (grey), `7-pack 55¢` (secondary #7b61ff),
  `13-pack 90¢` (primary #0cc281). Draw each pack as a small bundle of pencil icons (7 / 13 thin pencils) so packs are visual.
- **Price table** (sol1): a horizontal strip of 14 cells n = 0..13 (or 1..13; n = 0 optional) with the cheapest price under each:
  1:10, 2:20, 3:30, 4:40, 5:50, 6:60, 7:55, 8:65, 9:75, 10:85, 11:95, 12:105, 13:90 (all in ¢). Each cell has a tiny
  colour bar showing what's bought (grey = singles, purple = 7-pack, green = 13-pack).
- **Number grid** (sol1-count, sol2, traps): 1..60 in rows of 13 columns (rows 1–13, 14–26, 27–39, 40–52, 53–60; the last
  row has only 8 cells, columns 1–8). Columns 6, 11, 12 shaded red when beaten.
- Prices always in cents (`105¢`, `130¢`), never dollars. Math ≥ 48 px.
- Red #ef4343 = beaten / trap, green #21c45d = correct.

## intro (lines 1–2), visual from frame 0
- Line 1: two baskets side by side: "6 pencils = 60¢" (six singles) and "7 pencils = 55¢" (one 7-pack). The 55¢ gets a green
  "cheaper!" sweep (Mark) on "LESS". Figure must be on screen at frame 0.
- Line 2: a big "?" over "how often?" Do NOT show 13.

## question (lines 3–8)
- Line 3–4: the three price tags slide in (10¢ each; 7 for 55¢; 13 for 90¢), on the words.
- Line 5–6: question card (KaTeX): "For how many n, 1 ≤ n ≤ 60, can you get more than n pencils for less money than the
  cheapest way to buy exactly n?". Full card up by ~8–10 s.
- Line 7 "Hi, I'm Vantee." no new visual.
- Line 8: choice chips A 5, B 8, C 12, D 13, E 15.

## asked (lines 9–10)
- Line 9: "Step 1: cheapest price for exactly n". Line 10: "Step 2: does a bigger amount cost less? → n counts" (Mark on "less").

## try1: pause card, `<Countdown seconds={5}>`, the question card and price tags visible.

## sol1-table (chapter "Solution 1: a price table"), lines 12–20
- Line 12: empty strip n = 1..13 appears.
- Line 13: cells 1–5 fill 10, 20, 30, 40, 50 (grey bars).
- Line 14: cell 6 fills 60.
- Line 15: cell 7 fills 55 (purple bar); red arrow from cell 7 back to cell 6, "55 < 60"; cell 6 turns red ("beaten").
- Line 16–17: cells 8, 9, 10 fill 65, 75, 85 (purple + grey bars), one per number as spoken on line 17.
- Line 18: cells 11 = 95, 12 = 105.
- Line 19: cell 13 = 90 (green bar).
- Line 20: arrows from cell 13 back to cells 11 and 12, "90 < 95", "90 < 105"; cells 11, 12 turn red.

## sol1-safe, lines 21–22
- Line 21: cell 5 highlighted: "50 < 55" (comparing to 7) → green tick "safe". Also note 6 costs 60, more than 50.
- Line 22: cell 10: "85 < 90" → green tick "safe". Only 6, 11, 12 red.

## sol1-repeat, lines 23–26
- Line 23: second strip n = 14..26 below the first. Cell 14 = 100 (13-pack + 1 single).
- Line 24: side note: "7 + 7: 110¢ ✗" struck out beside cell 14 = 100.
- Line 25: fill row 2: 100, 110, 120, 130, 140, 150, 145, 155, 165, 175, 185, 195, 180 with a "+90" arrow from row 1 to row 2.
  (These are exact: verify.py asserts row 2 = row 1 + 90.)
- Line 26: cells 19, 24, 25 turn red (19 = 150 vs 20 = 145; 24 = 185 and 25 = 195 vs 26 = 180).

## sol1-count, lines 27–31
- Line 27: morph into the 1..60 number grid, 13 columns (last row 53–60, only 8 cells).
- Line 28: shade columns under 6, 11, 12 (light red column bands).
- Line 29: column 6 cells 6, 19, 32, 45, 58 light up one by one; "5" tally.
- Line 30: columns 11 and 12 light up (11, 24, 37, 50 and 12, 25, 38, 51); show the empty spots below 50 and 51 in the short
  last row (63 and 64 ghosted, crossed: "> 60"). Tallies "4", "4".
- Line 31: "5 + 4 + 4 = 13", answer reveal: chip D 13 green, chime at the END of the line, one strong motion beat.

## sol2-swaps (chapter "Solution 2: swap rules"), lines 32–37
- Three swap rows, each "left buy ✗ → right buy ✓" with pencil bundles:
  - Line 33: 13 singles = 130¢ → one 13-pack = 90¢.
  - Line 34–35: two 7-packs (14 pencils) = 110¢ → 13-pack + 1 single (14 pencils) = 100¢.
  - Line 36: 7-pack + 6 singles (13 pencils) = 115¢ → 13-pack = 90¢.
- Line 37: boxed rule: "≤ one 7-pack; outside the 13-packs: fewer than 13 pencils".

## sol2-leftover, lines 38–42
- Line 38: n = 13·q + r: "q thirteen-packs + leftover r (0 to 12)"; price = 90q + (table price of r). Reuse the row-1 strip.
- Line 39: strip cells 6, 11, 12 red with arrows: 6 → 7, and 11, 12 → "one more 13-pack" (90).
- Line 40: all other cells green "≤ 85¢".
- Line 41: "r = 6: 5 numbers, r = 11: 4, r = 12: 4 → 13" (small grid thumbnail OK).
- Line 42: a tag "1 to 1000? no table needed".

## traps (chapter "Common traps"), lines 43–48. Trap cards, each red with its sum:
- A 5: "only 7 beats 6" → column 6 only: 6, 19, 32, 45, 58 = 5 (columns 11, 12 greyed). Line 44: columns 11, 12 flash.
- B 8: "only 11 and 12" → 4 + 4 = 8 (column 6 greyed).
- C 12: "stop at 52" → 3 × 4 = 12 (grid rows 1–4 only; 58 in the last row flashes, missed).
- E 15: "5 in every column" → 5 + 5 + 5 = 15; line 48: 63 and 64 ghost cells crossed out, "> 60".

## variant (chapter "Your turn: new packs"), lines 49–50
- New price tags: 10¢ each, 6-pack 45¢, 10-pack 70¢. Question: "1 ≤ n ≤ 45: more than n pencils for less?" No answer shown.

## try2: pause card, `<Countdown seconds={5}>`, variant card visible.

## variant-answer (chapter "New packs: the answer"), lines 52–57
- Line 52: leftover strip r = 0..9 with prices 0, 10, 20, 30, 40, 50, 45, 55, 65, 75 (and 10-pack = 70 at the end).
- Line 53: cell 5 red: "50 > 45 (6 pencils)". Line 54: cell 9 red: "75 > 70 (10-pack)".
- Line 55: number grid 1..45 in rows of 10 (last row 41–45). Column 5: 5, 15, 25, 35, 45 light up (45 is in the short last row).
- Line 56: column 9: 9, 19, 29, 39 (49 ghosted "> 45").
- Line 57: "5 + 4 = 9", green answer badge, chime at END of line; 45 pulses on "Did you catch forty-five".

## recap (chapter "Recap"), lines 58–60
- Line 58: "Best deal first, then study the leftover." Line 59: "Bigger amount cheaper → it counts. Count to the end of the range."
- Line 60: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): "Buy MORE, Pay Less?" with "MORE" in primary green, "Less?" in red.
- Figure, big: the two baskets: "6 pencils 60¢" vs "7 pencils 55¢" (pencil icons, 7-pack bundle in purple). No 13, no
  choices, no captions.
