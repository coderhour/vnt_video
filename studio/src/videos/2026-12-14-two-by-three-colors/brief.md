# Build brief: 2026-12-14-two-by-three-colors

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-697` (difficulty 5). Answer **54** (choice C,
index 2). Variant (same rule, 2-by-4 board) answer **162**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin: `2026-10-30-grid-coloring` (3×3 grid, red center, case split; its VARIANT was this same 2×3 board with the bottom-middle square fixed red, answer 18 = 54 / 3) and
`2026-12-01-round-table-hats` (neighbors differ around a table). Same topic, different method: keep visuals different
(no ring of edge squares, no case tree around a red center; here the visual is a sliding column "fit" tray).

Bank prompt (verbatim on the question card): "A \(2\)-by-\(3\) rectangle is split into \(6\) unit squares. Each square is
colored red, blue or yellow so that any two squares that share a side have different colors. How many colorings are there?"
Choices (in this order): A 36, B 48, C 54, D 72, E 96.

Hook pattern: **trap-first** with the assigned name Walt ("Walt colored this little board and got ninety-six. Something
went wrong!"). 96 is the most tempting trap (two choices per square) and it is not next to 54 (neighbors are 48 and 72),
so ruling it out does not narrow the answer. No size claim, no method named.

## Colors (fixed everywhere)
Puzzle colors: red `#ef4343`-ish is the brand error red, so DON'T use it for the puzzle's red. Use puzzle red `#e8505b`
(slightly pinker, with a white 2-px inner stroke), blue `#3b82f6`, yellow `#f5c518` (dark outline `#333` so yellow
reads on the light background). Empty square = white with `#333` 4-px outline. Traps/✗ use error red `#ef4343` as text
and strike-through only (never as a square fill); correct counts use success `#21c45d`.
Captions say "red/blue/yellow"; color-blind help: put a small letter R / B / Y (Nunito 800, 40 px, white on red/blue,
`#333` on yellow) centered in every colored square.

## Global rules
- Never show 54, a ✓ on choice C, "× 3 × 3" as a finished product, or "= 54" before sol1-total L2. "6 ways" first appears
  in sol1-first L3; the "3 pairs fit" result first in sol1-next L6.
