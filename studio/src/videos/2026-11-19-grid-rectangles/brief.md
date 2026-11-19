# Build brief: 2026-11-19-grid-rectangles

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). App-first: `meta.json` has `"mp4": "pending"`. Model videos: `2026-11-12-combinations` (structure, KaTeX cards),
`2026-10-29-dot-grid-squares` (sliding ONE shape through its spots with ghosts + a ×n counter: `Slide` / `slideCount`).
No `question_id`: `meta.json` has `"contest": "AMC 8"`, `"formula": "amc8-grid-rectangles"`. Badge: `AMC 8 Core Formula`.
`narration.json` (72 lines, sections 1–9; the challenge scenes come later from `challenges.py`, leave room before `summary`)
and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
`"caption_digits": true` plus a `"captions"` override map (math "one"s → 1, fractions → 4/49 etc.). If you reword a line
that has an override, update its key in `captions` too. Line numbers below are 1-based within each scene.
Likely TTS reword spots (only if `--check` flags them): "m plus one" / "n plus one" / "L minus one" (letters), "k by k",
the fraction lists in ex3 / ex3-wrong, "one by one".

## Conventions (state once, keep everywhere)
- **"m by n" = m squares ACROSS (width), n squares DOWN (height).** Every "4 by 2", "4 by 3" grid is drawn that way:
  4 across. Direction words in narration ("across", "down", "tall") must match.
- **Vertical lines / across / m** = blue `C.blue` #3c83f6 (lines, their number labels, the "pairs across", m in KaTeX).
- **Horizontal lines / down / n** = violet `C.violet` #7b61ff (same for rows, "pairs down", n).
- **Square size k and the sliding squares** = amber `C.amber` #f59f0a.
- **L** (a generic number of lines, formula L2–L3) = teal #0ea5a4 (local constant).
- **Rectangles found / answers** = primary green `C.primary` #0cc281 (fills at ~25% alpha with a solid 4 px outline).
- Traps / wrong choices red `C.error` #ef4343, correct answer success green.
- Grid lines at rest: 4 px ink #333 at 70% opacity; a picked line becomes 10 px in its colour. Line number labels 48 px
  (blue numbers above the vertical lines, violet numbers left of the horizontal lines).
- Screen px, y down. Stage above y 860 (captions own the bottom). Left figure x 120–820, right panel x 900–1880.
- Never pop many copies at once: a counted shape slides ONE copy from spot to spot (dot-to-dot steps, ~10 frames per
  step, never a smooth tween through in-between positions), leaving faint ghosts, with a ×n counter that ticks per spot.

## KaTeX cards (≥ 72 px for the main formula, rows ≥ 48 px)
- **Rectangle card**: `\text{rectangles} = \dfrac{({\color{#3c83f6}m}+1)\,{\color{#3c83f6}m}}{2} \times \dfrac{({\color{#7b61ff}n}+1)\,{\color{#7b61ff}n}}{2}`
  with small labels under the two fractions: "pairs of vertical lines" (blue), "pairs of horizontal lines" (violet).
- **Pairs card**: `\text{pairs from } {\color{#0ea5a4}L} \text{ lines} = \dfrac{{\color{#0ea5a4}L}\,({\color{#0ea5a4}L}-1)}{2}`.
- **Square card**: `{\color{#f59f0a}k}\times{\color{#f59f0a}k}\text{ squares} = ({\color{#3c83f6}m}-{\color{#f59f0a}k}+1)\times({\color{#7b61ff}n}-{\color{#f59f0a}k}+1)`
  and under it the row `\text{add for } {\color{#f59f0a}k} = 1, 2, \ldots \text{ up to the shorter side}`.
- Square-grid row: `1^2 + 2^2 + \cdots + {\color{#7b61ff}n}^2`.
- Remember doubled backslashes inside JS strings; use `\dfrac`; check every row ends before x ≈ 1880.

## Figures (build each as a reusable `Grid` component: cols, rows, cell, x0, y0, plus highlight props)
- **Figure C, chessboard (intro, squares L7, tips)**: 8 × 8, cell 80, x 160–800, y 130–770. Cells alternate pale #eef2f7
  and #d9e1ec (dark-mode tokens to match), outline 4 px ink. In tips: lines numbered 1–9 each way (blue on top, violet left,
  40 px is too small → use 48 px labels and drop the board to cell 72: x 200–776, y 150–726).
