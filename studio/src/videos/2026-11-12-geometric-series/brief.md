# Build brief: 2026-11-12-geometric-series

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-geometric-series"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (83 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene. All maths ≥ 48 px; the main formula cards ≥ 72 px (≥ 96 px in `formula` L1).

## Colours (one per quantity, whole video, figures AND KaTeX)
- first term **a** = violet `C.violet` #7b61ff (also every "first term" value: 2, 3, 1/2, 16, 3/10 when it plays the role of a).
- ratio **r** = amber `C.amber` #f59f0a (3, 2, 1/2, 1/9, 1/10 when they play r). Exponent of r keeps r's colour only on r itself.
- number of terms **n** = blue `C.blue` #3c83f6 (also "ten terms", "nine hops" counts).
- the **sum** (the word "sum", Sₙ, S∞, and each final total) = primary green `C.primary` #0cc281.
- block ratio **q** (Example 3, q = r¹⁰) = deep orange #ea580c (a relative of r, NOT plain amber; define it as a local token).
- Example 2's square side **s** = ink, shown in a dark slate box label; squares filled pale green (they are the sum's pieces).
- Traps red `C.error` #ef4343; correct answers success green.
- KaTeX templates:
  - nth term `a_n = {\color{#7b61ff}a}\,{\color{#f59f0a}r}^{{\color{#3c83f6}n}-1}`
  - sum `{\color{#0cc281}S_n} = {\color{#7b61ff}a}\cdot\dfrac{{\color{#f59f0a}r}^{\color{#3c83f6}n} - 1}{{\color{#f59f0a}r} - 1}`
  - forever `{\color{#0cc281}S_\infty} = \dfrac{{\color{#7b61ff}a}}{1 - {\color{#f59f0a}r}}` with condition pill `-1 < r < 1`.
- The narration never says "S n"; Sₙ / S∞ are on screen only.

## Figure Q: the halving square (intro, proof2, traps none, summary, Thumb, short frame 0)
Unit square, maths coords y up, (0,0)–(1,1), drawn 600 px (600 px/unit), left-centre (top-left of the square at screen ≈ (180, 170)).
Pieces (exact, from verify.py; odd piece = left half of what is left, even piece = top half of what is left):
- P1 (0,0)–(1/2,1) · P2 (1/2,1/2)–(1,1) · P3 (1/2,0)–(3/4,1/2) · P4 (3/4,1/4)–(1,1/2) ·
  P5 (3/4,0)–(7/8,1/4) · P6 (7/8,1/8)–(1,1/4) · P7 (7/8,0)–(15/16,1/8) · P8 (15/16,1/16)–(1,1/8) … keep generating to ~P12.
- The unshaded gap is ALWAYS the bottom-right rectangle touching (1,0). It equals the last piece's size (proof2 L3).
- Each piece is its own outline + a green tint that alternates two shades (`primary` 0.55 / 0.30 alpha) so neighbours stay
  distinct; the square outline is 4 px ink. Labels (≥ 48 px) inside P1 `½`, P2 `¼`, P3 `⅛` only (render as `\tfrac12` etc. with
  KaTeX at 56 px); smaller pieces carry no labels.
- **intro** L1 (frame 0: empty square already on screen): P1 fills on "half a square", P2 on "half of what's left", P3 on
  "half again", then P4…P12 accelerate (each ~8 frames) during "forever". L2 a green outline glow runs round the WHOLE
  square on "EXACTLY one square", chip `= 1` (green) beside it; then title card "Geometric Series" (≥ 96 px) right side.
- No sum formula on screen in the intro.

## Figure R: the rows (says, formula, proof1, traps L5–L6) — the proof, build it exactly
Number cells: rounded boxes 180 × 110 px, numbers 64 px, "+" signs (48 px, muted) in the 40 px gap between cells.
Column k (0-based) has its left edge at x = 160 + 220·k (so column 4 ends at x = 1220). Row 1 at y = 300, Row 2 at y = 470,
result rows below y = 620 (right of the cells or under them; nothing below y = 860).
- **says** L2 Row 1 builds cell by cell: `2`, `6`, `18`, `54` (columns 0–3) as spoken. Between neighbours, an amber hop arc
  `×3` appears above the cells (three arcs). L3 cell `2` outlined violet with tag `a = 2`; arcs glow amber, tag `r = 3`.
  L4 a hop counter: the three arcs light one after another (`1, 2, 3 hops`, blue count), row `54 = 2 \cdot 3^3`
  (2 violet, 3 amber, exponent 3 blue). L5 small labels under the cells: `a`, `ar`, `ar^2`, `ar^3` (column 0 = `a`, "0 hops"),
  then the card `a_n = a\,r^{n-1}` (≥ 72 px) top right.
