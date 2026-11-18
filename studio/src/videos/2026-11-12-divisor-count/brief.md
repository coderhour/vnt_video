# Build brief: 2026-11-12-divisor-count

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-divisor-count"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (78 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
`narration.json` uses `"caption_digits": true` plus a `"captions"` override map (lines where "one"/"plus one" would come out
mixed). If you reword a line that has an override, update its key in `captions` too.
Line numbers below are 1-based within each scene. Never say or show "Legendre", factorials or trailing zeros (a later video).
Powers are written with superscripts on screen (`2^2`, `2^5`); the voice says "two squared", "two to the fifth".

## Colours (one per quantity, whole video, figure AND KaTeX)
Each prime keeps one colour everywhere (factorisations, grid headers, choice boxes):
- prime **2**, its exponent, the rows of every divisor grid, and the generic **p / a** = blue `C.blue` #3c83f6
- prime **3**, its exponent, the generic **q / b** = violet `C.violet` #7b61ff
- prime **5**, its exponent, the generic **r / c** = teal #0ea5a4 (local constant)
- the **+ 1** (the "zero" choice) and the zero-tile / zero row or column = amber `C.amber` #f59f0a
- the divisor COUNT (9, 12, 25, …) and counted cells = primary green `C.primary` #0cc281
- a non-prime used as a base (6, 10, 4, 8 in the traps) and every wrong move = red `C.error` #ef4343; correct answers success green.
- KaTeX formula card: `n = {\color{#3c83f6}p}^{\color{#3c83f6}a}\,{\color{#7b61ff}q}^{\color{#7b61ff}b}
  \;\Rightarrow\; \#\text{divisors} = ({\color{#3c83f6}a}{\color{#f59f0a}+1})({\color{#7b61ff}b}{\color{#f59f0a}+1})`,
  extended on says L6 with `({\color{#0ea5a4}c}{\color{#f59f0a}+1})\cdots` and `{\color{#0ea5a4}r}^{\color{#0ea5a4}c}`.
- Number tiles (a divisor shown as a number): 110 × 90 px rounded rect, white fill, 2 px slate outline, digits ≥ 52 px ink.
  A counted tile gets a green outline + a small green count badge.

## Figure G: the divisor grid of 100 (proof, traps L1–L4, tips, summary, Thumb, short) — THE key visual, build it exactly
Screen px (y down), left 55 % of the stage; right panel x 1060–1880 holds rows.
- Cells 3 × 3, each 190 × 130 px, grid top-left (300, 300) → cell (i, j) (row i = number of 2s, column j = number of 5s,
  0-based) spans x 300 + 190j … 490 + 190j, y 300 + 130i … 430 + 130i. Grid spans x 300–870, y 300–690. 3 px slate grid lines.
- Row headers (left, x 90–280, right-aligned, blue): row 0 `no 2s → 1` (the "no 2s" part amber), row 1 `one 2 → 2`, row 2
  `two 2s → 4`; the values `1, 2, 4` at ≥ 52 px, the words at 40 px.
- Column headers (top, y 210–290, centred on each column, teal): `1`, `5`, `25` (≥ 52 px) with `no 5s` (amber), `one 5`,
  `two 5s` (40 px) above them (y ≈ 180).
- Cell values: row 0: 1, 5, 25; row 1: 2, 10, 50; row 2: 4, 20, 100 (≥ 56 px, ink). A thin "×" icon is NOT needed.
- Under the grid (y ≈ 740): count readout `3 × 3 = 9` (blue 3, teal 3, green 9) — only from proof L11.

## Scenes, line by line

**intro** (frame 0: two big number cards side by side, `100` at x ≈ 640 and `96` at x ≈ 1280, y ≈ 420, 160 px digits, a
violet "vs" between them). L1 under each card a green `? divisors` chip pulses; a 3-tick "guess" ring (no countdown number)
spins once on "Guess now!". L2 title card "Number of Divisors" (≥ 96 px) slides in at the top; the two cards shrink to the
top corners and stay as small chips `100: ?` and `96: ?` through `proof2` L3. Do NOT show 9 or 12 before proof L11 / proof2 L3.