- **Figure G3, 3 by 3 grid (says, formula, squares, traps)**: cell 160, vertical lines x = 200, 360, 520, 680;
  horizontal lines y = 200, 360, 520, 680.
- **Figure P, 3 across by 2 down (proof, proof2)**: cell 180. Vertical lines V1–V4 at x = 160, 340, 520, 700;
  horizontal lines H1–H3 at y = 220, 400, 580. Labels: blue 1–4 centred above each vertical line at y 175; violet 1–3
  left of each horizontal line at x 110.
- **Figure E1, 4 across by 2 down (ex1)**: cell 150, vertical x = 160, 310, 460, 610, 760; horizontal y = 330, 480, 630.
  (Same shape as the bank figure: 4 wide, 2 tall.)
- **Figure E2, 4 across by 3 down (ex2)**: cell 130, vertical x = 160, 290, 420, 550, 680; horizontal y = 300, 430, 560, 690.
- **Figure E3, 6 by 6 (ex3)**: cell 90, vertical x = 180 + 90i (i = 0..6, to 720); horizontal y = 200 + 90j (to 740).
  Pre-pause figures (E2 before try2, E3 before try3) are the plain grids only: no counts, no highlights, no numbers.

## Scenes, line by line

### intro (The formula) — frame 0: Figure C already on screen
- L1 "sixty-four little squares": ink counter `64` (120 px) at (1300, 330) with label "little squares". On "Count every
  size" ONE amber 2×2 outline appears on the board (cells cols 1–2, rows 1–2: x 240–400, y 210–370) and then ONE 3×3
  outline (cols 4–6, rows 3–5: x 480–720, y 370–610), each ~15 frames, outlines only. On "two hundred four" a green `204`
  (160 px) slams in under the 64 at (1300, 560) with the strong motion beat + chime at the end of the line; the 64 dims.
  Leave the 204 unexplained here (paid off in squares L7).

### hello (same chapter)
- L1 `"Hi, I'm Vantee."` — board slides left and shrinks (scale 0.6); title card "Squares & Rectangles in a Grid" (≥ 96 px)
  top of the stage.
- L2 two chips under the title: "rectangles" (green frame) and "squares" (amber frame). Pill "AMC 8".

### says (What it says) — Figure G3
- L1 a green rectangle (2 across, 1 down: x 360–680, y 360–520, so its left side is an inner line) fills in. Its left and right sides turn blue (10 px),
  its top and bottom violet (10 px).
- L2 the two blue sides extend upward and downward into the full vertical lines x = 360 and x = 680 (top to bottom of the
  grid). Right panel chip "2 vertical lines" (blue).
- L3 the violet sides extend into the full horizontal lines y = 360 and y = 520. Chip "2 horizontal lines" (violet).
- L4 right panel row (48 px): "pick 2 vertical" (blue) `×` "pick 2 horizontal" (violet) `=` "1 rectangle" (green).

### formula (same chapter, hold 0.5)
- L1 Figure G3 shrinks to the left (cell 110, x 160–490, y 230–560). Brace "m = 3 squares across" (blue) under it and
  "n = 3 squares down" (violet) on its left side. Right panel: rows `m + 1 \text{ vertical lines}` (blue) and
  `n + 1 \text{ horizontal lines}` (violet); the four vertical lines pulse blue as "m plus one" is said, the four horizontal
  violet on "n plus one". Pill "one more line than squares".
- L2 the Pairs card (teal L) at the top of the right panel.
- L3 small diagram under the card: 5 teal vertical ticks in a row (any 5 lines, unlabelled count, x 1000–1400, y 520–640);
  from the first tick, arcs to each of the other ticks draw out (the "L minus one others"); then a pair arc highlighted
  from BOTH ends with an amber tag "counted twice" and `÷ 2`. No numbers besides "2" (none said).
- L4 two condition pills: "full grid, no squares missing" and "squares count as rectangles".
- L5 back on the G3 figure: vertical lines numbered 1–4 (blue), horizontal 1–4 (violet). Row
  `\dfrac{4 \times 3}{2} = 6` (ink) with two chips beside it: "6 pairs across" (blue), "6 pairs down" (violet).
