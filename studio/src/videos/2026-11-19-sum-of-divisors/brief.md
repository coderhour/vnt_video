# Build brief: 2026-11-19-sum-of-divisors

AMC 10 Core Formulas series, app-first (`meta.json` has `"mp4": "pending"`). Read `.claude/skills/math-formula/SKILL.md` AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8. Model videos: `2026-11-12-divisor-count` (its divisor grid, Figure G, is the
look to copy: copy the code you need into THIS folder, never edit `studio/src/lib/`), `2026-11-12-divisors-trailing-zeros`
(AMC 10 sibling, same prime colours). No `question_id`: `meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-divisor-sum"`.
Badge (Explainer `badge` prop): `AMC 10 Core Formula`.

`narration.json` (75 lines, ~1050 words, expect ~7:30 before the challenge scenes) and `verify.py` are the contract: do not change
maths or meaning (reword only for TTS, and list it). It uses `"caption_digits": true` plus a `"captions"` override map (every line
with a "one plus …" sum, so captions read `1 + 2 + 4`). If you reword a line that has an override, update its key in `captions` too.
The challenge scenes (`last-answer`, `challenge`) are NOT in narration.json yet: `challenges.py` inserts them before `summary` later.
Don't write them, and keep `summary` last.

Line numbers below are 1-based within each scene. Notation: the voice says "the divisor sum"; on screen use `\sigma(n)` only on the
formula card as `\sigma(n) = \text{sum of the divisors of } n` (says L4) and nowhere it would need to be read aloud. Powers on screen
are superscripts (`2^2`); the voice says "two squared". Use `\dfrac` for every fraction (digits ≥ 48 px).

## Colours (one per quantity, whole video, figure AND KaTeX)
- prime **2**, powers of 2, the grid's ROW headers, the generic **p / a**, the "twos bracket" = blue `C.blue` #3c83f6
- prime **3**, powers of 3, the grid's COLUMN headers, the generic **q / b** = violet `C.violet` #7b61ff
- prime **5** = teal #0ea5a4 (local const `TEAL`); prime **7** = slate #64748b (local const `SLATE`)
- the leading **1** of every bracket (the "zero choice") = amber `C.amber` #f59f0a, also the top row / left column outline in traps L4
- every divisor **SUM** total (56, 91, 78, 992) and summed cells = primary green `C.primary` #0cc281
- odd divisors / the top row in Example 2 = a soft green tint of the same primary (it IS a sum we add)
- every wrong move / trap / struck option = red `C.error` #ef4343; correct answers success green `C.green`.
- **Formula card** (KaTeX, ≥ 72 px), built on says L2–L4:
  `n = {\color{#3c83f6}p}^{\color{#3c83f6}a}\,{\color{#7b61ff}q}^{\color{#7b61ff}b}`
  `\;\Rightarrow\; \text{sum} = ({\color{#f59f0a}1} + {\color{#3c83f6}p} + {\color{#3c83f6}p^2} + \cdots + {\color{#3c83f6}p^a})({\color{#f59f0a}1} + {\color{#7b61ff}q} + \cdots + {\color{#7b61ff}q^b})`
  Too wide for one row at 72 px: put `n = p^a q^b` on row 1 and `\text{sum} = (\ldots)(\ldots)` on row 2 (check it ends before x 1880).
- Number tiles (a divisor shown as a number): 110 × 90 px rounded rect (r 14), white fill, 2 px slate outline, digits ≥ 52 px ink.

## Figure G: the divisor grid of 36 (proof, traps, summary, Thumb, short) — THE key visual, build it exactly
Screen px (y down). Grid in the left half; row-sum tags just right of it; equation rows on the right panel x 1240–1880.
- Cells 3 × 3, each 180 × 120 px, grid top-left (330, 300): cell (i, j) (row i = number of 2s, column j = number of 3s, 0-based)
  spans x 330 + 180j … 510 + 180j, y 300 + 120i … 420 + 120i. Grid spans x 330–870, y 300–660. 3 px slate grid lines.
- Row headers (x 170–310, right-aligned, blue, 56 px): `1`, `2`, `4`, vertically centred on rows (y 360, 480, 600). A small blue
  `×2` arrow (40 px label) between consecutive headers at x ≈ 120.