- **formula** L1 the sum card built term by term at ≥ 96 px, centred above the row: `S_n = a \cdot \dfrac{r^n - 1}{r - 1}`.
  L2 row `S_4 = 2 \cdot \dfrac{3^4 - 1}{3 - 1}`. L3 rows `3^4 = 81`, `81 - 1 = 80`, `= 2 \cdot \dfrac{80}{2} = 80`. L4 under Row 1, a green
  brace with `2 + 6 + 18 + 54 = 80` ✓. L5 pill `r \ne 1` (red outline) + small note `r = 1:\ S_n = n \cdot a`.
- **proof1** (Row 1 = the four cells 2, 6, 18, 54 at columns 0–3, labelled on the left `S` in green):
  - L1 Row 1 alone, green brace `S` above it.
  - L2 a copy of Row 1 drops to Row 2 (y 470), then each cell's number morphs ×3 in turn: 2→6, 6→18, 18→54, 54→162
    (`×3` amber tag flashes on each). Row 2 left label `3S`. Row 2 still at columns 0–3 at the end of L2.
  - L3 Row 2 slides RIGHT by one column (220 px, ~35 frames, pure translation): it now sits in columns 1–4.
    Columns 1, 2, 3 pulse in pairs (6 over 6, 18 over 18, 54 over 54) with a soft tint; Row 1 col 0 (`2`) and Row 2 col 4
    (`162`) stay plain. The words "twins" = the three column pairs.
  - L4 a minus sign appears between the rows (left, `3S − S`). Each twin pair strikes out and fades, one pair at a time
    (col 1, col 2, col 3, ~12 frames apart). Left: only `162` (Row 2, col 4) and `2` (Row 1, col 0), both glow.
  - L5 rows on the right/below: `3S - S = 162 - 2`, `2S = 160`, `S = 80` (green). Do NOT show 160 before L5.
  - L6 clear the numbers. Letter rows use 150 px cells, column k left edge x = 160 + 180·k. Row 1 becomes letters in five cells: `a`, `ar`, `ar^2`, `\cdots`, `ar^{n-1}` (cols 0–4; a violet,
    r amber, n blue). Green brace `S`.
  - L7 same two steps as L2–L3: a copy of Row 1 drops to Row 2 at cols 0–4 and each cell gains one more r in turn
    (`a`→`ar`, `ar`→`ar^2`, …, `ar^{n-1}`→`ar^n`; amber `×r` tag flashes), label `rS`; THEN Row 2 slides one column right
    (pure translation, ~35 frames) to cols 1–5 (six columns end at x = 1210).
  - L8 the twins (cols 1–4: `ar`, `ar^2`, `\cdots`, `ar^{n-1}`) strike out pair by pair; row `rS - S = ar^n - a`.
  - L9 row `S\,(r - 1) = a\,(r^n - 1)`, with the pulled-out `S` and `a` highlighted as they move in front of the brackets.
  - L10 row `S = a \cdot \dfrac{r^n - 1}{r - 1}` boxed, big, centred — strong motion beat (shotcraft reveal), soft chime at
    the END of the line. Tie-back pill "row − shifted row". Hold 1.5 s.
- **traps** L5–L6 reuse Row 1 small (2, 6, 18, 54) for the "eighty" check.

## Figure Q again: adding forever (proof2)
Figure Q on the left (the same 600 px square, first 4 pieces visible at L1), rows on the right (x ≥ 900).
- L1 P1–P4 light in turn with their values: chips `\tfrac12`, `\tfrac14`, `\tfrac18`, `\tfrac1{16}` in a row
  `\tfrac12 + \tfrac14 + \tfrac18 + \tfrac1{16} + \cdots` (top right).
- L2 tags `a = \tfrac12` (violet) on P1, `r = \tfrac12` (amber) on the hop from P1 to P2.
- L3 rows: `S_n = \tfrac12 \cdot \dfrac{(\frac12)^n - 1}{\frac12 - 1}`, then `= 1 - \left(\tfrac12\right)^n`. The gap (bottom-right
  rectangle) gets a dashed red outline and the label `gap = (\tfrac12)^n`, and the last piece flashes the same size.
