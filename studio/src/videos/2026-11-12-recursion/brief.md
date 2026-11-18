# Build brief: 2026-11-12-recursion

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`; closest sibling for layout: `2026-11-12-stars-and-bars`.
No `question_id`: `meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-recursion"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (60 lines, ≈ 7.5 min) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and
list it). `"caption_digits": true`. Line numbers below are 1-based within each scene.
Chapter check: if `tts.py` warns "The formula" (2-line intro) is < 10 s, remove `chapter` from `says` rather than padding the hook.
Spoken "a sub n minus one" is ALWAYS `a_{n-1}` on screen (subscript), never `a_n − 1`. Likely TTS reword spots (only if `--check`
flags them): "a sub n" (keep "a sub"), "one-by-ten" / "one-by-six", "two to the sixth".

## Colours (one per role, whole video, figures AND KaTeX)
- **square tile** (1 cell) and every **a_{n-1}** term (and `2a_{n-1}` in Ex2) = violet `C.violet` #7b61ff.
- **domino** (2 cells) and every **a_{n-2}** term = amber `C.amber` #f59f0a.
- **long tile** (3 cells, Ex1 only) and **a_{n-3}** = blue `C.blue` #3c83f6.
- **counts a_n** (table values, `a_1 = 1` …, answers 89, 44, 169, 55) = primary green `C.primary` #0cc281.
- Tiles: tint fill (≈ 20 % of the colour) + 3 px outline of the colour, inset 5 px inside their cells, so neighbouring tiles
  show a gap and a tiling is readable at a glance. Empty strip = white cells with 2 px slate outline.
- Ex2 cell colours are the problem's own, always with a letter on them (48 px): R = #f87171, G = #4ade80, B = #60a5fa
  (lighter than the error/success/blue tokens so they never read as "wrong/right"). In Ex2 a single cell tile gets a violet
  outline, a glued R-G pair an amber outline (same roles as square/domino).
- Ex3 pieces: rounded bars k cells long with the number k inside (≥ 48 px); neutral fill #e8edf5 + slate outline, except the
  LAST piece: violet if it is a 1, amber if it is ≥ 3.
- Traps red `C.error` #ef4343, ✓ success green. Formula card (≥ 96 px):
  `{\color{#0cc281}a_n} = {\color{#7b61ff}a_{n-1}} + {\color{#f59f0a}a_{n-2}}`.
- A tile that moves gets a 3 px dark outline + brighter tint while it moves (~30 frames per move, one at a time).

## Figure S: strips (THE key visual, every scene)
A strip of length L = L cells of size c in one row; cell i (0-based) spans x0 + i·c … x0 + (i+1)·c. Sizes used:
intro c = 120 (L = 10, x0 = 360, y 340–460); proof/formula rows c = 80; Ex1 c = 90; Ex2 c = 110; Ex3 c = 90; traps c = 100.
Tilings are written below as letters: S = square, D = domino, L = long tile (left to right).
Every new strip appears as a plain empty L-cell strip first, then its tiles drop in (left to right, ~8 frames apart).

## intro
- Frame 0: empty 1×10 strip (c = 120) centred, a legend below at y ≈ 600: one violet square "square", one amber domino "domino"
  (48 px labels). L1: the strip fills with a tiling, then swaps to another every ~1 s (fixed, deterministic list:
  `S D D S S D S`, `D D S D S D`, `S S D S D D S`, `D S S S D D S`… each must total 10). Guess chips `10?`, `100?`, `1000?`
  pop at y ≈ 760 on "Ten", "A hundred", "A thousand".
- L2: the swapping stops; the LAST tile of the current tiling pulses (glow) with a label "LAST tile?" above it. Title card
  "Recursion" (≥ 96 px) top centre. NO 89 anywhere before proof2 L2.

## says
- L1 strip + legend shrink to the top-left; chip "big counts ← small counts". L2 an empty strip of 6 with a brace "n" under it
  and the green label `a_n` = "ways to tile a strip of length n" (≥ 56 px).
- L3 left: strip of 1 with one square → row `{\color{#0cc281}a_1 = 1}` (on "a sub one is one"); then strip of 2 shown twice:
  `S S` (on "two squares") and `D` (on "one domino") → `a_2 = 2` on "a sub two is two".

