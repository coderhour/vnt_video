# Build brief: 2026-11-12-complementary-counting

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-complement"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (64 lines, ≈ 8:20) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene. Every working row's result appears on the word where it is SPOKEN, not at the row start.

## Colours (one per quantity, whole video, figures AND KaTeX)
- **all** / total = blue `C.blue` #3c83f6 (grid outlines of the whole set, 900, 560, 441, 21 pairs).
- **good** = primary green `C.primary` #0cc281 (green cells, 21, 252, 464, 185).
- **bad** = violet `C.violet` #7b61ff: bad cells are EMPTY (white/bg fill) with a 4 px violet outline; bad counts 4, 648, 96, 256,
  the 8 / 9 / 16 choice counts, crossed-out rows/columns (violet hatch at 25 % opacity).
- Coins: gold #f5b50a fill, dark outline (a coin is not a quantity). w, h labels: text colour `C.text`.
- Traps / wrong moves red `C.error` #ef4343. Grey for wrong answer chips once explained. Never use red for "bad".
- KaTeX card: `{\color{#0cc281}\text{good}} = {\color{#3c83f6}\text{all}} - {\color{#7b61ff}\text{bad}}`.

## Figure P: the 5 × 5 grid (says, formula, proof1, summary, Thumb, short) — THE key visual, build it exactly
Cells 100 px, top-left at screen (160, 200) → grid spans x 160..660, y 200..700 (blue 4 px outer outline). Cell (r, c) 0-based
from the top-left. EMPTY (bad) cells: (0,3), (1,1), (3,4), (4,0) — scattered, no two in a row or column. The other 21 cells
are green (fill `C.primary` at 85 %, 3 px white gaps). Equation rows on the right panel (x ≥ 800).
- **says** L1 grid draws in (outline first, then green cells row by row); chip `25 cells` blue; "?" on a green chip `green = ?`.
  L2 a quick finger/counter starts hopping green cells (3–4 hops, then a red "slow…" fizzle); then the 4 empty cells pulse
  violet in turn with a counter 1 → 4, chip `empty = 4` violet. L3 row `25 - 4 = 21` (21 green on "twenty-one"); title pill
  "complementary counting".
- **formula** L1 the big card (≥ 96 px), built word by word: good, =, all, −, bad. L2 three labels with arrows to the grid:
  "good" → green cells, "bad" → empty cells, "all" → blue outline. L3 two pills in turn: `each thing: good OR bad, not both,
  not neither` (on "not both"), then `all: easy to count` (on "easy to count"), with a mini `5 × 5` blue tag on the grid.
- **proof1** (each move a PURE translation, ~25 frames per slide, one at a time, each moving piece keeps its own outline and
  a brighter tint while it moves, then settles):
  - L1 the grid as in `says`; a light "take apart" wiggle.
  - L2 the green cells leave ROW BY ROW (row 0's 4 green cells as one group, then row 1's 4, rows 2, 3, 4: 5, 4, 4) into the
    **good pile**: 3 rows × 7 cells (70 px), top-left (1000, 220), label `good: 21` green under it. Then the 4 empty cells, one
    at a time, into the **bad pile**: 1 × 4 cells (70 px), top-left (1000, 560), label `bad: 4` violet. Total ≈ 9 slides,
    must finish inside L2 (cue the first slide at the line start).
  - L3 the empty blue frame left behind gets a ✓ in every cell position (sweep, ~20 frames); small text `none left, none twice`.
  - L4 both piles slide back (reverse paths, together) and refill the frame exactly where each cell came from: full grid again.
    Row `good + bad = all` (coloured words) on "good plus bad is all".
  - L5 the `bad` term travels across the `=` and its `+` turns into `−`: row `good = all − bad`, glow, soft chime at line end.
  - L6 tie-back card "Every cell counted once, in exactly one pile." Hold 0.5 s.
- **proof2** (no numbers on screen in this scene):
  - L1 three digit boxes `□ □ □` (hundreds, tens, ones, 120 px). A case tree fans out on the right: `one 7` → `7□□`, `□7□`,
    `□□7`; `two 7s` → `77□`, `7□7`, `□77`; `three 7s` → `777`, each leaf with a grey "?" — it should look messy (on "many ways").
  - L2 the tree fades to 25 %; on the left the three boxes become `□ × □ × □`, each box with a violet "skip 7" tag (struck 7);
    pill "one rule → multiply" violet. Hold 1 s.