- L4 pieces keep filling to P10; the gap label reads `\tfrac1{1024}` (at n = 10, `2^{10} = 1024`), and a zoom-in inset
  (circle magnifier on the bottom-right corner) shows the gap keep halving.
- L5 row `-1 < r < 1 \;\Rightarrow\; r^n \to 0` with a tiny bar sequence beside it (bars ½, ¼, ⅛, … shrinking, NO numbers).
- L6 rows, timed to the clauses: `S_\infty = a \cdot \dfrac{0 - 1}{r - 1}` ("becomes negative one") → `= \dfrac{-a}{r - 1}`
  ("negative a, over r minus one") → `= \dfrac{a}{1 - r}` ("flip both"; boxed, green S∞). Show the minus moving from the top to
  flip the bottom (r − 1 → 1 − r).
- L7 rows `\dfrac{\frac12}{1 - \frac12} = \dfrac{\frac12}{\frac12} = 1` ✓, and Figure Q glows whole (same glow as intro L2).
- L8 pill `-1 < r < 1` (amber outline) next to the boxed S∞; small red side-note `r = 2:\ 1, 2, 4, 8, \ldots` with an
  up-arrow (no sum). Hold 1.5 s.

## Example 1: count the hops (ex1, ex1-solve)
A row of cells like Figure R (150 px cells): `3`, `6`, `12`, `24`, `\cdots`, `1536` (the last cell sits apart, after the dots),
amber `×2` hop arcs between the first four.
- ex1 L1 cells 3, 6, 12, 24 appear, arcs `×2`. L2 the `1536` cell; two question chips: `n = ?` (blue) and `S = ?` (green).
  No choices.
- ex1-solve L1 tags `a = 3` (violet), `r = 2` (amber), `n = ?` pulses. L2 row `\dfrac{1536}{3} = 512`.
  L3 row `512 = 2^9`; a blue chip `9 hops` over the dots, then `n = 10` (blue) replaces `n = ?` — first answer reveal, chime
  at END of line. Do NOT show 10 or 9 before L3.
- L4 row `S_{10} = 3 \cdot \dfrac{2^{10} - 1}{2 - 1}`. L5 rows `2^{10} = 1024`, `1024 - 1 = 1023`, `\dfrac{1023}{1} = 1023`.
- L6 row `3 \times 1023 = 3069`; `S = ?` becomes `S = 3069` (green) — answer reveal, chime at END of line. Do NOT show 3069 before L6.

## Figure T: squares in the triangle (ex2, try2, ex2-solve, Thumb B-roll none)
Maths coords, y up: right angle O = (0,0), top T = (0,6), right end E = (12,0); hypotenuse T→E (y = 6 − x/2).
Scale 64 px/unit → 768 × 384 px; O at screen (140, 780) so T is at y = 396 and E at x = 908. Rows on the right (x ≥ 980).
Squares (exact, verify.py), each sharing the left leg, its top-right corner ON the hypotenuse:
- Q1 (0,0)–(4,4) · Q2 (0,4)–(4/3,16/3) · Q3 (0,16/3)–(4/9,52/9) · Q4 side 4/27, Q5 side 4/81, each stacked on the one below (stop drawing at Q6).
- Each square pale green fill, its own 2 px outline. Labels: `6` on the left leg (vertical), `12` on the bottom leg, right-angle
  mark at O. The small triangle above Q1 is (0,4) (4,4) (0,6). The triangle to the RIGHT of Q1, (4,0)–(12,0)–(4,4), stays
  empty (no squares there) — exactly as the bank figure.
- **ex2** L1 triangle draws, leg labels 6, 12. L2 Q1 grows into the corner, then Q2, Q3, … (each ~15 frames, faster
  further up) on "and so on forever". L3 choice chips 16, 18, 24, 36, 48 (A–E) along the bottom right.
