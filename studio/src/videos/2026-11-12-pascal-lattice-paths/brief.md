# Build brief: 2026-11-12-pascal-lattice-paths

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-combinations"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (83 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
`narration.json` uses `"caption_digits": true` plus a `"captions"` override map (lines with "one"/"zero" as numbers,
"n − 1", coordinates, fractions). If you reword a line that has an override, update its key in `captions` too.
Line numbers below are 1-based within each scene.
Likely TTS reword spots (reword only if `--check` flags them): says L5 ("R for right, U for up"), proof1 L2 ("are U… are R"),
proof2 L6–L7 ("ends with a U, or with an R"), the coordinates in ex2 L1 ("the point zero, zero"), "x values" (ex2), the
fractions in ex3. Notation: always `\binom{n}{k}`, spoken "n choose k". On screen, a path's word is written with letters
`R` and `U`; the voice says "right" and "up" when it reads a word.

## Colours (one per quantity, whole video, figure AND KaTeX)
- **right steps / a / R** = blue `C.blue` #3c83f6 (path segments that go right, the letter R, "a blocks across").
- **up steps / b / U** = amber `C.amber` #f59f0a (segments that go up, the letter U, "b blocks up", the chosen streets in Ex 2).
- **path counts / corner numbers / answers** = primary green `C.primary` #0cc281.
- **from the left** (the corner on the left; the term `\binom{n-1}{k}`, paths ending in R) = violet `C.violet` #7b61ff.
- **from below** (the corner below; the term `\binom{n-1}{k-1}`, paths ending in U) = teal #0ea5a4 (local constant).
- Example 1's **marked step** = magenta #c026d3 (local), 10 px with an arrowhead. Used only in ex1, ex1-solve and traps L4.
- Example 3's **cards**: red cards crimson #c92a2a faces, black cards ink #1f2933 faces, white 4 px border, 90 × 126 px,
  rounded 10 px. Off-limits corners: grey #9aa5b1 dots with a grey `0`; region above the diagonal hatched pale grey.
- Traps / wrong moves red `C.error` #ef4343, correct ✓ success green.
- Grid: streets 4 px slate #64748b, corner dots 8 px. Corner numbers 48 px green on a white pill (dark-mode token to match),
  centred on the corner. `A` (start, bottom-left) and `B` (end, top-right) labels 56 px ink, outside the grid.
- KaTeX cards (≥ 96 px):
  path card `\binom{{\color{#3c83f6}a}+{\color{#f59f0a}b}}{{\color{#3c83f6}a}} = \binom{{\color{#3c83f6}a}+{\color{#f59f0a}b}}{{\color{#f59f0a}b}}`;
  Pascal card `\binom{n}{k} = {\color{#0ea5a4}\binom{n-1}{k-1}} + {\color{#7b61ff}\binom{n-1}{k}}`.

Coordinates: every grid is in maths coords (corner (x, y), y up) → screen `X = X0 + s·x`, `Y = Y0 − s·y`. Stage above y 860.

## Figure H: the 5 × 5 grid and its tilt (intro, proof3, tips, thumbnail, short) — THE key visual, build it exactly
5 blocks across, 5 up (6 × 6 corners). s = 95, X0 = 200, Y0 = 780 → A (200, 780), B (675, 305). Corner (x, y) holds
`C(x+y, x)` (verify.py `table(5, 5)`), but ONLY the 21 corners with x + y ≤ 5 ever get a number (the rest stay empty
dots): bottom row and left column 1; (1,1) 2; (1,2) = (2,1) 3; (2,2) 6; the largest is 10, at (2,3) and (3,2).
**Tilt**: a rigid rotation of the whole grid by 135° clockwise about its centre (corner (2.5, 2.5) = screen (437.5, 542.5)),
~40 frames, ease in-out, while the centre also moves up to (437.5, 515) so the bottom corner stays above y 860; the number
pills counter-rotate so the digits stay upright. After the tilt, A is at the top and corner (x, y) sits at screen
`(cx + (y − x)·h, top + (x + y)·h)` with h = s/√2 ≈ 67.2, cx = 437.5, top ≈ 179 (bottom corner (5,5) ≈ 851). So the triangle's row r = all corners with x + y = r, read left to right by
DEcreasing x (the rows are symmetric, so they read the same either way). The numbered corners are exactly rows 0–5:
1 / 1 1 / 1 2 1 / 1 3 3 1 / 1 4 6 4 1 / 1 5 10 10 5 1. The lower half of the diamond (x + y > 5) stays as bare grid lines.
- **intro** (frame 0: the empty grid with A and B already on screen, no fade-in). L1: ones pop along the bottom row and the
  left column, then the corners fill one anti-diagonal at a time (x + y = 2, 3, 4, 5 only, ~8 frames each, soft click
  per diagonal). On "tip it onto its corner" the tilt runs. L2 (on "Pascal's triangle"): rows 0–5 glow green, the empty
  lower half fades to 25 %; a faint triangle outline wraps rows 0–5; title card "Lattice Paths + Pascal's Rule" (≥ 96 px) on
  the right half. Nothing else is explained yet.