**says** L1 chip "Divisors = factors" (green). L2 `12` big at left; L3 six number tiles 1, 2, 3, 4, 6, 12 appear one per word
in a row (y ≈ 520), each with a green count badge 1…6; row `12 \text{ has } 6 \text{ divisors}`.
L4 the tiles fade to the top strip (small); the formula card (≥ 96 px) builds: first `n = p^a\,q^b` with blue p/a, violet q/b
and a pill "primes" under p and q. L5 `\#\text{divisors} = (a + 1)(b + 1)` builds term by term (amber +1s pop). L6 the card
extends: `r^c` (teal) on the left side and `(c + 1)\cdots` on the right.

**check** L1 row `12 = 2^2 \times 3` (blue, violet); on "three to the first" the `3` gets a small violet exponent `1` (`3^1`). L2 rows `(2 + 1)(1 + 1)` then `= 3 \times 2 = 6` (green 6); the six tiles from says flash green in turn.
L3 pill "p, q: different PRIMES" with two red chips `6` ✗ and `4` ✗ (no exponents).
L4 pill "counts 1 and n too": tiles `1` and `12` (from the top strip) ring green.

**proof** (Figure G built step by step; the formula card stays small top-right)
- L1 `100` big centre-left, chip "build every divisor". L2 row `100 = 2^2 \times 5^2` (blue 2s, teal 5s).
- L3 two "ingredient jars" under the row: a blue jar holding two `2` tokens, a teal jar with two `5` tokens (tokens 64 px
  circles). Pill "only 2s and 5s, at most two of each".
- L4 a red `3` token tries to drop into a divisor and bounces off ✗; a third blue `2` token appears outside the jar, red ✗.
  Row (red, small) `3 \nmid 100`, `8 = 2^3 \nmid 100`. (Say nothing else; no other numbers.)
- L5 a "choice 1" box: `how many 2s?` with three blue tiles `0`, `1`, `2` (the `0` tile amber outline).
- L6 the `0` tile glows amber; label `+1` flies from it to the formula card's blue `(a + 1)`.
- L7 "choice 2" box: `how many 5s?` with tiles `0`, `1`, `2` (teal, `0` amber outline); chip `3 choices`.
- L8 the two boxes turn into the grid headers: the 2s tiles slide to the row headers (`1, 2, 4`), the 5s tiles to the column
  headers (`1, 5, 25`). Empty grid lines draw. A sample cell (row 1, column 2) shows `2 \times 25 = 50` as it fills.
- L9 cells fill in reading order, one per number word, ~10 frames each: 1, 5, 25 / 2, 10, 50 / 4, 20, 100.
- L10 each cell gets a green outline in turn (quick, 4 frames apart); pill "each number has one prime recipe" — e.g. the cell
  `20` shows its recipe `2^2 \times 5` small inside on hover-style pop, then fades.
- L11 readout `3 \times 3 = 9` (green 9), then the KaTeX `(2 + 1)(2 + 1) = 9` (blue 2, teal 2, amber +1s). The `100: ?` chip
  becomes `100: 9`.
- L12 the multiplication-principle tree inset (small, right panel): root → 3 blue branches (`0, 1, 2` twos) → each 3 teal
  branches (`0, 1, 2` fives) = 9 green leaves. Pill "one step per prime".

**proof2** (right panel rows, Figure G stays small at left)
- L1 rows `96 = 32 \times 3`, `32 = 2^5`, `96 = 2^5 \times 3` (blue 2^5, violet 3). L2 a 6 × 2 mini-grid of empty cells (cells 70 × 50 px,
  rows labelled `0…5` blue, columns `0, 1` violet; row 0 and column 0 amber headers); chips `6 choices`, `2 choices`.
- L3 the mini-grid's 12 cells light green in a quick wave, row `6 \times 2 = 12`; the corner chips read `100: 9` vs `96: 12`,
  the `96` chip gets a green crown/glow ("the smaller number wins") — the strong motion beat of the proof, soft chime at END of line.
- L4 tie-back card: "Count the ways to build a divisor." Hold 1.5 s.

**ex1** (no choices on screen)
- L1 card `6^4` (≥ 120 px) + "How many positive divisors?". L2 a red ✗ chip `6 \text{ is not prime}`; pill "primes first".
- L3 row `6^4 = 6 \times 6 \times 6 \times 6`, then each 6 splits into a blue `2` over a violet `3` (4 pairs).
- L4 row `= 2^4 \times 3^4`, then `(4 + 1)(4 + 1)` (amber +1s). L5 row `= 5 \times 5 = 25` and a 5 × 5 dot grid (dots 40 px,
  spacing 64 px, right side x ≈ 1300, y ≈ 380; rows labelled `1, 2, 4, 8, 16` blue, columns `1, 3, 9, 27, 81` violet) fills
  green in a wave — answer chip `25` green on the line end + chime. Do NOT show 25 before L5.