## Intro (frame 0 on screen, no fade-in)
Question card top: "How many three-digit numbers have at least one 7?" (64 px) + the proof2 case tree (same layout, "?" leaves),
already sprawling at frame 0, leaves wobbling. L2: a stopwatch chip `10 s` and a big `−` pill pops on "One subtraction".
Do NOT show 900, 648 or 252 before ex1.

## Example 1 (ex1, ex1-solve, short `use`): digit boxes
Three boxes (160 px) labelled `hundreds`, `tens`, `ones`, centre-left at y ≈ 420. Right panel for rows.
- ex1 L1 the question card (as the intro). L2 chip "bad = no 7" violet; formula card small top-right. L3 rows
  `100, 101, \dots, 999` then `999 - 99 = 900` (blue 900 on "nine hundred").
- ex1-solve L1 under the hundreds box the digits `1 2 3 4 5 6 7 8 9` with 7 struck violet → count `8` violet on "eight choices".
  L2 under tens and ones `0 1 … 9` with 7 struck → `9`, `9` on "nine choices each". L3 row `8 \times 9 \times 9 = 648` (648 violet on
  the word). L4 row `900 - 648 = 252` — answer reveal: 252 green chip pops ON "two hundred fifty-two", chime at END of line.

## Figure C: the coin board (ex2, try2, ex2-solve, traps L4–L6)
4 × 4 board, cells 110 px, top-left (160, 220) → x 160..600, y 220..660, blue outline. Coins = gold discs, radius 38 px, at cell
centres. GOOD sample: (0,0), (0,2), (2,3) (two share row 0). BAD sample: (0,0), (1,2), (3,1) (all rows and columns different).
- ex2 L1 empty board, the 3 coins drop in at the GOOD sample. L2 row 0 lights (the two coins sharing it) then a column flash
  on col 3 → text "share a row OR a column". L3 choice chips 96, 304, 464, 560, 608 (A–E) on a strip under the stage.
- try2: `<Countdown seconds={5}>`, board + question visible. NO solution step (no crossing-out, no 560/96).
- ex2-solve L1 coins move (one at a time) to the BAD sample; each coin's row + column get a thin violet line; label
  "bad: own row AND own column". L2 a counter on the board: all 16 cells glow (`16`), one taken → `15`, another → `14`
  (numbers as they are spoken). L3 six mini strips of three coins labelled 1-2-3 in the 6 orders collapse into one; row
  `3 \times 2 \times 1 = 6`. L4 row `\dfrac{16 \times 15 \times 14}{6} = 560` (560 blue on the word).
  L5 coin 1 at (0,0); row 0 and col 0 violet-hatched; the remaining 3 × 3 (rows 1–3, cols 1–3) outlined, `9`.
  L6 coin 2 at (1,2); row 1 and col 2 hatched; remaining 2 × 2 (rows 2,3 × cols 1,3) outlined, `4`; coin 3 at (3,1).
  (L5 says "a three by three: nine squares" — show `3 × 3 = 9`; L6 `2 × 2 = 4`.)
  Row `\dfrac{16 \times 9 \times 4}{6} = 96` (96 violet on "ninety-six"). Do NOT show 576 or 3360.
  L7 row `560 - 96 = 464` — reveal: chip 464 green ON the word, chime at END. L8 chips 96 → grey tag "bad", 560 → grey tag "all".
  L9 "rows only": the BAD-sample coins re-tagged by row only; rows `\binom{4}{3} = 4` (rows) and `4 \times 4 \times 4` (a column each).
  L10 rows `4 \times 64 = 256` (on "two hundred fifty-six") and `560 - 256 = 304`, chip 304 → grey tag "rows only".
  L11 red row `304 + 304 = 608 > 560` ✗, chip 608 grey. (Show `64` as `4 × 4 × 4 = 64` in L9 so it is never underived.)