- **ex2-solve**:
  - L1 Q1 alone highlighted, its side labelled `s` (bottom edge and left edge). A slope tag on the hypotenuse: a small step
    triangle "2 across, 1 down" drawn on the hypotenuse near T.
  - L2 a dashed vertical from (s, 0) up to the hypotenuse, label `6 - \tfrac s2` beside it; the corner (4,4) gets a dot;
    row `6 - \tfrac s2 = s`. (No 4 on screen yet.)
  - L3 rows `s + \tfrac s2 = 6`, `\tfrac32 s = 6`, `s = 4`, `\text{area} = 16` (16 violet: it is a). Q1 label `16`.
  - L4 the small triangle above Q1 tints violet-soft with leg labels `2` (vertical, 6 − 4) and `4` (top of Q1); rows
    `\tfrac26 = \tfrac13`, `\tfrac4{12} = \tfrac13`.
  - L5 a ghost copy of the big triangle shrinks (×1/3, ~30 frames) onto the small one; Q2 highlights, side tag `\tfrac43`.
  - L6 row `\tfrac13 \times \tfrac13 = \tfrac19` (1/9 amber). Q2 label `\tfrac{16}9`.
  - L7 tags `a = 16`, `r = \tfrac19`; row `S_\infty = \dfrac{16}{1 - \frac19}`.
  - L8 rows `= \dfrac{16}{\frac89}`, `= 16 \times \dfrac98 = 18` — answer reveal, chip 18 green, strong pop, chime at END of the
    line. Do NOT show 18 before L8.
  - L9 the whole triangle tints faint grey with `\tfrac12 \cdot 6 \cdot 12 = 36`, then a pill `18 = \tfrac12 \times 36`.
  - L10 chip 16 grey + tag "first square only"; chip 36 grey + tag "whole triangle".
  - L11 chip 24 grey + red row `\dfrac{16}{1 - \frac13} = 24` ("side ratio, not area ratio").
  - L12 chip 48 grey + red row `\dfrac{16}{1 - \frac23} = 48 > 36` (tag `\tfrac46` from square side 4 over leg 6).

## Figure B: blocks of ten (ex3, try3, ex3-solve, traps none)
Forty small term cells (36 × 36 px, 6 px gap) in FOUR rows of ten, one row per block, left area x 140…560, rows at y 300, 390,
480, 570 (row = block 1…4). Each row has a bracket on its right and a block-sum label (x ≈ 600). A fifth faint dashed row at
y 660 appears only for the 310 wrong choice.
- **ex3** L1 row 1 lights; label `10` (green), heading `S_{10} = 10`. L2 rows 1–3 bracket together: `S_{30} = 70`;
  row 4 outlined with "?" and `S_{40} = ?`. L3 choice chips −200, 80, 150, 230, 310 (A–E), right side.
- **ex3-solve**:
  - L1 the 40 cells split visibly into the 4 rows (they already are; flash the row gaps), labels: row 1 `10`, rows 2–4 `?`.
  - L2 one cell in row 1 (cell 3) and the cell under it in row 2 (cell 13) link with an orange arc `\times r^{10}` (ten hops);
    repeat for one more pair. Row 2 label becomes `r^{10} \times 10`.
  - L3 row `q = r^{10}` (orange). Labels become `10`, `10q`, `10q^2`, `10q^3`; orange `×q` arcs between the labels.
  - L4 rows `10 + 10q + 10q^2 = 70`, `1 + q + q^2 = 7`.
  - L5 rows `q^2 + q - 6 = 0`, `(q + 3)(q - 2) = 0`.
  - L6 two chips `q = 2` and `q = -3`; the `-3` chip gets red ✗ with tag `r^{10} \ge 0` ("even power").
  - L7 labels become `10`, `20`, `40`, `80` (each label morphs from its q form); row `70 + 80 = 150` — answer reveal,
    chip 150 green, strong pop, chime at END of the line. Do NOT show 80, 150 (or 20, 40) before L7.
  - L8 chip −200 grey + row `10(1 - 3 + 9 - 27) = -200` and a small note `1 - 3 + 9 = 7` ✓ "but q ≥ 0".
  - L9 chip 80 grey + tag "block 4 only"; the dashed 5th row with label `160` appears, chip 310 grey + row `150 + 160 = 310`.
  - L10 chip 230 grey + red row `70 + 10q^4 = 70 + 160 = 230` (tag "one hop too many").

## Traps, tips, summary
- **traps** L1 red card: row `3, 6, 12, \ldots`, red `a_{10} = 3 \cdot 2^{10}\ ?` L2 the 2¹⁰ strikes, `a_{10} = 3 \cdot 2^9 = 1536`
  ✓ (blue `9 hops`). L3 row `1 + 2 + 4 + \cdots` and red `\dfrac{1}{1 - 2}`; L4 `= -1` ✗ (red stamp "nonsense"), bars 1, 2, 4
  growing, pill `-1 < r < 1\ ?` with r = 2 crossed. L5 two forms side by side, both green ✓:
  `a \cdot \dfrac{r^n - 1}{r - 1}` and `a \cdot \dfrac{1 - r^n}{1 - r}` (flip arrows on top and bottom). L6 red mixed form
  `2 \cdot \dfrac{3^4 - 1}{1 - 3} = -80` ✗ next to Row 1 (2, 6, 18, 54 = 80); pill "flip both, or neither".