- L6 the Rectangle card builds term by term (big, ≥ 72 px), then the check row
  `{\color{#3c83f6}6} \times {\color{#7b61ff}6} = {\color{#0cc281}36}` with green 36 and chime at line end.

### proof (Why it's true, hold 0.7) — Figure P, THE key visual, build exactly
- L1 Figure P draws in (lines one by one, ~6 frames each), chip "3 across, 2 down".
- L2 the number labels appear: blue 1, 2, 3, 4 above V1–V4 on "four vertical lines"; violet 1, 2, 3 beside H1–H3 on
  "three horizontal lines".
- L3 "the first and third": V1 (x 160) and V3 (x 520) thicken to 10 px blue, one after the other (~12 frames each).
  "the top and middle": H1 (y 220) and H2 (y 400) thicken violet. Right panel chip `vertical 1, 3 · horizontal 1, 2`.
- L4 "exactly one rectangle": the box x 160–520, y 220–400 fills green with a green outline (strong-ish pop, small scale
  bounce). The four thick lines stay. Green label "1 rectangle".
- L5 everything resets to rest. A NEW amber-outlined rectangle appears: x 520–700, y 220–580 (1 across, 2 down).
  "stretch its sides": its left and right sides extend as dashed blue lines to the full V3 and V4; its top and bottom
  extend as dashed violet lines to the full H1 and H3 (~20 frames each pair). Chip `vertical 3, 4 · horizontal 1, 3`.
- L6 a two-way arrow graphic on the right panel: left box "a pick of lines" (2 blue + 2 violet mini lines) ⇄ right box
  "a rectangle" (green), labels 48 px. Pill "a perfect match". Hold 0.7 s.

