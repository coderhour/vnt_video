# 2026-12-24-edge-tiles-floor-sum (amc_practice_amc8_mixed_template:c1-868)
**Answer:** 108, choice D (index 3): floors 5 x 12 = 60 and 6 x 8 = 48. **Variant** (edge = 2 x inside): 24 tiles, the 4 x 6 floor.

**Prompt (verbatim):** A rectangular floor is covered with \(1\)-foot square tiles. The number of tiles along the edge equals the number of tiles not along the edge. What is the sum of all possible numbers of tiles on the floor?
**Choices:** A 48, B 60, C 96, D 108, E 120

**Parent:** 2026-12-01-edge-tiles-tie (TWIN, same answer and choices). Differences: this prompt has NO "at least 3 along each side" and names nobody
(drop Tom and every "at least 3" highlight); widths 1 and 2 are ruled out in sol1-inside:2; the variant is new. No bank figure.
Colours as the parent: edge tiles #0cc281, inside tiles #7b61ff light, traps #ef4343, correct #21c45d.

## Pre-pause figure
Generic floor: **5 rows x 7 columns** visible (tile 80 px), one wavy vertical and one wavy horizontal break, sides labelled "?", no counts.
The parent's 4 x 6 generic floor must NOT be used: 4 x 6 is this video's variant answer. verify.py: 5 x 7 has 20 edge and 15 inside, not a tie,
and 20, 15, 35 are not choices.

## Not on screen before
- Any real floor size, 5, 12, 6, 8, 60 as a floor total, the equation: sol1-widths. 108 lit or ticked: sol1-answer:1; :0 shows `60 + 48 =` with an empty box.
- Variant 24 as a total, 4 x 6, 16, `(x - 3)(y - 3)`: not before variant-answer. 4 by 6 at variant-answer:4; :5 shows `8 + 16 =` empty box; 24 at :6.

## Scenes (scene:line, lines from 0)
- intro:0 generic floor, big; edge ring pulses green, inside pulses violet, pill "Edge = Middle?".
- question:0 full prompt card and A-E choices; :1 mark "1-foot square tiles"; :2 mark "along the edge equals ... not along the edge", ring and inside
  flash; :3 mark "sum of all possible numbers of tiles"; :4 chips pulse 48, 60, 96, 108, 120.
- asked:0 and try1:0 = parent; asked:1 shows box + box + … (never exactly two boxes: that would give away the count).
- sol1-inside:0 and :1 = parent (ring lifts off an unlabelled 5 x 9 grid, "- 2" each way; inside = half the floor); :2 NEW: a 1-row strip and a
  2-row strip with wavy ends, every tile green, tag "inside = 0", table rows "1 wide" and "2 wide" crossed.
- sol1-widths:0-8 = parent, same numbers: 3 wide too small; 4 wide = half - 4; 5 wide loses 6; 2 1/2 rows vs 3 short rows, half a row = 6;
  5 x 12 = 60 (30 and 30); 6 wide loses 8, half = 3 rows; 6 x 8 = 48 (24 edge, 24 inside); 7 x 7 is 25 inside against 24 edge;
  :8 the 7 x 7 grid grows a row, then a column, the "inside wins" bar grows.
- sol1-answer:0 both floors side by side, `60 + 48 =` empty box; :1 fills 108, choice D ticks green, chime at line end.
- sol2:0-8 = parent: sides x, y; `xy = 2(x - 2)(y - 2)`; `xy - 4x - 4y + 8 = 0`; + 8 on both sides; `(x - 4)(y - 4) = 8`; 1 x 8 -> 5 by 12 and
  2 x 4 -> 6 by 8; :6 row `x >= 3` then `x - 4 >= -1`; :7 grey card `(-1) x (-8)` -> side -4, red cross; :8 "When to use it" pill.
- traps:0-4 = parent (A 48 only 6 x 8; B 60 only 5 x 12; C `48 + 48 = 96`; E `60 + 60 = 120`; NEW wording in :2, :3, so C also shows 5 x 12 crossed out, E 6 x 8 crossed out; turned copies merge, "count it once").
- variant:0 generic floor (5 x 7 with breaks) and card; :1 "edge = 2 x inside"; :2 "How many tiles?". No choices. try2:0 pause card.
- variant-answer:0 bar of 3 equal blocks: 1 violet "inside", 2 green "edge", row `floor = 3 x inside`; :1 `xy = 3(x - 2)(y - 2)`;
  :2 `2xy - 6x - 6y + 12 = 0`, then `xy - 3x - 3y + 6 = 0`; :3 + 3 on both sides, boxed `(x - 3)(y - 3) = 3`; :4 chip `1 x 3` -> `4 by 6`, tag
  "each side at least 3, so no negative pairs"; :5 real 4 x 6 grid, inside 2 x 4 = 8, edge 16, `8 + 16 =` empty box; :6 fills 24, chime.
- recap:0 = parent strip (tile rule -> product, shift, factor pairs); :1 SignOff "Happy tiling!".

## Traps
- A 48: leaves out 5 x 12. - B 60: leaves out 6 x 8. - C 96: misses 5 x 12, counts 6 x 8 twice. - E 120: misses 6 x 8, counts 5 x 12 twice.

**Thumb:** chip "AMC 8 Practice", hook "Perfect Tie?" (last word red), the 5 x 7 generic floor with wavy breaks and "?" sides. No sizes, no counts.