- Column headers (y 220–290, centred on columns x 420, 600, 780, violet, 56 px): `1`, `3`, `9`; small violet `×3` arrows between them
  at y ≈ 190.
- Cell values (56 px, ink): row 0: 1, 3, 9; row 1: 2, 6, 18; row 2: 4, 12, 36.
- Row-sum tags (x 900–1210, left-aligned, 52 px, one per row, centred on the row): row 0 `= 13` (violet 13), row 1 `= 2 \times 13`,
  row 2 `= 4 \times 13` (blue 2 / 4, violet 13). Each appears on its spoken word (proof L7, L8).
- Grand-total readout under the grid (y ≈ 720, centred on x 600): `(1 + 2 + 4) \times 13 = 7 \times 13 = 91` (blue bracket,
  violet 13, green 91) — only from proof L9.

## Scenes, line by line

**intro** (frame 0, no fade-in: six number tiles `1 2 4 7 14 28` in one row centred at y ≈ 420, 40 px gaps, with `+` signs between
them, the `1` amber-outlined like every "1" in the video). L1: on "add up" the tiles pulse left → right (4 frames apart); on
"fifty-six" a green total `= 56` appears at the row's end (or on a second row if it doesn't fit: `= 56`, 120 px, y ≈ 600); on
"EXACTLY double" a second green row `56 = 2 \times 28` (the 28 tile flashes); on "Luck?" a big violet `?` chip pops (soft whoosh).
L2 title card "Sum of Divisors" (≥ 96 px) slides in at the top; the tile row shrinks into a small strip at the top-left and stays
there through check L3 (it is "the list").

**says** L1 pill "Not luck: one formula" then chip "AMC 10: again and again" (no statistics). L2 formula card row 1
`n = p^a q^b` (blue p/a, violet q/b) with a small pill "different primes" under p and q. L3 row 2 builds term by term as each is said:
`(1` (amber) `+ p` `+ p^2` `+ \cdots + p^a)` (blue). L4 `(1 + q + \cdots + q^b)` (violet) appears next to it, a `×` between the
brackets pulses, and the label `= \text{sum of all divisors}` (green) — plus the small `\sigma(n)` note under the card.
The card then moves to the top-right corner (small) and stays visible through the proof.

**check** (rows on the right panel; the 28 tile strip from intro still at top-left)
- L1 rows `28 = 4 \times 7`, `= 2^2 \times 7` (blue 2², slate 7).
- L2 rows `\text{2s: } {\color{#f59f0a}1} + 2 + 4 = 7` (blue) and `\text{7s: } {\color{#f59f0a}1} + 7 = 8` (slate), each on its words.
- L3 row `7 \times 8 = 56` (green 56); the strip's `= 56` flashes green with a check (soft chime at END of line).
- L4 two pills: "p, q: different primes" and "every bracket starts at 1" (the amber 1s on the rows glow).

**proof** (Figure G built step by step; formula card small top-right)
- L1 `36` big at the left (x ≈ 600, y ≈ 450, 160 px), chip "lay out every divisor".
- L2 row `36 = 2^2 \times 3^2` (right panel, y ≈ 300).
- L3 two choice boxes (like divisor-count): "how many 2s?" with blue tiles `0 1 2`; "how many 3s?" with violet tiles `0 1 2`
  (right panel, y ≈ 420 and 560); the `0` tiles amber-outlined.
- L4 the `36` fades; the 2s tiles fly to the row headers and turn into `1, 2, 4` (one per number word); then the 3s tiles fly to
  the column headers and turn into `1, 3, 9`. Empty grid lines draw (20 frames).
- L5 cells fill in reading order, one per number word (~10 frames each): 1, 3, 9 / 2, 6, 18 / 4, 12, 36. Before the first fill,
  cell (1, 2) shows a small `2 \times 9 = 18` hint above it for ~1 s (row times column), then it fades.
- L6 each cell gets a green outline in turn (4 frames apart) and a counter `9 \text{ divisors}` under the grid (y ≈ 720).
  Counter fades on L7.