- **proof3** Figure H again, upright and EMPTY. L1 corner (2,2) rings; a violet arrow from (1,2) and a teal arrow from (2,1)
  point into it; mini row `\text{corner} = {\color{#7b61ff}\text{left}} + {\color{#0ea5a4}\text{below}}` (right panel).
  L2 ones pop along the bottom row and the left column; a blue straight path runs along the bottom and an amber one up the
  left side, tag "only one way". L3 on the words: (1,1) `2` with "1 + 1" (violet/teal arrows), then (1,2) `3` "1 + 2" and
  (2,1) `3`, then (2,2) `6` "3 + 3"; then the rest of x + y ≤ 5 fills quickly by anti-diagonals (as in the intro, no new arrows).
  L4 the tilt; the violet/teal arrows into (2,2) rotate with the grid and now come from up-right and up-left: the two
  numbers just above. L5 row labels "row 0" … "row 5" at the left of each row (40 px grey); row 4 `1 4 6 4 1` boxed,
  and beside it `\binom{4}{0}\ \binom{4}{1}\ \binom{4}{2}\ \binom{4}{3}\ \binom{4}{4}`. L6 tie-back card (right panel):
  "Every path's last step comes from the left or from below." Hold 1.5 s.

## Figure S: the 3 × 2 grid (says, formula, proof1, proof2)
3 across, 2 up. s = 150, X0 = 200, Y0 = 700 → A (200, 700), B (650, 400). Right panel x 1000–1880 for rows/cards.
- **says** L1 recap card `\binom{n}{k}` (96 px) with a small grey line "pick k of n, order doesn't matter" (48 px).
  L2 row `\binom{5}{2} = \dfrac{5 \times 4}{2} = 10` (10 green), small tag "÷ 2: AB = BA". Both shrink to the top-right corner
  after L2 (keep them small, ≥ 48 px).
  L3 grid draws, A and B; a dot walks one block right, then one block up (blue, then amber segment), then they fade.
  L4 labels "3 across" (blue, under the grid) and "2 up" (amber, left of the grid); chip `5 steps`.
  L5 the path R U R R U draws step by step (corners (0,0)→(1,0)→(1,1)→(2,1)→(3,1)→(3,2)), each segment coloured by its
  direction; under the grid the word `R U R R U` (64 px, letters blue/amber) gets one letter per step, in sync with "right,
  up, right, right, up". L6 tags under the word: `3 × R` (blue) `2 × U` (amber); a second path U U R R R (dashed) with its
  word appears beside it, tag "same letters, new order".
- **formula** L1 the path card (left part only), labels a = 3 and b = 2 on the grid sides. L2 the `= \binom{a+b}{b}` part
  appears. L3 three condition pills: "each step: 1 right or 1 up", "full grid", "nothing blocked". L4 the Pascal card,
  built term by term (left side, then the teal term, then the violet term). L5 rows `\binom{5}{2} = 10` and
  `{\color{#0ea5a4}\binom{4}{1}} + {\color{#7b61ff}\binom{4}{2}} = 4 + 6 = 10` ✓. L6 pill `1 \le k \le n-1` and row
  `\binom{n}{0} = \binom{n}{n} = 1` ("the two ends"). Hold 0.5 s.
- **proof1** L1 five empty letter boxes (110 × 110 px) in a row on the right panel, labelled 1–5 above (40 px). L2 two boxes
  (2 and 5, matching R U R R U) fill amber `U`, then the other three fill blue `R`; the matching path draws on the grid.
  L3 row `\binom{5}{2} = 10`. L4 general row `{\color{#3c83f6}a} + {\color{#f59f0a}b} \text{ spots, choose the } {\color{#f59f0a}b} \text{ U's}: \binom{a+b}{b}`; the path card
  glows. L5 the stage clears to the **ten mini-grids**: 5 columns × 2 rows, each mini-grid the 3 × 2
  grid at 50 px/unit (150 × 100 px) with its path drawn (segments blue/amber) and its word under it (48 px). Column c (0..4)
  left edge x = 150 + 340c; row 0 grids at y 170–270, words at y 330; row 1 grids at y 440–540, words at y 600. Order
  (row 0 then row 1, left to right): UURRR, URURR, URRUR, URRRU, RUURR, RURUR, RURRU, RRUUR, RRURU, RRRUU. They pop one at a
  time (~8 frames each); a green counter ticks 1 → 10. No other numbers.
