# Build brief: 2026-12-15-double-triple-grid

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c5-101` (difficulty 5). Answer **588** (choice B, index 1).
Variant (same rules on 1..10) answer **198**. `verify.py` brute-forces all 2^12 subsets, checks that grid neighbours are exactly the
banned pairs, both solutions (cases on 6 then 4; the column tally 5 → 5/3/4 → 12/9/8 → 29/20), every trap and the variant.
`narration.json` (59 lines, `caption_digits: true`) and `verify.py` are the contract: don't change maths or meaning (reword only
for TTS, list every reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on 1920x1080 (y down). Stage above y ~ 860. App-first: NO mp4 / full render (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "How many subsets of \(\{1,2,3,\ldots,12\}\), including the empty set, have no element
that is exactly \(2\) times or exactly \(3\) times another element?" Choices: A 587, B 588, C 696, D 960, E 4096 (>= 48 px).

Hook pattern: **surprise** ("Eight numbers from one to twelve hide a secret grid. / Doubling moves you right. Tripling moves you down.").
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />` on recap L3.
Title: "No Doubles, No Triples: How Many Subsets? | AMC 10 Counting". Thumb hook: **"Think It's 960?"** (960 in red; no shared word with the title).
Related older videos (different questions, don't copy their look 1:1): `2026-12-01-no-doubles-chains` (1D doubling chains, 1..20)
and `2026-11-07-no-double-triple` (max size, 1..100). This one's new idea is the 2-D grid.

## The grid (used in almost every scene)
Right = x2, down = x3. Cells (circles r = 62, number 64 px, Nunito bold, white fill, dark outline):
- row 0 (y = 300): 1 @ x 300, 2 @ x 480, 4 @ x 660, 8 @ x 840
- row 1 (y = 480): 3 @ x 300, 6 @ x 480, 12 @ x 660
- row 2 (y = 660): 9 @ x 300
Links = short thick grey bars ONLY between horizontal/vertical neighbours: 1-2, 2-4, 4-8, 3-6, 6-12 (horizontal) and 1-3, 2-6, 4-12, 3-9
(vertical). Exactly 9 links. NO grid lines, no diagonal hints, no empty cells drawn (no box at row1 col3 / row2 col1-2): diagonals
(2 & 3, 4 & 6, 1 & 6) are allowed pairs and must not look linked. One "x2 →" label (>= 48 px, primary green #0cc281) above row 0
at (570, 200) and one "x3 ↓" label (secondary #7b61ff) left of column 0 at (150, 480), rotated text NOT needed. Colour the
horizontal bars green, vertical bars purple, to match.
"Picked" = filled green circle (#21c45d) with white number; "crossed out" = grey fill 30 % + red X (#ef4343); "free" = dashed outline.
Right panel (x 1000-1880) holds the working rows (KaTeX, one idea per row, >= 48 px, rows at y 220, 320, 420, ... ≤ 780).

## Global rules
- Never show 49 before sol1-total L1, 588 (or a highlighted B) before sol1-total L2. No running total readout that passes them.
- Never show 33 before var-answer L4, 198 before var-answer L5.
- Pause cards (try1, try2): question / variant visible, NO grid counts on screen. try1 shows the full question card + choices.
- Chime at the END of sol1-total L2 (answer B) and var-answer L5 only. Tick per countdown second on the pause cards.
- Trap values 696 and 960 appear only in the choice row before `traps`.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Grid visible from frame 0 (numbers only, no links). L1: the 8 circles pulse once in
reading order. L2: "x2 →" label + green horizontal bars draw (1→2→4→8, 3→6→12), then "x3 ↓" + purple vertical bars draw.
**question**. Full question card (prompt verbatim, top) + choice row A-E (bottom, y ~ 700) up by L2 at the latest (~8-10 s).
Grid shrinks to a corner thumbnail or fades (the card needs the space). L1: show "{1, 2, 3, …, 12}". L2: underline "exactly 2 times"
and "exactly 3 times" (Mark sweep). L3: underline "including the empty set", choices pop in.
**asked**. L1 name line. L2: pair chip "4 & 8" with "8 = 2 × 4" and a red "banned". L3: chip "3 & 9", "9 = 3 × 3", red "banned".
L4: chip "2 & 3" with a green check "fine" and "neither ×2 nor ×3".
**try1** pause card (`<Countdown seconds={5}>`), question + choices visible.
**grid** (chapter "Build the grid"). Rebuild the grid on the left step by step on the words:
L1 row 0 appears 1 → 2 → 4 → 8 with green bars and "x2 →". L2: 1 → 3 → 9 down (purple bars, "x3 ↓"), then 3 → 6 → 12 green bars.
L3: the two other vertical bars draw: 2-6 with "2 × 3 = 6", 4-12 with "4 × 3 = 12" on the right panel. Optional faint ghost under 8:
"8 × 3 = 24 > 12" on the right panel (no cell drawn). L4: all 9 bars flash red together ("banned pairs"); then a dashed diagonal
between 2 and 3 with a green check ("diagonal: fine").
**groups**. Right panel, y 300-620: pair 5 — 10 (bar, "10 = 2 × 5", "5 × 3 = 15 > 12") on L1; loners 7 and 11 on L2 with
"7 × 2 = 14 > 12", "11 × 2 = 22 > 12", plus "7, 11: not ×2 or ×3 of anything" (odd, not multiples of 3). L3: under each: "{ }, {5}, {10} → 3", "7: 2", "11: 2". L4: row "answer = grid × 3 × 2 × 2 = grid × 12".
Grid gets a "? ways" tag.
**sol1-six** (chapter "Solution 1: Cases on six"). L1: 6 glows; split header "6 in | 6 out" on the right. L2: 6 green, 2 / 3 / 12 red X.
L3: 4-8 bar highlighted; 1 and 9 get dashed "free" outline. L4: rows "1: 2", "9: 2", "{4, 8}: { }, {4}, {8} → 3", "2 × 2 × 3 = 12" → "6 in: 12".
**sol1-four**. Reset grid: 6 grey "out" (no X, just faded). L1: 4 glows. L2: 4 green, 2 / 8 / 12 red X. L3: chain 1-3-9 highlighted;
list "{ }, {1}, {3}, {9}, {1, 9} → 5". L4: reset, 4 faded "out"; 8 and 12 dashed "free", "8: 2", "12: 2". L5: chain 2-1-3-9 highlighted (it is an
L-shape on the grid: 2 right of 1, 3 under 1, 9 under 3); list "{ }, {2}, {1}, {3}, {9}" → 5. L6: add "{2, 3}, {2, 9}, {1, 9}" → 8.
L7: "8 × 2 × 2 = 32".
**sol1-total**. L1: tree/table "6 out: 5 + 32 = 37", "6 in: 12", "grid = 37 + 12 = 49". L2: "49 × 12 = 588", choice B highlighted green
(Answer + chime at end of line). Hold 1.5.
**sol2** (chapter "Solution 2: Column by column"). Grid on the left; columns boxed one at a time (col 0 = 1, 3, 9; col 1 = 2, 6;
col 2 = 4, 12; col 3 = 8). Right panel = tally table, one row per column, each cell "choice: count":
L2: col 0 → "5". L3: col 1 options "none | 2 | 6" (2-6 bar red: not both). L4: "none: 5", "2: 3" (1 crossed). L5: "6: 4" (3 crossed). Row sum 12 small grey.
L6: col 2 "none: 5 + 3 + 4 = 12" (4-12 bar red: never both). L7: "4: 5 + 4 = 9", "12: 5 + 3 = 8". L8: col 3 "no 8: 12 + 9 + 8 = 29".
L9: "8: 12 + 8 = 20". L10: "29 + 20 = 49" with green check. L11: plain card "bigger grid → running tally".
Arrows in the table point from the previous row's allowed cells to the new cell (only the ones that are summed).
**traps** (chapter "Common traps"). One red trap card per choice, each with its sum:
A (L1): "588 − 1 = 587", "{ } counts!". C (L2-L4): grid with the 3-9 bar dashed/removed; "9 = 3 × 3 ✗ ignored";
"49 + 9 = 58", "58 × 12 = 696". D (L5-L6): only green bars; chains "1-2-4-8: 8", "3-6-12: 5", "5-10: 3", "7, 9, 11: 2 × 2 × 2 = 8",
"8 × 5 × 3 × 8 = 960". E (L7): "2¹² = 4096, no rule".
**variant** (chapter "Your turn: a variant"). Card: "Same rules, {1, 2, …, 10}. How many subsets (empty set counts)?"
**try2** pause card (`<Countdown seconds={5}>`), variant card visible.
**var-answer**. L1: grid without 12 and 11 (12 cell fades out; 4 now has no down link). L2: tally rows "col 1: 5", "col 2: 5 | 3 | 4".
L3: "col 3 (just 4): no 4: 12 | 4: 5 + 4 = 9". L4: "no 8: 12 + 9 = 21 | 8: 12", "grid = 33". L5: "5-10: 3, 7: 2", "33 × 6 = 198" (Answer + chime at end).
**recap** (chapter "Recap"). L1: three icons/rows "group → count → multiply". L2: "cases | column tally". L3: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's 960?" at 96 px with "960" in red (#ef4343). Figure, big, right half: the 8-cell grid with
green x2 → bars and purple x3 ↓ bars and the two arrow labels; no other text, no counts, no 588/49, no choice row.
