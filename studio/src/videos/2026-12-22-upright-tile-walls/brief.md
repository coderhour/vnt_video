# Builder brief: 2026-12-22-upright-tile-walls

Question `amc_practice_amc10_counting_template:c2-063` (AMC 10, level 4): ways to cover a 2×7 board with 1×2 and 1×3 tiles
(turnable). Answer **60 = choice D** (choices A 21 · B 51 · C 56 · D 60 · E 64). Variant: 2×5 board with 1×2 and 1×4 tiles → **14**.
Checks: `verify.py` (brute-force tilings, row table, wall cases, first-wall terms, every trap, the variant, the Thumb covering).
Hook pattern: **surprise** ("2×4 has 7 coverings, 2×5 has 15: one column more than doubles it"). Sign-off: `SignOff text="See you at the next one!"`.
59 lines. Thumb hook: **"Think It's 64?"** (title "How Many Ways to Tile a 2×7 Board? | AMC 10 Counting": no shared key word).

## Global conventions
- Main board 2×7, cell 110 px, top-left (120, 330): spans x 120–890, y 330–550. Columns numbered 1–7 left→right (narration
  says "column one" = leftmost). Right panel x 980–1860 for tables/KaTeX/counters. Stage stays above y 860.
- Tile colors (same in every scene): upright 1×2 = **wall** = purple #7b61ff with a thicker dark edge; flat 1×2 = green #0cc281;
  flat 1×3 = amber #f5a524. Rounded rects inset 6 px, 4 px #333 outline, so tile edges are always countable.
- A "stretch" = the columns between walls (or a wall and the board edge). Draw it as a light grey bracket under the board with
  its length in a chip ("5"), and, when it matters, its way count next to it ("×4").
