# Build brief: 2026-11-12-telescoping

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-telescoping"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (72 lines, `caption_digits: true`) and `verify.py` are the contract: do not change maths or meaning (reword
only for TTS, and list it). Line numbers below are 1-based within each scene (`at()` is 0-based).
Estimated length ≈ 9:30 (5.85 k characters; mean-sum ran 0.098 s/char). If it lands over 9:30, tell the orchestrator; don't cut lines yourself.

## Colours (one per quantity, whole video, figure AND KaTeX)
- **small neighbour k**, every **plus piece** `+1/k`, Example 3's **small** factor `k² − k + 1` = violet `C.violet` #7b61ff.
- **big neighbour k + 1**, every **minus piece** `−1/(k+1)`, Example 3's **big** factor `k² + k + 1` = amber `C.amber` #f59f0a.
  KaTeX: `\dfrac{1}{{\color{#7b61ff}k}({\color{#f59f0a}k+1})} = \dfrac{1}{\color{#7b61ff}k} - \dfrac{1}{\color{#f59f0a}k+1}`.
  With numbers, colour the digits the same way (in `\dfrac{1}{4\cdot5}` the 4 is violet, the 5 amber; in a domino `1/2 − 1/3`
  the 1/2 is violet, the 1/3 amber).
- **Survivors** (the first piece and the last piece of a chain) = primary green `C.primary` #0cc281 ring/highlight.
- **Multipliers** that ride outside a chain: Example 2's `2`, Example 3's and the traps' `\tfrac12`, the general `\tfrac1d` = blue `C.blue` #3c83f6.
- **Cancelled pairs**: both pieces flash white-gold for 6 frames, a thin ink strike-through, then fade to 0.25 opacity
  (never removed outright, so the kid can still see what cancelled). A small grey `0` pops between them.
- Traps / wrong moves red `C.red` #ef4343; correct answers and ✓ success green `C.green`.
- Strip cells: 2 px ink outline, pale fill `#eef0f6`. A cell that is "the gap" fills green.

## Figure H: the filling bar (intro; summary mini)
A unit bar: screen x 160..1760 (1600 px = 1), y 470..560 (90 px tall), 3 px ink outline, a `0` under the left end and a `1`
under the right end (48 px). Above it, at y ≈ 250, the row `\dfrac12 + \dfrac16 + \dfrac1{12} + \cdots + \dfrac{1}{999\cdot1000}`
(≥ 72 px, centred).
- Frame 0 (no fade): the row and the empty bar are already on screen; the first piece (1/2, x 160..960) is half drawn in.
- L1 pieces fill in from the left, each its own segment with its own outline, alternating violet / amber tints at 0.35:
  1/2 (ends at x = 960), 1/6 (→ 1226.7), 1/12 (→ 1360), 1/20 (→ 1440), 1/30 (→ 1493.3), 1/42 (→ 1531.4), then faster and
  thinner (partial sums n/(n+1): piece n ends at x = 160 + 1600·n/(n+1)). A counter `fractions: 1, 2, 3, …` ticks with each
  piece, then races to `999`. Each piece's own fraction label only for the first three (1/2, 1/6, 1/12, 48 px, above its piece).
- L2 the counter stops at `999`; the bar is filled to x = 1758.4 (999/1000); a zoom inset (circle, right end) shows the tiny
  unfilled gap with label `\dfrac{1}{1000}`. Then `= \dfrac{999}{1000}` joins the end of the row (strong motion beat), chime at line END.
  Small title card "Telescoping" (≥ 96 px) top left on "I'm Vantee".
- 999/1000 may appear here (the hook states it); it is NOT an example answer.

## Scene says
- L1 title chip "Telescoping" + chip "shows up on the AMC 10". The hook row stays, small, at the top.
- L2 the bottoms of the hook row light up one at a time and split: `2 = 1 \cdot 2`, `6 = 2 \cdot 3`, `12 = 3 \cdot 4` (first
  number violet, second amber), each split appearing under its fraction as it is spoken. Tag "neighbours × neighbours" — write
  "neighbors" (US spelling).
