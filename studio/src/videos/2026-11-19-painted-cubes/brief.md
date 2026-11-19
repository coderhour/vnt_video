# Build brief: 2026-11-19-painted-cubes

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). App-first video (`meta.json` `"mp4": "pending"`). Model videos: `2026-11-12-divisor-count` (formula-video structure),
`2026-11-16-painted-box-36` (isometric painted boxes: copy its `mkProj` / `IsoBox` / `Lbl` / `Card` / `ChoiceRow` helpers into this
folder, never import across video folders, never edit `lib/`). No `question_id`: `meta.json` has `"contest": "AMC 8"`,
`"formula": "amc8-painted-cubes"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (74 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
It uses `"caption_digits": true` plus a `"captions"` override map; if you reword a line that has an override, update its key too.
Expect `--check` flags on lines where a bare "n" starts a clause ("and n is at least two", "n minus two is the key", "n minus two cubed inside"): heard as "and"/"in"; reword per step 4b (e.g. "the letter n", "and the edge n is at least two") and list it.
Line numbers below are 1-based within each scene. The challenge scenes (`last-answer`, `challenge`) are added later by
`challenges.py`; leave room for them just before `summary` (don't hard-code scene order assumptions).

## Colours (fixed for the whole video, figure AND KaTeX; none of the category colours is error-red)
- **3 painted faces / corners** = violet `C.violet` #7b61ff
- **2 painted faces / edges** = blue `C.blue` #3c83f6
- **1 painted face / face middles** = amber `C.amber` #f59f0a
- **0 painted faces / inside (bare wood)** = tan `#d9bf8f` (faces: top `#ecdcbc`, left `#dcc497`, right `#c9ad7a`; digits ink)
- **paint** (an outer face before it is sorted into a category) = the green `PAINT` shades of painted-box-36
  (`top #a9eed6, left #63dcb2, right #2cc994`). Unpainted cut faces of a unit cube are always tan.
- **n, n − 2 and the bracket that measures them** = teal `#0ea5a4`. In KaTeX: `{\color{#0ea5a4}n}`, `{\color{#0ea5a4}(n-2)}`.
- Wrong moves red `C.error`; the correct answer chip success green `C.green`.
- A category tint on a unit cube = its three visible faces in that colour (top lighter, left mid, right darker; derive
  three shades like `VIOL` in painted-box-36).

## The formula card (KaTeX, ≥ 64 px values; built in `says`, reused in `check` and `summary`; not on the Thumb)
Four rows plus a total, x 1000–1860, rows y 230 / 340 / 450 / 560, total y 680:
| chip (40 px words, filled with the category colour, white text) | where (44 px ink) | count (KaTeX 64 px) |
|---|---|---|
| `3 faces` violet | corners | `8` |
| `2 faces` blue | edges | `12{\color{#0ea5a4}(n-2)}` |
| `1 face` amber | face middles | `6{\color{#0ea5a4}(n-2)}^2` |
| `0 faces` tan | inside | `{\color{#0ea5a4}(n-2)}^3` |
Total row: `\text{total} = {\color{#0ea5a4}n}^3`.

## Isometric renderer (build this once, use everywhere)
Projection = painted-box-36's `mkProj`: lattice point (a, b, h) → pixels, +a runs right-down, +b left-down, +h up.
Visible faces of a unit cube at (i, j, k) (0-based, occupying [i, i+1] × [j, j+1] × [k, k+1]): **top** (h = k+1), **right**
(a = i+1), **left** (b = j+1). For figures where cubes are removed (hook cutaway, Thumb, trap 2), write a small `IsoCubes`
that draws every present unit cube's three visible faces, **sorted by i + j + k ascending** (back to front), each face green
PAINT if it lies on the big cube's painted outer surface (top: k = n−1; right: i = n−1; left: j = n−1), else tan. This shows
the bare inside automatically when cubes are taken away. For whole boxes / slabs, `IsoBox` with `grid` is enough.
3 px grid strokes, slate `#7b8190`.

Figures:
- **Hook cube H10**: n = 10, unit u = 36, centred (960, 470) → spans y ≈ 110–830, x ≈ 650–1270.
- **Cube K5** (says, proof start, ex3, traps): n = 5, u = 56, centred (470, 470).
- **Bitten K5** (Thumb, trap 2): K5 with cubes i ≥ 3, j ≥ 3, k ≥ 3 removed (a 2 × 2 × 2 bite out of the front-top corner),
  showing tan inside faces.

## Scenes, line by line