- The pre-pause scenes (intro, question, asked, try1) show no column-by-column build, no "3" fit count, no "6 ways" count (the prompt's "6 unit squares" is fine).
  The intro shows "96" (Walt's answer) with a red ✗ appearing on "Something went wrong!" Nothing else numeric.
- Never show the variant's answer 162 or "6 × 3 × 3 × 3" before variant-answer. The variant and try2 cards show only the
  variant question (2×4 empty board + text), no choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Never chained equations: `3 × 2 = 6` is one row; `6 × 3 × 3` and `= 54` come as
  separate beats (the `= 54` added on sol1-total L2). Write "×", "+", "=", no "!" in math.
- Answer reveals (sol1-total L2, variant-answer L3): the one strong motion beat + chime at the END of the line.
- Figures: the board is six equal unit squares, drawn square (it is to scale, and there are no lengths, areas or sums on
  any figure, so the off-scale rule has nothing to measure). Don't add side lengths.

## Shared visual: the board
2 rows × 3 columns of squares, 170 px each, 8 px gaps, centered at (960, 430) for the hero view (total 526 × 348).
Smaller copy (110 px squares) at top-left (x 120–466, y 120–348) during solution scenes. Columns labelled faintly
"1 2 3" under the board only in Solution 1 (not before the pause).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the hero board, empty outlines. Squares fill one by one in snake order (top-left, top-middle, top-right,
bottom-right, bottom-middle, bottom-left) with a VALID coloring: top R B Y, bottom B Y R. On the right, a name chip "Walt" and a speech bubble "96 colorings!" appears on "ninety-six".
On "Something went wrong!" a red ✗ stamps on the bubble. Numbers: 96. No choices yet.

### question, 4 lines
Board slides left (x center 520, 130 px squares) and clears to empty; the full prompt card appears on the right on L1
("Hi, I'm Vantee.") and the five choice chips row (36, 48, 54, 72, 96, with letters A–E) appears with it, so the full
question + choices are on screen by ~5–8 s.
- L2: highlight "\(2\)-by-\(3\)" and "\(6\) unit squares"; the board's six squares pulse once. Numbers: 8 (in "AMC 8-style"
  chip, fine), 2, 3, 6.
- L3: three color swatches R / B / Y under the board; highlight "share a side ... different colors".
- L4: the choice chips pulse one by one as each value is said: 36, 48, 54, 72, 96.

### asked, 2 lines
Board (empty) left; two-row "Rules" panel right.
- L1: a green two-headed arrow between top-left and top-middle ("≠"), then a vertical one between top-left and bottom-left
  ("≠"). Row text: "Side neighbors: different colors".
- L2: a dashed grey diagonal link between top-left and bottom-middle with "may match" (a corner touch). Row text: "Corner
  touch: OK · not all 3 colors needed". No numbers beyond 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-first (chapter "Solution 1: one column at a time"), 3 lines
Small board top-left with column numbers. Hero area: one big column (2 squares, 170 px) at center-left (x 520).
- L1: an arrow sweeps left → right under the small board through columns 1, 2, 3.
- L2: the top square of the big column cycles R → B → Y (three faint swatches beside it, "3"). Numbers: 3.
- L3: bottom square: with top = R, two swatches B / Y shown ("2"). Row `3 × 2 = 6` appears right. Then the six possible
  first columns slide in as a small strip of six mini-columns (RB, RY, BR, BY, YR, YB). Numbers: 3, 2, 6.

### sol1-next, 6 lines
Big column 1 fixed: red over blue at x 520. Empty column 2 at x 720 (next to it).
- L1: column 2 outline glows; "?" in it.
- L2: column 1 becomes red top / blue bottom (others fade out).
- L3: top square of column 2: R crossed out (red ✗ from the neighbor link), swatches B / Y remain. No numbers.
- L4: bottom square of column 2: B crossed out, swatches R / Y remain.
- L5: a 2×2 grid of the four candidate columns (top ∈ {B, Y} × bottom ∈ {R, Y}) appears at right as mini-columns:
  B/R, B/Y, Y/R, Y/Y. Row `2 × 2 = 4`. On "yellow over yellow", the Y/Y mini-column shakes and gets a red ✗ + strike.
  Numbers: 2, 4.
- L6: the three survivors (blue over red, blue over yellow, yellow over red) light green and line up; big "3 fit" chip.
  Each survivor briefly slots into column 2 next to the red/blue column (step, don't tween through invalid states).
  Numbers: 3.

### sol1-always, 2 lines
- L1: column 1 swaps to a different color pair (e.g. blue over yellow) and its 3 fitting columns appear instantly
  (yellow over blue, yellow over red, red over blue); "always 3" chip. Numbers: 3.
- L2: full board of three columns: column 1 R/B, column 2 one survivor (B/R), column 3 outlined with "3" choices above
  it (show its 3 options as mini-columns: R/B, R/Y, Y/B). Numbers: 3.

### sol1-total, 2 lines (hold 0.8)
- L1: under the board, three labelled boxes under the columns: "6", "× 3", "× 3" appear as each is said. No "=" yet.
  Numbers: 6, 3, 3.
- L2: "= 54" lands in success green with the strong motion beat; choice C chip gets the ✓. Numbers: 54.

### sol2 (chapter "Solution 2: top row first"), 11 lines
Board hero at center-top (x 960, y 300), 130 px squares.
- L1: top row highlighted; bottom row dimmed with a "?" each.
- L2: top squares fill: first "3", second "2", third "2" labels above; row `3 × 2 × 2 = 12`. Numbers: 3, 2, 2, 12.
- L3: two shelves of mini top-rows: left shelf "2 colors" with 6 rows (RBR, RYR, BRB, BYB, YRY, YBY), right shelf
  "3 colors" with 6 rows (RBY, RYB, BRY, BYR, YRB, YBR). Highlight R B R on the left, R B Y on the right as they're said.
  Numbers: 6, 6.
- L4: hero board top row = R B R. Bottom middle: B crossed, swatches R / Y.
- L5: bottom middle = R; each bottom corner shows B / Y swatches; `2 × 2 = 4`. Numbers: 2, 2, 4.
- L6: bottom middle = Y; both corners forced B (B Y B). `4 + 1 = 5` as a separate row; chip "5" on the left shelf.
  Numbers: 1, 5.
- L7: hero top row = R B Y. Bottom middle swatches R / Y.
- L8: middle = R: left corner B / Y, right corner forced B. "2". Numbers: 2.
- L9: middle = Y: left corner forced B, right corner R / B. "2", then `2 + 2 = 4` row; chip "4" on the right shelf.
  Numbers: 2, 4.
- L10: rows `6 × 5 = 30`, `6 × 4 = 24`, `30 + 24 = 54` (three separate rows, the last in green). Numbers: 6, 5, 30, 4, 24, 54.
- L11: two small cards side by side: "Columns: 6 × 3 × 3" (green, "faster") and "Top row first" ("check").

### traps (chapter "Common traps"), 6 lines
Four trap cards in a column on the right, each with its choice letter and value in error red; the left shows its picture.
- L1–L2 (96, E): board with every square after the first labelled "2" in snake order; row `3 × 2 × 2 × 2 × 2 × 2 = 96`
  on L2 written as `3 × 2⁵ = 96` (the 5 must be on screen: "fifth" is spoken). On "two colored neighbors" the bottom-middle square gets two arrows, from the square above it and
  from bottom-right (both already colored in snake order), and its "2" label turns red: it can't always have two. Walt chip reappears on "That's Walt!".
  Numbers: 96, 2 (L1); 3, 2, 5, 96 (L2).
- L3–L4 (72, D): `6 × 3 × 4 = 72`; on L4 the Y/Y mini-column from sol1-next returns with its ✗ removed in the last column
  (dashed outline, "skipped check"). Numbers: 72, 6, 3, 4.
- L5 (48, B): `12 × 4 = 48`; the two shelves from sol2 with all twelve tagged "4" (the RBR shelf's "5" crossed). Numbers: 48, 12, 4.
- L6 (36, A): `6 × 3 × 2 = 36` with the factors shrinking in size. Numbers: 36, 6, 3, 2.
Card order on screen: E 96, D 72, B 48, A 36; the correct C 54 sits greyed at the bottom with a ✓.

### variant (chapter "Your turn: a two by four board"), 2 lines
Empty 2×4 board (130 px squares) center, R / B / Y swatches, text "Same rule. How many colorings?". Numbers: 2, 4.
### try2 (pause, hold 5)
Same card + `<Countdown seconds={5}>`. No choices.

### variant-answer (chapter "Two by four board: the answer"), 3 lines
- L1: column 1 "6", then columns 2, 3, 4 each "× 3" as the line goes. Numbers: 6, 3.
- L2: row `6 × 3 × 3 × 3` (no "=" yet). Numbers: 6, 3, 3, 3.
- L3: "= 162" in green, strong beat + chime. Numbers: 162.

### recap (chapter "Recap"), 3 lines
- L1: card "Build one column at a time. Count how each new column fits the last." with a mini sliding column animation.
- L2: "Same count every step → multiply" with `6 × 3 × 3`.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Grab three crayons tonight and color a 2×5 board. Happy coloring!" />`
  (spoken: "Grab three crayons tonight and color a two by five board. Happy coloring!").

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): "Is It 96?" with "96" in error red. Figure: the 2×3 board big on the right,
partly colored (top row R B Y, bottom-left B, other two squares empty with "?"). No answer, no choices.

## Title + thumb pairs (picked #1)
1. "3 Colors on a 2×3 Grid, Neighbors Differ | AMC 8 Counting" + "Is It 96?"  ← picked
2. "Color a 2×3 Grid So No Neighbors Match | AMC 8 Counting" + "Walt Says 96?" (3rd "<Name> Says N?" thumb this batch: dropped)
3. "Red, Blue, Yellow on a 2×3 Grid: How Many? | AMC 8 Counting" (61 chars, too long) + "Walt Says 96?"
4. "Six Squares, Three Colors, No Twins | AMC 8 Counting" + "Count Them All?"
5. "2×3 Grid Coloring: Neighbors Can't Match | AMC 8 Counting" + "Two Choices Each?"
#1 beat #2: "3 Colors" + "2×3 Grid" are the search words a parent types, and "Neighbors Differ" avoids echoing the
round-table-hats title ("No Two Neighbors Match"); the thumb names the trap without repeating any title word.
