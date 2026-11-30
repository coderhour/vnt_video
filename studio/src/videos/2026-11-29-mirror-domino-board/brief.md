# Build brief: 2026-11-29-mirror-domino-board

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-820` (difficulty 5). Answer **8** (second
choice, index 1, "Choice B"). Variant (2 × 12 board, same mirror rule) answer **21**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "The \(2 \times 8\) board shown is covered with \(1 \times 2\) dominoes, with
no gaps or overlaps. How many coverings look exactly the same after flipping the board over the dashed line?"
Choices (in this order): 5, 8, 10, 13, 34 (lettered A–E as usual; no letter collision in this problem).

Hook pattern: **question / guess prompt** ("Flip a domino covering over the dashed line. How often does it look the same?").
No size claim, no method named, no choice ruled out. Not trap-first (the tempting 5 sits next to the answer 8).

## Global rules
- **Question card + choice row on screen by ~8 s**: both appear at the start of question L1 ("Hi, I'm Vantee.", ~4–5 s),
  not when L5 reads the choices (L5 only highlights each chip as it is said).
- Never show 8 as a count, a ✓ on the 8 chip, "5 + 3", or "2 × 3 block" before sol1-total L2. Before the pause (intro,
  question, asked, try1) show no domino covering at all except the single example in intro (see below), no "crossing" idea,
  no case split, no 2 × 4 / 2 × 3 counts.
- Never show the variant answer 21, "13 + 8", or any 2 × 6 / 2 × 5 block tied to the variant before variant-answer
  (the sol2 staircase values 1, 2, 3, 5, 8, 13 are fine: they are spoken there; just never extend it to 21). The variant and try2 cards
  show only the variant board and question (no choices).
- Shown == said: numbers per line below are the full set of NEW numbers for that line.
- Reveal lines: sol1-total L2 ("Eight!") and variant-answer L5 ("Twenty-one!") are their own lines. Chime at the end of
  each; the 8 chip turns green with a ✓ on sol1-total L2 (the one strong motion beat).
- Trap cards red `#ef4343`; correct counts green `#21c45d`. Numbers ≥ 48 px, KaTeX ≥ 56 px. Use `×` for board sizes.
- **Off-scale check**: there are no lengths in this problem; the figure is the grid itself, so it must be drawn exactly
  2 rows × 8 equal square cells (redraw, the bank SVG is the same layout). Nothing to mislead.

## Shared visual: the board
`Board` component: 2 rows × N columns of square cells, cell 100 px (main 2 × 8 board = 800 × 200, centered x = 960;
use scale 0.6 when it sits top-of-stage). Thin grey grid `#cfd4da`, dark outer border. Dashed vertical line through the
middle (between columns 4 and 5), extending 30 px above and below, dark grey, dash 14/10.
Dominoes = rounded rects inset 6 px inside their two cells: standing (vertical, one column, both rows) in primary
`#0cc281`; lying (horizontal, one row, two columns) in secondary `#7b61ff`; **crossing** dominoes (lying across the dashed
line, columns 4–5) in amber `#f5a524`. Mirror copy on the right half drawn at 55 % opacity with a short "flip" animation
(the left half rotates about the dashed line, `rotateY` 0 → 180°, onto the right half) whenever the narration says
copy / mirror.
Mini blocks: `Block` = Board without a dashed line, for 2 × 4, 2 × 3 etc. at cell 40–50 px, used for lists.