**intro** (frame 0: H10, fully painted green, NO grid lines yet; nothing else). The hook must read from frame 0.
- L1 ("…cut it into a thousand little cubes"): the 10 × 10 grid lines draw across all three faces (cut lines, ~20 frames),
  chip top-left `1000 little cubes`. On "Over half get NO paint!": the front 4 × 4 × 4 corner bite (cubes i ≥ 6, j ≥ 6, k ≥ 6)
  lifts away up-right and fades (25 frames), revealing tan inside faces. A tan chip `no paint: over half?` appears.
  Do NOT show 512 yet (it comes in check L4).
- L2 "Hi, I'm Vantee." — title "Painted Cubes" (≥ 96 px) slides in at the top; H10 shrinks to (1580, 300), u = 18, and stays
  as a small corner figure until the end of `says`.
- L3 pill `AMC 8: again and again`. L4 four empty category chips (violet `3`, blue `2`, amber `1`, tan `0`) pop in a row at
  y ≈ 760, one per word "Four counts".

**says** (K5 at left, generic: label the front-bottom right edge with a teal bracket and `n`; the formula card at right)
- L1 K5 appears fully painted with grid; teal bracket `n` along the bottom-right edge (a from 0 to 5 at b = 5, h = 0), and
  the same teal bracket on the vertical front edge. Chip "n little cubes on every edge".
- L2 grid lines pulse once ("cut"); row under K5 `{\color{#0ea5a4}n}^3 \text{ little cubes}` (56 px).
- L3 the 7 visible corner cubes tint violet one at a time (6 frames apart); a dashed violet outline marks the hidden back-bottom
  corner (0,0,0) with a tiny `hidden` tag; inset pill `4 on top + 4 on bottom = 8`. Card row 1 builds.
- L4 the visible edge middles tint blue, edge by edge (9 visible edges). Card row 2 builds; on "n minus two" a teal bracket on
  one edge shows "n − 2" between its two violet ends.
- L5 the three visible face middles (3 × 3 blocks) tint amber. Card row 3 builds.
- L6 K5 turns to ghost (25 % opacity) and a tan 3 × 3 × 3 core block appears inside it, same position. Card row 4 + total row.
- L7 two pills under the card: `all 6 faces painted` and `n ≥ 2` (teal n).

**check** (card stays at right, its count column switches to the n = 3 values)
- L1 K5 cross-fades to a 3-cube (n = 3, u = 100, centred (470, 470)); chip `n = 3 → n − 2 = 1`.
- L2 the counts column shows `8`, `12 × 1 = 12`, `6 × 1^2 = 6`, `1^3 = 1` row by row on the words; the 3-cube's visible cubes tint
  by category as they are named; the hidden centre cube = dashed tan outline + tag `1 inside`.
- L3 total row `8 + 12 + 6 + 1 = 27 = 3^3` (green 27).
- L4 H10 returns at left (u = 36) with its bite removed; rows `n = 10`, `(10 - 2)^3 = 8^3 = 512`, then chip
  `512 \text{ of } 1000: \text{ over half!}` (green). Soft chime at the END of the line.

**proof** — THE key visual. Build it exactly. One 5 × 5 × 5 cube, sliced into horizontal layers.
- L1 K5 at (960, 420), u = 48, painted green with grid. On "five flat layers" it splits into 5 slabs (`IsoBox d=[5,5,1]`, off
  h = 0…4): each slab k moves up by k × 34 px (exploded stack), 30 frames. Labels at the right of each slab: `top` (k = 4) …
  `bottom` (k = 0).
- L2 the slabs fly (top first, 12 frames apart) to a row of 5 flat 5 × 5 grids and become flat squares (cross-fade is fine):
  cells 64 × 64 px, grid g (0…4, g = 0 is `top`, g = 4 is `bottom`) top-left at (80 + g × 360, 150), so grid g spans
  x 80+360g … 400+360g, y 150–470. Labels above each grid at y 118 (36 px, muted): `top`, `layer 2`, `layer 3`, `layer 4`,
  `bottom`. Cells start white with slate outlines. On "number of painted faces" ONE sample cell (top grid, corner row 0 col 0)
  shows `3` with a small callout `top + 2 sides`; then the callout fades (the `3` stays).
  Cell (r, c) of grid g: x 80+360g+64c, y 150+64r. Digits 48 px bold, centred; filled cells take the category colour
  (tan for 0) with white digits (ink on tan).
- Tally rows (KaTeX 56 px) build under the grids, left-aligned at x 120: row 3 at y 540, row 2 at y 615, row 1 at y 690,
  row 0 at y 765. Each starts with its colour chip (`3`, `2`, `1`, `0`).