- **proof2** L1 back to Figure S (upright, big). B rings green. L2 a violet arrow (2,2) → B and a teal arrow (3,1) → B;
  pill "never both". L3 the sub-grid A–(2,2) gets a pale violet tint; label `{\color{#7b61ff}\binom{4}{2} = 6}` and tag
  "2 R, 2 U". L4 the sub-grid A–(3,1) gets a pale teal tint; label `{\color{#0ea5a4}\binom{4}{1} = 4}`, tag "3 R, 1 U".
  L5 the ten mini words (small, 48 px, from proof1) slide into two groups on the right: violet frame "ends in R" =
  UURRR, URURR, URRUR, RUURR, RURUR, RRUUR (6); teal frame "ends in U" = URRRU, RURRU, RRURU, RRRUU (4); the last letter of
  each word is highlighted; row `6 + 4 = 10` (green 10). L6 a general word: a row of n boxes "… … … ?" with the last box
  highlighted, tags "k ups in all". L7 two rows: teal `\ldots U: \ \binom{n-1}{k-1}` and violet `\ldots R: \ \binom{n-1}{k}`.
  L8 the Pascal card glows. Hold 1 s.

## Figure E1: the 4 × 3 grid (ex1, ex1-solve, traps L1–L4, short `use`)
4 across, 3 up. s = 120, X0 = 200, Y0 = 760 → A (200, 760), B (680, 400). Marked step = corner (2,1) → (2,2): screen
(440, 640) → (440, 520), magenta. Right panel x 1000–1880. Do NOT label the corners with numbers in Example 1.
- **ex1** L1 grid, A, B, labels "4 blocks" (blue, under) and "3 blocks" (amber, left). L2 a green "?" chip on the total;
  then on "this one up step" the marked step draws magenta and pulses, and a second "?" appears beside it. No choices.
- **ex1-solve** L1 chips `4\,R` (blue), `3\,U` (amber), `7 steps`, then `\binom{7}{3}`. L2 rows
  `\dfrac{7 \times 6 \times 5}{3 \times 2 \times 1} = \dfrac{210}{6} = 35`, then a green chip `35 paths`.
  L3 the sub-grid A–(2,1) (rect (0,0)–(2,1)) tinted pale grey-blue, tag "2 R, 1 U". L4 row `\binom{3}{1} = 3` beside it;
  then the sub-grid (2,2)–B (rect (2,2)–(4,3)) tinted the same, tag "2 R, 1 U", row `\binom{3}{1} = 3`.
  L5 three short "start" paths (A→(2,1)) and three "finish" paths ((2,2)→B) as mini chips with connecting lines (every
  start to every finish: a 3 × 3 web); row `3 \times 3 = 9`; answer chip `9` green — chime at END of line.
- Do NOT show 35 before L2 or 9 before L5.

## Figure E2: the 5 × 4 grid (ex2, try2, ex2-solve)
5 across, 4 up. s = 110, X0 = 180, Y0 = 760 → A (180, 760) = "(0, 0)", B (730, 320) = "(5, 4)". Vertical streets x = 0..5;
their labels `x = 0` … `x = 5` (40 px grey… use 48 px if they fit; they sit 30 px under the grid, 110 px apart).
Question card on the right (x 960–1880, y 140–420), choice chips row under it at y ≈ 500: 5, 15, 20, 126, 360 (A–E).
- **ex2** L1 grid, labels "(0, 0)" at A and "(5, 4)" at B. L2 one good example path (ups at x = 1, 2, 4, 5, see below)
  draws green-outlined with ✓, then one bad path (dashed red, two ups on x = 3) with ✗ and tag "same x". Both fade.
  L3 the choice chips.