## Figure R: the 6 × 6 grid (ex3, try3, ex3-solve, tip)
Cells 80 px, top-left (160, 180) → x 160..640, y 180..660. Line numbers 0–6 under the bottom edge and left of the left edge (40 px).
Sample rectangle: x from line 1 to line 4, y from line 1 to line 3 (w = 3, h = 2), light fill, 4 px dark outline.
- ex3 L1 grid draws. L2 the sample rectangle appears, NO numbers on it, just "area = ?". L3 choice chips 25, 105, 185, 210, 256.
- try3: countdown, grid + question visible, nothing else.
- ex3-solve L1 labels `w` (under the rectangle) and `h` (left of it); row `\text{area} = w \times h`. L2 pill "3 is prime";
  row `3 \text{ divides } w \times h \iff 3 \text{ divides } w \text{ or } h`. L3 violet row `\text{bad: neither } w \text{ nor } h`.
  L4 the 7 vertical lines flash in turn (count 1 → 7), then lines 1 and 4 glow (the sample's pick). L5 rows `\dfrac{7 \times 6}{2} = 21`
  and `21 \times 21 = 441` (blue, each on its word).
  L6 a width-3 bar (green outline) under the grid slides through its 4 spots (0–3, 1–4, 2–5, 3–6) leaving ghosts, counter ×4;
  then a width-6 bar, ×1; row `4 + 1 = 5`. L7 row `21 - 5 = 16` (violet). L8 the left edge flashes (heights same) `16`;
  row `16 \times 16 = 256` (violet on the word). L9 row `441 - 256 = 185` — THE strong motion beat: 185 chip pops with a
  burst, grid glows green, chime at END. L10 chip 256 grey "bad"; chip 25 grey with `5 \times 5` "both". L11 chip 105 grey
  `5 \times 21` "width only". L12 red row `5 \times 21 + 21 \times 5 = 210` ✗ with "25 counted twice", chip 210 grey.
- **tips** L1 a 2 × 2 square on the grid; row `2 \times 2 = 4`; red ✗ tags "2: not a multiple of 4" on both sides.

## Traps (traps)
- L1 Example 1's three boxes, small. L2 all three boxes show `0 … 9` with 7 struck, the sample list `0 4 2` typed into them;
  row `9 \times 9 \times 9` on screen in L2 (spoken there); `= 729` appended on "seven hundred twenty-nine" in L3. L3 red row `900 - 729 = 171` ✗;
  `042` gets a red stamp "not 3-digit". L4 Figure C board. L5 three red coins in row 0 at (0,0), (0,1), (0,3); the empty square (0,2) gets a dot
  "leave empty" (4 choices), a row badge `×4 rows`; row `4 \times 4 = 16` red ✗ (on "only sixteen"). L6 coins move to the BAD sample (violet), tags "rows all different" AND
  "columns all different"; a text pill `or → and` with "or" struck.

## Summary (the screenshot frame)
Card: the formula big (≥ 96 px), Figure P small with its two piles, and "each item in exactly one pile". L2 three mini reminders
"Sevens: 900 − 648", "Coins: own row AND column", "Rectangles: neither side". Last line =
`<SignOff start={at(scene, 2, 0.6)} text="See you at the next one!" />`.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook `Count the` / `Bad Ones!` (96 px; check the 560 px column). Figure P big: the 5 × 5 grid,
21 green cells, the 4 empty violet-outlined cells, each with a small violet arrow pulling it out. Formula `good = all − bad` small
under it. No example answers (no 252, 464, 185).

## Meta
`videos/2026-11-12-complementary-counting/meta.json` is written: add the chapter list from `tts.py` into the description where
`<chapters>` sits. Poster from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-complementary-counting <sec>`.

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Suggested lines (≈ 35 s): hook "AMC ten formula! How many of these cells are green? Don't count them!" / proof "Count the empty
ones: four.", "Pull them apart: twenty-one green, four empty.", "Push them back: the whole grid. Good plus bad is all.",
"So good equals all, minus bad!" / use "At least one seven in a three-digit number? All is nine hundred.", "No seven: eight times nine
times nine, six hundred forty-eight. Nine hundred minus that: two hundred fifty-two!" / reveal "Save this for the AMC 10! Which
formula should I do next? Tell me below!"
- **hook**: frame 0 = Figure P (cells ≈ 150 px) centred, with a "green = ?" chip above it (96 px) at y ≈ 385. The formula card
  only lands in `proof`. No fade-in.
- **proof** (15–18 s, Figure P big): empty cells pulse 1 → 4; green rows fly out into a good pile and the 4 empty cells into a
  bad pile (whoosh, something moves every 2–3 s); piles slam back; card `good = all − bad` lands (zoom 1.3 and back).
- **use** = Example 1 boxes: `999 − 99 = 900`, struck 7s, `8 × 9 × 9 = 648`, `900 − 648 = 252`; answer chip 252 on the spoken
  word (riser 31 frames before, chime at line end).
- **reveal**: `<CtaPill start={at(scene, 0)} />`; last frame = frame 0's grid + "green = ?" chip, same place (clean loop).
Every number in the short comes from the long video (25, 4, 21, 900, 999, 99, 8, 9, 648, 252), checked in verify.py.