- L3 the 4 corner cells of the `top` grid then of the `bottom` grid fill violet `3`, one at a time, 8 frames apart.
  Tally row 3: `4 + 4 = 8`.
- L4 the `top` grid's bottom row (r = 4, c = 0…4) gets a teal outline; its two violet end cells pulse; a teal bracket under the
  row reads `5 - 2 = 3`.
- L5 the 3 middle cells of each side of the `top` grid fill blue `2`, side by side (bottom side first, then right, top, left),
  12 frames per side; small counter `4 × 3 = 12` next to the grid.
- L6 the same 12 cells fill blue in the `bottom` grid (quick, 4 frames apart); then the 4 corner cells of `layer 2`, `layer 3`,
  `layer 4` fill blue `2`, layer by layer.
- L7 tally row 2: `12 + 12 + 3 \times 4 = 36` then `= 12 \times 3` (the 3 teal). Small pill `12 edges`.
- L8 the 3 × 3 centre of the `top` grid fills amber `1` (9 cells, 3 frames apart), then the `bottom` grid's centre.
- L9 in each middle layer, the 12 border cells between its corners fill amber `1`, layer by layer.
- L10 tally row 1: `9 + 9 + 3 \times 12 = 54` then `= 6 \times 3^2` (3 teal).
- L11 each middle layer's 3 × 3 centre fills tan `0`. Tally row 0: `3 \times 9 = 27 = 3^3` (3 teal).
- L12 a total box at right (x 1350–1840, y 560–780, white card, green border):
  `8 + 36 + 54 + 27 = 125 = 5^3` (two rows if needed: `8 + 36 + 54 + 27` / `= 125 = 5^3`). All 125 cells give one quick green
  flash wave, grid by grid (the strong motion beat of the proof); chime at the END of the line.
- L13 in the tally rows, every teal `3` morphs into teal `(n - 2)` and `5^3` into `n^3`; the rows now read `8`,
  `12(n-2)`, `6(n-2)^2`, `(n-2)^3`. The `top` grid's bottom row again shows the bracket, now labelled `n − 2`.
- L14 tie-back card centred (y ≈ 400): "Not magic: the cube, counted layer by layer." Hold 1.5 s.

**ex1** (no answer choices)
- L1–L2 question card top (x 120–1800, y 100): "A 6 × 6 × 6 cube is painted on all six faces and cut into unit cubes.
  How many have exactly two painted faces?" (46 px). Card appears on L1 with the full text. A 6-cube at left (u = 40, centred
  (470, 560), painted, grid).
- L3 right panel row: blue chip `2 faces` → `edges: 12{\color{#0ea5a4}(n-2)}`.
- L4 row `{\color{#0ea5a4}n} = 6`; one edge (the front vertical edge, a = 5, b = 5 column) highlights: its two end cubes violet,
  its 4 middle cubes blue, teal bracket `6 − 2 = 4`.
- L5 the other visible edges' middles tint blue in turn, counter `×12` (pill `4 top + 4 bottom + 4 standing`); row
  `12 \times 4 = 48`, answer chip `48` success green, chime at END.

**ex2** (question + choices on screen as soon as read)
- L1–L2 question card: "A big cube is painted on all six faces and cut into unit cubes. Exactly 150 of them have exactly one
  painted face. How many have no paint?". Figure: a plain painted cube outline with NO grid (so the size can't be counted) and a teal
  `?` on its edge. Never draw a 7-cube before the pause.