- **try2** `<Countdown seconds={5}>`; question card + empty grid + chips. No streets highlighted.
- **ex2-solve** L1 the six streets glow amber one at a time with their `x = …` labels; chip `6 streets`.
  L2 four streets (x = 1, 2, 4, 5) get pale amber bands; tag "4 of 6".
  L3 the path for that pick draws: (0,0)→(1,0)↑(1,1)→(2,1)↑(2,2)→(3,2)→(4,2)↑(4,3)→(5,3)↑(5,4), word `R U R U R R U R U`.
  Then a second pick (x = 0, 2, 3, 5) and its path: (0,0)↑(0,1)→(1,1)→(2,1)↑(2,2)→(3,2)↑(3,3)→(4,3)→(5,3)↑(5,4).
  L4 rows `\binom{6}{4} = \binom{6}{2}`; the two skipped streets of the current pick get a grey "skip" tag.
  L5 row `\dfrac{6 \times 5}{2} = 15`; chip 15 green — chime at END of line.
  L6 chip 360 grey + tag `6 \times 5 \times 4 \times 3 = 360`, then `\div\, 4! = 24` and `360 \div 24 = 15`. L7 street x = 0
  crossed out grey; chip 5 grey + tag `\binom{5}{4} = 5`. L8 chip 20 grey + tag `\binom{6}{3} = 20`; chip 126 grey + tag
  `\binom{9}{4} = 126` "no rule".
- Do NOT show 15 (other than its choice chip) before L5.

## Figure E3: the cards and the walled 4 × 4 grid (ex3, try3, ex3-solve, traps L7)
Cards: 8 cards in a row at y 150–276, x = 120 + 105i (i 0..7). Grid (appears in ex3-solve only): 4 across, 4 up, s = 120,
X0 = 220, Y0 = 800 → A (220, 800), corner (4,4) = (700, 320). Diagonal (0,0)–(4,4) dashed slate. Off-limits corners
(y > x): (0,1) (0,2) (0,3) (0,4) (1,2) (1,3) (1,4) (2,3) (2,4) (3,4). Right panel x 960–1880.
- **ex3** L1 eight cards face down shuffle (deterministic swaps), then flip one at a time; face-up order for the demo:
  red, red, black, red, black, black, red, black. L2 under the cards, counters "red 2 · black 1" etc. update as they flip,
  with a green ✓ while red ≥ black (this demo order is good). Question card on the right. L3 choice chips (KaTeX, ≥ 48 px):
  `\tfrac{1}{14}, \tfrac{1}{5}, \tfrac{2}{5}, \tfrac{1}{2}, \tfrac{4}{5}` — use `\dfrac`.
- **try3** `<Countdown seconds={5}>`; cards, question card, chips. NO grid and no table.
- **ex3-solve** L1 the grid draws (cards move up/shrink); legend chips: crimson card → blue "right", ink card → amber "up".
  L2 the demo order replays: each card flips and its step draws on the grid (R R U R U U R U → corners (0,0) (1,0) (2,0)
  (2,1) (3,1) (3,2) (3,3) (4,3) (4,4)); labels "4 across", "4 up". L3 row `\binom{8}{4} = 70`, label "orders".
  L4 the diagonal draws dashed; the region above it is hatched; the demo path stays on or below it ✓.
  L5 the path card shows with a red ✗ and tag "blocked corners"; the Pascal card shows with a green ✓.
  L6 the ten off-limits corners get grey `0`; the bottom row gets green `1`s (5 of them).
  L7 corner (1,1) gets `1` with a teal arrow from (1,0) and a grey "0" arrow from (0,1); then the row y = 1: 1, 2, 3, 4
  at (1,1), (2,1), (3,1), (4,1). L8 row y = 2: (2,2) `2` (copied from below), (3,2) `5` "2 + 3", (4,2) `9` "5 + 4".
  L9 (3,3) `5` (copied), (4,3) `14` "5 + 9", then (4,4) `14` "0 + 14". L10 row `\dfrac{14}{70} = \dfrac{1}{5}`; chip 1/5
  green — strong motion beat (the good region glows, a few sample good paths flash), chime at END of line.
  L11 chip 1/2 grey + tag "first card only"; chip 4/5 grey + tag `\dfrac{56}{70}` "bad paths". L12 chip 2/5 grey + tag
  `\dfrac{14}{35}`, row `\dfrac{1}{2} \times \dfrac{14}{35} = \dfrac{1}{5}` ✓. L13 chip 1/14 grey + tag `\dfrac{5}{70}` "strictly ahead".
- Do NOT show 14 or 1/5 (other than its chip) before L9 / L10. Hold 2 s.