## formula
- L1 the formula card, big, centred, built term by term (green a_n → "=" → violet a_{n-1} → "+" → amber a_{n-2}).
- L2 two pills under it: "needs a_1 and a_2" (on "both starting values"), then "last tile: □ OR ▭, never both" (on "the cases
  must not overlap"), drawn with a mini violet square and mini amber domino.
- L3 the three tilings of 3 (c = 80) appear one per spoken tiling: `S S S`, `S D`, `D S`; green counter `3 ways` on "Three ways".
- L4 row `a_2 + a_1 = 2 + 1 = 3` (violet a_2, amber a_1) ✓.

## proof (Figure S, c = 80, strip of 4 = 320 px)
- L1 five rows in one centred column, x 800–1120, y tops 170, 290, 410, 530, 650: `S S S S`, `S S D`, `S D S`, `D S S`, `D D`.
- L2 group headers appear (y 190): left "last tile: square" (violet, centred over x 260–580), right "last tile: domino"
  (amber, over x 1100–1420). The rows slide one at a time (~25 frames each) into the groups: left (x 260–580, tops 270, 390, 510):
  `S S S S`, `S D S`, `D S S`; right (x 1100–1420, tops 270, 390): `S S D`, `D D`. Each last tile glows in its colour.
  Counts `3` (violet, on "Three end in a square") and `2` (amber, on "two end in a domino") at y ≈ 640 under each group.
- L3 a slate cover (60 % opacity, violet outline) slides down over the last square of each left row, one at a time. The
  uncovered 3-strips get a green outline; to their right a small label "= tiling of 3". A reference chip (top-left) shows
  the a_3 list from the formula scene (`SSS`, `SD`, `DS`) and ticks each one as its match is covered; chip `a_3 = 3` on
  "All three of them show up".
- L4 same on the right group with amber covers over the last dominoes: leftovers `S S` and `D`, labels "= tiling of 2",
  chip `a_2 = 2` on "Both of them show up".
- L5 covers lift off (reverse slide); two arrows: "tiling of 3 + □" (a violet square slides onto a bare 3-strip) and
  "tiling of 2 + ▭" (an amber domino slides onto a bare 2-strip). One demo each, ~35 frames.
- L6 row `5 = 3 + 2` (5 green, 3 violet, 2 amber) on "five is three plus two"; then the formula card from the formula scene
  returns under it with tags under the terms "ends in □" / "ends in ▭".

## proof2 (the table)
- A two-row table, n = 1…10, cells 150 px wide (x 210–1710): top row `n` (slate, 48 px, y ≈ 380), bottom row `a_n`
  (green, 64 px, y ≈ 480). Empty at start. L1 entries fill ONE PER SPOKEN NUMBER: 1, 2, 3, 5, 8, 13. From n = 3 on, two thin
  arcs flow into the new cell: violet from cell n−1, amber from cell n−2.
- L2 21, 34, 55, 89 the same way. On "Eighty-nine tilings" cell 10 pops (strong beat, scale + glow), chip `89 tilings`;
  the intro's guess chips return small and `100?` glows. Soft chime at END of the line.
- L3 tie-back card "Sort by the last tile." (≥ 72 px). Hold 1.5 s.

## Ex1 (long tiles, own; answer 44, no choices)
- ex1 L1: legend now three tiles: violet square, amber domino, blue long tile (3 cells). Empty strip of 7 (c = 90, x 645–1275,
  y 200–290) with a "?" chip. Do NOT show 7, 13, 24 or 44 before their words.
- ex1-solve L1: three copies of the strip of 7 (y tops 200, 330, 460), each with only its last tile drawn: square, domino, long
  tile (in their colours); the rest of each strip hatched grey.
- L2 the hatched parts get labels `n − 1`, `n − 2`, `n − 3` ("one, two or three shorter"); row
  `{\color{#0cc281}a_n} = {\color{#7b61ff}a_{n-1}} + {\color{#f59f0a}a_{n-2}} + {\color{#3c83f6}a_{n-3}}` (y ≈ 640).
- L3 the strips clear; table n = 1…7, caption `a_n` = "tilings with long tiles" (cells 150 px, x 435–1485, y 380/480). Mini tilings above cells: n = 1 `S`, n = 2 `S S`,
  `D`; values 1, 2 on "one way" / "two ways".
- L4 the four tilings of 3 appear one per spoken tiling: `S S S`, `S D`, `D S`, `L`; value 4 on "Four ways".
- L5 rows `1 + 2 + 4 = 7` (cell 4 fills on "seven"), `2 + 4 + 7 = 13` (cell 5 on "thirteen"); three arcs (violet, amber, blue)
  into each new cell.
- L6 `4 + 7 + 13 = 24` (cell 6 on "twenty-four"), `7 + 13 + 24 = 44` — answer reveal: cell 7 + chip `44 ways`, chime at END of line.

## Ex2 (red needs green; bank c5-095 shrunk to 1×6; pinned comment; answer 169 = C)
- ex2 L1: empty 1×6 strip (c = 110, x 630–1290, y 200–310); letter chips R, G, B. L2 rule pill "every R → G right after it";
  mini examples `R G` ✓ and `R B` ✗; one sample colouring on the strip `G R G B R G` ✓. L3 choice chips (A–E, ≥ 56 px):
  31, 64, 169, 239, 729.
- try2: pause card, strip + rule pill + choices. NO glue, no domino, no recursion before ex2-solve L1.
- ex2-solve L1: on `G R G B R G`, each R and its following G slide together and get one amber outline (the two pairs one at a
  time) → tiles `G`, `RG`, `B`, `RG`. L2 legend: green square, blue square (violet outlines), RG domino (amber outline).
- L3 two strips ending in a G square and a B square (rest hatched, label `n − 1`) → term `{\color{#7b61ff}2a_{n-1}}` on "two times".
- L4 strip ending in RG (rest hatched, `n − 2`); caption `a_n` = "colorings of a 1 × n strip" → row
  `{\color{#0cc281}a_n} = {\color{#7b61ff}2a_{n-1}} + {\color{#f59f0a}a_{n-2}}`.
- L5 table n = 1…6 (cells 150 px, x 510–1410, y 420/520), caption `a_n` = "colorings of a 1 × n strip". n = 1: `G`, `B` → 2. n = 2: `GG`, `GB`, `BG`, `BB` (on "four with two
  squares") then `RG` (on "the domino") → 5.
- L6 rows `2 \times 5 + 2 = 12`, `2 \times 12 + 5 = 29` (cells fill on "twelve", "twenty-nine").
- L7 `2 \times 29 + 12 = 70`, `2 \times 70 + 29 = 169` — answer reveal: cell 6 + chip C green `169`, chime at END of line.
- L8 chip 729 grey + tag `3^6` "no rule"; chip 64 grey + tag `2^6` "only G and B".
- L9 chip 31 grey + red mini table `2, 5, 7, 12, 19, 31` with `a_{n-1} + a_{n-2}` struck ("the two dropped").
- L10 chip 239 grey + a strip `…R` with the last R red-outlined and ✗ "no G after it"; row `169 + 70 = 239`.

## Ex3 (odd sums; adapted from bank c4-108, 14 → 10; answer 55 = C)
- ex3 L1: strip of 10 (c = 90, x 510–1410, y 200–290) cut into pieces `3 | 1 | 5 | 1` with the sum `3 + 1 + 5 + 1 = 10` under it.
  L2 two strips of 4: `1 | 3` and `3 | 1`, chip "different". L3 choice chips 10, 34, 55, 89, 512.
- try3: pause card, the `3 | 1 | 5 | 1` strip + choices only.
- ex3-solve L1 pill "pieces of odd length". L2 strip `3 | 1 | 5 | 1`: last piece violet; it slides off → `3 | 1 | 5`, label
  "odd sum for 9" (`n − 1`). L3 strip `1 | 3 | 1 | 5`: last piece amber; it shrinks by 2 cells (`5 → 3`) → `1 | 3 | 1 | 3`,
  label "odd sum for 8" (`n − 2`), tag "still odd".
- L4 reverse arrow "+2" grows the 3 back to 5; caption `a_n` = "odd sums of n"; formula row `{\color{#0cc281}a_n} = {\color{#7b61ff}a_{n-1}} + {\color{#f59f0a}a_{n-2}}`.
- L5 table n = 1…10 (cells 150 px, x 210–1710, y 420/520), caption `a_n` = "odd sums of n": n = 1 `1` → 1; n = 2 `1 + 1` → 1, red-dashed `2` crossed "not odd".
- L6 n = 3: `3`, `1 + 1 + 1` → 2; row `1 + 1 = 2` ✓.
- L7 cells fill per spoken number: 3, 5, 8, 13, 21, 34, 55 — answer reveal on "fifty-five ways": cell 10 + chip C `55`, strong
  beat (pop + glow), chime at END of line.
- L8 chip 89 grey + red mini table starting `1, 2, 3, 5, …, 89` tagged "2 is not odd"; chip 34 grey, cell n = 9 outlined "n = 9".
- L9 chip 512 grey + tag `2^9` "even parts too"; chip 10 grey + tag "order ignored".

## traps
- L1 empty 2×3 board (c = 100, x 810–1110, y 250–450).
- L2 two endings: a standing domino in the last column; two lying dominoes stacked over the last two columns, a link icon
  between them ("a pair"). Beside each ending its leftover board with its tilings: standing → a 2×2 leftover, both tilings
  drawn (two standing / two lying), label `2`; stacked pair → a 2×1 leftover (one standing domino), label `1`.
- L3 red row `2 + 1 + 1 = 4` ✗ (labels "standing", "top lying", "bottom lying": the 1 counted twice); then the three real
  tilings drawn small (`| | |`, `| =`, `= |` in domino pictures) and the row `2 + 1 = 3` ✓ (green 3).
- L4 Ex1's table cells 1, 2, 4 return; red arrow `×2` → `8?`. L5 cell shows `7` green with `1 + 2 + 4 = 7` ✓; pill "run the rule".

## summary (screenshot frame)
Card: formula `a_n = a_{n-1} + a_{n-2}` big, the sorted strip-of-4 picture small (3 violet-ending rows | 2 amber-ending rows),
bullets "one term per kind of last tile", "starting values by hand". L2 three mini reminders "Long tiles: 3 terms",
"Red-green: glue a domino", "Odd sums: shrink by 2". Last line: `<SignOff start={at(scene, 2, 0.5)} text="Start small!" />`.

## Answer-leak rules
89 not before proof2 L2. 44, 24, 13, 7 (Ex1) not before their words. 169 only as a choice chip before ex2-solve L7; no glue /
domino / recursion in ex2 or try2. 55 only as a choice before ex3-solve L7; no piece-shrinking in ex3 or try3.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook `Look at the` / `LAST Tile!` (96 px, "LAST" violet), figure: the proof's five strips
of 4 in two groups (last tiles glowing violet / amber), formula `a_n = a_{n-1} + a_{n-2}` small under it. No 89, 44, 169, 55.

## Meta
Written: `videos/2026-11-12-recursion/meta.json`. Add the chapter list from `tts.py` in place of `<chapters>`.
Poster from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-recursion <sec>`.

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
- **hook** (~3 s) L1 "AMC ten formula! How do you count tilings without listing them all?" Frame 0: the empty 1×10 strip
  (c = 90) at y ≈ 700 and the formula card `a_n = a_{n-1} + a_{n-2}` above (96 px) at y ≈ 420. No fade-in.
- **proof** (15–18 s) re-lays out the proof big (c = 110, groups stacked vertically: 3 square-ending rows, then 2
  domino-ending rows). L1 the five tilings of 4 drop in; L2 they sort by last tile (whoosh per row), `3` and `2`;
  L3 covers slide over the last tiles → "tiling of 3" / "tiling of 2", row `5 = 3 + 2`; L4 the table runs
  1, 2, 3, 5, 8, 13, 21, 34, 55, 89 (two rows of five cells), something new every 2–3 s.
- **use** (~8 s) = Example 1: legend with the long tile, table 1, 2, 4 → 7, 13, 24, 44; answer chip `44` on "forty-four"
  (riser 31 frames before, chime at line end).
- **reveal** (~5 s) "Save this for the AMC 10! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; last frame = frame 0's strip + card, same place (clean loop).
Every short number is in verify.py (4, 5, 3, 2, 1…89, 1, 2, 4, 7, 13, 24, 44). No Ex2/Ex3 answer in the short or its meta.
