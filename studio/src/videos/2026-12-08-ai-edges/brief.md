# Builder brief: 2026-12-08-ai-edges ("The Math Inside AI" ep 9, "Spotting Edges")

Read `.claude/skills/math-ai/SKILL.md` (series rules, § Lessons so far), then follow `.claude/skills/math-explainer/SKILL.md`
steps 4–7 (voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract:
no maths or meaning changes; reword only lines TTS mishears, and list each rewording. The `last-answer` + `challenge`
scenes are written by `.claude/skills/math-formula/scripts/challenges.py` (after the orchestrator merges
`videos/<slug>/challenge.json`): don't edit them by hand; draw them as `2026-12-07-ai-pixels` / the formula videos do
(`lib/Challenge.tsx`). After TTS, run `python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-12-08-ai-edges`
once to refresh the meta.json chapter list. Model for code and look: `studio/src/videos/2026-12-07-ai-pixels/Composition.tsx`
(same kitten, same `AIPanel` / `NumberGrid` / `Glow` / `AIThumbFrame` from `lib/AIView.tsx`).

## Data and assets (all already made: never type a number that isn't here or in `verify.py`)
- `videos/2026-12-08-ai-edges/edges.py` (already run) wrote into `studio/public/2026-12-08-ai-edges/`: `cat.jpg` (2048²,
  ep 1's kitten), `cat-thumb.jpg` (ep 1's thumbnail crop), `edges.png` (both filters on the whole photo, green glow on
  black, 1024², pixel-aligned with `cat.jpg`), `edges-thumb.png` (same on the `cat-thumb.jpg` crop, aligned with it),
  `edges-lr.png` (the left-right filter only: positive green, negative amber, aligned with `cat.jpg`). And
  `edges.json` in this folder: `gray12` (ep 1's 12×12 kitten numbers, identical to ep 1's `grids.json["12"].gray`),
  `lr12_rows1to10` (the left-right filter's output where it fits), `photo` stats. No `gen_image` stills are needed.
- Toy picture `HEART` (ep 1's 8×8, 1 = white, 0 = black), filters `LR` = rows `[-1, 0, 1]` ×3 and `TB` = `[-1,-1,-1] / [0,0,0] / [1,1,1]`.
  Copy these into the TSX and COMPUTE the outputs in TSX with the same rule as verify.py (`px` = 0 outside the grid);
  verify.py prints the three grids so you can check them:
  - `OUT` (left-right, shown in `slide`):
    ```
     1  1 -1 -1  1  1 -1 -1
     2  1 -1 -1  1  1 -1 -2
     3  1 -1 -1  1  1 -1 -3
     3  1  0  0  0  0 -1 -3
     2  2  1  0  0 -1 -2 -2
     1  2  2  1 -1 -2 -2 -1
     0  1  2  1 -1 -2 -1  0
     0  0  1  1 -1 -1  0  0
    ```
  - `BOTH` = |LR| + |TB| (glow strength only, no numbers on screen, `turn` L3): middle zeros at (3,2)…(3,5), (4,3), (4,4).
- Cells used (row, col), 0-based from the top-left:
  - `edge`: row 4 = `0 1 1 1 1 1 1 0`; right-minus-left at cols 1…6 = `1 0 0 0 0 −1`.
  - `step1`: output (5,1), patch rows 4–6 × cols 0–2 = `0 1 1 / 0 0 1 / 0 0 0` → products `0 0 1 / 0 0 1 / 0 0 0` → **2**.
  - `step2`: output (5,6), patch rows 4–6 × cols 5–7 = `1 1 0 / 1 0 0 / 0 0 0` → products `−1 0 0 / −1 0 0 / 0 0 0` → **−2**.
  - `try1`: output (3,1), patch rows 2–4 × cols 0–2 = `1 1 1 / 1 1 1 / 0 1 1` → products `−1 0 1 / −1 0 1 / 0 0 1` → **1**.
  - `try2`: output (3,3), patch all ones → **0**.
  - `realnums`: in `gray12`, output (4,1): patch rows 3–5 × cols 0–2 = `16 87 149 / 18 105 163 / 18 111 174`; right
    column 149 + 163 + 174 = **486**, left 16 + 18 + 18 = **52**, 486 − 52 = **434**. Output (4,5): patch rows 3–5 ×
    cols 4–6 = `164 167 171 / 160 151 158 / 178 158 160`; right **489**, left **502**, **−13**.
  - `kitten`: 256 × 256 photo, 254 × 254 = 64,516 stops per filter (show "≈ 65,000 stops"), × 9 × 2 filters =
    1,161,288 (show "> 1,000,000 multiplications").
  - `real-ai`: [ALEX] 96 filters, 11 × 11 × 3 = 363 numbers each, ≈ 1.2 million training photos.

## Look
- **Two worlds** (series rule): the AI's view (pixel grids, filter outputs, the photo and its edge maps) on the dark
  `AIPanel`, glowing; teaching cards (pause cards, the filter-rule card in `grid` L3–L4 may be either, math-used,
  challenge, summary text) on the light Vantee background. Crossfade between worlds.
- **The filter tile** (build once, reuse everywhere incl. the thumbnail): a 3×3 square of glass cells with a green rim,
  numbers `−1 0 1` in each row (the `TB` version: `−1 −1 −1 / 0 0 0 / 1 1 1`), −1 in amber, 0 dim white, 1 green. When it
  sits on the picture it is drawn semi-transparent over the patch with the filter number small in each cell's corner
  and the pixel number big, so "multiply each pixel by the number on top of it" is visible.
- **Heart grid**: 8×8, big cells (≥ 80 px), on = white with a soft green glow, off = near-black, 0/1 numbers ≥ 44 px.
- **Output grid** (`slide`): same size and place as the heart, beside it or replacing it; positive cells glow green,
  negative amber, brightness ∝ |value| (3 brightest), zero = dark; numbers with sign (`−2`, `3`), ≥ 44 px.
- **Dim what isn't talked about** (lesson): when a line talks about a patch or one cell, every other cell drops to ~30 %
  opacity; numbers under ~30 px are texture, so the 12×12 kitten grid shows its numbers only inside the active patch
  (the rest as gray squares, numbers faint).
- **Products**: show a 3×3 "×" grid of the nine products beside the patch, then `= total` big (≥ 96 px). The middle
  column's products get a strike / fade when a line says it "drops out".
- Every said number on screen at that moment (math-explainer rule); captions at the bottom, keep the stage above y ≈ 860.
- **Strong motion beats**: (1) intro: the tile sweeps over the photo, a green scan line behind it, the photo becoming
  `edges.png` (thumb a in motion); (2) `kitten` L3: the same sweep at full size, this time row by row fast (a raster
  scan: a bright tile racing across rows, the outline appearing behind it), the "whoa" beat. `slide` L0–L2 is a smaller
  version on the 8×8 heart (64 visible stops, quick: ≈ 0.06 s each, the output cell filling as the tile leaves).
- No robot heads, no brains, no logos. The 2012 AI is credited small: "Krizhevsky, Sutskever & Hinton, 2012".

## Scene by scene (line numbers 0-based within the scene)
- **intro** (dark): frame 0 = `cat.jpg` big, centred (≈ 760 px), as thumb a. L0: the filter tile appears at the photo's
  left edge and sweeps right with a green scan line; behind the line the photo crossfades to `edges.png` (same size and
  place: aligned), done at "into this" (≈ 0:05). L1: hold the glowing outline, a small "?" next to the tile.
- **hello**: name line; L1 a small icon row: pencil + the 3×3 tile → heart grid → glowing outline.
- **recall** (light): L0 a small dial chip (ep 8: a knob from "safe" to "adventurous", generic, no app UI) with a
  next-word bubble. L1 the kitten photo chip → its 12×12 number grid chip (ep 1 recap in one shot), arrow "picture = numbers".
- **edge** (dark): L0 the HEART grid lights up (ep 1 style), legend chips "1 = white", "0 = black". L1 the boundary
  between lit and dark cells flashes (a thin green line along the heart's outline), label "edge = change". L2 row 4
  highlighted, other rows dimmed; its numbers `0 1 1 1 1 1 1 0` large under the grid. L3 a pixel in the row gets two
  arrows: right neighbour and left neighbour, the rule `right − left` as a chip. L4 at col 1: `1 − 0 = 1` (green),
  L5 at col 3: `1 − 1 = 0` (dim), L6 at col 6: `0 − 1 = −1` (amber). Write each result under its pixel and keep it.
- **grid** (chapter "A grid of nine numbers"): L0 one stray white pixel in a dark row (a small separate example, label
  "1 odd pixel"), then three rows highlighted together ("3 rows"). L1 the filter tile builds: left column `−1 −1 −1`
  pops in. L2 middle `0 0 0`, right `1 1 1`. L3 the tile drops onto the heart over a 3×3 patch (any patch; use the
  step1 patch so L0 of step1 just zooms in). L4 the rule card: "multiply each pixel by the number on top · add all 9".
  L5 ep 4 recall: a small decider chip (inputs × weights → +), the tile's nine numbers labelled "weights".
- **step1**: zoom on patch (5,1) (others dimmed). L1 the left column's three products `0` appear (`−1 × 0 = 0` ×3).
  L2 the middle column fades with "× 0 → drops out". L3 right column `1, 1, 0`. L4 `= 2` big, green; label
  "dark → bright". L5 a new empty 8×8 output grid appears beside the heart; `2` flies into cell (5,1).
- **step2**: L0 the tile slides (step by step, cell to cell: never through half positions) to (5,6). L1 the bright
  pixels under the `−1`s ring amber. L2 products `−1, −1, 0`, right column `0 0 0`, `= −2` amber. L3 `−2` flies into
  output (5,6); chip "sign = direction": green `+` "dark → bright", amber `−` "bright → dark".
- **try1** (pause, light card with the dark grid inset): the patch (3,1) numbers `1 1 1 / 1 1 1 / 0 1 1` big, the
  filter tile beside it, "What number?" and `<Countdown seconds={5}>`. Don't show any product or the answer.
- **try1-answer**: L0 left column products `−1, −1, 0`. L1 middle faded, right `1, 1, 1`. L2 `−2 + 3 = 1`. L3 row 4 of
  the patch rings (`0 → 1`, the only change), label "weak edge". L4 two small trap chips: "5 → a minus sign lost",
  "8 → added without multiplying" (red outline). L5 the tile gets its name label "filter" (the episode's one new word).
- **try2** (pause): patch (3,3) all `1`s, tile beside it, "big number or 0?", countdown 5. Answer hidden.
- **try2-answer**: L0 `−3 + 3 = 0`. L1 label "no change → no edge" over the middle of the heart.
- **slide** (chapter "The whole heart", dark): heart left, output grid right (already holding 2 at (5,1), −2 at (5,6)).
  L0 the tile starts its raster sweep at (0,0). L1 pause the sweep at (0,0): the tile hangs off the top-left corner; the
  missing cells show as dashed `0`s, label "outside = black = 0". L2 sweep all 64 stops, each output cell filling with
  its number; counter "64 stops → 8 × 8". L3 colour legend: green = dark → bright, amber = bright → dark (cells take
  their colours now). L4 the heart's left side green, right side amber (dim the middle). L5 ring the 3s at (2,0), (3,0)
  and −3s at (2,7), (3,7); the heart's widest rows 2–3 highlighted. L6 ring the zeros: (3,2)…(3,5), (4,3), (4,4) and
  the corners (6,0), (7,0), (7,1), (6,7), (7,6), (7,7).
- **turn**: L0 the top and bottom of the heart pulse (little glow there in `OUT`), label "left ↔ right only". L1 the
  tile rotates 90° on screen into `TB` (`−1 −1 −1` on top, `1 1 1` on the bottom). Check the rotation direction lands
  on that layout (a quarter turn clockwise of `LR` puts the −1s on top). L2 a second output grid (TB, colours only, no
  numbers) fades in. L3 the two merge into one glow grid (`BOTH`, brightness only), the heart's whole outline glowing;
  small chip "|left-right| + |top-bottom|".
- **realnums** (chapter "Real photo numbers", dark): L0 the 12×12 gray grid (`gray12`, ep 1 kitten-gray look), photo
  thumbnail above. L1 the tile lands on output (4,1) (patch rows 3–5 × cols 0–2), only those nine numbers bright. L2 the
  middle column fades, the left column turns amber with "−". L3 `149 + 163 + 174 = 486` under the right column,
  `16 + 18 + 18 = 52` under the left, then `486 − 52`. L4 `= 434` big, green glow. L5 the tile jumps to (4,5) (patch
  rows 3–5 × cols 4–6): `171 + 158 + 160 = 489`, `164 + 160 + 178 = 502`, `489 − 502`. L6 `= −13`, small and dim,
  label "≈ 0: almost no edge".
- **kitten** (chapter "The kitten's outline", dark): L0 `cat.jpg` with brackets "256 px" on two sides. L1 "≈ 65,000
  stops" + "× 9 multiplications". L2 "> 1,000,000 multiplications". L3 THE motion beat: raster sweep of the tile over the
  photo, `edges.png` appearing behind it (≈ 2 s), then hold. L4 ring the ears, eyes, nose, whiskers in sequence (soft
  pulses on `edges.png`). L5 a soft ring over the smooth forehead fur, label "smooth → darker". Optional: flash
  `edges-lr.png` for 1 s at L4 to show the left-right filter alone (green left sides, amber right sides) before both.
- **real-ai** (chapter "Real image AIs", dark): L0 many small tiles fanning out. L1 "2012" + "96 filters" (a 12 × 8
  wall of small coloured tiles: abstract, not the paper's figure), credit line small. L2 one tile grows to 11 × 11,
  three layers "R G B". L3 `11 × 11 × 3 = 363` vs `3 × 3 = 9`. L4 a crossed-out keyboard/pencil icon "not typed in".
  L5 "≈ 1.2 million training photos" + a small "measure → nudge" loop chip (ep 5–6). L6 the wall's tiles show stripes at
  different angles (draw simple striped tiles at 0°, 45°, 90°, 135°) and a few colour-blob tiles. Don't copy the paper's figure.
- **limit** (chapter "Where it breaks"): L0 a lone tile over one patch of the outline, label "edge ≠ cat". L1 three
  stacked rows "edges → shapes → parts (ear)" with simple glowing drawings (line segments → a triangle → an ear),
  small chip "roughly". L2 chip "× then +" on every row.
- **math-used** (light): chips one per phrase: "Multiplying pixel × filter", "Adding 9 products", "Negative numbers:
  the sign = direction", "Subtracting: right − left"; footer "Grade 5–6 math" + the Vantee.ai logo (`BrandMark`).
  L3: chips gather into one row.
- **last-answer / challenge**: rendered from their `data` as in the other episodes.
- **summary**: thumb a style split (`cat-thumb.jpg` | `edges-thumb.png`, the tile on the seam), text "A filter slides,
  multiplies and adds: edges light up." L1: `SignOff` text "Happy edge hunting!" with a small "Next: layers of deciders" chip.

## Thumbnails (`Thumb`, prop `v`, default `a`; see `videos/<slug>/packaging.md`)
- **a**: `AIThumbFrame` (chip off), hook `['9 Numbers', 'Did', <Glow>THIS</Glow>]`; right: `cat-thumb.jpg` with its
  right half replaced by `edges-thumb.png` at a green scan line (same crop: aligned), the 3×3 `−1 0 1` tile on the line.
- **b**: same hook; `cat.jpg` small (left of the panel) → arrow carrying the tile → `edges.png` big and brightest.
- **c**: a's picture, hook `['It Sees', <Glow color={AI.amber}>LINES</Glow>]`.
Render all three (`thumb-<v>.jpg`), then the feed test (320×180 and 168×94 next to 2–3 existing posters) and the blind
check (SKILL.md § Packaging steps 4–5). The tile's numbers must read at 320 px; if not, fewer, bigger cells is not an
option (it must stay 3×3): make the tile bigger.

## zh twin (`2026-12-08-ai-edges-zh`)
Same scenes and data; translate every on-screen word. Terms: filter = 滤波器 (named only from try1-answer L5, before
that 小网格), edge = 边缘, outline = 轮廓, the ep 4 decider = 小判断器, weights = 权重, amber = 橙色. Thumbnail hooks:
a `['9个数', '画出了', <Glow>这个</Glow>]`, c `['它只看', <Glow color={AI.amber}>线条</Glow>]`. Series label `AI里的数学`.
Covers 3:4 / 4:3 from a `Cover({ wide })` export (thumb a's split, stacked for 3:4).

## Checks before the full render
`node studio/stills.mjs 2026-12-08-ai-edges --out <dir> --lines --sheets < /dev/null` and look at every sheet: every
said number on screen, nothing over the captions, the try-it answers (1, 0) never shown early, the tile always on whole
cells (never between cells), the inactive cells dimmed, the dark / light worlds consistent, `edges.png` aligned with
`cat.jpg` in the intro and kitten sweeps. Then `.claude/skills/math-explainer/scripts/render.sh 2026-12-08-ai-edges <poster_seconds>`.

## Sources (real-world facts; only these, hedged)
- [ALEX] Krizhevsky, Sutskever, Hinton 2012, "ImageNet Classification with Deep Convolutional Neural Networks"
  (NeurIPS): "The first convolutional layer filters the 224 × 224 × 3 input image with 96 kernels of size 11 × 11 × 3";
  Fig. 3: "96 convolutional kernels of size 11×11×3 learned by the first convolutional layer"; "The network has learned
  a variety of frequency- and orientation-selective kernels, as well as various colored blobs"; "roughly 1.2 million
  training images". Narration: "A famous image AI from 2012 had ninety-six filters in its first layer", "eleven by
  eleven pixels, across all three colors", "about one point two million photos", "Many of its filters ended up spotting
  edges at different angles. Others, blobs of color." (hedged: "many", "about").
- Everything else (the heart, the kitten numbers, stops and multiplications) is computed in `verify.py` / `edges.py`.