- L6 red row `6^4 \to 4 + 1 = 5` ✗ (red base 6).

**ex2** L1 card: "How many positive factors of 360 are odd?" (≥ 56 px). L2 choice chips A 3, B 4, C 5, D 6, E 18.
**try2** pause card (`<Countdown seconds={5}>`), question + chips visible.
**ex2-solve** (three choice boxes, like the mult-principle slot boxes: 170 × 170 px, 50 px gaps, `×` between, centred x ≈ 960, y ≈ 480)
- L1 row `360 = 8 \times 45`. L2 rows `8 = 2^3`, `45 = 3^2 \times 5`, then `360 = 2^3 \times 3^2 \times 5` (blue, violet, teal).
- L3 box "2s" with tiles `0 1 2 3` under it: tiles `1 2 3` grey + struck, `0` amber lit; box shows `1`. Pill "odd = no 2s".
- L4 box "3s" tiles `0 1 2` all lit → `3`; box "5s" tiles `0 1` lit → `2`.
- L5 row `1 \times 3 \times 2 = 6` — answer: chip D `6` green, chime at END of line. Do NOT show 6 earlier (as a total).
- L6 six tiles 1, 3, 5, 9, 15, 45 in a row (y ≈ 760), counted 1…6; small row `45 = 3^2 \times 5`.
- L7 chip A 3 grey + tag `3^2 \text{ only} \to 3`; chip C 5 grey + red tag `3 + 2 = 5`.
- L8 chip B 4 grey + tag "choices for the 2s: 0, 1, 2, 3".
- L9 rows `4 \times 3 \times 2 = 24`, `24 - 6 = 18` "even"; chip E 18 grey + tag "even factors".

**ex3** L1 card: "n has only 2s and 3s as prime factors." L2 + "n has 12 positive divisors; 2n has 15. What is n?"
L3 choice chips A 48, B 72, C 96, D 108, E 144.
**try3** pause card, question + chips visible.
**ex3-solve** (Figure X, the abstract grid — left half; rows on the right panel)
- L1 row `n = 2^a \times 3^b` (blue a, violet b). Pill "run it backwards".
- L2 a plain rectangle 480 × 360 px at (200, 260), green tint, NO inner lines, label inside `12 cells`; a blue brace on the
  left `a + 1 \text{ rows}`, a violet brace on top `b + 1 \text{ columns}`. Row `(a + 1)(b + 1) = 12`.
- L3 row `2n = 2^{a+1} \times 3^b`; a new amber strip (480 × 90 px) slides in under the rectangle: "one more row". The violet
  top brace stays the same width. Row `(a + 2)(b + 1) = 15`.
- L4 label `15 - 12 = 3` on the strip, which splits into 3 cells; dashed column lines run up through the rectangle → 3 columns.
- L5 row `b + 1 = 3 \Rightarrow b = 2`. L6 the rectangle splits into 4 rows (horizontal lines draw); rows
  `12 \div 3 = 4`, `a + 1 = 4 \Rightarrow a = 3`. Do NOT draw any inner line before L4 (columns) and L6 (rows).
- L7 row `n = 2^3 \times 3^2 = 8 \times 9 = 72` — answer reveal, strong motion beat (chip B 72 pops green, grid glows),
  chime at END of line. Do NOT show 72 earlier (it is a choice chip only).
- L8 rows `2n = 144 = 2^4 \times 3^2`, `5 \times 3 = 15` ✓.
- L9 chip E 144 grey + tag "that's 2n". L10 chip C 96 grey + tags `96 = 2^5 \times 3 \to 12` ✓, `192 = 2^6 \times 3 \to 7 \times 2 = 14` ✗.
- L11 chip D 108 grey + tags `108 = 2^2 \times 3^3 \to 12` ✓, `216 \to 4 \times 4 = 16` ✗. (216 is on screen only; the
  voice says "doubling it".)
- L12 chip A 48 grey + tag `48 = 2^4 \times 3 \to 5 \times 2 = 10` ✗.