- L7 top row lights violet-tint; plus signs slide in between its cells (`1 + 3 + 9`), then the tag `= 13` lands at x 900.
- L8 row 1 lights: a ghost copy of the top row (`1 3 9`, faint) slides DOWN onto row 1 and the label `×2` (blue) appears on the
  ghost as it lands; the cells read `2 6 18`; tag `= 2 \times 13`. Then the same for row 2 with `×4`: tag `= 4 \times 13`.
  (One ghost at a time, ~30 frames each.)
- L9 the three tags' blue factors `1`, `2`, `4` fly together into one bracket on the right panel: row
  `(1 + 2 + 4) \times 13` (the top tag's `13` counts as `1 \times 13`; show a small blue `1 \times` in front of it on L8's end so
  all three tags have a blue factor). Then `= 7 \times 13 = 91` (green 91, chime at END of line). Grand-total readout under the grid.
- L10 the violet `13` in the row unfolds into `(1 + 3 + 9)`: row `(1 + 2 + 4)(1 + 3 + 9)` (blue bracket, violet bracket, amber 1s).
  The formula card in the corner flashes once: same shape.
- L11 expansion picture: pick a term from each bracket — a blue highlight on `2` in the first bracket and a violet one on `9` in the
  second, a line runs from them to cell (1, 2) `18`, which pulses. Repeat quickly for two more pairs (`4 × 3 → 12`, `1 × 1 → 1`),
  then all nine cells pulse together. Pill "every pair = one cell".
- L12 tie-back card: "The formula = the divisor grid, added up." Hold 1.5 s.

**ex1** (no answer choices; rows on the right panel, a slot-box pair in the middle)
- L1 card "What is the sum of all positive divisors of 45?" (≥ 56 px, top band y 120–220).
- L2 pill "divisor sum → primes first"; rows `45 = 9 \times 5`, `= 3^2 \times 5` (violet 3², teal 5).
- L3 rows `\text{3s: } 1 + 3 + 9 = 13` (violet, amber 1) and `\text{5s: } 1 + 5 = 6` (teal, amber 1).
- L4 row `13 \times 6 = 78` — answer chip `78` green, chime at END of line. Do NOT show 78 before L4.
- L5 six tiles `1 3 5 9 15 45` (y ≈ 760) with `+` signs, sum `= 78` ✓ (green).

**ex2** L1 card (top band, ≥ 52 px, may wrap to 2 lines): "The sum of all positive divisors of a positive integer n is 31 times the
sum of its odd positive divisors." L2 + "What is the largest power of 2 that divides n?" L3 choice chips (y ≈ 560):
A 8, B 15, C 16, D 31, E 32. No figure before the pause (nothing that hints at 16).
**try2** pause card (`<Countdown seconds={5}>`), card + chips visible.
**ex2-solve** (Figure E: an abstract grid; card shrinks to the top band, chips move to a column at the right edge x 1700–1880)
- L1 row `n = 2^k \times m` (blue `2^k`), pill "m is odd".
- L2 Figure E at left: grid top-left (300, 300), cells 150 × 90 px, 5 rows × 4 columns, NO numbers in cells. Row headers (blue,
  52 px, x 160–280): `1`, `2`, `4`, `\vdots`, `2^k` (the `\vdots` row is a thin 50 px gap row, not cells). Column header band (y 230–290):
  the label `\text{odd divisors of } m` (violet, 44 px) with a brace across all 4 columns.
- L3 the top row fills soft green; label in it `\text{odd sum}` (the cells merge visually into one green bar); pill "no 2s = odd".
- L4 ghost copies of the green bar slide down onto each row in turn with labels `×2`, `×4`, `×2^k` (blue), each row tinting light.
- L5 row `\text{all} = (1 + 2 + 4 + \cdots + 2^k) \times \text{odd sum}` (blue bracket, amber 1).
- L6 row `\text{all} = 31 \times \text{odd sum}` from the card, then the two `\text{all}` rows align and the bracket gets `= 31`.
- L7 a running total climbs beside the row headers — rows appear as numbers are said: `1` → `+ 2 = 3` → `+ 4 = 7` → `+ 8 = 15` →
  `+ 16 = 31` (each blue power joins the row headers, replacing `\vdots`/`2^k`: the headers become `1, 2, 4, 8, 16`).
