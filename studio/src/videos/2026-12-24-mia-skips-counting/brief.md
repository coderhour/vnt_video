# Build brief: 2026-12-24-mia-skips-counting

Question `amc_practice_amc8_counting_template:c1-050` (AMC 8, level 4). NEAR: no parent scenes reused.
Answer **374 = D (index 3)**. Variant answer **139 (60th number, skipping multiples of 2 and 7)**. `narration.json` and `verify.py` are the contract.
Lines are 0-based (L0 = first line of the scene). Stage above y ≈ 860, maths ≥ 48 px, badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals. The bank has no figure.

Prompt (verbatim): "Mia counts \(1, 2, 4, 7, 8, 11, \ldots\), skipping every multiple of \(3\) and every multiple of \(5\). What is the \(200\)th number she says?"
Choices: A 360, B 372, C 373, D 374, E 375

## Key visual: the number grid (new)
Numbers in rows of 15, one row = one block. Kept = green #0cc281 tile, skipped = grey tile with a strike. Later blocks are drawn as bars labelled "8 kept, 7 skipped", never as hundreds of tiles.

## Scenes
- **intro**: speech bubbles 1, 2, 4, 7 pop out, gaps where 3, 5 and 6 would be.
- **question**: L1 bubbles 1, 2, 4, 7, 8, 11, "…". L2 "skip multiples of 3" and "skip multiples of 5". L3 "200th number = ?". L4 choices one by one.
- **asked**: L0 places 1 to 4 over 1, 2, 4, 7: "4th → 7". L1 tile 15 with tags "× 3" and "× 5", one strike.
- **try1**: pause card, question and choices visible.
- **sol1-block**: L0 row 1 to 15. L1 strikes 3, 6, 9, 12, 15, then 5, 10. L2 the eight kept tiles light up, "8 numbers".
- **sol1-repeat**: L0 "15 = smallest multiple of both". L1 row 16 to 30 slides under row 1, `+15`, strikes line up. L2 "8 said, 7 skipped".
- **sol1-jump**: L0 `200 \div 8 = 25`. L1 stack of bars, last end marked `25 \times 15 = 375`. L2 last bar pulses.
- **sol1-answer**: L0 zoom on the end of block 25: tile 375 struck. L1 the tile before it glows with "?". L2 it flips to 374. L3 badge D.
- **sol2**: L1 `375 \div 3 = 125`, `375 \div 5 = 75`. L2 two overlapping sets, the overlap 25: `125 + 75 = 200`, `200 - 25 = 175 skips`. Colour this 200 as skips (grey). L3 `375 - 175 = 200 said` (green). L4 tile 375 struck, arrow one back. L5 374.
- **traps** (red cards): L0 E tile 375 struck. L1 C "place 199". L2 B `372 = 3 \times 124`. L3 A "end of block 24: 192 said", struck. L4 "Is it on the list?".
- **variant / try2**: "skip × 2 and × 7", "60th = ?". **variant-answer**: L0 row 1 to 14. L1 kept 1, 3, 5, 9, 11, 13. L2 `60 \div 6 = 10`, `10 \times 14 = 140`. L3 140 struck, "?" before it. L4 139.
- **recap**: L0 one block bar, "8 of 15". L1 bars jump along, then the SignOff "Happy counting!".

## Not on screen early
374 (except in the choices) before sol1-answer L2; blocks of 15 before sol1-block; 375 as a block end before sol1-jump L1; 139 before variant-answer L4.

## Traps in one line each
A 360 = end of block 24, skipped, 192 said · B 372 is a multiple of 3 · C 373 is place 199 · E 375 = end of block 25, skipped.

## Thumb
Hook **"Skip, Skip, Say!"**. Figure: bubbles 1, 2, 4, 7, 8, 11 with struck 3, 5, 6, then "…". No 374, 375 or block of 15.

## As built
Scenes follow the plan with these differences: sol1-answer shows two big tiles (`?` flips to 374, 375 struck) with ÷3/÷5 chips; sol2 has the 1…375 bar (175 skips grey, 200 said green) beside a Venn (3s / 5s / overlap 25 15s) and the equations; traps use one red card per choice with a struck header chip, ending on "Is it on the list?"; recap shows the 8-of-15 block then five hopping blocks. Thumb hook is **"Said or Dropped?"** (not "Skip, Skip, Say!": that repeats the title word "Skips").
