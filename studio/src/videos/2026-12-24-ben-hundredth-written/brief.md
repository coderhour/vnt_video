# Build brief: 2026-12-24-ben-hundredth-written

Question `amc_practice_amc8_number_theory_template:c1-828` (AMC 8, level 4). NEAR: no parent scenes reused.
Answer **187 = C (index 2)**. Variant answer **98 (50th number, leaving out multiples of 3 and 4)**. `narration.json` and `verify.py` are the contract.
Lines are 0-based (L0 = first line of the scene). Stage above y ≈ 860, maths ≥ 48 px, badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals. The bank has no figure.

Prompt (verbatim): "Ben writes the whole numbers in order, starting at \(1\), but leaves out every multiple of \(3\) and every multiple of \(5\). What is the \(100\)th number he writes?"
Choices: A 184, B 186, C 187, D 188, E 190

Same group as `2026-12-24-mia-skips-counting` (same rule, 200th number, ends exactly on a block). Here 100 is NOT a whole number of blocks: 4 more are listed.

## Key visual: the number grid (new)
Numbers in rows of 15, one row = one block. Kept = green #0cc281 tile, skipped = grey tile with a strike. Later blocks are drawn as bars labelled "8 kept, 7 skipped", never as hundreds of tiles.

## Scenes
- **intro**: a pencil writes 1, 2, 4 on lined paper and hops over the gaps.
- **question**: L1 pencil line 1, 2, … L2 multiples of 3 and of 5 rubbed out. L3 "100th number = ?". L4 choices one by one.
- **asked**: L0 places 1 to 4 over 1, 2, 4, 7. L1 the list runs off the page.
- **try1**: pause card, question and choices visible.
- **sol1-block**: L0 row 1 to 15. L1 strikes 3, 6, 9, 12, 15, then 5, 10. L2 eight kept tiles. L3 row 16 to 30 under row 1, `+15`, strikes line up. L4 "8 per block".
- **sol1-jump**: L0 `12 \times 8 = 96`; `13 \times 8 = 104` greyed, "too many". L1 12 bars, end at `12 \times 15 = 180`; counter 96, "4 more".
- **sol1-answer**: L0 empty row after 180, spots 1, 2, 4, 7 lit. L1 181, 182, 184 with places 97, 98, 99. L2 `180 + 7 = ?`, place 100. L3 187. L4 badge C.
- **sol2**: L1 13 bars, end 195, counter 104. L2 "4 too many". L3 194, 193, 191, 188 crossed right to left, counter 103, 102, 101, 100. L4 187 lights after the pause. L5 "ends just past → walk back".
- **traps** (red cards): L0 A "place 99". L1 D "place 101". L2 B `186 = 3 \times 62`, struck. L3 E 190 struck, "× 5". L4 two checks: "on the list?" and "right place?".
- **variant / try2**: "leave out × 3 and × 4", "50th = ?". **variant-answer**: L0 row 1 to 12. L1 kept 1, 2, 5, 7, 10, 11. L2 `8 \times 6 = 48`, `8 \times 12 = 96`. L3 97 with place 49, "?" with place 50. L4 98.
- **recap**: L0 block bars. L1 the last few tiles listed, then SignOff "Keep hunting for patterns!".

## Not on screen early
187 (except in the choices) before sol1-answer L3; blocks of 15 before sol1-block; 98 before variant-answer L4.

## Traps in one line each
A 184 is place 99 · B 186 is a multiple of 3 · D 188 is place 101 · E 190 is a multiple of 5.

## Thumb
Hook **"Ben Left Some Out"**. Figure: pencil and 1, 2, 4, 7, 8 with rubbed-out 3, 5, 6. No 180 or 187.
