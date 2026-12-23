# Build brief: 2026-12-21-standing-dominoes-apart

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-828` (difficulty 5). Answer **12** (choice C,
index 2). Variant (2×11 board, same rule) answer **16**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-11-12-recursion` (AMC 10 Core Formula: 1×n squares/dominoes, "look at the
LAST tile", a sub n notation) and `2026-11-29-mirror-domino-board` (2×8 dominoes, symmetric coverings). Here: no "a sub n"
notation, the table builds from the LEFTMOST piece, and the main route is blocks-and-gaps. Different colours/layout from those.

Bank prompt (verbatim on the question card): "The \(2 \times 10\) board shown is covered with \(1 \times 2\) dominoes, with
no gaps or overlaps. How many coverings have no two standing (vertical) dominoes side by side?"
Choices (in this order, lettered A–E): 10, 11, 12, 13, 89.

Hook pattern: **trap-first** (the bank's trap 89 = all coverings, choice E, far from the answer 12). Character: Shirley.

## The figure
The board: 2 rows × 10 columns of unit squares, cell 80 px (board 800×160), stroke `#333`, light fill. It's a grid, no
lengths or areas, so there is no to-scale concern. Domino colours (use everywhere):
- standing domino (1×2 vertical, one column): primary green `#0cc281`, rounded rect inset 6 px.
- lying domino (2×1 horizontal): secondary violet `#7b61ff`; a **block** = two stacked lying dominoes, drawn as two violet
  rects with a thin white seam and a soft violet outline around the 2×2.
- **gap** marker: a small amber `#f5a524` caret/slot below the board between blocks and at both ends.
The intro shows the empty board + a pill "Shirley: 89" in red `#ef4343` (no ✗); nothing else.

## Global rules
- Never show 12, "1 + 10 + 1", a ✓ on choice C before sol1-cases L10. Case counts: "1" first at sol1-cases L1, "10" at L5,
  the second "1" at L7.
- Never show the variant's answer 16, "6 + 10", "6 ways" or "10 ways" for the variant before variant-answer L2/L4/L6/L7
  (the order they're spoken). The variant and try2 cards show only the 2×11 board and the question (no choices).
- The pre-pause scenes (intro, question, asked, try1) must not show blocks, gaps or any case split.
- Shown == said: the numbers listed per line are all the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Never chained false equations: write
  `5 × 4 = 20` and `20 ÷ 2 = 10` as two rows.
- Answer reveals (sol1-cases L10, variant-answer L7): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Full question card AND the answer-choice row on screen by ~8 s (question L2–L4).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the empty 2×10 board, big, centered (y ≈ 300–460), and a red pill "Shirley: 89" to the upper right with a "?"
badge. On "Which rule did she skip?" a small "rule?" tag pulses. Numbers: 89.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): board slides up (scale 0.8, y ≈ 160), the full prompt card appears under it.
- L2: highlight "2 × 10" and "1 × 2 dominoes". Numbers: 2, 10, 1, 2.
- L3: highlight "no two standing (vertical) dominoes side by side".
- L4: the five lettered choices slide in as they're said: A 10, B 11, C 12, D 13, E 89. Numbers: 10, 11, 12, 13, 89.

### asked, 2 lines
- L1: on the board, place one green standing domino in column 2 ("one whole column"), and one violet lying domino on top
  row columns 5–6 ("two squares in one row"), labelled "standing" / "lying".
- L2: two standing dominoes in neighbouring columns 8 and 9 with a red ✗ and "side by side: not allowed"; then one at 8
  and one at 10 with a green ✓ (gap of one column). Clear after. No numbers spoken (column numbers NOT labelled).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible.

### sol1-blocks (chapter "Solution 1: blocks and gaps"), 4 lines
Board big, centred (y ≈ 200–360), zoom-highlight on the left two columns.
- L1: a violet lying domino drops onto the top row, columns 1–2. The bottom-left square pulses; a ghost green standing
  domino tries to fit in column 1 and bounces off (red flash: it would overlap the top square).
- L2: a second violet domino drops into the bottom row, columns 1–2; outline the 2×2 as a **block** (aha beat: soft glow).
  Label "block = 2 × 2". Numbers: 2, 2.
- L3: sweep an arrow left→right across the board; on a fresh board show a quick sequence being laid from the left:
  block, standing, block, block, standing, … (any valid covering, e.g. B S B B S B — widths 2+1+2+2+1+2 = 10; don't show the
  widths sum). No numbers.
- L4: below the board, the "alphabet": a green bar labelled "1 column" and a violet block labelled "2 columns".
  Numbers: 1, 2.

### sol1-cases, 10 lines
Left: the board with the covering being shown. Right: a case table with rows "5 blocks / 4 blocks / 3 blocks / 2 blocks",
filled as spoken. Gaps are amber carets.
- L1: board = 5 violet blocks. Table row "5 blocks → 1". Numbers: 5, 10, 1.
- L2: board = 4 blocks + 2 standing (a valid example: S B B S B B). Row "4 blocks: 8 columns + 2 standing". Numbers: 4, 8, 2.
- L3: rearrange to show 4 blocks in a row with 5 amber gap carets (both ends + 3 between); one standing domino hops into a
  gap. Don't say/label "5" yet.
- L4: label the carets 1–5 (count up), row "5 gaps, pick 2". Numbers: 4, 5, 2.
- L5: rows `5 × 4 = 20` then `20 ÷ 2 = 10`, table row "4 blocks → 10". Optional: quickly flash 2–3 example placements (no
  counter). Numbers: 5, 4, 20, 2, 10.
- L6: board = 3 blocks, 4 gap carets, 4 standing dominoes waiting above. Row "3 blocks: 4 standing, 4 gaps". Numbers: 3, 4, 4.
- L7: each standing domino drops into a gap one by one in sync with "stand, block, stand…" → the zig-zag S B S B S B S.
  Row "3 blocks → 1". Numbers: 1.
- L8: board = 2 blocks, 3 carets, 6 standing dominoes waiting; three drop in, three are left over in red ("no room").
  Row "2 blocks → no room" (no digit 0: "zero" isn't spoken). Then a small grey row "fewer blocks: worse". Numbers: 2, 6, 3.
- L9: the three counts pull into one row `1 + 10 + 1` (no "=" yet). Numbers: 1, 10, 1.
- L10: `= 12` appears, big green 12; choice C chip turns green with ✓ (strong motion beat). Chime at line END. Numbers: 12.

### sol2 (chapter "Solution 2: a growing table"), 9 lines
Different look from the recursion video: a horizontal table "width | 1 2 3 … 10" on top, "good coverings" below it, cells
filled as spoken; small board pictures under the first three cells. No "a sub n" notation anywhere.
- L1: empty table; the header cells appear empty (width numbers fill in as each width is spoken in L2–L9).
- L2: width 1 cell = 1 (picture: one green standing domino); width 2 cell = 1 (picture: one block; ghost of two standing
  with red ✗). Numbers: 1, 1, 2, 1.
- L3: width 3 cell = 2 (pictures: S B and B S). Numbers: 3, 2.
- L4: a width-n board strip; highlight its leftmost piece as a block; the rest bracketed "2 columns shorter". Numbers: 2.
- L5: leftmost = standing, then a block forced (violet glow), rest bracketed "3 columns shorter". Numbers: 3.
- L6: rule card: "count = (count 2 widths back) + (count 3 widths back)". Numbers: 2, 3.
- L7: fill widths 4, 5, 6 with arcs from the two source cells: `1 + 1 = 2`, `2 + 1 = 3`, `2 + 2 = 4`.
- L8: widths 7, 8, 9: `3 + 2 = 5`, `4 + 3 = 7`, `5 + 4 = 9`.
- L9: width 10: `7 + 5 = 12`, cell glows green; a pill "Best for long boards". Numbers: 10, 7, 5, 12.

### traps (chapter "Common traps"), 4 lines
One red card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
- L1 (E 89): card "E · 89: rule ignored, every covering". Numbers: 89.
- L2 (A 10): card "A · 10: only the 4-blocks case". Show the case table with only the "4 blocks → 10" row lit. Numbers: 10, 2 ("two standing").
- L3 (B 11): card "B · 11"; the all-blocks board (5 blocks) is greyed with a "forgotten" tag. Numbers: 11 (no "12 − 1").
- L4 (D 13): card "D · 13"; the zig-zag S B S B S B S drawn twice, second copy mirrored with a "same covering!" tag.
  Numbers: 13.

### variant (chapter "Your turn: a two by eleven board"), 2 lines
A fresh 2×11 board (cell 72 px). L1: "2 × 11" label. L2: the rule text card. Numbers: 2, 11. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Two by eleven: the answer"), 7 lines
Same case-table layout as sol1-cases, rows for 5 / 4 / 3 blocks.
- L1: "11 is odd" tag; a ghost of 5 blocks leaves one empty column (red). Numbers: 11.
- L2: 5 blocks + 6 amber carets; one standing domino slides from caret to caret (step, not tween) leaving faint ghosts,
  counter ×6. Row "5 blocks → 6". Numbers: 5, 1, 6.
- L3: 4 blocks, 5 carets, 3 standing waiting. Row "4 blocks: 3 standing, 5 gaps". Numbers: 4, 3, 5, 3.
- L4: the two EMPTY carets get a grey "empty" tag; row "pick 2 empty of 5 → 10, like before". Numbers: 2, 10.
- L5: 3 blocks, 4 carets, 5 standing: one left over in red. Row "3 blocks → no room". Numbers: 3, 5, 4.
- L6: row `6 + 10` (no "=" yet). Numbers: 2, 11, 6, 10 (the "two by eleven" label is already on screen).
- L7: `= 16`, big green 16, chime at line END. Numbers: 16.

### recap (chapter "Recap"), 2 lines
- L1: card: "Glue pieces that must come in pairs into blocks. Give each single piece its own gap." with a tiny
  S B S B illustration. No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy tiling!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Think It's 89?"** (89 in red). Figure: the 2×10 board big, with a few green standing
and violet lying dominoes on the left half (e.g. S B S) and the rest empty. Never 12, no choice row, no gaps/case table.

## Titles considered (title + thumb hook)
1. "Dominoes on a 2×10 Board, One Rule | AMC 8 Counting" + "Think It's 89?"  ← picked
2. "2×10 Dominoes, No Two Standing Together | AMC 8 Counting" + "Spot the Rule"
3. "89 Ways to Tile a 2×10 Board? Not Quite | AMC 8 Counting" + "One Rule Changes It"
4. "Shirley's 89 Domino Coverings | AMC 8 Counting" + "Which Rule Broke?"
5. "Standing Dominoes Can't Touch: How Many Ways? | AMC 8 Counting" (66 chars, too long)
#1 beat #2: shorter (51 chars), keeps "2×10" and "Dominoes" for search, and its thumb hook (the trap) shares no words with it.

## meta.json
Written: `videos/2026-12-21-standing-dominoes-apart/meta.json` (builder adds chapter lines to the description).
