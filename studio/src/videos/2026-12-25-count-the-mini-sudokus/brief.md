# Builder brief: 2026-12-25-count-the-mini-sudokus

Question `amc_practice_amc10_counting_template:c2-034` (AMC 10, level 4)
Prompt: A \(4\times4\) grid is filled with the numbers \(1,2,3,4\) so that each row, each column and each of the four \(2\times 2\) corner blocks (top left, top right, bottom left, bottom right) contains each number exactly once. How many fillings are there?
Choices A 144, B 192, C 288, D 576, E 1152. Answer **288 (C)**. Variant (both long diagonals also hold 1, 2, 3, 4): **48**.
Core trick: (mini sudoku) fix the top-left block (24 ways), then count the ways to finish the rest (4 + 2 + 4 + 2 = 12).

`verify.py` asserts every number and every grid below by brute force. `caption_digits` + a `captions` map are in narration.json (reword a line = update its key in the map). Don't change maths or meaning.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the chapter lines from tts.py.
Hook pattern: **real-world setup**, as assigned (a puzzle maker's tiny sudokus). Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="Happy solving!" />`.
Duplicate check: no existing video or sibling brief counts sudoku / Latin-square fillings.

Title (47): "How Many Mini Sudokus Exist? | AMC 10 Counting". Thumb hook: **"Think It's 576?"** (576 in red `#ef4343`).
Pairs considered: (1) chosen; (2) "4×4 Sudoku: Count Every Grid | AMC 10 Counting" / "Think It's 576?" (runner-up);
(3) "A Sudoku With Only 4 Numbers | AMC 10 Counting" / "How Many Grids?"; (4) "24 Starts, Then What? Mini Sudoku | AMC 10 Counting" / "Not 24 × 24!";
(5) "One Swap Changes the Count | AMC 10 Counting" / "4 or 2 Finishes?" (gives away the method).
(1) beats (2): it is a question the viewer wants answered, and it reads alone in 28 characters.
Query test: "AMC 10 counting problem", "how many 4x4 sudoku grids", "mini sudoku counting problem": covered by the title and first description lines.

## Global rules
- Never show 288 as a result before `sol1-add` L4, nor 12 finishes before `sol1-add` L3, nor 48 (variant) before `var-sol` L6. Exception: the neutral choices row in `question` / `try1`. No choice is lit, ticked or coloured before its line.
- `intro` to `try1`: never show 4 × 3 × 2 × 1, 24, or a missing-pair tag.
- Never land a number that breaks a rule, except where marked (stuck square in `sol2`, trap D grid). Numbers appear in place (fade / pop), they never slide across other squares. Swaps: fade out, fade in.
- Numbers in the fixed start are dark `#333333`; numbers chosen now = purple `#7b61ff`; numbers forced = green `#0cc281`; missing pairs = amber `#f59e0b` tags; stuck / trap = red `#ef4343`.
- "Finish" = a complete filling of the grid from one start. "Top" = rows 1 and 2 filled. Keep these two words on the labels.
- Maths >= 48 px, main rows >= 60 px, stage above y = 860, rows end before x = 1880. Lines are 1-based below (L1 = first); `at()` is 0-indexed.

## Figure
`<Mini cell x y grid>`: 4 × 4 squares; column c = 1..4 from the left, row r = 1..4 from the top; square (r, c) top-left corner at (x + (c−1)·cell, y + (r−1)·cell). Thin grey inner lines, 8 px `#333` lines around the outside and at the middle (block borders).
Block tints (very light): top left green, top right purple, bottom left amber, bottom right blue. Digits at 0.55 · cell.
Main grid: cell 130, x = 200, y = 200 → 520 × 520, to (720, 720). Column tags sit under it (y 740–800), row tags left or right of it. Right panel x = 860..1860.
Grids, written row by row ("." = empty):
- `INTRO`  3142 / 4213 / 1324 / 2431 (a valid grid)
- `START`  12.. / 34.. / .... / ....
- tops: `T1` 1234 / 3412 (matching, 4 finishes); `T2` 1234 / 3421 (mixed, 2); `T3` 1243 / 3421 (matching, 4); `T4` 1243 / 3412 (mixed, 2)
- finishes of T1 (rows 3 / 4): 2143/4321, 2341/4123, 4123/2341, 4321/2143. Finishes of T2: 2143/4312, 4312/2143.

## Scenes
**intro** (from frame 0): a puzzle-book page (white card, slight shadow) with the empty tinted grid; L1 `INTRO` fills in square by square, page tag "Tiny sudokus 4 × 4". L2 the filled page joins a small stack, a big "How many?" to the right. No count.

**question**: main grid empty on the left; prompt text at once on the right (52 px, wraps in x 800..1860, y 120..480). L1 Mark "1, 2, 3, 4". L2 on "row" row 1 glows, on "column" column 1, on "block" the four tinted blocks light in turn. L3 Mark the question. L4–L5 choices row at y ≈ 760 (right panel), each chip on its word, all neutral.

**asked**: L1 name line, `INTRO` grid shown. L2 one row, one column, one block outlined in turn, each with `1 2 3 4 ✓` beside it. L3 two or three different valid grids side by side (`INTRO`; 1234/3412/2143/4321; 1234/3421/2143/4312), tag "count ALL of these".

**try1**: empty grid + prompt + choices + `<Countdown seconds={5}>`.

**sol1-start** (chapter): L1 top-left block outlined, the rest dimmed. L2 squares (1,1), (1,2), (2,1), (2,2) show 4, 3, 2, 1 as small "choices" badges (outlined badge style, so nobody reads them as fillings). L3 panel: `4 × 3 × 2 × 1 = 24`, tag "24 starts".
L4 badges go, `START` is written. Small inset: the block 1 2 / 3 4 becomes 3 1 / 4 2 with the rename key `1→3, 2→1, 3→4, 4→2`, tag "same puzzle, new names". L5 panel: `24 × (finishes of this start)`, with "?" as the second factor.

**sol1-tops**: `START`. L1 row 1 glows; two options for its right side: `3 4` or `4 3`. L2 row 2: `1 2` or `2 1`. L3 `2 × 2 = 4 tops`; four mini grids T1–T4 (cell 60, only rows 1–2 filled) in a row on the right, each with a "finishes: ?" slot.

**sol1-match**: main grid = T1. L1 a highlight runs down each column. L2 amber tags under the columns: `2 4`, `1 3`, `2 4`, `1 3`; an arc joins tags 1 and 3, a second arc joins 2 and 4 ("same pair").
L3 purple 2 at (3,1) and 4 at (4,1); then green 4 at (3,3) and 2 at (4,3); then show the opposite choice (all four swapped). L4 the same for columns 2 and 4 (1 or 3); `2 × 2 = 4 finishes`; the four finishes of T1 as mini grids on the panel; T1's slot becomes 4.

**sol1-mix**: main grid = T1 top only → on "swap" row 2's right side becomes 2 1 (T2). L1 only the tags of columns 3 and 4 change. L2 tags `2 4`, `1 3`, `1 4`, `2 3`; "no matches".
L3 purple 2 at (3,1), its partner 4 at (4,1); row 3 glows; column 4: a crossed small 2 at (3,4), then green 3 at (3,4) and 2 at (4,4). L4 row 3's 3 glows → green 1 at (3,2) and 3 at (4,2); then 4 at (3,3) and 1 at (4,3). Result row 3 = 2 1 4 3, row 4 = 4 3 1 2.
L5 four little domino tiles tip over on "dominoes"; then the other finish (4 3 1 2 / 2 1 4 3) as a mini grid; `2 finishes`; T2's slot becomes 2.

**sol1-add**: the four tops in a row with their slots. L1 T3 gets arcs (columns 1 and 4 match: `2 4`; columns 2 and 3 match: `1 3`), T4 gets "no matches" (`2 4`, `1 3`, `2 3`, `1 4`). Slots 4 and 2 fill at the end of L1.
L2 a finished grid 1234/3421/2143/4312: bottom-left block = `2 4` + `1 3`, bottom-right = `1 4` + `2 3`, each with a green tick. L3 `4 + 2 + 4 + 2 = 12`. L4 `24 × 12 = 288`, Answer badge "288 (C)", the strong beat, chime at the END of the line.

**sol2** (chapter): L1 title "All attempts − dead ends". L2 `START`; the top-right block shows its options (`3 4` or `4 3` over `1 2` or `2 1`), the bottom-left block its options column by column (column 1: `2 4`, column 2: `1 3`), each tagged "4". L3 `4 × 4 = 16 attempts`; the bottom-right block pulses, empty.
L4 the grid 1234 / 3421 / 41.. / 23.. : square (3,3) sends one ray left (sees 4, 1) and one ray up (sees 2, 3); chips `1 2 3 4` all lit, red "stuck!".

**sol2-split**: L1 the two right columns of rows 1–2 outlined as vertical pairs, tag "columns above". L2 two pictures: right columns of T1 = `1 3 | 2 4`, right columns of T2 = `2 3 | 1 4`. L3 "rows on the left": bottom-left block `2 1 / 4 3` = `1 2 | 3 4`; bottom-left block `4 1 / 2 3` = `2 3 | 1 4`.
L4 the two `2 3 | 1 4` cards glow red and join; the stuck grid from sol2 L4 returns: (3,3) and (4,4) see all four numbers, both red (only these two).
L5 a 4 × 4 table: columns = tops T1–T4, rows = left sides `21/43`, `43/21`, `23/41`, `41/23`; T2 and T4 columns and the last two rows are tagged `2 3 | 1 4`; the 4 crossing cells get a red cross; `2 × 2 = 4 dead ends`.
L6 the grid 1234 / 3412 / 21.. / 43.. : (3,3) sees 2, 1 and 3, 1, so only 4 fits; then all four land: 4 3 / 2 1, tag "all different ✓"; the other 12 cells get green ticks. L7 `16 − 4 = 12`, `24 × 12 = 288` with a check, chime at the end. L8 two pills: "Few cases: follow what's forced", "Few dead ends: subtract them".

**traps** (chapter): choice chips on top, the current one lit.
L1 A: `4 + 2 = 6`, `24 × 6 = 144`; T1 and T2 shown, T3 and T4 dashed "forgotten"; true row `4 + 2 + 4 + 2`. L2 B: `2 + 2 + 2 + 2 = 8`, `24 × 8 = 192`; T1 and T3 slots flash 4 instead of 2.
L3 D: `576` with "rows ✓ columns ✓ blocks ✗". L4 the grid 1234 / 2341 / 3412 / 4123: rows and columns tick, then the top-left block 1 2 / 2 3 turns red with both 2s circled. L5 E: `24 × 48 = 1152`; then `4 tops × 4 finishes = 16 at most`, `48 > 16`.

**variant** (chapter): L1 empty grid, the rules list, then the two long diagonals drawn as soft bands (purple: top left to bottom right; amber: top right to bottom left). L2 the question text. **try2**: the same card + Countdown 5. No 24.

**var-sol**: main grid = `START` with both bands. L1 `24 starts`; (1,4) shows "3 or 4". L2 3 at (1,4) (and 4 at (1,3)); amber band lit; (3,2): "1 or 3", 3 crossed, 1 lands. L3 (2,3): "1 or 2", 1 crossed, 2 lands; (4,1): "2 or 4", 2 crossed, 4 lands. Amber band reads 3, 2, 1, 4 from the top right.
L4 the rest fills green: 1243 / 3421 / 2134 / 4312; purple band reads 1, 4, 3, 2 with a tick. L5 the second grid 1234 / 3412 / 4321 / 2143 beside it (amber band 4, 1, 3, 2; purple band 1, 4, 2, 3), both ticked. L6 `24 × 2 = 48`, chime at the end.

**recap** (chapter): L1 `START` → a full grid, with the slots `4 2 4 2` beside the four tops. L2 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook lines "Think", "It's 576?" at 96 px, "576" in red. Figure: the tinted mini grid (cell ≈ 120) with only the top-left block 1 2 / 3 4 filled and a big "?" over the empty squares. No 288, no other choices.
