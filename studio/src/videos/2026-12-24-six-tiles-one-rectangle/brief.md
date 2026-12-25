# 2026-12-24-six-tiles-one-rectangle (amc_practice_amc8_mock_test_template:c2-572)
**Answer:** 13, choice C (index 2). **Variant** (1 × 10 strip, 1 × 2 and 1 × 3 tiles): 7.

**Prompt (verbatim):** In how many ways can a \(2\) by \(6\) rectangle be covered by six \(1\) by \(2\) tiles, with no gaps or overlaps?
**Choices:** A 8, B 12, C 13, D 21, E 32

**Parent:** 2026-12-24-two-by-six-floor (TWIN: same count, another bank question). Reuse its sol1-end, sol1-table and sol2 scenes as they are; changed: "floor" is "rectangle",
the answer badge is C (not D), other trap cards, another variant, intro and sign-off.
**Main figure:** 2 × 6 rectangle, cell about 130 px, light grid. Upright tile violet #7b61ff, flat tile green #0cc281, rounded with a 4 px #333 outline so every tile can be
counted. A stacked flat pair = "block": the same two green tiles with a thick outline round both. Traps red #ef4343.

## Not on screen before
- 13, or choice C lit: sol1-table:5. On sol1-table:4 the cell stays "8 + 5 = ?". 21 as a width-7 count only in traps.
- No full covering before the pause (one upright and one flat tile in asked:1 are fine). Never show a "how many so far" counter.
- Variant answer only on the last line of variant-answer.

## Scenes (line numbers start at 0)
- intro:0 six loose tiles beside the empty 2 × 6 rectangle.
- question:0 name line; :1 prompt card, empty rectangle, one loose tile; :2 mark "no gaps or overlaps"; :3 choices row.
- asked:0 brackets "2 tall", "6 wide"; :1 an upright tile in column 1 ("1 column"), then instead a flat tile over columns 3 and 4 ("2 columns"); both leave again.
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-end:0 top left corner square glows; :1 upright tile in column 1, bracket "5 wide" on the rest; :2 flat tile top left, the square below glows, an upright tile there
  is refused (its cell above is taken), a flat tile fits; :3 bracket "4 wide" on the rest; :4 both starts side by side, "count = 1 shorter + 2 shorter".
- sol1-table (table width 1 to 6 | ways):0 width 1, one mini covering, 1; :1 width 2, two mini coverings, 2; :2 2 + 1 = 3 and the three mini coverings
  (UUU, U + block, block + U); :3 3 + 2 = 5, 5 + 3 = 8; :4 8 + 5 = ?; :5 reveal 13, badge C (the one strong beat).
- sol2:0 one covering, swept from the left, each flat pair lights up as it is met; :1 the pairs get their thick outline, block "2", upright "1"; :2 UUUUUU, "1"; :3 five pieces, the block steps through its 5 spots, "5";
  :4 four piece slots, two picked; :5 4 × 3 = 12, ÷ 2 = 6, the six mini coverings; :6 three blocks, "1"; :7 1 + 5 + 6 + 1 = 13, tick; :8 tip card.
- traps:0 card E, 1, 2, 4, 8, 16, 32 with "× 2" arrows; :1 the 4 crossed out, the three width-3 coverings, "3"; :2 card A, width 5 = 8; :3 card D, 13 + 8 = 21, width 7;
  :4 card B, UUUUUU crossed out, 13 - 1 = 12.
- variant:0 a 1 × 10 strip; :1 swatches 1 × 2 (green) and 1 × 3 (amber #f5a524). No choices. try2:0 pause card, 5 s.
- variant-answer:0 short tile at the left end, bracket "2 shorter", then long tile, "3 shorter"; :1 table length 1 to 10, arrows from 2 back and 3 back;
  :2 0, 1, 1, 1; :3 length 5: 1 + 1 = 2, length 6: 1 + 1 = 2; :4 2 + 1 = 3, 2 + 2 = 4; :5 length 9 greyed, 4 + 3 = ?; :6 reveal 7.
- recap:0 left end glows, small rectangles grow into the big one; :1 SignOff "See you soon!".

## Traps
- A 8: one step early, the count for width 5.
- B 12: one covering missed, such as all six upright.
- D 21: one step too far, the count for width 7.
- E 32: doubling 1, 2, 4, 8, 16, 32; width 3 already has 3, not 4.

**Thumb:** chip "AMC 8 Practice", hook "Make Them Fit?" (last word red), the empty 2 × 6 grid with six loose tiles tumbling in. No full covering, no 13.