- **tips** L1 `0.333\ldots` big; L2 row `\tfrac{3}{10} + \tfrac{3}{100} + \tfrac{3}{1000} + \cdots` (a violet, r = 1/10 amber),
  rows `\dfrac{\frac{3}{10}}{1 - \frac{1}{10}} = \dfrac{\frac{3}{10}}{\frac{9}{10}} = \dfrac13`. L3 card
  `S = \dfrac{\text{last}\times r - \text{first}}{r - 1}`. L4 row `\dfrac{1536 \times 2 - 3}{2 - 1} = 3069` ✓ (green).
- **summary** (the screenshot frame, clean): small Figure Q (fully shaded, `= 1`) left; right: `a_n = a\,r^{n-1}`,
  `S_n = a \cdot \dfrac{r^n - 1}{r - 1}` (big), `S_\infty = \dfrac{a}{1 - r}` with pill `-1 < r < 1`, memory hook
  "multiply · slide · subtract". L4 three mini reminders: "3 … 1536: count the hops", "Squares: area ratio 1/9",
  "Blocks of ten: ratio q". Last line: `<SignOff start={at(scene, 4, 0.6)} text="Keep multiplying your wins!" />`
  (`at` is 0-based: index 4 = line 5; start late so the card is readable first).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `½ + ¼ + ⅛ + …` / `= 1. Why?` (KaTeX `\tfrac12 + \tfrac14 + \tfrac18 + \cdots`
at ≥ 96 px; check it fits the 560 px column, else put the sum on two lines), figure: Figure Q with P1–P8 filled in the two greens
and the gap corner outlined. The S∞ formula may appear small under the figure. Never an example answer (no 18, 150, 3069, 10 terms).

## Meta
Written by the author: `videos/2026-11-12-geometric-series/meta.json`. The builder only adds the chapter list from `tts.py`
in place of `<chapters>` in the description (keep everything else). Poster: from `Thumb`. Render:
`.claude/skills/math-explainer/scripts/render.sh 2026-11-12-geometric-series <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Write it per math-short + the math-formula "Short" section. Scenes (30–40 s):
- **hook** (~3 s) L1 "AMC ten formula! A half, plus a quarter, plus an eighth, forever. Why is it exactly one?" Frame 0:
  Figure Q (empty-ish: P1–P3 filled) centred big (≈ 760 px square) with `\tfrac12 + \tfrac14 + \tfrac18 + \cdots = 1\ ?` above at
  96 px, y ≈ 385. No fade-in.
- **proof** (15–18 s) = proof1 with the numbers, re-laid out big (cells ≈ 170 px, two rows stacked mid-screen):
  L1 Row 1 `2, 6, 18, 54` (`×3` arcs). L2 Row 2 = ×3: `6, 18, 54, 162`, whoosh as it slides one place right (strong motion).
  L3 twins strike out pair by pair (`SFX.click` on each), `162 − 2 = 160 = 2S`, `S = 80`. L4 the letter rows flash and the boxed
  `S_n = a \cdot \dfrac{r^n - 1}{r - 1}` lands, then the square fills to P10 with `r^n \to 0` and `S_\infty = \dfrac{a}{1 - r}`
  (zoom 1.3 on the formula and back).
- **use** (~8 s) = Example 1: `3, 6, 12, …, 1536`; rows `1536 ÷ 3 = 512 = 2^9` → `10 terms`, then `3(2^{10} - 1) = 3069`; answer
  chip `3069` pops on the spoken "three thousand sixty-nine" (riser 31 frames before, chime at line end).
- **reveal** (~5 s) L1 "Save this for the AMC 10! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`. Last frame = frame 0's Figure Q (P1–P3) + the `= 1 ?` card, same place (clean loop).
Every number in the short comes from the long video (2, 6, 18, 54, 162, 160, 80, 1536, 3, 512, 2⁹, 10, 3069, ½, ¼, ⅛, 1),
checked in verify.py. Short meta is already in meta.json.
