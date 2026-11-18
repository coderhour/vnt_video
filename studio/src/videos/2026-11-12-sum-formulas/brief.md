# Build brief: 2026-11-12-sum-formulas

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-sums"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (68 lines, `caption_digits: true`) and `verify.py` are the contract: do not change maths or meaning
(reword only for TTS, and list every reworded line). Line numbers below are 1-based within each scene.
Length: ≈ 1120 words, expect ≈ 9–9.5 min. If it comes out over 10 min, tell the orchestrator; don't cut lines yourself.

**Spoken vs shown:** the voice says "the nth triangle number" / "the triangle number of ten"; the screen shows `T_n`, `T_{10}`
with the words "triangle number" as a small blue label the first time (says L2). The voice never says "sigma" or "T sub n".
**TTS watch-outs:** "two twos, three threes, four fours" (proof-squares L1–L2) and "two n plus one" — if `--check` hears
"two tooth" / "to n", reword minimally (e.g. "two copies of two") and list it.

## Colours (one per quantity, whole video, figures AND KaTeX)
- count **n** ("how many terms", "odd number one hundred", "fifty-five odd numbers", row numbers) = violet `C.violet` #7b61ff.
- triangle number **T_n** (and 10, 6, 55, 45 when they are triangle numbers) and every staircase = blue `C.blue` #3c83f6.
- every finished **sum** (n², 9, 30, 64, 100, 3025, 10000, 2500, 7500, 2870, 1540, 1330, 2025, 1000) = pink `SUM = '#e0458b'`
  (define it in this video's files; not in `theme.ts`). Nothing else is pink.
- **2n + 1** and the spot totals `9` in the squares proof = primary green `C.primary` #0cc281 (green means "every spot is the same").
- L-shaped layers (odd proof, cube proof, Ex1 band): alternating figure tints, each layer with its own 3 px outline:
  layer 1, 3 = amber `C.amber` #f59f0a (fill `rgba(245,159,10,0.22)`), layer 2, 4 = teal `TEAL = '#14b8a6'` (fill `rgba(20,184,166,0.22)`).
  The two copies in the squares proof reuse the same two tints (copy A amber, copy B teal); the original triangle is neutral
  (#e8edf5 fill, slate #64748b outline). These tints are figure fills only, never a variable colour.
- Neutral blocks #e8edf5 with 2 px slate outline. Traps red `C.red` #ef4343 (wrong rows struck), correct answers success green.
- The four formula cards (KaTeX, ≥ 72 px when introduced, built term by term):
  1. `1 + 2 + \cdots + {\color{#7b61ff}n} = \dfrac{{\color{#7b61ff}n}({\color{#7b61ff}n}+1)}{2} = {\color{#3c83f6}T_n}`
  2. `1 + 3 + 5 + \cdots + (2{\color{#7b61ff}n} - 1) = {\color{#e0458b}{\color{#7b61ff}n}^2}` (n violet, the ² sum pink: simplest is `{\color{#7b61ff}n}^2` with a pink underline/box)
  3. `1^2 + 2^2 + \cdots + {\color{#7b61ff}n}^2 = \dfrac{{\color{#7b61ff}n}({\color{#7b61ff}n}+1)(2{\color{#7b61ff}n}+1)}{6}`
  4. `1^3 + 2^3 + \cdots + {\color{#7b61ff}n}^3 = {\color{#3c83f6}T_n}^{\,2}`
  Card labels (≥ 44 px): "odd numbers", "squares", "cubes", "triangle number".

## intro (no fade-in)
- Frame 0: row `1^3 + 2^3 + 3^3 + \cdots + 10^3 = \;?` (96 px) at y ≈ 300, and below it ten small isometric cubes in a row
  (x 200 … 1720, y 480 … 800), sizes growing 1 → 10 (side 12 px × k, bottoms aligned at y 800), no numbers. L1 on "a LOT of
  adding" the cubes pulse left to right.
- L2 a stopwatch chip `10 s` beside the `?` on "ten seconds"; title card "Sum Formulas" (≥ 96 px) top left on "I'm Vantee".
  Do NOT show 3025 or 55 here (they land at proof-cubes L7).

## says (formula cards, one big at a time; earlier cards dock as compact rows at the top, ≥ 48 px)
- L1 card 1 builds. L2 Figure R appears to its right: staircase 1–4 (blue, 50 px blocks, columns x 1300 + 50c, baseline
  y 760, heights 1..4) and a slate copy that flips 180° and slides on top (≈ 30 frames) into a 4 × 5 rectangle
  (x 1300 … 1500, y 510 … 760). Label under card 1: blue `T_n` "triangle number". No other numbers.
- L3 card 2 builds (`2n − 1` labelled "nth odd number"). L4 card 3 builds term by term with the spoken order n, n + 1,
  2n + 1, ÷ 6. L5 card 4 builds; its `T_n` glows blue and points back at card 1.

## formula
- L1 all four cards in a 2 × 2 grid (≥ 60 px), pill "start at 1 · n = how many terms" over them; the `1`s at the start of each
  card flash.
- L2 card 2 enlarges; row `n = 3:\; 1 + 3 + 5 = 9 = 3^2` ✓ (violet 3, pink 9). Hold 0.5 s.

## Figure O: odd numbers as L-shapes (proof-odd, summary, short `proof`) — key visual 1
Unit blocks 100 px. Cell (i, j), 0-based, i = column from the left, j = row from the bottom, occupies
x 300 + 100i … 400 + 100i, y 720 − 100j … 820 − 100j (bottom-left corner of the square fixed at (300, 820)).
Layer k (the kth L) = the cells with max(i, j) = k − 1: column k − 1 rows 0 … k − 1, plus row k − 1 columns 0 … k − 2
(2k − 1 cells). Tints: k = 1, 3 amber; k = 2, 4 teal. Full 4 × 4 square = x 300 … 700, y 420 … 820. Right panel rows at x ≥ 900.
- L1 one amber block (cell 0,0). Row `1`.
- L2 the L of 3 (teal) drops in block by block (≈ 8 frames each), row `1 + 3 = 4`, side braces `2 × 2`; then the L of 5
  (amber) → `1 + 3 + 5 = 9`, `3 × 3`; then the L of 7 (teal) → `1 + 3 + 5 + 7 = 16`, `4 × 4`. Each sum lands on its
  spoken word; the braces always show the current square.
- L3 the L of 7 splits visually (same blocks, thin gaps open 6 px): column part (i = 3, j 0..2) label `3`, row part
  (j = 3, i 0..2) label `3`, corner (3, 3) label `1`; row `3 + 3 + 1 = 7`.
- L4 rows `(n-1) + (n-1) + 1 = 2n - 1` (violet n), then card 2 `1 + 3 + \cdots + (2n-1) = n^2` glows; brace `n × n`. Hold 0.5 s.

## Figure Q: three number triangles (proof-squares) — key visual 2, build it exactly
Spots on an equilateral lattice (so a 120° turn maps spots onto spots). For a triangle with apex at (cx, top):
spot (r, c), r = 1..4 rows from the top, c = 1..r, sits at x = cx + (c − (r + 1)/2)·110, y = top + (r − 1)·95.26
(95.26 = 110·√3/2). Spot = circle r 42 px, number 52 px. Centroid = (cx, top + 190.5).
Values (verify.py checks them): original `orig(r,c) = r`; copy A `A(r,c) = 5 − c`; copy B `B(r,c) = 4 − r + c`:
```
orig:  1        A:  4          B:  4
      2 2          4 3            3 4
     3 3 3        4 3 2          2 3 4
    4 4 4 4      4 3 2 1        1 2 3 4
```
- L1 the original triangle at cx 400, top 300 (neutral spots), filled row by row as spoken (1; 2 2; 3 3 3; 4 4 4 4).
- L2 row brackets on the right of each row: `2 + 2 = 2^2`, `3 + 3 + 3 = 3^2`; right panel row `1 + 4 + 9 + 16` (no total yet).
- L3 two copies slide out to cx 960 and cx 1520 (same top), then turn ABOUT THEIR OWN CENTROID (≈ 35 frames each, one after
  the other): copy A (amber spots) 120° clockwise, copy B (teal spots) 120° counter-clockwise. Rotate the spot POSITIONS;
  every digit stays upright. After the turn, each copy shows exactly the A / B table above (the 4s run down A's left side
  and down B's right side).
- L4 the three triangles merge into one big triangle at cx 760, top 260, spacing 150 px (row step 129.9; bottom row
  y ≈ 650), spot radius 66; each spot holds its three numbers in a small triangle formation (ink top, amber lower-left,
  teal lower-right, 48 px). Top spot highlighted; right panel row `1 + 4 + 4 = 9` (green 9).
- L5 a highlight ring hops top → (2,1) → (3,2) → (4,2) (≈ 15 frames each); on each hop the three numbers show tiny chips
  `+1`, `−1`, `0` (which number gets which follows the tables; e.g. top → (2,1): orig 1→2 `+1`, A 4→4 `0`, B 4→3 `−1`).
  Then every spot's three numbers collapse into one green `9` (left to right, row by row, ≈ 4 frames apart).
- L6 rows `9 = 2n + 1` (n = 4 violet, 2n + 1 green), blue `10 \text{ spots} = T_4`, `10 \times 9 = 90`.
- L7 rows `90 \div 3 = 30` and `1 + 4 + 9 + 16 = 30` ✓ (pink 30).
- L8 rows `3\,(1^2 + \cdots + n^2) = (2n+1)\cdot\dfrac{n(n+1)}{2}`, then boxed card 3 `1^2 + \cdots + n^2 = \dfrac{n(n+1)(2n+1)}{6}`.
  Hold 0.5 s.

## Figure C: the square of side 10 peeled into L-layers (proof-cubes, ex3-solve L6, traps L4, Thumb) — key visual 3
Maths coords (u, v), v up, unit 50 px; screen x = 300 + 50u, y = 820 − 50v. Square u, v ∈ [0, 10] (x 300 … 800, y 320 … 820),
faint unit grid. Layer boundaries at the triangle numbers 0, 1, 3, 6, 10. Layer k (k = 1..4):
right arm u ∈ [T_{k−1}, T_k], v ∈ [0, T_k] (k wide, T_k tall); top arm u ∈ [0, T_{k−1}], v ∈ [T_{k−1}, T_k] (T_{k−1} long, k tall).
Layer 4: right arm u 6..10, v 0..10 (4 × 10 = 40); top arm u 0..6, v 6..10 (6 × 4 = 24). Tints k = 1, 3 amber; 2, 4 teal.
- L1 square outline draws; bottom brace `1 + 2 + 3 + 4 = 10` (blue 10).
- L2 the layers fill in order 1 → 4 (≈ 20 frames each), width braces along the bottom edge `1`, `2`, `3`, `4` (one per layer,
  under its right arm).
- L3 layer 4 lifts out 20 px (shadow); right arm label `4 \times 10 = 40`, top arm label `4 \times 6 = 24` (each label inside its arm).
- L4 right panel (x 1050 … 1500): staircase up to 4 (blue, 60 px blocks, columns x 1100 + 60c, baseline y 800, heights 1..4),
  label `10 = 1 + 2 + 3 + 4`; a slate staircase up to 3 hangs from y 560 in columns 0..2 (heights 3, 2, 1), label `6 = 1 + 2 + 3`;
  they snap into a 4 × 4 square (x 1100 … 1340, y 560 … 800), row `10 + 6 = 16 = 4^2`.
- L5 the staircases fade; a COPY of layer 4's two arms moves to the right panel (rigid moves, no overlap): the right arm turns
  90° to lie flat (10 long × 4 tall) and the top arm (6 long × 4 tall) slides in beside it, making one strip 4 tall × 16 long at
  x 1000 … 1800, y 600 … 800 (50 px units), braces `4` and `10 + 6 = 16`. The layer in the square stays in place. Rows
  `4 \times 16 = 4 \times 4^2 = 64 = 4^3` (pink 64); then labels `3^3 = 27`, `2^3 = 8`, `1^3 = 1` appear inside layers
  3, 2, 1 as spoken (≥ 48 px; layer 1 is one 50 px cell, so put its label just outside with a leader line).
- L6 row `1 + 8 + 27 + 64 = 10^2 = 100` (pink); the whole square glows once.
- L7 back to the intro row: `1^3 + 2^3 + \cdots + 10^3 = T_{10}^{\,2} = 55^2 = 3025` (blue 55, pink 3025) — strong motion beat
  (the `?` from the intro flips to 3025), chime at line END. This is the first time 55 or 3025 appears.
- L8 tie-back card "Blocks, counted two ways." with Figure O (4 × 4) and Figure C small side by side. Hold 1.5 s.

## Example 1 (ex1, ex1-solve): the band (bank c4-028; no choices on screen)
Question card at top: "What is the sum of all odd numbers from 101 to 199?" Figure E1: big square x 300 … 800, y 320 … 820
(side "100", 5 px per unit, no cells), inner square from the same bottom-left corner x 300 … 550, y 570 … 820 (side "50").
- ex1 L1 card only, the big square outline faint (no labels).
- ex1-solve L1 chips `n^2` and "starts at 1". L2 rows `2n - 1 = 199`, `n = 100` (violet). L3 the big square fills pale amber, side
  braces `100`, row `1 + 3 + \cdots + 199 = 100^2 = 10000`. L4 the inner square turns grey with braces `50`, rows `2n - 1 = 99 \Rightarrow n = 50`,
  `1 + 3 + \cdots + 99 = 50^2 = 2500`; the grey square fades out, leaving the amber L-shaped band. L5 row `10000 - 2500 = 7500`
  (pink), band glows — reveal, chime at END. Do NOT show 7500 before L5.

## Example 2 (ex2, try2, ex2-solve): odd squares (bank c4-044, = c4-034)
Question card: `1^2 + 3^2 + 5^2 + \cdots + 19^2 = \;?` "(the squares of the odd numbers from 1 to 19)". Choices A–E
`385, 969, 1330, 1771, 2870` in one row (A–C appear on L2, D–E on L3). try2: `<Countdown seconds={5}>`, question visible.
Figure E2: twenty tiles `1^2, 2^2, …, 20^2` in two rows of ten (x 200 … 1720, y 420 and 520, 52 px), odd ones ink.
- ex2-solve L1 the even tiles turn amber, pill "all − evens". L2 row `1^2 + \cdots + 20^2 = \dfrac{20 \cdot 21 \cdot 41}{6} = 2870` (pink).
- L3 row `4^2 = 4 \times 2^2` (and small `(2k)^2 = 4k^2`), the amber tiles relabel one by one `4·1², 4·2², …, 4·10²`.
- L4 row `2^2 + 4^2 + \cdots + 20^2 = 4\,(1^2 + \cdots + 10^2)`. L5 rows `\dfrac{10 \cdot 11 \cdot 21}{6} = 385`, `4 \times 385 = 1540`.
- L6 row `2870 - 1540 = 1330` (pink), chip C green — reveal, chime at END. Do NOT highlight 1330 before L6 (it may sit neutral in the row).
- L7 chip 2870 grey + tag "kept the evens"; chip 385 grey + tag `1^2 + \cdots + 10^2`.
- L8 chip 969 grey + tag `1330 - 19^2` "stopped at 17²"; chip 1771 grey + tag `1330 + 21^2` "went to 21²".

## Example 3 (ex3, try3, ex3-solve): rows of odds (own, after Nicomachus)
Question card y 80 … 190 ("Odd numbers in rows: 1 | 3, 5 | 7, 9, 11 | … Row k has k numbers. Sum of row 10?"), choices row
y ≈ 230 `100, 1000, 1331, 2025, 3025` (A–E, all on L3). Pyramid centred x 700: rows at y 300, 370, 440, 510:
`1` / `3 5` / `7 9 11` / `13 15 17 19` (56 px, 90 px apart), `⋮` at y 580, then row 10 as ten "?" boxes (70 px, gap 10,
x 300 … 1090, y 650). Violet row numbers `1`, `2`, `3`, `4`, `10` at x 180. Right panel rows x ≥ 1200, y 300 … 800.
- ex3 L1 rows 1–3 appear as spoken (row 4 silently after). L2 row-10 boxes + "?". L3 choice chips.
- ex3-solve L1 rows `1 + 2 + \cdots + 10 = T_{10} = 55` (violet terms, blue 55). L2 a bracket over every row "first 55 odd
  numbers", row `55^2 = 3025`. L3 bracket rows 1–9 grey, `T_9 = 45`, `45^2 = 2025`. L4 row `3025 - 2025 = 1000` (pink),
  the row-10 boxes merge into one pink `1000`, chip B green — the payoff, strongest motion beat, chime at END.
  Do NOT show 1000 highlighted before L4.
- L5 rows `1000 = 10^3`, `3 + 5 = 8 = 2^3` (row 2 glows). L6 row `\text{row } k = T_k^{\,2} - T_{k-1}^{\,2} = k^3` and a mini
  Figure C with one layer glowing.
- L7 chip 100 grey + tag `10^2` "row 10 doesn't start at 1". L8 chips 2025 / 3025 grey + tags "rows 1–9" / "rows 1–10".
- L9 chip 1331 grey + tag `11^3` "row 11".

## Traps, summary
- **traps** L1 card "Trap 1: n counts the terms". L2 red row `1 + 3 + \cdots + 19 = 19^2` struck ✗, then `2n - 1 = 19 \Rightarrow n = 10`
  and `= 10^2 = 100` ✓. L3 card "Trap 2: sum of squares ≠ square of sum", row `(1 + 2 + 3 + 4)^2 = 100`. L4 rows
  `1^2 + 2^2 + 3^2 + 4^2 = 30` and `1^3 + 2^3 + 3^3 + 4^3 = 100` (pink), mini Figure C (layers 1–4) beside it; red
  `1^2 + \cdots + 4^2 \ne (1 + \cdots + 4)^2`.
- **summary** (the screenshot frame): the four cards in a 2 × 2 grid (≥ 64 px), each with a tiny picture: card 1 Figure R,
  card 2 Figure O, card 3 a green-9 triangle, card 4 Figure C; pill "start at 1 · n = number of terms". L3 three mini
  reminders "101 to 199: 100² − 50²", "Odd squares: all − evens", "Row 10: 55² − 45²".
  Last line = `<SignOff start={at(scene, 3, 0.6)} text="Keep counting!" />` (`at` is 0-based: line 4).

## Answer-leak rules (summary)
Never before their line: 55 / 3025 (proof-cubes L7), 10000 / 2500 / 7500 (ex1-solve L3–L5), 2870 / 385 / 1540 as results and 1330
highlighted (ex2-solve L2–L6; they may sit neutral in the choice row), 55 / 2025 / 1000 highlighted (ex3-solve L1–L4).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Cubes Make` / `a Square?` (96 px; check the 560 px column), figure: Figure C big
with the four tinted layers labelled `1³`, `2³`, `3³`, `4³` (the layer-1 label outside with a leader), plus the bottom brace
`1 + 2 + 3 + 4`. No 100, 3025 or any example answer (7500, 1330, 1000).

## Meta
`videos/2026-11-12-sum-formulas/meta.json` is written; add the chapter list from `tts.py` after the description's third line
(before the MAA footer). Poster from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-sum-formulas <sec>`.

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Style "warm and upbeat, speaking at a brisk, energetic pace, no laughing", `line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true
(copy the header of `2026-11-11-mean-sum/short/narration.json`). Suggested lines (builder may tighten, numbers fixed):
- **hook** (~3 s): "AMC ten formula! Why do odd numbers always add up to a perfect square?" Frame 0: row `1 + 3 + 5 + 7 + 9 = ?`
  (96 px) at y ≈ 385 and Figure O's first amber block (120 px blocks; the 5 × 5 square will span x 240 … 840, bottom at y ≈ 1300)
  in place. No fade-in.
- **proof** (15–18 s), Figure O re-laid out big, one L every 2–3 s (`SFX.click` per L): "Start with one block. Wrap three around
  it: two by two." / "Five more: three by three. Seven: four by four. Nine: five by five!" / "Each L is a row, a column and a
  corner: the next odd number." (L of 9 splits `4 + 4 + 1`) / "So one plus three plus five plus seven plus nine is five squared:
  twenty-five!" (pink 25 pops, zoom 1.3 and back).
- **use** (~8 s): Example 1 only: "Odd numbers from one hundred one to one hundred ninety-nine? One hundred squared, minus fifty
  squared: seven thousand five hundred!" Figure E1 band, rows `100^2 - 50^2`, answer chip `7500` pops on "seven thousand five
  hundred" (riser 31 frames before, chime at line end).
- **reveal** (~5 s): "Save this for the AMC 10! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0 (row + first block, same place) for a clean loop.
Every number in the short is from the long video or checked in verify.py (1, 3, 5, 7, 9, 25, 4 + 4 + 1, 101, 199, 100, 50, 7500).
Nothing from Example 2 or 3.