- L3 the formula card, big (≥ 96 px, centred), built term by term: `\dfrac{1}{k(k+1)}` then `=` then `\dfrac1k` then `- \dfrac1{k+1}`.
- L4 pill under the card: "bottom = two numbers exactly 1 apart: k and k + 1" with a tiny number line showing k and k + 1 one step apart.
- L5 rows: `\dfrac12 - \dfrac13 = \dfrac36 - \dfrac26 = \dfrac16` then `2 \times 3 = 6` ✓ (violet 2, amber 3).

## Figure S: the strip (proof1, traps L2, short hook) — THE first key visual, build it exactly
A horizontal strip = 1 whole, screen x 360..1560 (1200 px), y 300..400 (100 px), label `1 whole` above it (40 px, grey).
- **proof1 L1** the strip draws, then cuts into 12 cells of 100 px, cut lines drawn left to right (one every 3 frames). Label
  under the strip: `12 = 3 \times 4` (violet 3, amber 4).
- **L2** a violet band (top half of the strip, y 300..350) covers cells 1–4 (x 360..760) with a violet brace above
  `\dfrac13 = 4 \text{ cells}`. Then an amber band (bottom half, y 350..400) covers cells 1–3 (x 360..660) with an amber brace
  below `\dfrac14 = 3 \text{ cells}`. Both bands start at the strip's left end, so the difference sits at the right end of the violet band.
- **L3** cell 4 (x 660..760: violet on top, empty below) fills green and pulses; label `1 \text{ cell} = \dfrac{1}{12}`;
  row (y ≈ 560) `\dfrac13 - \dfrac14 = \dfrac4{12} - \dfrac3{12} = \dfrac1{12} = \dfrac{1}{3\cdot4}` ✓.
- **L4** the strip morphs into a general one: same 1200 px, 100 px cells; the left group's cells are numbered (28 px, grey)
  `1, 2, 3, \cdots, k, k+1` with the `\cdots` INSIDE the group (cells 1–3, a `\cdots` gap, then cells k and k + 1), and the strip
  continues past them with more cells and a second `\cdots` to the right end. Label under it `k(k+1) \text{ cells}`. Clear the L3 row.
- **L5** violet band over cells 1..k+1 + brace `\dfrac1k = k+1 \text{ cells}`, amber band over cells 1..k + brace
  `\dfrac1{k+1} = k \text{ cells}`; the violet band ends exactly one cell (cell k + 1) to the right of the amber band. Never
  draw bands of 4 and 3 here (that would read as k = 3 again). Rows (right column or under the strip, one per half of the line):
  `\dfrac1k = \dfrac{k+1}{k(k+1)}`, `\dfrac1{k+1} = \dfrac{k}{k(k+1)}`.
- **L6** the extra cell fills green; row `\dfrac1k - \dfrac1{k+1} = \dfrac{(k+1)-k}{k(k+1)} = \dfrac{1}{k(k+1)}`; then the boxed
  formula, big, centred (strong motion beat), soft chime at line END. Tag on the green cell: "1 apart → 1 cell". Hold 1 s.

## Figure D: the dominoes (proof2, ex1, summary, Thumb, short) — THE second key visual, build it exactly
Four tiles, each 360 × 150 px, corner radius 18, 3 px ink outline, at y 330..480. Tile i (0-based) at x = 120 + 400i
(tiles at 120–480, 520–880, 920–1280, 1320–1680; 40 px gaps). Each tile is split by a vertical line into a left half
(violet tint 0.2, `+\dfrac1k`) and a right half (amber tint 0.2, `-\dfrac1{k+1}`), KaTeX ≥ 56 px. Above tile i, at y ≈ 250,
its fraction (`\dfrac12`, `\dfrac16`, `\dfrac1{12}`, `\dfrac1{20}`), with a thin arrow down into the tile.
Tiles: k = 1: `1 | -\tfrac12` (the left half shows `1`), k = 2: `\tfrac12 | -\tfrac13`, k = 3: `\tfrac13 | -\tfrac14`, k = 4: `\tfrac14 | -\tfrac15`.
- **proof2 L1** the four fractions on top; tile 0's empty shell draws with labels "plus piece" (violet, under the left half)
  and "minus piece" (amber, under the right half), 40 px.