- L3 `ChoiceRow` (painted-box-36's hardcodes its values: make it take a `values` prop of nodes, here 64, 125, 150, 216, 343; Ex3 passes `\dfrac` Tex) appears, one choice per spoken letter.
**try2** pause card: question card + choices stay visible, `<Countdown seconds={5}>`.
**ex2-solve** (rows right panel x 1000–1860, 56–64 px)
- L1 amber chip `1 face` → row `6{\color{#0ea5a4}(n-2)}^2 = 150`.
- L2 rows `{\color{#0ea5a4}(n-2)}^2 = 25` then `{\color{#0ea5a4}n-2} = 5` (two rows, on the words).
- L3 row `{\color{#0ea5a4}(n-2)}^3 = 5^3 = 125`; choice B turns green; chime at END. Now the figure may become the 7-cube
  (u = 30) with a ghosted shell and a tan 5 × 5 × 5 core, teal bracket `5`.
- L4 small muted row `n = 7` with tag `not needed`.
- L5 choice C red ✗ with tag `one-face count`; choice E red ✗ `7^3 = \text{all}`.
- L6 choice D red ✗ `6^3: n − 1`. L7 choice A red ✗ `4^3: \text{if } n = 6` (show `(n-1)^2 = 25 \Rightarrow n = 6` small red).

**ex3** (question + choices on screen as soon as read)
- L1–L3 question card: "A 5 × 5 × 5 cube is painted on all six faces and cut into unit cubes. One unit cube is picked at
  random and rolled like a die. What is the probability that at least one of its five visible faces is painted?"
  Figure: K5 (painted, grid) at left; on L2 an arrow from it to a single unit cube that tumbles (2 quarter-turns) onto a table
  line at (470, 800). The single cube is drawn plain white (don't show which kind it is).
- L4 choices as `\dfrac{27}{125}`, `\dfrac{36}{125}`, `\dfrac{44}{125}`, `\dfrac{89}{125}`, `\dfrac{98}{125}` (digits ≥ 48 px),
  one per spoken letter.
**try3** pause: question + choices visible.
**ex3-solve**
- L1 four category chips with counts from the proof: violet `8`, blue `36`, amber `54`, tan `27` (chip row y 300, left half).
- L2 a blue 2-face unit cube on the table, one painted face down and one painted face showing (green), tag `always shows paint`;
  the violet and blue chips get a green ✓.
- L3 a strip of 6 small amber-coded unit cubes, the 6 ways to land; in exactly one the painted face is down (paint hidden,
  tagged `1 in 6`), the other 5 show green paint.
- L4 row `P(\text{no paint}) = \dfrac{27}{125}` (tan) with tag `inside cube`.
- L5 the row extends `+ \dfrac{54}{125} \times \dfrac{1}{6}` (amber).
- L6 row `= \dfrac{27}{125} + \dfrac{9}{125} = \dfrac{36}{125}`.
- L7 big row `P(\text{paint}) = 1 - \dfrac{36}{125} = \dfrac{89}{125}`; choice D green, scale-pop + confetti (the payoff beat),
  chime at END of the line.
- L8 choice B red ✗ `opposite`; choice A red ✗ `inside cube only`.
- L9 choice C red ✗ `8 + 36 = 44`. L10 choice E red ✗ `8 + 36 + 54 = 98` with tag `paint can land down`.

**traps** (one trap at a time, red for the wrong move, green for the fix)
- L1–L2 the 6-cube's front vertical edge with all 6 cubes outlined red; row red `12 \times 6 = 72` ✗; on "three edges" the
  top corner cube glows and three arrows run along its three edges; green row `12 \times (6-2) = 48`.
- L3–L4 K5 with a ghosted shell; a red 4 × 4 × 4 outline ✗ `4^3 = 64`; then a 1 × 5 strip of cells with BOTH end cells struck
  ("each side"), green `5 - 2 = 3`, `3^3 = 27`.
- L5–L6 the 3-cube; row `6 \times 3^2 = 54 \text{ painted squares}` vs `27 - 1 = 26 \text{ painted cubes}`; a corner cube pulled
  out shows 3 green squares, an edge cube 2. Pill "squares ≠ cubes".
- L7 K5 sitting on a table line, its bottom face tan (unpainted); a bottom corner cube tints blue with tag `2`, a top corner
  violet `3`. Red tag `count again`.

**tips**
- L1 row `\text{any paint} = {\color{#0ea5a4}n}^3 - {\color{#0ea5a4}(n-2)}^3`. L2 small H10 (with bite) and row
  `1000 - 512 = 488`.
- L3 a 3 × 4 × 5 box (IsoBox `d=[3,4,5]`, u = 60, centred (520, 470)) ghosted, with a solid tan 1 × 2 × 3 core inside;
  row `(3-2)(4-2)(5-2) = 1 \times 2 \times 3 = 6`.

**summary** (the screenshot frame: keep it clean)
- L1 the formula card (n-form) centred, plus pill `all 6 faces painted`. L2 rows highlight in turn on the words.
- L3 three one-line reminders under the card: `Ex 1: edges skip the corners`, `Ex 2: run the face count backwards`,
  `Ex 3: roll with the complement`.
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Peel it, count it, check it!" />`.

## Thumb (`Thumb` on `ThumbFrame`)
Chip `AMC 8 Formula`; hook `How Many Get No Paint?` (96 px, "No Paint" in tan-dark `#a8854a` or red); figure: K5 big with the
2 × 2 × 2 front-top bite removed, tan inside faces visible, a teal `n` bracket. No numbers, no answer.

## Short (later, `math-short` + formula rules)
Tease the layer-slicing proof (5 grids filling with 3/2/1/0) and use Example 1 (48) as the quick use; the reveal asks Example 3.