- L8 `2^k = 16` (blue), `k = 4` — answer: chip C `16` green with the strong motion beat (scale pop + glow), chime at END of line.
  Do NOT show 16 as an answer before L8 (it is only a choice chip, and on L7 a row header).
- L9 chip D 31 grey + tag "the bracket's total"; chip E 32 grey + tag `32 = 2^5`: "one 2 too many".
- L10 chip A 8 grey + tag `1 + 2 + 4 + 8 = 15`; chip B 15 grey + tag "not a power of 2".

**ex3** L1 card (top band): "For how many positive integers n is the sum of the positive divisors of n equal to 72?" L2 choice chips
A 3, B 4, C 5, D 6, E 7. No figure before the pause.
**try3** pause card, card + chips visible.
**ex3-solve** (card small in the top band; LEFT panel x 80–860 = bracket bank; RIGHT panel x 920–1880 = split table; chips hidden
until L12, then a row along y ≈ 800 if it fits above the captions, else replace the bank)
- L1 row (centre, y ≈ 300) `72 = (\text{bracket})(\text{bracket})\cdots`, pill "run it backwards".
- L2 pill "each bracket: a DIFFERENT prime" (red "DIFFERENT").
- L3 bank, upper block: grey chips (48 px), one per number word: `1 + 2 + 4 = 7`, `1 + 3 + 9 = 13`, `\ldots + 8 = 15` (show as
  `1 + 2 + 4 + 8 = 15`), `\ldots = 31` (`1 + \cdots + 16`, and `1 + 5 + 25` stacked under it), `1 + 3 + 9 + 27 = 40`, `1 + 7 + 49 = 57`,
  `1 + \cdots + 32 = 63`. Two columns, chips 380 × 64 px, 12 px gaps.
- L4 each chip gets a red strike + `\nmid 72` quickly in turn; then pill "bracket = 1 + p" (amber 1).
- L5 the upper block fades; lower block: eight green-outline chips in 2 rows of 4, one per number word: `3 = 1 + 2`, `4 = 1 + 3`,
  `6 = 1 + 5`, `8 = 1 + 7`, `12 = 1 + 11`, `18 = 1 + 17`, `24 = 1 + 23`, `72 = 1 + 71` (prime coloured: 2 blue, 3 violet, 5 teal, 7 slate,
  others ink).
- L6 table row 1 (right panel, rows 64 px tall from y 280): `72 \to 71` with a green check; the `72` chip in the bank pulses.
- L7 rows 2–4 one per said pair: `3 \times 24 \to 2 \times 23 = 46`, `4 \times 18 \to 3 \times 17 = 51`, `6 \times 12 \to 5 \times 11 = 55` (green).
- L8 row 5 (red): `8 \times 9` ✗ with tag `9 = 1 + 8, \; 8 \text{ not prime}`.
- L9 row 6: `3 \times 4 \times 6 \to 2 \times 3 \times 5 = 30` (green).
- L10 row 7 (red): `3 \times 3 \times 8` ✗ with tag `3 = 1 + 2 \text{ twice}`.
- L11 row 8 (red): `3 \times 4 \times 6 \times 8 > 72` ✗.
- L12 the five green results (71, 46, 51, 55, 30) gather into one row with a count `= 5`; chip C `5` green — the strong motion beat
  (pop + confetti-lite), chime at END of line. Do NOT show the count 5 before L12. (Optional small check row:
  `\sigma(30) = 1 + 2 + 3 + 5 + 6 + 10 + 15 + 30 = 72` — only if it fits; it is not spoken, so leave it out if unsure.)
- L13 chip B 4 grey + tag "forgot 71"; chip A 3 grey + tag "two brackets only".
- L14 chips D 6 and E 7 grey + tag "counted the fake splits" pointing at table rows 5 and 7 (they flash red).

**traps** (red trap card on the right, Figure G small on the left, scale 0.7 around (600, 480), for traps 1, 2, 4)
- L1 card "Trap 1: adding the brackets". L2 red row `7 + 13 = 20` ✗, then the grid's total `91` ✓ (green).
- L3 card "Trap 2: no 1 in the brackets"; red row `(2 + 4)(3 + 9) = 6 \times 12 = 72` ✗.
- L4 on the grid: the top row and left column get an amber outline, then fade to 15 % ("vanish"); the remaining 2 × 2 block
  `6, 18, 12, 36` stays (its sum is the 72). Pill "1 = the zero choice".