- **L2** tile 0 fills (`1`, `−1/2`), then tile 1 (`1/2`, `−1/3`), each as its line part is spoken; between the fraction and its
  tile a tiny check `1 - \tfrac12 = \tfrac12` / `\tfrac12 - \tfrac13 = \tfrac16` (36 px, fades after 1 s).
- **L3** tile 2 (`1/3`, `−1/4`), tile 3 (`1/4`, `−1/5`) the same way.
- **L4** the tiles slide together (gaps close to 0, one at a time, ~20 frames each), so tile 0's right half touches tile 1's left
  half, etc. Then the pairs cancel one after another (cancel style above), timed to the words: `−1/2`+`+1/2`, then `−1/3`+`+1/3`,
  then `−1/4`+`+1/4`. A "domino push" feel: each tile tips 6° to the right and back as its pair cancels (small, quick).
- **L5** survivors ring green: tile 0's `1` and tile 3's `−1/5`. Row under the tiles (y ≈ 600) `1 - \dfrac15 = \dfrac45`, with
  the hook-style row `\dfrac12 + \dfrac16 + \dfrac1{12} + \dfrac1{20} = \dfrac45` above it.
- **L6** the "telescope" collapse (strong motion beat): the cancelled middle halves shrink to width 0 and the two survivors slide
  together into one tile `1 \;|\; -\tfrac15`, like a spyglass sliding shut (draw a small 3-section spyglass icon closing beside it,
  ≤ 160 px). Label "telescoping".
- **L7** the hook row returns (`\dfrac12 + \dfrac16 + \cdots + \dfrac{1}{999\cdot1000}`), a mini chain of tiles
  `1|-\tfrac12`, `\tfrac12|-\tfrac13`, `\cdots`, `\tfrac1{999}|-\tfrac1{1000}` (≈ 200 px tiles), middle faded, survivors green;
  row `1 - \dfrac{1}{1000} = \dfrac{999}{1000}` ✓.
- **L8** tie-back card: "Neighbors cancel. Only the ends are left." Hold 1.5 s.

## Example 1 (ex1, ex1-solve) — no choices
- **ex1** L1–L2 big row (≥ 72 px) `\dfrac{1}{4\cdot5} + \dfrac{1}{5\cdot6} + \cdots + \dfrac{1}{19\cdot20} = \;?`, terms appearing as spoken.
- **ex1-solve** L1 pill "Which formula? neighbours on the bottom → split" (write "neighbors"); the 4/5, 5/6, 19/20 pairs get violet/amber tags.
- L2 a row of Figure D tiles (300 × 130 px): `\tfrac14|-\tfrac15`, `\tfrac15|-\tfrac16`, `\cdots`, then (L3) `\tfrac1{19}|-\tfrac1{20}`.
- L3 the middle pairs cancel (`−1/5` with `+1/5`, `−1/6` with the `⋯`, and the `⋯` with `+1/19`), quick cascade.
- L4 survivors ring green: `\tfrac14` and `-\tfrac1{20}`. A red ghost `1 -` slides in front of the chain and is struck through
  ("not 1": this chain starts at 4).
- L5 rows `\dfrac14 - \dfrac1{20} = \dfrac5{20} - \dfrac1{20} = \dfrac4{20} = \dfrac15`; answer chip `\dfrac15`, chime at END of line.
  Do NOT show 1/5 before L5.