- Place tiles one at a time (pop in). Never slide a tile through half-cell positions; walls hop column to column.
- **Never show before its line**: the number 60 / a D highlight before sol1 L11 ("That makes sixty"); the width-5/6 values 15/30
  in the sol2 table before sol2 L4 (15 is fine in the intro: it's the opening fact); the variant's 14 before variant-ans L5.
  No intro/question figure may show a count chip other than 7 and 15. No running total in sol1 that passes 60 early (the sum row
  appears on L10, the result on L11).
- Red #ef4343 only for trap cards; success #21c45d for the answer chip and the variant answer.
- All math labels ≥ 48 px; `\dfrac` not needed (no fractions).

## Scenes
**intro** (chapter "The question", ≤ 8 s; figure from frame 0): left: a 2×4 board (cell 90, top-left (140, 250)) showing one sample
covering (top: 1×2 + 1×2; bottom: 1×2 + 1×2) and a chip "7 ways"; below it a 2×5 board (cell 90, top-left (140, 520)) with one
covering (no wall: top green 1×2 + amber 1×3, bottom amber 1×3 + green 1×2) and chip "15 ways".
L0: chips pop in as said (7, then 15). L1: right side big "×2 = 14 < 15" in two short rows ("7 × 2 = 14", "15 > 14", green), then a
2×7 outline with a big "?" (no tiles).

**question**: the 2×7 board (main position, empty grid) left; question card right with KaTeX `2\times 7`, `1\times 2`, `1\times 3`.
Show the two tile types as small swatches (green 1×2, amber 1×3) with a "turn ↻" icon on L0. Choices row A 21 · B 51 · C 56 · D 60 ·
E 64 on L2 ("Choice A: …" each letter lights as read). L3 = shared name line.

**asked**: L0: on the empty board, one flat green 1×2 lies in row 1, one 1×2 stands up (purple) in another column; tag
"flat ✓" / "standing ✓". Then remove them.

**try1**: pause card, `<Countdown seconds={5}>`, question card + choices still visible.

**key** (chapter "Upright tiles are walls"): main board.
L0: an amber 1×3 tries to stand up at col 3: it pokes out above the board (cells above y 330 drawn dashed red) → red ✗, then
it falls flat into row 1. Label "only 2 tall". L1: a purple 1×2 stands in col 4, filling it; label "wall". L2: a thick purple
glow on the wall; a flat tile tries to slide across it and is stopped (red ✗ at the wall). L3: split the board horizontally with a
gap: top row (cols 1–7) slides up 20 px and bottom row down 20 px, labels "top row" / "bottom row", "filled separately".

**rows** (same chapter): right panel builds a table, one row per length, each with mini row-strips drawn (cell 50):
| length | ways | pieces |
| 0 | 1 | (empty) |
| 1 | 0 | ✗ |
| 2 | 1 | 2 |
| 3 | 1 | 3 |
| 4 | 1 | 2+2 |
| 5 | 2 | 2+3, 3+2 |
| 6 | 2 | 3+3, 2+2+2 |
| 7 | 3 | 2+2+3, 2+3+2, 3+2+2 |
L1 → rows 0, 1; L2 → rows 2–6 (show 2+3/3+2 and 3+3/2+2+2 as mini strips; length 4 shows only 2+2, and a struck "1+3"
is NOT shown, since there is no 1-piece); L3 → row 7 with the three orders, the amber 3 highlighted first/middle/last.
L4: a new column "stretch = ways × ways" appears: 1, 0, 1, 1, 1, 4, 4, 9 (each as "2×2 = 4", "3×3 = 9" for 5, 6, 7). Keep this
"stretch table" (length → 1, 0, 1, 1, 1, 4, 4, 9) as a compact strip at the top right for sol1 and sol2.

**sol1** (chapter "Solution 1: count the walls"): main board left, stretch-table strip top right, a case tally right
(rows "0 walls: 9", "1 wall: 11", …) filled line by line.
- L1: no walls: bracket under all 7 columns "7 → 3×3 = 9"; show one example covering (top 2+2+3, bottom 3+2+2). Tally "0 walls: 9".
- L2: wall hops to col 1 → brackets "0" and "6 → 4"; then hops to col 7 → "6" and "0". Tally "4 + 4".
- L3: wall at col 3 (stretches 2, 4), col 4 (3, 3), col 5 (4, 2): each "×1". Tally "+ 3 = 11" → "1 wall: 11".
- L4: wall at col 2 and col 6: stretch "1" chip turns red ✗ ("can't fill").
- L5: two walls, the 5-stretch in its three places:
  walls at cols 1,2 (stretches 0,0,5); walls at cols 1,7 (0,5,0); walls at cols 6,7 (5,0,0). Each "×4". Tally "12".
- L6: (2,3,0) in 6 orders: show a small 3×2 grid of mini boards (cell 40) with the 6 wall placements: stretches
  (2,3,0) walls 3,7; (3,2,0) walls 4,7; (2,0,3) walls 3,4; (3,0,2) walls 4,5; (0,2,3) walls 1,4; (0,3,2) walls 1,5. Each "×1".
  Tally "12 + 6 = 18" → "2 walls: 18".
- L7: three walls: "4" in 4 places (mini boards: walls 5,6,7 / 1,6,7 / 1,2,7 / 1,2,3) and two "2"s in 6 ways (text chip
  "choose 2 of 4 gaps = 6" plus mini boards optional). Tally "4 + 6 = 10".
- L8: "4 walls: 3 in 5 places = 5", "5 walls: 2 in 6 places = 6" (one example mini board each).
- L9: six walls: the one leftover square flashes red ✗ "0"; all seven columns purple: "1".
- L10: tally completes as a sum row `9 + 11 + 18 + 10 + 5 + 6 + 0 + 1` (no total yet).
- L11: total "= 60" with the answer chip "D 60" (success green, chime at END of line). One strong motion beat here.

**sol2** (chapter "Solution 2: build it up"): main board left, a table right: width | 0 1 2 3 4 5 6 7 | ways | 1 ? ? … .
- L1: on the main board a wall (purple) at some column; left of it a grey bracket "stretch", right of it a blue-tinted region
  "smaller board". L2: formula card "stretch ways × smaller-board ways" + "+ no wall at all".
- L3: table fills widths 1–4: 1, 2, 4, 7 (width 0 = 1 shown greyed, explained on L9). Optional small working under each
  (width 3: 1 + 2 + 1 = 4; width 4: 1 + 4 + 1 + 1 = 7).
- L4: width 5: show working row `4 + 7 + 0 + 2 + 1 + 1 = 15` then circle the 15 with a "★ opening fact" tag; width 6:
  `4 + 15 + 0 + 4 + 2 + 1 + 4 = 30`.
- L5–L9 (width 7, the main board, columns labelled 1–7 above it): build a term list on the right, one row per case:
  L5 "no wall: 9"; L6 wall in col 1 (stretch 0, rest 2×6 blue): "1 × 30 = 30"; L7 col 2: stretch 1 red ✗ "0";
  L8 cols 3, 4, 5: "1 × 7 = 7", "1 × 4 = 4", "1 × 2 = 2"; L9 cols 6, 7: "4 × 1 = 4", "4 × 1 = 4" with the rest region empty
  and a tag "empty rest = 1 way".
- L10: sum `9 + 30 + 0 + 7 + 4 + 2 + 4 + 4 = 60`, the 60 green with a ✓ "matches!".
- L11: small "2 × 10" board icon with "keep the table going →".

**traps** (chapter "Common traps"): four red-bordered trap cards (one per wrong choice), each with its sum.
- L0: A 21: card "1×2 tiles only → 21" with a mini board of dominoes only (no amber).
- L1: B 51: card "60 − 9 = 51" with the no-wall example covering crossed out.
- L2–L3: C 56: card "60 − 4 = 56" showing the 4 mixed coverings as mini boards (cell 40): wall in col 1, top 3+3 / bottom 2+2+2;
  wall in col 1, top 2+2+2 / bottom 3+3; the same two with the wall in col 7. (L3 is the description of them.)
- L4–L5: E 64: card "1, 2, 4, 8, 16, 32, 64" with the 8 struck red and "7" written above it (L5), plus a small "×2?" arrow chain.

**variant** (chapter "Your turn: a variant"): 2×5 board (cell 110, top-left (120, 330)); tile swatches green 1×2 and a new
teal #14b8a6 1×4. L1: "Use the walls" pill. **try2**: pause card, `<Countdown seconds={5}>`, variant still visible.

**variant-ans**: L0: row table for pieces 2 and 4: length 0:1, 1:0, 2:1, 3:0, 4:2; odd lengths ✗. L1: "walls + stretches = 5,
stretches even → walls odd". L2: row of 4 = "2+2" or "4" → "2 × 2 = 4". L3: one wall: col 1 (0,4) ×4, col 5 (4,0) ×4,
col 3 (2,2) ×1 → "9". L4: three walls: stretch 2 in 4 places → "4"; five walls → "1". L5: `9 + 4 + 1 = 14` (green, chime at end).

**recap** (chapter "Recap"): key-idea card: board with a purple wall splitting it, "×" inside each part, "+" over the wall spots.
L2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's 64?" at 96 px with "64" in red. Figure: the 2×7 board big (cell ~120) with the covering
verified in verify.py: wall (purple) in col 1, top row two amber 1×3 tiles (cols 2–4, 5–7), bottom row three green 1×2 tiles
(cols 2–3, 4–5, 6–7). No answer, no choices, no caption.