- L5 card "Trap 3: a base that isn't prime"; red row `36 = 6^2 \to 1 + 6 + 36 = 43` ✗ (red 6).
- L6 rows `6^2 = 2^2 \times 3^2`, `7 \times 13 = 91` ✓.
- L7 card "Trap 4: divisors LESS than n"; row `91 - 36 = 55` (the grid's `36` cell greys out).

**tips**
- L1 pill "a bracket of 2s = next power of 2, minus 1". L2 row `1 + 2 + 4 + 8 + 16 = 31 = 32 - 1` built term by term; a stack of
  blue blocks 1, 2, 4, 8, 16 (heights ∝ value, max 320 px) with a dashed outline of a 32 block next to it, the 1-unit gap amber.
- L3 row `1 + 3 + 9 = \dfrac{27 - 1}{2} = 13` (violet); small grey note `\dfrac{p^{a+1} - 1}{p - 1}` under it.
- L4 the 28 tile strip from the intro returns with `= 56 = 2 \times 28`; pill "perfect number".
- L5 rows `496 = 16 \times 31` (blue 16, ink 31), `(1 + 2 + 4 + 8 + 16)(1 + 31) = 31 \times 32`.
- L6 row `= 992 = 2 \times 496` (green 992), pill "perfect!".

**summary** (the screenshot frame, keep clean): the formula card big (two rows as in says), Figure G small with its row tags and
`7 \times 13 = 91`, pill "every bracket starts at 1". L3 three mini reminders, one per example as said: "`45`: (1+3+9)(1+5)",
"`31`: the 2s bracket", "`72`: run it backwards". Last line = `<SignOff start={at(scene, 3, 0.6)} text="See you at the next formula!" />`
(`at` is 0-based: line 4).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Add Every Divisor` / `In One Step` (96 px; check the 560 px column; shorten to
`Add All Divisors` if it wraps). Figure: Figure G (the 3 × 3 grid of 36, blue row / violet column headers, row tags `= 13`,
`= 2 × 13`, `= 4 × 13`), big. The formula `(1+2+4)(1+3+9)` may appear under it. Never an example's answer (no 78, 16, 5).

## Meta (videos/2026-11-19-sum-of-divisors/meta.json, already written)
Insert the chapter list from `tts.py` into the description after the "Plus four traps…" line (blank line before and after), nothing
else. Poster: from `Thumb`. App-first: follow the orchestrator on whether to render `video.mp4` now (`"mp4": "pending"`).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Header like the divisor-count short (`style` brisk, `line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true). Lines (reword only
for TTS); the `reveal` scene comes from `challenges.py` (Example 3 as the question):
```
hook:   "AMC ten formula! How do you add up every divisor without listing them?"
proof:  "Thirty-six is two squared times three squared. Here are all nine divisors in a grid."
        "The top row adds up to thirteen. The next row is double that, the last is four times."
        "So the total is one plus two plus four, times thirteen. Seven times thirteen: ninety-one!"
use:    "Forty-five? Three squared times five. One plus three plus nine, times one plus five."
        "Thirteen times six: seventy-eight!"
```
- **hook** frame 0: formula card `(1 + p + \cdots)(1 + q + \cdots)` (80 px) at y ≈ 385 and Figure G's EMPTY grid with headers (cells
  230 × 150 px, centred, top y ≈ 620), no cell values. No fade-in.
- **proof** L1 cells fill 1, 3, 9 / 2, 6, 18 / 4, 12, 36 (`SFX.click` on every 2nd). L2 row tags `= 13`, `= 2 × 13`, `= 4 × 13` with the
  ghost-slide of the top row. L3 readout `(1 + 2 + 4) × 13 = 7 × 13 = 91`, zoom 1.2 on the blue bracket and back.
- **use** rows `45 = 3^2 \times 5`, `(1+3+9)(1+5)`, `13 \times 6`; answer chip `78` on "seventy-eight" (riser 31 frames before, chime at line end).
- Last frame = frame 0's figure (empty grid + card, same place) for a clean loop.
Every number in the short comes from the long video and is checked in `verify.py`.