## Example 2 (ex2, try2, ex2-solve) — bank c4-056, one choice swapped (see verify.py)
- **ex2** L1 four dot triangles (dots 26 px, spacing 34 px) with 1, 3, 6, 10 dots, numbers under them, appearing as spoken,
  then `\cdots`. Label "triangular numbers". L2 row `\dfrac11 + \dfrac13 + \dfrac16 + \cdots + \dfrac{1}{T_{99}}` with a note
  under `T_{99}`: "99th triangular number". L3–L4 choice chips A–E: `\dfrac{99}{100}`, `\dfrac{196}{99}`, `\dfrac{99}{50}`, `2`,
  `\dfrac{101}{50}` (≥ 48 px, `\dfrac`).
- **try2** pause card (`<Countdown seconds={5}>`), question + choices still visible.
- **ex2-solve** L1 pill "the formula is hiding".
- L2 the 10-dot triangle (k = 4, violet dots, rows of 1, 2, 3, 4, left-aligned) and an amber copy turned 180° slides in next to
  it (pure translation after one 180° turn, done above the first copy, never overlapping it), snapping into a 4 × 5 rectangle of
  20 dots. Brace on the side `k` (4 rows), brace on top `k + 1` (5 columns) — braces show letters, the dots show the numbers.
- L3 rows `T_k = \dfrac{k(k+1)}{2}`, `\dfrac{4\cdot5}{2} = 10` ✓.
- L4 row `\dfrac{1}{T_k} = \dfrac{2}{k(k+1)} = {\color{#3c83f6}2}\left(\dfrac1k - \dfrac1{k+1}\right)`.
- L5 row `{\color{#3c83f6}2}\left(1 - \dfrac1{100}\right)` with a mini chain `1|-\tfrac12`, `\cdots`, `\tfrac1{99}|-\tfrac1{100}` above it
  (survivors green), tag `k = 1 \dots 99`.
- L6 rows `1 - \dfrac1{100} = \dfrac{99}{100}`, then `{\color{#3c83f6}2} \times \dfrac{99}{100} = \dfrac{99}{50}`; chip C green — answer
  reveal, chime at END of line. Do NOT highlight 99/50 (or grey any chip) before L6.