### proof2 (same chapter, hold 1) — Figure P stays, the right panel counts
- L1 the "span" bars: a blue bar 12 px tall just under the grid (y 620) spanning ONE cell (x 160–340). It slides through
  its 3 places (x 160, 340, 520 starts; dot-to-dot steps), ghosts stay, counter `×3`. Then a two-cell bar (x 160–520)
  steps through its 2 places (`×2`), then the three-cell bar (x 160–700), 1 place (`×1`). Each bar's ends sit on two
  vertical lines: the two lines it touches glow blue while it sits there (that's the pair).
  Use three rows of bars so the ghosts don't overlap: y 620 (width 1), 660 (width 2), 700 (width 3).
- L2 row `3 + 2 + 1 = {\color{#3c83f6}6}` then beside it `\dfrac{4 \times 3}{2} = 6` ✓ (green check).
- L3 violet span bars just left of the grid (x 120): one-cell (y 220–400) steps through 2 places, two-cell (y 220–580)
  1 place (two columns of bars at x 120 and x 90). Row `2 + 1 = {\color{#7b61ff}3}`.
- L4 the **match table** on the right panel: 6 columns (the 6 vertical pairs, headed by blue chips `1,2 1,3 1,4 2,3 2,4 3,4`)
  × 3 rows (violet chips `1,2 1,3 2,3`). Each cell is a mini copy of Figure P (cell 20 px → 60 × 40 px mini grid) with
  its rectangle filled green. Columns at x = 1000 + 140c (c = 0..5), rows at y = 300 + 110r (r = 0..2); headers at y 250
  and x 940. Fill row by row, one mini every 4 frames (18 minis, ~2.4 s). Then row `6 \times 3 = {\color{#0cc281}18}`
  at y 680, green 18, chime at line end.
- L5 pill: "A rectangle = 2 lines each way". Hold 1 s.

### squares (Counting squares, hold 0.5) — Figure G3 at full size (cell 160)
- L1 amber chip "width = height". A green non-square rectangle (2×1) appears on the grid with a red "not a square" tag,
  then fades.
- L2 ONE amber 1×1 square slides through its 9 spots (row by row, left to right, dot-to-dot, ghosts, counter `×9`).
  Row on the right: `1\times1:\ 3 \times 3 = 9` (amber size label, blue 3 = spots across, violet 3 = spots down).
- L3 ghosts clear; ONE amber 2×2 square steps through 4 spots (`×4`). Row `2\times2:\ 2 \times 2 = 4`.
- L4 ONE 3×3 square, 1 spot (`×1`). Row `3\times3:\ 1 \times 1 = 1`, then `9 + 4 + 1 = {\color{#0cc281}14}` (chime).
- L5 the Square card (m blue, n violet, k amber) at the top of the right panel; under it, on a small generic grid sketch
  (5 across, 3 down, cell 60, x 1000–1300, y 520–700) one amber 2×2 with a blue brace "m − k + 1 spots" along the top and
  a violet brace "n − k + 1" down the side. (No numbers for the sketch; it's an illustration.)
- L6 the "add for k = 1, 2, … up to the shorter side" row; the sketch's shorter side (3, down) glows violet.
- L7 row `1^2 + 2^2 + \cdots + n^2` for "square grid", then Figure C (small, cell 40, at x 1000–1320, y 420–740) with
  row `1^2 + 2^2 + \cdots + 8^2 = {\color{#0cc281}204}` (the hook paid off, green 204, chime).

### ex1 (Example 1: the 4 by 2 grid, hold 0.5) — no answer choices
- L1 question card (right panel, top, 44–48 px text): "How many rectangles of any size are in this 4 by 2 grid?
  (Squares count as rectangles.)" + Figure E1 on the left, both on screen as the line starts. Chips under the grid:
  "4 across" (blue), "2 down" (violet).
- L2 pill "two lines each way" (green frame).
- L3 lines get numbered: blue 1–5 on "five vertical lines", violet 1–3 on "three horizontal lines".
- L4 rows `\dfrac{5\times4}{2} = {\color{#3c83f6}10}` and `\dfrac{3\times2}{2} = {\color{#7b61ff}3}`.
- L5 `10 \times 3 = {\color{#0cc281}30}` (green, chime at line end). Hold 0.5 s.

### ex2 (Example 2: not squares)
- L1 Figure E2 (plain) on the left; question card top right: "A 4 by 3 rectangle is divided into 12 unit squares by grid
  lines. How many rectangles with sides on the grid lines are NOT squares?" (the "NOT" bold red). Card shown from L1.
- L2 "NOT" gets a `Mark` highlight sweep.
- L3 choice row under the card (Choices helper, 48 px): A 20, B 30, C 40, D 60, E 80, each appearing as it is read.
### try2 (pause, hold 5): `PauseCard` with `<Countdown seconds={5}>`, the question card and choices still visible.
### ex2-solve (hold 0.7)
- L1 plan pill: "all rectangles − squares".
- L2 lines numbered (blue 1–5, violet 1–4). Rows "5 lines → 10 pairs" (blue), "4 lines → 6 pairs" (violet)
  (only numbers the voice says), then `10 \times 6 = {\color{#0cc281}60}` "rectangles".
- L3 ONE amber 1×1 square steps through 12 spots fast (~6 frames per step), `×12`; row `1\times1:\ 4\times3 = 12`.
- L4 2×2 through 6 spots (`×6`); row `2\times2:\ 3\times2 = 6`.
- L5 3×3 through 2 spots (`×2`); row `3\times3:\ 2\times1 = 2`. On "A four by four won't fit": a red dashed 4×4 outline
  x 160–680, y 300–820, sticking out below the grid, red ✗ and tag "too tall" (bottom 820 < 860, OK).
- L6 `12 + 6 + 2 = 20` (amber 20) "squares", then `60 - 20 = {\color{#0cc281}40}`; choice C turns green (chime at end).
- L7 choice A (20) gets red strike + tag "the squares"; D (60) tag "all rectangles"; E (80) tag `60 + 20`.
- L8 B (30): tag `10 \times 3` and a mini note "3 horizontal lines instead of 4" (red 3, green 4).

### ex3 (Example 3: the random rectangle)
- L1 Figure E3 (plain) on the left; question card top right: "A 6 by 6 grid of small squares is drawn. One rectangle with
  sides on the grid lines is picked at random, every such rectangle equally likely. What is the probability that it is a
  square?" Card from L1 (the full card text; the voice paraphrases L2).
- L2 `Mark` on "a square".
- L3 choices as `\dfrac` KaTeX (≥ 48 px digits): A 4/49, B 1/6, C 13/63, D 11/45, E 91/225, each as read.
### try3 (pause, hold 5): same as try2.
### ex3-solve (hold 0.7)
- L1 row `P = \dfrac{\text{squares}}{\text{rectangles}}` (amber "squares", green "rectangles").
- L2 lines numbered 1–7 each way (blue/violet). Rows "7 lines → 21 pairs" (each way, blue and violet) and
  `21 \times 21 = 441` (green 441).
- L3 a size table on the right panel, one row per size (rows 50 px apart, from y 420): `1\times1:\ 6\times6 = 36`
  while ONE amber 1×1 steps across the top row (6 spots, `×6` across) then down the left column (6 spots, `×6` down) —
  just to show the 6 and 6; don't step all 36.
- L4 the next rows appear on their words: `2\times2:\ 25`, `3\times3:\ 16`, `4\times4:\ 9`, `5\times5:\ 4`,
  `6\times6:\ 1` (the 6×6 square outlines the whole grid in amber on "one for the whole grid"); then
  `36 + 25 + 16 + 9 + 4 + 1 = 91` (amber 91).
- L5 rows `\dfrac{91}{441} = \dfrac{7 \times 13}{7 \times 63} = \dfrac{13}{63}` (the two 7s struck through together,
  every cancelled 7 struck); choice C turns green with the STRONG motion beat (this is the payoff) + chime at line end.
### ex3-wrong (hold 0.5) — choices row stays; each line strikes one choice red with its working beside it
- L1 A: `\dfrac{36}{441} = \dfrac{4}{49}` with tag "only 1×1 squares".
- L2 E: `\dfrac{91}{225}` with tag "6 columns, not 7 lines → 225".
- L3 D: `\dfrac{55}{225} = \dfrac{11}{45}` with tag "a 5 by 5 grid".
- L4 B: `\dfrac{1}{6}` with tag "short spans fit in more spots"; a mini callback of the proof2 span bars (width 1 ×3,
  width 3 ×1) is enough. Don't show 6/36 (not said).

### traps (Common traps, hold 0.5)
- L1 Figure G3 small on the left; "3 squares" brace across the top, then the 4 vertical lines light blue one by one with
  a big blue `4`. Red ✗ on a ghost label "3 lines".
- L2 rows: red `3 \times 3 = 9` ✗ (label "3 lines each way") then green `6 \times 6 = 36` ✓.
- L3 red `6 + 6 = 12` ✗, then green `6 \times 6 = 36` ✓, pill "every pair across × every pair down".
- L4 Figure E2 small; red row `1^2 + 2^2 + 3^2 + 4^2 = 30` ✗ with the red dashed 4×4 overhang outline on the grid;
  green row `12 + 6 + 2 = 20` ✓.

### tips (Pro tips, hold 0.5)
- L1 table (2 rows × 5 columns, 56 px): "lines" 3 4 5 6 7 / "pairs" 3 6 10 15 21, each column appears as said.
- L2 Figure C at cell 72 (x 200–776, y 150–726) with lines numbered 1–9 each way (48 px labels). Row
  "9 lines → 36 pairs" each way.
- L3 `36 \times 36 = {\color{#0cc281}1296}` (big, green, chime).

### summary (Summary, hold 2) — the screenshot frame: clean, readable on its own
- L1 the Rectangle card (top) with the Pairs card small beside it.
- L2 the Square card under it.
- L3 three one-line example chips: "4 by 2 grid → 30 rectangles", "4 by 3 → 40 non-squares", "6 by 6 → P(square) = 13/63".
- L4 memory hook pill "Count the lines, not the boxes!" then `<SignOff start={at(scene, 3, 0.1)} text="Happy counting!" />`.

## Thumbnail (`Thumb` on `ThumbFrame`)
Chip "AMC 8 Formula", hook "How Many Squares?" (96 px), Figure C big with ONE amber 2×2 and ONE 3×3 outline on it (like
the intro). No numbers (no 64, no 204), no answer.

## SFX
Chime at the END of the reveal lines (proof2 L4, squares L4/L7, ex1 L5, ex2-solve L6, ex3-solve L5, tips L3, intro L1);
a soft tick per slide step is fine at low volume (≤ 0.15); countdown ticks on the pause cards. Copy the two sfx files and
`FREESOUND-CREDITS.md` into `public/2026-11-19-grid-rectangles/sfx/`.

## Short (later, `math-short` + math-formula "Short")
The short teases the proof: proof L3–L4 (pick two lines each way → one rectangle) and the match table filling to 18.