**traps** (each trap a red card on the right; Figure G small on the left for traps 1–2)
- L1 card "Trap 1: forgetting the + 1". L2 red row `100 = 2^2 \times 5^2 \to 2 \times 2 = 4` ✗, then the grid's amber
  row 0 and column 0 flash ("the zero choices") and the count `9` ✓.
- L3 card "Trap 2" red row `3 + 3 = 6` ✗. L4 a sweep across the grid: each row lights with all three columns, `3 \times 3` ✓.
- L5 card "Trap 3": red `10^3 \to 3 + 1 = 4` ✗ (red base 10). L6 rows `10^3 = 2^3 \times 5^3`, `4 \times 4 = 16` ✓.
- L7 card "Trap 4": `8 \times 4 = 2^3 \times 2^2` (both blue). L8 red `4 \times 3 = 12` ✗, then `2^3 \times 2^2 = 2^5`,
  `5 + 1 = 6` ✓ (32 has 6 divisors; show `= 32` small).

**tips** L1 the nine divisors of 100 as tiles in one row (x 160–1760, y ≈ 520): 1 2 4 5 10 20 25 50 100.
L2 green arcs above the row join 1–100, 2–50, 4–25, 5–20 as each is said; small `\times = 100` on each arc.
L3 an amber loop from `10` to itself, row `10 \times 10 = 100`, then `4 \text{ pairs} + 1 = 9` (odd).
L4 pill "odd count ⇔ perfect square" (≥ 56 px).

**summary** (the screenshot frame, keep clean): the formula card big (`n = p^a q^b r^c \Rightarrow (a+1)(b+1)(c+1)`), Figure G
small with `3 × 3 = 9`, pill "+1 = the zero choice". L3 three mini reminders: "`6^4`: primes first", "360: odd = no 2s",
"`2n`: one more row". Last line = `<SignOff start={at(scene, 3, 0.6)} text="Happy dividing!" />` (`at` is 0-based: line 4).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Count Divisors` / `Without Listing` (96 px; check the 560 px column; shorten to
`No Listing!` if it wraps), figure: Figure G (the 3 × 3 grid of 100 with its blue/teal headers and the amber zero row/column),
big. The formula `(a+1)(b+1)` may appear small under it. Never an example's answer (no 25, 6, 72).

## Meta (videos/2026-11-12-divisor-count/meta.json, already written)
Add the chapter list from `tts.py` into the description where it says `<chapters>`, nothing else.
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-divisor-count <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Use the mean-sum short's header (`style` brisk, `line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true). Lines (reword
only for TTS):
```
hook:   "AMC eight formula! How do you count divisors without listing them?"
proof:  "One hundred is two squared times five squared. A divisor picks some twos and some fives."
        "Twos: zero, one or two. That's three choices, because zero counts!"
        "Fives: zero, one or two. Three more. Every pair makes one divisor."
        "Three times three: nine divisors. That's two plus one, times two plus one!"
use:    "Six to the fourth? Primes first: two to the fourth times three to the fourth."
        "Four plus one, times four plus one. Five times five: twenty-five divisors!"
reveal: "Save this for the AMC 8! Which formula should I do next? Tell me below!"  (hold 0.8)
```
- **hook** frame 0: the card `(a+1)(b+1)` (96 px) at y ≈ 385 and Figure G's EMPTY grid with its headers (cells 230 × 160 px,
  centred, top y ≈ 620), no cell values. No fade-in.
- **proof** L1 row `100 = 2^2 \times 5^2` above the grid; the blue and teal header tokens bounce. L2 row headers `0, 1, 2` →
  `1, 2, 4` (amber 0 glows, whoosh). L3 column headers → `1, 5, 25`; cells fill 1, 5, 25, 2, 10, 50, 4, 20, 100 (`SFX.click`
  on every 2nd). L4 readout `3 × 3 = 9`, zoom 1.3 on the amber zero row and back.
- **use** card `6^4`, rows `= 2^4 \times 3^4` (L1), `(4+1)(4+1) = 5 \times 5` (L2) and the 5 × 5 dot grid filling; answer chip `25` pops
  on "twenty-five" (riser 31 frames before, chime at line end).
- **reveal** `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (empty grid + card, same place)
  for a clean loop.
Every number in the short comes from the long video (100, 2, 5, 3, 9, 1, 4, 10, 20, 25, 50, 6, 4, 5, 25), checked in verify.py.
