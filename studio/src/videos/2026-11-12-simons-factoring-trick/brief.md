# Build brief: 2026-11-12-simons-factoring-trick

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`; sibling `2026-11-11-factoring-identities`
(same area-picture style: reuse its piece/strip helpers where they fit). No `question_id`: `meta.json` has `"contest": "AMC 10"`,
`"formula": "amc10-sfft"` (already written; add the chapter list from `tts.py` to the description, after the 3rd line).
Badge (Explainer `badge` prop): `AMC 10 Core Formula`. `narration.json` (77 lines) and `verify.py` are the contract: don't
change maths or meaning (reword only for TTS, and list every rewording). Line numbers below are 1-based per scene.

## Colours (fixed for the whole video, figure AND KaTeX)
- **x** = blue `C.blue` #3c83f6, **y** = green `C.primary` #0cc281, **a** = violet `C.violet` #7b61ff, **b** = amber `C.amber` #f59f0a.
  KaTeX: `{\color{#3c83f6}x}`, `{\color{#0cc281}y}`, `{\color{#7b61ff}a}`, `{\color{#f59f0a}b}`. Colour every x, y, a, b in every row.
- Area pieces (Figure P): xy = pale grey `#eef0f6` with 3 px ink outline; ax strip = violet tint `C.violetSoft` + violet outline;
  by strip = amber tint `rgba(245,159,10,0.16)` + amber outline; the **ab corner** = diagonal hatch of violet and amber stripes
  (SVG `<pattern>`, 45°, 14 px stripes, 0.35 opacity) + 3 px ink outline. While missing, the corner is a DASHED ink outline, no fill.
- The completed big rectangle (x + b) × (y + a) = 4 px ink outline + soft glow.
- In the examples, numbers are ink. When a number plays the role of a or b, a small violet "a" / amber "b" tag sits above it
  (as in factoring-identities). Wrong moves red `C.red`; correct answers success green `C.green`.
- The formula card (says, summary, Thumb, short): `{\color{#3c83f6}x}{\color{#0cc281}y} + {\color{#7b61ff}a}{\color{#3c83f6}x} + {\color{#f59f0a}b}{\color{#0cc281}y} + {\color{#7b61ff}a}{\color{#f59f0a}b} = ({\color{#3c83f6}x} + {\color{#f59f0a}b})({\color{#0cc281}y} + {\color{#7b61ff}a})` at ≥ 80 px, one row (check it ends before x ≈ 1880; else 72 px).

## Figure P: the rectangle missing a corner — THE key visual, build it exactly
Maths coords (units, y up), unit = 110 px: **x = 5, y = 3, a = 2, b = 1.5** (all different, checked in verify.py; never write
these numbers on the figure, only letters). Origin (0,0) at screen (170, 800), so screen X = 170 + 110·u, screen Y = 800 − 110·v.
- xy rect R0 = (0,0)–(5,3) → screen x 170–720, y 470–800. Label `xy` centred (≥ 64 px).
- ax strip R1 = (0,3)–(5,5) [x wide, a tall] → screen x 170–720, y 250–470. Label `ax`.
- by strip R2 = (5,0)–(6.5,3) [b wide, y tall] → screen x 720–885, y 470–800. Label `by`.
- ab corner R3 = (5,3)–(6.5,5) [b wide, a tall] → screen x 720–885, y 250–470. Label `ab`.
- Edge labels (≥ 56 px, coloured), each with tick marks at the split: bottom edge `x` under 0–5 and `b` under 5–6.5
  (y ≈ 850); left edge `y` beside 0–3 and `a` beside 3–5 (x ≈ 120). The figure ends at x ≈ 900: the right panel (rows) starts at x ≈ 980.

## Scenes
**intro** (frame 0, no fade): centre-top big rows (≥ 110 px) `2 \times 2 = 4` and `2 + 2 = 4`, joined by a green `=` badge;
under them a 2×2 grid of unit blocks (4 blocks, 80 px). L1 end: a third row `? \times ? = ? + ?` with three quick red-✗ tries
fading in small beside it: `3 \times 3 = 9,\ 3 + 3 = 6` ✗, `1 \times 5 = 5,\ 1 + 5 = 6` ✗, `2 \times 3 = 6,\ 2 + 3 = 5` ✗
(silent, all verified by the hook brute force). L2 "none!" stamp on the `?` row; title card "Simon's Factoring Trick" (≥ 96 px).

**says** L1 title "Simon's Favorite Factoring Trick" (≥ 72 px), sub-pill "SFFT". L2 the formula card builds term by term as spoken,
each term popping in its colours. L3 two curved arrows on the card: violet arrow from `a` in `ax` to the `a` in `(y + a)`;
amber arrow from `b` in `by` to the `b` in `(x + b)` ("the letters cross"). L4 three pills: `xy`, "plain x and y terms",
"whole-number answers". L5 three-step strip: "① add ab to both sides" → "② factor" → "③ list factor pairs".

**check** (the hook resolved; right column rows, formula card small at top). L1 rows `xy = x + y`, then `xy - x - y = 0`.
L2 tags: violet "a = −1" over the `−x` (it is a·x with a = −1) and amber "b = −1" over the `−y` (b·y with b = −1).
Row `ab = (-1)(-1) = +1`, then `xy - x - y + 1 = 1`. L3 row `(x - 1)(y - 1) = 1`. L4 a two-row pair table: `1 \times 1` ✓,
`(-1) \times (-1)` → `x = 0` ✗ (red, "not positive"). L5 rows `x - 1 = 1,\ y - 1 = 1`, `x = y = 2`; the intro's `2 × 2 = 2 + 2` row
returns with a green "ONLY pair" chip. Soft chime at END of L5. Hold 1 s.

**proof1** (Figure P, one piece per line, each slides in by a pure translation from off-figure, ~35 frames):
- L1 R0 draws (outline then fill), edge labels `x` (bottom) and `y` (left), inside `xy`. Right panel row: `xy`.
- L2 R1 slides DOWN onto the top of R0 (it starts 120 px above its rest place, faded in); label `ax`, left-edge label `a`. Row becomes `xy + ax`.
- L3 R2 slides LEFT from x ≈ 1050 onto the right of R0; label `by`, bottom-edge label `b`. Row `xy + ax + by`.
- L4 the L-shape (R0 ∪ R1 ∪ R2) gets one shared outline glow; R3's spot shows as a DASHED outline with a pulsing "?".
- L5 the dashed corner's edges light: its bottom edge amber `b`, its left edge violet `a`; label `b \times a = ab` beside it (row).
- L6 R3 (hatched) drops into the corner (from 120 px above); the outer outline of the whole rectangle glows; the outer edge labels
  regroup into braces: bottom `x + b`, left `y + a`.
- L7 rows `xy + ax + by + ab = (x + b)(y + a)` (each left-side term lights its piece as it appears; the right side lights the outer
  braces). Tick ✓. Hold 0.5 s.

**proof2** (algebra; Figure P stays left, small, complete):
- L1 pill "any numbers, even negative" ; a small red-struck "length −4?" note on the figure (no other numbers).
- L2 row `(x + b)(y + a)`, then four FOIL arrows from x to y, x to a, b to y, b to a, each product appearing as spoken:
  `= xy + xa + by + ba`; then row `= xy + ax + by + ab` (the swaps xa → ax, ba → ab shown as a letter flip). Tick ✓ on "A match!".
- L3 tie-back card: "Adding ab fills in the missing corner." with R3 pulsing on the figure. Hold 1.5 s.

**ex1** (Figure P re-labelled small on the left; question card right). L1 card: "Positive whole numbers x and y satisfy
`xy + 2x + 3y = 29`. What is x + y?" (≥ 48 px; the equation ≥ 64 px). L2 "x + y = ?" pulses. No choices.
**ex1-solve**: L1 tags violet "a = 2" over `2x`, amber "b = 3" over `3y`; on Figure P the edge labels change to `a = 2` (left, top strip)
and `b = 3` (bottom, right strip). L2 rows `ab = 2 \times 3 = 6`, `xy + 2x + 3y + 6 = 29 + 6 = 35`; the corner R3 fills with label `6`.
L3 row `(x + 3)(y + 2) = 35`; the "3" in `(x + 3)` and the "3y" both flash amber with a small arrow ("the three goes with x").
L4 rows `x + 3 \ge 4`, `y + 2 \ge 3`. L5 pair table: `1 \times 35` ✗ (red, "1 too small"), `5 \times 7` ✓, `7 \times 5` ✓.
L6 rows `x + 3 = 5,\ y + 2 = 7 \Rightarrow (x, y) = (2, 5)` and `x + 3 = 7,\ y + 2 = 5 \Rightarrow (4, 3)`.
L7 chip `x + y = 7` (answer reveal, chime at END of line). Do NOT show 7 as the answer (the chip) before L7; "5 × 7" as a factor pair on L5 is fine.

**Figure G: the garden** (ex2, try2, ex2-solve L1–L8). Maths units, 40 px/unit, y down here (it's a drawing, no axes).
Outer path rectangle 14 × 11 units → screen (120, 250)–(680, 690), stone fill `#e9dcc4`, dashed ink outer edge.
Garden 10 × 7 units → screen (200, 330)–(600, 610), soft green `#dff5ea` with 3 px green outline and a few simple leaf dots.
(10 × 7 is NOT a solution: never label it with numbers.) Path width label `2` on each of the 4 sides (≥ 48 px, in the stone band).
Garden labels: `x` (blue) along the bottom inside, `y` (green) along the left inside. Outer labels (ex2-solve L1): `x + 4` under the
bottom, `y + 4` left of the left side.
- ex2 L1 garden draws. L2 the path ring grows outward; labels `2`; the ring and the garden flash in turn with a `=` chip
  "path area = garden area". L3 a small garden icon rotates 90° with "= same garden". L4 choice chips 2, 3, 4, 5, 6 (A–E) at the bottom
  of the stage (above y ≈ 860).
- **try2** pause card (`<Countdown seconds={5}>`), figure + choices still visible.
- **ex2-solve** (rows right, x ≥ 760): L1 outer labels; row `(x + 4)(y + 4)`. L2 rows: the ring + garden together = 2 gardens
  (two small garden icons appear inside a "×2" bracket), `(x + 4)(y + 4) = 2xy`. L3 row `xy + 4x + 4y + 16 = 2xy`.
  L4 rows `4x + 4y + 16 = xy` (the `xy` taken from both sides struck through), then `xy - 4x - 4y = 16`.
  L5 tags violet "a = −4" over `−4x` and amber "b = −4" over `−4y`; row `ab = (-4)(-4) = +16`;
  row `xy - 4x - 4y + 16 = 16 + 16`. L6 row `(x - 4)(y - 4) = 32` (boxed).
  L7 side note: `x - 4 \ge -3`, `y - 4 \ge -3`, `(-3)(-3) = 9 < 32` ✗ "both negative".
  L8 pair list `1 \times 32`, `2 \times 16`, `4 \times 8`.
  L9 Figure G is replaced by the three gardens to scale (12 px/unit, each with its 2-wide ring, labels outside):
  5 × 36 (outer 9 × 40 → 108 × 480 px, horizontal) at screen (120, 250); 6 × 20 (outer 10 × 24 → 120 × 288, horizontal) at (120, 420);
  8 × 12 (outer 12 × 16 → 144 × 192, horizontal) at (120, 600). Each pair row gets `+4` arrows: `(5, 36)`, `(6, 20)`, `(8, 12)`.
  Chip `3 gardens` (answer reveal, strong motion: the three gardens pop in turn, chime at END of L9). Do NOT show 3 / the gardens before L9.
  L10 chip 6 grey + tag "both orders: 6"; chip 2 grey + tag "missed 5 × 36". L11 row "32: 1, 2, 4, 8, 16, 32 → 3 pairs"; chips 4 and 5 grey.

**ex3** (no figure: a big centred equation card). L1 card header "ordered pairs (x, y), nonzero integers".
L2 `\dfrac{1}{x} + \dfrac{1}{y} + \dfrac{1}{xy} = \dfrac{1}{12}` (≥ 80 px, `\dfrac`). L3 choice chips 11, 12, 20, 22, 24.
**try3** pause card (`<Countdown seconds={5}>`), card + choices visible.
**ex3-solve1** (rows, left half): L1 `\times\, 12xy` arrows on both sides. L2 row `12y + 12x + 12 = xy`. L3 row `xy - 12x - 12y = 12`,
pill "Simon's trick, hidden!". L4 tags a = −12, b = −12; row `ab = (-12)(-12) = 144`; row `xy - 12x - 12y + 144 = 12 + 144`.
L5 boxed row `(x - 12)(y - 12) = 156`.
**ex3-solve2** (boxed row stays top-left; a pair table fills the right/lower area):
- L1 row `156 = 2^2 \cdot 3 \cdot 13`, then `(2+1)(1+1)(1+1) = 12` divisors.
- L2 table row 1 (header `x - 12`): 1, 2, 3, 4, 6, 12, 13, 26, 39, 52, 78, 156; row 2 (header `y - 12`): 156, 78, 52, 39, 26, 13, 12, 6, 4, 3, 2, 1.
  12 columns × ≈ 120 px; 48 px digits. Chip `12` (positive pairs).
- L3 a second, negative block of the same table (all entries with a minus sign, red-free, grey ink), the column `-1 / -156` highlighted
  first; chip `12 + 12 = 24`.
- L4 note `x \ne 0 \Rightarrow x - 12 \ne -12`. L5 in the negative block, the column `-12 / -13` turns red with tag "x = 0", and the
  column `-13 / -12` red with tag "y = 0"; both struck.
- L6 row `24 - 2 = 22` — answer reveal, strong motion beat (chip 22 pops, the 22 surviving columns glow green in a sweep), chime at END.
  Do NOT show 22 before L6 (no "22" counter anywhere, and the 24 chip must not tick down early).
- L7 chip 12 grey "positive only"; chip 24 grey "kept the zeros". L8 chip 11 grey "ignored order"; the `12 / 13` and `13 / 12` columns
  in both blocks flash amber, chip 20 grey "skipped 12 × 13" (`24 − 4 = 20`).

**traps** (red ✗ cards, one per trap):
- L1 heading "Trap 1: crossing the letters the wrong way". L2 red row `(x + 2)(y + 3) = xy + 3x + 2y + 6` with `3x` and `2y` circled red,
  stamp "Swapped!". Below it the right one, green: `xy + 2x + 3y + 6 = (x + 3)(y + 2)` ✓.
- L3 red row `(x + 3)(y + 2) = 29` ✗ with tag "29 is prime → no answer", beside the right one `= 29 + 6` ✓.
- L4 red row `(-4)(-4) = -16` ✗, green `= +16` ✓.

**tips**: L1 row `3xy + x + y = 43`, pill "number in front of xy". L2 `\times 3` arrows; row `9xy + 3x + 3y = 129`.
L3 row `9xy + 3x + 3y + 1 = 130`, then `(3x + 1)(3y + 1) = 130`. L4 note "each factor = 3·(something) + 1, at least 4".
L5 pair list of 130's divisors with the forms marked: `1 \times 130` ✗ (1 too small), `2 \times 65` ✗, `5 \times 26` ✗, `10 \times 13` ✓;
rows `3x + 1 = 10,\ 3y + 1 = 13 \Rightarrow x = 3,\ y = 4` (or swapped); chip `{x, y} = {3, 4}`.

**summary** (the screenshot frame: clean, readable on its own): formula card big at top; Figure P small left (complete, corner hatched);
right column: "When: xy + x-terms + y-terms, whole numbers", "Move: add ab to both sides → factor → list pairs".
L3 three mini reminders: "Ex 1: (x + 3)(y + 2) = 35", "Garden: (x − 4)(y − 4) = 32", "Fractions: (x − 12)(y − 12) = 156" (no answers).
Last line: `<SignOff start={at(scene, 3, 0.6)} text="Keep factoring!" />` (`at` is 0-based: line 4).

## Answer-leak rules
- check: the "ONLY pair" chip only on L5. ex1: chip `x + y = 7` only on L7. ex2: no "3 gardens" count or any of 5×36, 6×20, 8×12 before L9
  (the pair list `1 × 32 …` on L8 is fine). ex3: no 22 before ex3-solve2 L6. The thumbnail and the summary never show 7, 3 or 22 as answers.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Why add` / `ab?` (96 px; check the 560 px column; the "ab" coloured violet/amber),
figure: Figure P big with R0, R1, R2 filled and R3 as the dashed corner with a glowing "?", edge labels x, b, y, a. The formula card
may appear small under the figure. No example answers (no 7, 3, 22).

## Meta (videos/2026-11-12-simons-factoring-trick/meta.json) — already written
Add the chapter list from `tts.py` into `description` (after the third line, before the MAA footer). Don't change anything else.

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number; follow math-short + math-formula "Short")
- **hook** (~3 s) L1 e.g. "AMC ten trick! Why does adding a b make this factor?" Frame 0 = the formula card's LEFT side
  `xy + ax + by \;+\; ?` (96 px, y ≈ 385) and Figure P big below (≈ 150 px/unit) with the corner dashed "?". No fade-in.
- **proof** (15–18 s), Figure P re-laid out big; something changes every 2–3 s: L1 R0 then R1 slide in (labels xy, ax);
  L2 R2 slides in (by), the L-shape glows, the corner pulses "missing!"; L3 R3 drops in (whoosh), outer braces `x + b`, `y + a`;
  L4 full formula card `= (x + b)(y + a)`, zoom 1.3 on the corner and back.
- **use** (~8 s) Example 1 only: `xy + 2x + 3y = 29` → `+6` → `(x + 3)(y + 2) = 35 = 5 \times 7` → answer chip `x + y = 7` pops on the spoken
  "seven" (riser 31 frames before, chime at line end).
- **reveal** (~5 s) "Save this for the AMC 10! Which formula should I do next? Tell me below!" with `<CtaPill start={at(scene, 0)} />`;
  the last frame returns to frame 0 (left side + "?", Figure P with the dashed corner, same place) for a clean loop.
Every number in the short comes from the long video (29, 2, 3, 6, 35, 5, 7), checked in verify.py.