## Traps, tips, summary
- **traps** L1 red header "Trap 1". L2 Figure E1 (no numbers): the 5 corners along the bottom ring grey with a counter
  "5 corners", then the 4 blocks bracket blue "4 blocks = 4 R". L3 red `\binom{9}{4} = 126` ✗ beside green `\binom{7}{3} = 35` ✓.
  L4 "Trap 2": the marked step again; tags "3 in" and "3 out"; red `3 + 3 = 6` ✗, green `3 \times 3 = 9` ✓.
  L5 "Trap 3": green row `\binom{6}{2} = {\color{#0ea5a4}\binom{5}{1}} + {\color{#7b61ff}\binom{5}{2}} = 5 + 10 = 15` ✓.
  L6 red row `\binom{5}{2} + \binom{5}{3} = 10 + 10 = 20` ✗; the Pascal card with its bottoms `k-1` and `k` boxed.
  L7 "Trap 4": a small copy of Figure E3's walled grid; red `\binom{8}{4} = 70` ✗, green `14` ✓.
- **tips** Figure H tilted (rows 0–5 only). L1 at the right of each row its sum: `1, 2, 4, 8, 16, 32` with `= 2^0 … 2^5`.
  L2 from each number of row 3 two thin arrows go down to the two numbers it feeds in row 4 (1 → 1 and 4; 3 → 4 and 6; …);
  row `16 = 2 \times 8`. L3 rows `1 + 7 + 21 + 35 + 35 + 21 + 7 + 1 = 128` and `= 2^7`, chip "row 0 = 1" at the top.
- **summary** (the screenshot frame): the path card big with a mini 3 × 2 grid + one path, the Pascal card with a mini
  tilted triangle (rows 0–4) and the left/below arrows, pill "full grid → choose · blocked → add corners". L3 three mini
  reminders "One step: 3 × 3", "Up steps: pick 4 of 6 streets", "Cards: a path with a wall". Last line =
  `<SignOff start={at(scene, 3, 0.6)} text="Happy path finding!" />` (0-based: line 4).

## Answer-leak rules
- The pause cards (try2, try3) show only the question, its figure and the chips: no streets highlighted, no grid for Ex 3,
  no corner numbers anywhere.
- Example 1's grid never shows corner numbers. No filled table appears in Examples 1–2.
- The thumbnail never shows 9, 35, 15 or 1/5 (or 14).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Grid Paths` / `= Pascal?` (96 px; check the 560 px column), figure: Figure H
tilted, rows 0–4 only (1 / 1 1 / 1 2 1 / 1 3 3 1 / 1 4 6 4 1) as green pills on the rotated grid lines, with the violet
and teal arrows into the 6. The Pascal card may appear small.

## Meta
`videos/2026-11-12-pascal-lattice-paths/meta.json` is written; add the chapter list from `tts.py` in place of `<chapters>`.
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-pascal-lattice-paths <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Use the mean-sum short's header (`style` brisk, `line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true). Lines (reword
only for TTS):
```
hook:   "AMC ten formula! Why do grid paths make Pascal's triangle?"
proof:  "Walk only right or up. The last step into a corner comes from the left, or from below."
        "So each corner is the corner on its left plus the corner below. The edges get ones."
        "One plus one is two. One plus two is three. Three plus three is six."
        "Now tip the grid onto its corner. There it is: Pascal's triangle!"
use:    "A grid four across and three up? Pick which three of the seven steps go up."
        "Seven choose three: thirty-five paths!"
reveal: "Save this for the AMC 10! Which formula should I do next? Tell me below!"  (hold 0.8)
```
- **hook** frame 0: Figure H upright, empty, big (s ≈ 140, grid centred at x 540, y ≈ 900), the Pascal card (96 px) at
  y ≈ 330. No fade-in.
- **proof** L1 a path walks from A; at corner (2,2) the violet and teal arrows. L2 the ones pop along the edges (`SFX.click`
  every 2nd). L3 2, 3, 3, 6 appear on the words, then the rest of x + y ≤ 5 fills by anti-diagonals. L4 the 135° tilt (whoosh), rows
  0–5 glow (zoom 1.2 on row 4 and back).
- **use** Figure E1 re-laid out (s ≈ 170). L1 one path draws, chips `4 R`, `3 U`, `\binom{7}{3}`. L2 answer chip `35`
  pops on "thirty-five" (riser 31 frames before, chime at line end).
- **reveal** `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (same place) for a clean loop.
Every number in the short comes from the long video (1, 2, 3, 6, 4, 7, 35), checked in verify.py.