- L7 chip A grey + tag "forgot the 2". L8 chip B grey + tag `2\left(1 - \tfrac1{99}\right)`. L9 chip E grey + tag
  `2\left(1 + \tfrac1{100}\right)`. L10 chip D grey + tag "only if it never ends" (the mini chain's last tile fades toward 0).

## Example 3 (ex3, try3, ex3-solve) — bank c2-024, numbers simplified to k = 1..9 (see verify.py)
- **ex3** L1–L2 big row `\displaystyle\sum_{k=1}^{9} \dfrac{k}{k^4 + k^2 + 1}` and, under it (L2), `= \dfrac13 + \dfrac2{21} + \cdots`
  (only these two terms: the k = 3 term's bottom is 91, which would look like the last big factor). Note "Σ = add up, k from 1 to 9" (40 px, grey). L3–L4 chips A–E: `\dfrac{89}{180}`, `\dfrac{45}{91}`, `\dfrac12`,
  `\dfrac{46}{91}`, `\dfrac{90}{91}`.
- **try3** pause card as before.
- **ex3-solve** right panel of rows, one per line (keep the question small at the top left). Rows must each fit before x ≈ 1880.
  - L1 pill "no neighbors → factor the bottom".
  - L2 rows `(k^2+1)^2 = k^4 + 2k^2 + 1`, then a red tag under `2k^2`: "one k² too many".
  - L3 row `k^4 + k^2 + 1 = (k^2+1)^2 - k^2`, tag "difference of squares".
  - L4 row `= ({\color{#7b61ff}k^2 - k + 1})({\color{#f59f0a}k^2 + k + 1})`, with labels "small" (violet) and "big" (amber) under the factors.
  - L5 rows `\text{big} - \text{small} = 2k`, then `k = \tfrac12(\text{big} - \text{small})` (½ blue).
  - L6 rows `\dfrac{k}{\text{small}\cdot\text{big}} = {\color{#3c83f6}\tfrac12}\cdot\dfrac{\text{big}-\text{small}}{\text{small}\cdot\text{big}}`,
    then `= {\color{#3c83f6}\tfrac12}\left(\dfrac1{\text{small}} - \dfrac1{\text{big}}\right)`.
  - L7 clear the panel except the last row (move it to the top). Domino tiles (Figure D style, 280 × 120 px), all inside a blue
    `\tfrac12 \times` bracket: k = 1 `1|-\tfrac13`, k = 2 `\tfrac13|-\tfrac17`, each under a tag `k = 1`, `k = 2`.
  - L8 k = 3 `\tfrac17|-\tfrac1{13}`. Arrows from each tile's amber half to the next tile's violet half (same number):
    "big → next small". Then the matching halves cancel.
  - L9 row `(k+1)^2 - (k+1) + 1 = k^2 + 2k + 1 - k - 1 + 1 = k^2 + k + 1` ✓ (the "dominoes line up" beat: the violet
    `(k+1)^2 - (k+1) + 1` and the amber `k^2 + k + 1` glow together).
  - L10 tiles: `\cdots`, last tile `\cdots|-\tfrac1{91}`; row `9^2 + 9 + 1 = 81 + 9 + 1 = 91`. Survivors `1` and `-\tfrac1{91}` ring green.
  - L11 rows `1 - \dfrac1{91} = \dfrac{90}{91}`, `{\color{#3c83f6}\tfrac12} \times \dfrac{90}{91} = \dfrac{45}{91}`; chip B green —
    answer reveal, strong motion beat (the tiles collapse telescope-style into `1|-\tfrac1{91}`, then the chip pops), chime at END
    of line. Do NOT show 45/91 highlighted or any chip greyed before L11.
  - L12 chip E grey + tag "forgot ½". L13 chip A grey + tag `\tfrac12\left(1 - \tfrac1{90}\right)`. L14 chip C grey + tag
    "never-ending sum", chip D grey + tag `\tfrac12\left(1 + \tfrac1{91}\right)`.

## Traps
- **L1** red title "Trap 1: not neighbors".
- **L2** Figure S as an 8-cell strip (same 1200 px, 150 px cells): violet band `\dfrac12 = 4 \text{ cells}`, amber band
  `\dfrac14 = 2 \text{ cells}`; the gap is TWO cells (both fill red). Rows `\dfrac{1}{2\cdot4} = \dfrac18`,
  `\dfrac12 - \dfrac14 = \dfrac14` ✗ red, tag "twice too big".
- **L3** the two red cells: one turns green; row `\dfrac{1}{2\cdot4} = {\color{#3c83f6}\tfrac12}\left(\dfrac12 - \dfrac14\right) = \dfrac18` ✓,
  then the general card `\dfrac{1}{k(k+d)} = {\color{#3c83f6}\dfrac1d}\left(\dfrac1k - \dfrac1{k+d}\right)`.
- **L4** red title "Trap 2: more survivors"; row `\dfrac{1}{1\cdot3} + \dfrac{1}{2\cdot4} + \dfrac{1}{3\cdot5} + \dfrac{1}{4\cdot6}`.
- **L5** four tiles inside a blue `\tfrac12 \times` bracket: `1|-\tfrac13`, `\tfrac12|-\tfrac14`, `\tfrac13|-\tfrac15`, `\tfrac14|-\tfrac16`.
  Cancel arcs (drawn above the tiles) join `−1/3` (tile 0) to `+1/3` (tile 2) and `−1/4` (tile 1) to `+1/4` (tile 3): the pairs
  are one tile apart, not neighbours. Then FOUR survivors ring green: `1`, `\tfrac12`, `-\tfrac15`, `-\tfrac16`.
- **L6** rows `\tfrac12\left(1 + \tfrac12 - \tfrac15 - \tfrac16\right)`, `= \tfrac12 \cdot \dfrac{30 + 15 - 6 - 5}{30} = \tfrac12 \cdot \dfrac{34}{30}`,
  `= \dfrac{17}{30}` ✓. A struck red ghost row "first and last only: `\tfrac12(1 - \tfrac16)`" ✗.

## Summary (the screenshot frame)
- L1 card: the formula big (≥ 96 px) with violet/amber colouring. L2 under it two pills: "bottoms one apart" and
  "sum = first − last", plus the collapsed domino `1 | -\tfrac15` from proof2 (small). L3 three mini reminders appear in turn:
  "Late start: `\tfrac14 - \tfrac1{20}`", "Triangular: `\times 2`", "Hidden chain: factor first". Last line =
  `<SignOff start={at(scene, 3, 0.6)} text="Let the dominoes fall!" />` (start late so the card is readable first).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Watch Them` / `Cancel!` (96 px; check the 560 px column). Figure: the four
Figure D tiles stacked as a 2 × 2 block (or a row, if it reads better at phone size), the three middle pairs struck through,
the `1` and `−1/5` ringed green. The formula `\dfrac{1}{k(k+1)} = \dfrac1k - \dfrac1{k+1}` may appear under the figure.
Never an example's answer (no 1/5, 99/50, 45/91, 17/30; also leave out 999/1000 and 4/5).

## Captions
`caption_digits: true` writes numbers as digits. Check the first caption contact sheet: if word fractions come out as
"1 half", "1 fifth", "5 twentieths", add `captions` overrides in narration.json (as `2026-11-12-arithmetic-series` does), e.g. "1/2", "1/5", "5/20".

## Meta
`videos/2026-11-12-telescoping/meta.json` is written (title, description without chapters, pinned comment, tags, short block).
Add the chapter list from `tts.py` into the description between the kid-friendly lines and the footer (same layout as
`videos/2026-11-11-mean-sum/meta.json`). Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-telescoping <sec>`.

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Suggested lines (reword only for TTS; every number comes from the long video, checked in verify.py):
- **hook** (~3 s): "AMC ten formula! Why is one over two times three equal to one half minus one third?"
  Frame 0: the card `\dfrac{1}{2\cdot3} = \dfrac12 - \dfrac13` (96 px) at y ≈ 385, and under it a 6-cell strip (cells 140 px,
  840 px wide, centred). No fade-in.
- **proof** (15–18 s): L1 "Cut a strip into six cells. One half is three cells. One third is two." (violet band 3 cells,
  amber band 2 cells, the gap cell fills green, zoom 1.3 on it). L2 "The gap is one cell: one sixth! Neighbors are one apart,
  so the gap is always one cell." L3 "Now add one half, one sixth, one twelfth and one twentieth. Each one is a domino." (four
  Figure D tiles, stacked 2 × 2 or in one row at ≈ 230 px each). L4 "Minus one half cancels plus one half, and so on.
  Only one, minus one fifth, survives: four fifths!" (cancel cascade with `SFX.click` on every pair, then the telescope collapse).
- **use** (~8 s): reuse Example 1: "One over four times five, up to one over nineteen times twenty? One fourth minus one
  twentieth: one fifth!" Row `\dfrac{1}{4\cdot5} + \cdots + \dfrac{1}{19\cdot20} = \dfrac14 - \dfrac1{20}`; answer chip `\dfrac15` pops
  on "one fifth" (riser 31 frames before, chime at line end).
- **reveal** (~5 s): "Save this for the AMC 10! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`. The last frame returns to frame 0's card + strip, same place (clean loop).
