# 2026-12-24-two-by-six-floor (amc_practice_amc8_mixed_template:c1-863)
**Answer:** 13, choice D (index 3). **Variant** (1 × 7 path, 1 × 1 and 1 × 3 tiles): 9.

**Prompt (verbatim):** In how many ways can a \(2\) by \(6\) floor be covered with \(1\) by \(2\) tiles, with no gaps or overlaps?
**Choices:** A 8, B 10, C 12, D 13, E 21

**Parent:** none reused (NEAR to 2026-12-22-upright-tile-walls; its tile look can be borrowed). Sister video with the same solution scenes: 2026-12-24-six-tiles-one-rectangle.
**Main figure:** 2 × 6 floor, cell about 130 px, light grid. Upright tile violet #7b61ff, flat tile green #0cc281, rounded with a 4 px #333 outline so every tile can be
counted. A stacked flat pair = "block": the same two green tiles with a thick outline round both. Traps red #ef4343.

## Not on screen before
- 13, or choice D lit: sol1-table:5. On sol1-table:4 the cell stays "8 + 5 = ?". 21 as a width-7 count only in traps.
- No full covering before the pause (one upright and one flat tile in asked:1 are fine). Never show a "how many so far" counter.
- Variant answer only on the last line of variant-answer.

## Scenes (line numbers start at 0)
- intro:0 the empty 2 × 6 floor, one loose tile turning from flat to upright.
- question:0 name line; :1 prompt card, empty floor, one loose tile; :2 mark "no gaps or overlaps"; :3 choices row.
- asked:0 brackets "2 tall", "6 wide"; :1 an upright tile in column 1 ("1 column"), then instead a flat tile over columns 3 and 4 ("2 columns"); both leave again.
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-end:0 top left corner square glows; :1 upright tile in column 1, bracket "5 wide" on the rest; :2 flat tile top left, the square below glows, an upright tile there
  is refused (its cell above is taken), a flat tile fits; :3 bracket "4 wide" on the rest; :4 both starts side by side, "count = 1 shorter + 2 shorter".
- sol1-table (table width 1 to 6 | ways):0 width 1, one mini covering, 1; :1 width 2, two mini coverings, 2; :2 2 + 1 = 3 and the three mini coverings
  (UUU, U + block, block + U); :3 3 + 2 = 5, 5 + 3 = 8; :4 8 + 5 = ?; :5 reveal 13, badge D (the one strong beat).
- sol2:0 one covering, swept from the left, each flat pair lights up as it is met; :1 the pairs get their thick outline, block "2", upright "1"; :2 UUUUUU, "1"; :3 five pieces, the block steps through its 5 spots, "5";
  :4 four piece slots, two picked; :5 4 × 3 = 12, ÷ 2 = 6, the six mini coverings; :6 three blocks, "1"; :7 1 + 5 + 6 + 1 = 13, tick; :8 tip card.
- traps:0 card A, width 5 = 8; :1 card E, 13 + 8 = 21, width 7; :2 card C, UUUUUU crossed out, 13 - 1 = 12; :3 card B, UU stuck together with two blocks;
  :4 the three coverings with UU together, 1 + 5 + 3 + 1 = 10; :5 U block U block, U block block U and block U block U appear, 3 + 3 = 6.
- variant:0 a 1 × 7 garden path; :1 swatches 1 × 1 (green) and 1 × 3 (amber #f5a524). No choices. try2:0 pause card, 5 s.
- variant-answer:0 small tile at the left end, bracket "1 shorter", then long tile, "3 shorter"; :1 table length 1 to 7, arrows from 1 back and 3 back;
  :2 1, 1, 2; :3 2 + 1 = 3, 3 + 1 = 4, 4 + 2 = 6; :4 6 + 3 = ?; :5 reveal 9.
- recap:0 left end glows, small floors grow into the big one; :1 SignOff "Bye for now!".

## Traps
- A 8: one step early, the count for width 5 (bank note).
- B 10: with two blocks, the two upright tiles kept side by side, 3 coverings instead of 6.
- C 12: one covering missed, such as all six upright.
- E 21: one step too far, the count for width 7 (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Got Them All?" (last word red), the 2 × 6 grid with one upright and one flat tile and "?" on the empty squares. No full covering, no 13.