The 5 coverings of the 2 × 4 block (list order): (a) 4 standing; (b) lying pair in cols 1–2 + standing 3, 4;
(c) standing 1 + lying pair cols 2–3 + standing 4; (d) standing 1, 2 + lying pair cols 3–4; (e) lying pairs cols 1–2
and 3–4. ("Lying pair" = two lying dominoes stacked, top and bottom, over the same two columns.)
The 3 coverings of the 2 × 3 block: (a) 3 standing; (b) lying pair cols 1–2 + standing 3; (c) standing 1 + lying pair cols 2–3.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 2 × 8 board, big (scale 1), center, with dashed line; one example covering on it that is NOT a mirror
covering: a lying pair in cols 1–2, standing dominoes in cols 3–8. On "Flip" it flips
over the dashed line (rotateY about the line, ~0.8 s) and lands showing the mirrored version (cols 7–8 lying pair), with a
small red "different" tag for a moment. Then a "?" by the board. Numbers: none.
(Using a non-mirror example is safe: it doesn't hint the count.)

### question, 5 lines
L1: board moves up (scale 0.7, y ≈ 230), empty (dominoes fade out); prompt card under it and the choice row
(5 | 8 | 10 | 13 | 34, lettered A–E) at the bottom — all on screen now (~5 s).
- L2: highlight "2 × 8 board" and "1 × 2 dominoes"; a single loose domino drops beside the board. Numbers: 2, 8, 1, 2.
- L3: highlight "no gaps or overlaps"; the dashed line pulses. No numbers.
- L4: highlight "look exactly the same after flipping". No numbers.
- L5: each chip pulses as said: 5, 8, 10, 13, 34.

### asked, 2 lines
Board alone (scale 0.8, center).
- L1: "mirror covering" label; the left half tints pale green, the right half shows a faint mirrored ghost of it; a
  double-headed arrow across the dashed line. No dominoes placed (no example covering). No numbers.
- L2: column numbers 1–8 above the board; 4 and 5 glow either side of the dashed line; brace "4 columns" under each half.
  Numbers: 4, 5, 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-cross (chapter "Solution 1: does a domino cross the line?"), 3 lines
Board at scale 0.8, center-top.
- L1: dashed line glows; a big "Does a domino cross?" pill. No numbers.
- L2: a standing domino slides along the columns (step column to column, ghosts left behind) and stops at the line: it
  never straddles it (red ✗ at the line). Then a lying domino slides in the top row and lands across columns 4–5 (amber).
  No numbers.
- L3: the board flips over the line; the amber domino stays put, its two squares swap (tiny labels "L" / "R" on its halves
  swap). No numbers.

### sol1-case1, 5 lines
Left: the board (scale 0.6) with a "Case 1: nothing crosses" header; right: a list column of five mini 2 × 4 blocks.
- L1: left half outlined green as a "2 × 4 block". Numbers: 1, 2, 4.
- L2: the flip animation copies the left half onto the right (55 % ghost). No numbers.
- L3: list row (a) 4 standing; tag "1". Numbers: 4, 1.
- L4: rows (b), (c), (d) step in one at a time, as said (left end, middle, right end); tag "3 more". Numbers: 1, 3.
- L5: row (e); total tag `1 + 3 + 1 = 5` → green "5 coverings". Numbers: 2, 4, 5 (and the 1, 3 already shown).

### sol1-case2, 6 lines
Board (scale 0.7) with "Case 2: a domino crosses" header.
- L1: amber domino across cols 4–5 in the top row. No numbers.
- L2: left-half cells count: the 7 uncovered left cells get small numbered dots 1…7 quickly; "7 left" label, then a
  domino icon "covers 2". Numbers: 7, 2.
- L3: "7 is odd ✗" red tag; then a second amber domino drops into the bottom row across cols 4–5. Numbers: 7.
- L4: cols 4–5 now full; columns 1–3 outlined green as "2 × 3 block" (cols 6–8 its mirror, dim). Numbers: 2, 2, 3.
- L5: list of three mini 2 × 3 blocks (a), (b), (c), one per phrase. Numbers: 3, 1, 1.
- L6: green "3 coverings" badge; flip animation copies the left block onto cols 6–8. Numbers: 3.

### sol1-total, 2 lines
- L1: two badges side by side: "Case 1: 5" + "Case 2: 3" with a "+" between. Numbers: 5, 3.
- L2: `5 + 3 = 8`; big green 8; the 8 chip in the choice row turns green with ✓; then show all 8 mirror coverings as a
  small 4 × 2 gallery of full boards (cell 22 px), 5 green-framed (case 1) and 3 amber-framed (case 2). Chime at line end.
  Numbers: 8.

### sol2 (chapter "Solution 2: the domino staircase"), 7 lines
- L1: the two mini blocks (2 × 4 and 2 × 3) side by side with "?" counts. No numbers.
- L2: a mini block; its first column glows; two branches: "1 standing → the rest is one column shorter" and
  "2 lying → the rest is two columns shorter". Numbers: 1, 2 (two dominoes / two columns).
- L3: row `ways(n) = ways(n − 1) + ways(n − 2)` written in words: "count = the 2 counts before it, added". Numbers: 2.
- L4: a staircase of step-cards labelled by column count 1…6 with counts 1, 2, 3, 5, 8, 13 stepping in one by one, each
  new one with "+" arrows from the two before it; "Fibonacci!" pill. Numbers: 1, 2, 3, 5, 8, 13.
- L5: the 4-column step (5) and the 3-column step (3) glow; `5 + 3 = 8`. Numbers: 4, 3, 5, 3, 8.
- L6: do NOT extend the staircase (21 is the variant answer). Show the full 2 × 8 board with badge
  "34 coverings" and under it "8 are mirrors" (green). Numbers: 8, 34, 8.
- L7: "When to use it" pill: "long blocks, messy lists". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice value; voiced card full opacity, others dimmed.
- L1 (5): card "5" with the case 1 badge only, a struck-through ghost of the case 2 badge "forgotten". Numbers: 5, 2.
- L2 (34): card "34": full board badge "34 coverings", tag "mirror rule ignored". Numbers: 34.
- L3–L4 (10): row `5 + 5 = 10`, left half "5" and right half "5"; L4: the right half becomes a ghost copy (flip anim),
  its "5" struck; strike the `5 + 5 = 10` row. Numbers L3: 10, 5, 5. L4: none.
- L5–L6 (13): a 2 × 5 block (cols 1–5) outlined red with "8 ways", row `5 + 8 = 13`; L6: the crossing pair drops into
  cols 4–5, columns 4–5 shade amber, only cols 1–3 stay green: "3 ways"; strike the `5 + 8 = 13` row.
  Numbers L5: 13, 5, 2 (in "2 × 5"), 8. L6: 4, 3, 3.

### variant (chapter "Your turn: a longer board"), 2 lines
A 2 × 12 board (cell 70 px = 840 × 140), empty, with the dashed line between columns 6 and 7. L1: label "2 × 12";
L2: "Same after the flip? How many?" Numbers: 2, 12. No choices, no hints, no column braces.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Longer board: the answer"), 5 lines
- L1: braces "6 columns" on each side; "Case 1" header; left cols 1–6 outlined green "2 × 6 block". Numbers: 6, 1, 2, 6.
- L2: the staircase 1, 2, 3, 5, 8, 13 (reuse from sol2), the 13 step glows → "13 ways". Numbers: 1, 2, 3, 5, 8, 13.
- L3: "Case 2": crossing amber pair in cols 6–7, cols 1–5 outlined "2 × 5 block", the 8 step glows → "8 ways".
  Numbers: 2, 2, 5, 8.
- L4: `13 + 8 = ?`. Numbers: 13, 8.
- L5: `= 21`, green badge "21 mirror coverings"; chime at line end. Numbers: 21.

### recap (chapter "Recap"), 3 lines
- L1: card "Split the cases: does a domino cross the middle line?" with the small board + amber crossing pair. No numbers.
- L2: card "Count one side only: the other side is its mirror copy" + flip animation. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Build a mirror board of your own!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Mirror Image?"** (shares no word with the title). Figure: the 2 × 8 board, big,
with the dashed line, its left half covered by covering (c) of the 2 × 4 list (standing, lying pair, standing) and the right
half shown as a half-transparent mirror ghost mid-flip (curved arrow over the dashed line). Never 8, no case counts, no
choice row, no crossing pair.

## Title + thumb-hook pairs (picked: 3)
1. "Flip This 2×8 Domino Board: How Many Match? | AMC 8 Counting" (60) / "Mirror Image?"
2. "Mirror Dominoes on a 2×8 Board | AMC 8 Counting" (47) / "Same After a Flip?"
3. **"Which 2×8 Domino Tilings Survive a Flip? | AMC 8 Counting" (57) / "Mirror Image?"**
4. "Dominoes in a Mirror: How Many Coverings? | AMC 8 Counting" (58) / "Flip It?"
5. "2×8 Dominoes, Flipped: Same Picture? | AMC 8 Counting" (53) / "Mirror Image?"
3 beat 1: it carries the search words "domino tilings" plus the board size, at 57 chars, and "survive a flip" is a puzzle
on its own; 1 hits the 60 limit. Queries: "AMC 8 domino tiling problem", "symmetric domino tilings 2 by n",
"AMC 8 counting cases" — key words are in the title and description lines 1–3.

## meta.json
Written to `videos/2026-11-29-mirror-domino-board/meta.json` (title, description without chapters, pinned_comment,
`"mp4": "pending"`). The builder adds the chapter lines from tts.py and "Sound effects: Freesound (CC0)." as in the
example video.
