# Build brief: 2026-11-19-completing-the-square

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). App-first video (`"mp4": "pending"` in meta.json). No `question_id`: meta has `"contest": "AMC 10"`,
`"formula": "amc10-completing-square"`. Explainer `badge`: `AMC 10 Core Formula`.

`narration.json` (74 lines, ~1070 words) and `verify.py` are the contract: don't change maths or meaning; reword only for TTS and
list every rewording. Line numbers below (L1, L2…) are 1-based per scene; `at(scene, i)` in code is 0-based. Expect ≈ 8:30–9:00 before the challenge scenes (siblings ran
≈ 0.5 s per word). The `last-answer` / `challenge` scenes are added later by `challenges.py`; don't write them.

Closest sibling to copy from: `studio/src/videos/2026-11-12-quadratic-formula/` (its tile proof of x² + 6x, `parts.tsx`,
`common.tsx`). Copy helpers into this folder; never edit `studio/src/lib/` or `Root.tsx`. This video's tile proof is for
x² + 10x and is NOT solving an equation: it rewrites an expression, then goes to the vertex. Don't reuse the quadratic video's
"= 7" rows.

## Colours (fixed for the whole video, figure AND KaTeX)
- **b** and everything made from it (the 10x strip, its halves, `b`, `b/2`, `10`, `5` as half of 10, `-6`, `-4y`…) = amber
  `C.amber` #f59f0a; strip tint `rgba(245,159,10,0.18)` + amber outline.
- **the corner** (b/2)², i.e. 25, 9, 4y², 100, the "take it back out" term = primary green `C.primary` #0cc281; empty corner =
  DASHED green outline, filled `C.primarySoft` once it's added.
- **a** (number in front) = violet `C.violet` #7b61ff (only in `says` L3–4, `proof-vertex` L6, `ex1`, trap 3). **c** = blue
  `C.blue` #3c83f6 (only in `says` L3–4).
- x, y, n, m, d stay ink. x² tile pale grey `#eef0f6` + 3 px ink outline.
- Wrong moves red `C.red`; correct answers / checks success green `C.green` (✓ chips). Don't use violet/blue for anything else.
- Every "completed square" bracket, e.g. `(x+5)^2`, sits on a faint green rounded box (`C.primarySoft`) whenever it is first formed,
  so kids see "this is the square we built".

## Formula card (says, summary, thumbnail)
Line 1 (≥ 80 px): `x^2 + {\color{#f59f0a}b}x = \left(x + \dfrac{\color{#f59f0a}b}{2}\right)^2 - {\color{#0cc281}\left(\dfrac{b}{2}\right)^2}`
Line 2 (≥ 56 px): `{\color{#7b61ff}a}x^2 + {\color{#f59f0a}b}x + {\color{#3c83f6}c} = {\color{#7b61ff}a}\left(x + \dfrac{\color{#f59f0a}b}{2{\color{#7b61ff}a}}\right)^2 + {\color{#3c83f6}c} - \dfrac{{\color{#f59f0a}b}^2}{4{\color{#7b61ff}a}}`
Line 3 (pill): `\text{vertex at } x = -\dfrac{\color{#f59f0a}b}{2{\color{#7b61ff}a}}`. Check line 2 fits ≤ 1760 px wide.

## Figure T: the tiles (intro, proof-tiles, thumbnail) — THE key visual, build exactly
Screen px, y down, figure on the LEFT half; right panel x ≥ 1080 holds rows. Not to scale (x is unknown): x = 300 px, half of
ten = 125 px. **Letters/edge numbers only, no unit grid.** Text labels stay upright when a piece rotates.
- **S** = x² tile (200,200)–(500,500), grey. Labels `x` under the bottom edge at (350,545) and left of the left edge at (160,350);
  inside `x^2`.
- **R** = 10x strip (540,200)–(790,500), amber. Labels `10` under bottom (665,545), `x` right of right edge (825,350); inside `10x`.
- **Cut** (proof-tiles L3): a dashed ink line draws top→bottom at x = 665 (~20 frames), then the halves part:
  **R1** = (540,200)–(665,500) stays; **R2** = (665,200)–(790,500) slides +20 px → (685,200)–(810,500). Each has its own amber
  outline, bottom label `5`, inside `5x`; the `10` label fades out.
- **R1 → right of S** (L4, first half of the line, ~35 frames): slide left to (500,200)–(625,500). Labels: `5` above its top
  edge at (562,175), `x` stays on S's left.
- **R2 → under S** (L4, second half; one leg at a time, ~25 frames each, labels hidden while it rotates, then re-placed):
  (i) slide right +120 → (805,200)–(930,500), centre (867.5,350);
  (ii) rotate 90° about its centre → (717.5,287.5)–(1017.5,412.5) (clear of R1, which ends at x = 625);
  (iii) drop +212.5 → (717.5,500)–(1017.5,625);
  (iv) slide left −517.5 → (200,500)–(500,625), under S. Labels: `5` left of its left edge at (165,562); `x` moves from S's
  bottom edge to under R2 at (350,660); inside `5x`.
- **Big square** (L5): dashed ink outline (200,200)–(625,625) draws; labels `x + 5` above the top edge (412,150) and right of the
  right edge (690,412) (the right label sits beside the corner; keep 25 px clear). **Corner K** = (500,500)–(625,625): dashed green
  outline, empty, a green `?` inside pulses.
- L6: K fills `C.primarySoft`; edge labels `5` (right edge, 650,562 — shift the `x + 5` label up to (690,350) so they don't touch)
  and `5` (under, 562,650); inside `25`. Small amber row on the panel: `5 = 10 \div 2`.
- L7: K lifts out (+40,+40, ~20 frames) and dims to 35 %, a green `- 25` tag beside it. Panel row:
  `x^2 + {\color{#f59f0a}10}x = (x+5)^2 - {\color{#0cc281}25}`.
- L8: panel rows, one per half-line: `(x+5)^2 = (x+5)(x+5)` → `= x^2 + 5x + 5x + 25` → `= x^2 + 10x + 25`; grey note
  "true for every x, not just tile sizes".
- L9: the 10 / 5 / 25 labels swap to `b`, `\tfrac b2`, `\left(\tfrac b2\right)^2` (crossfade), and row 1 of the formula card
  appears under the rows.

## Scenes

**intro** (frame 0, no fade): Figure T in its L5 state (S, R1 right, R2 under, dashed corner K with `?`), and big
`x^2 + 10x` (≥ 96 px) above it, x labels only (no 5s and no `5x` inside the strips yet; strip insides blank). L1 on "Add twenty-five": K fills green with `+25`, the big
outline draws and `(x + 5)^2` appears under the title (chime-free; light pop). L2 nothing new. L3: three small chips on the right,
one per phrase: "lowest point" (tiny parabola icon with a dot at its bottom), "circle center" (tiny circle with a dot).

**says** (formula card builds on the right/centre): L1 card line 1, term by term: left side → `(x + b/2)^2` → `-(b/2)^2`.
L2 four word chips under it, one per beat: "halve b" → "square it" → "add it inside" → "take it back out" (the last points
to the green term). L3 pills `any x`, `any b (+ or −)`, then card line 2's left side `ax^2 + bx + c` with pill `a \ne 0`.
Row `a\left(x^2 + \dfrac{b}{a}x\right) + c` ("factor out a"). L4 card line 2's right side.

**check** (rows): L1 `\dfrac{6}{2} = 3`, `3^2 = 9`, then `x^2 + 6x = (x+3)^2 - 9`. L2 two columns under `x = 1`:
left `1 + 6 = 7`, right `4^2 - 9 = 16 - 9 = 7`, green ✓ between them.

**proof-tiles**: Figure T, as specified above (L1 S + R appear; L2 labels; L3 cut; L4 the two moves; L5–L9).

**proof-vertex** (Graph V, left; rows right). Coordinate plane, unit 40 px, screen `sx = 540 + 40·X`, `sy = 780 − 40·Y`;
X ∈ [−11, 5], Y ∈ [−1, 16] (screen x 100–740, y 140–820). Axes ink, light grid every 1, numbers every 5.
- L1 row `y = x^2 + 10x + 30`. No curve yet.
- L2 rows `= (x+5)^2 - 25 + 30` then `= (x+5)^2 + 5` (the `-25 + 30 = +5` gets its own small amber-free step tag).
- L3 tag under the square: `(x+5)^2 \ge 0`; `= 0` when `x = -5`. Curve draws: `y = (x+5)^2 + 5` for X ∈ [−8.3, −1.7], primary
  green, 5 px.
- L4 dot at (−5, 5) → screen (340, 580), label `(-5, 5)` and chip "vertex = lowest point". Dashed guides to both axes.
- L5 ghost `y = x^2` (grey dashed, X ∈ [−4, 4]) with its vertex dot at the origin (540,780). A copy slides LEFT 5 units
  (−200 px, ~30 frames, arrow "5 left"), then UP 5 (−200 px, ~30 frames, arrow "5 up"), landing exactly on the green curve.
- L6 row `\text{vertex: } x = -\dfrac{\color{#f59f0a}b}{2{\color{#7b61ff}a}} = -\dfrac{10}{2} = -5`. Then a small inset
  (bottom-right of the graph): a downward parabola icon with its top dot, tag "a < 0: highest point".
- L7 tie-back: the Figure T mini (finished square with green corner) next to the vertex dot; hold 1.5 s.

**ex1** (no choices): L1 question card: "What is the smallest value of" `2x^2 - 12x + 23` "?" (the 2 violet "a" tag).
**ex1-solve** rows, one per line, never skip:
L1 chip "smallest value → complete the square". L2 `2x^2 - 12x + 23 = 2(x^2 - 6x) + 23`. L3 `\dfrac{-6}{2} = -3`, `(-3)^2 = 9`,
then `x^2 - 6x = (x-3)^2 - 9`. L4 `= 2\big[(x-3)^2 - 9\big] + 23 = 2(x-3)^2 - 18 + 23` (the 2 → 9 arrow, `2 \cdot 9 = 18`).
L5 `= 2(x-3)^2 + 5`; tag `(x-3)^2 = 0 \text{ at } x = 3`. L6 answer chip `5` green, strong beat, chime at END of the line. The value
5 must not appear before L5's row (L5 row is the derivation; the answer chip lands on L6). Optional after L6: a small graph of
`y = 2(x-3)^2 + 5` with the vertex dot (3, 5).

**ex2**: L1 card: "n is a positive integer, and" `n^2 + 20n + 12` "is a perfect square." L2 "What is the sum of all such n?" + chips
(A) 3 (B) 13 (C) 16 (D) 23 (E) 36 as they're read. **try2**: standard pause card, `<Countdown seconds={5}>`, card stays visible.
**ex2-solve** rows (right), keep the card small top-left:
L1 `\dfrac{20}{2} = 10`, `10^2 = 100`, `100 - 12 = 88`. L2 `n^2 + 20n + 12 = (n+10)^2 - 88`; then `= m^2,\ m \ge 0`.
L3 `(n+10)^2 - m^2 = 88` with tag "difference of squares". L4 `(n+10-m)(n+10+m) = 88`.
L5 tags: second factor `> 0` ⇒ first `> 0`; sum `= 2(n+10)`: even. L6 "same parity", "odd × odd = odd", "88 even ⇒ both even".
L7 four pair cards `1 \times 88`, `2 \times 44`, `4 \times 22`, `8 \times 11`; on "Out go" the first and last get red strikes
("odd · even"), the other two glow. L8 `2 + 44 = 46`, `46 \div 2 = 23 = n + 10`, `n = 13`. L9 `4 + 22 = 26`, `26 \div 2 = 13 = n+10`,
`n = 3`. L10 `13 + 3 = 16`, chip C green — answer reveal, chime at END. 16 must not show before L10. L11 chips D (23) "n + 10, not n",
E (36) "23 + 13: n + 10 values", A (3) and B (13) "only one n" — grey with red ✗, each appearing on its words.
(Optional green check rows if space: `13^2 + 260 + 12 = 441 = 21^2`, `9 + 60 + 12 = 81 = 9^2` — verified, not narrated; skip
unless they fit cleanly.)

**ex3**: L1 "x and y are positive integers." L2 equation `x^2 - 4xy + 5y^2 = 425` (≥ 72 px; `-4y` amber when solving).
L3 "How many pairs (x, y) work?" + chips (A) 6 (B) 8 (C) 10 (D) 12 (E) 16. **try3**: pause card, `<Countdown seconds={5}>`.
**ex3-square** rows: L1 chip "treat y as a number": `x^2 - ({\color{#f59f0a}4y})x`. L2 `\dfrac{-4y}{2} = -2y`, `(-2y)^2 = 4y^2` (green).
L3 `x^2 - 4xy = (x - 2y)^2 - 4y^2`. L4 `(x-2y)^2 - 4y^2 + 5y^2 = 425` → `(x-2y)^2 + y^2 = 425`. L5 `d = x - 2y`, `d^2 + y^2 = 425`.
**ex3-count**: L1 `y^2 < 425`, `20^2 = 400`, `21^2 = 441`, so `1 \le y \le 20`. Then a 4 × 5 grid of small cells "y: 425 − y²"
for y = 1..20 fills (values from verify.py `table`, grey, ≥ 40 px). L2 the six perfect squares turn green with their roots:
y = 5 → 400 = 20², 8 → 361 = 19², 13 → 256 = 16², 16 → 169 = 13², 19 → 64 = 8², 20 → 25 = 5². L3 those six y values glow.
L4 grid collapses into a table: columns `y`, `d`, `2y + d`, `2y - d`; row `x = 2y \pm d`, counter "12 tries".
Rows (from verify.py): 5 | ±20 | 30 | −10 · 8 | ±19 | 35 | −3 · 13 | ±16 | 42 | 10 · 16 | ±13 | 45 | 19 · 19 | ±8 | 46 | 30 ·
20 | ±5 | 45 | 35. Reveal the `2y + d` column and the `2y − d` column on L4–L7 as narrated: L5 the −10 cell red "Out!" with
`10 - 20 = -10`; L6 the −3 cell red with `16 - 19 = -3`; L7 the remaining minus cells green, the 10 cell (y = 13) ringed with
`26 - 16 = 10`. No running count of "good" cells before L8. L8 "12 − 2 = 10", chip C green — strong beat (shotcraft reveal card),
chime at END. L9 chips D (12) "no positive check", A (6) "plus d only", B (8) "dropped y = 5, 8". L10 chip E (16) "> 12 tries".

**traps** (three cards, red ✗ then green ✓):
L1 red ✗ `x^2 + 10x = (x+5)^2`; green ✓ `(x+5)^2 = x^2 + 10x {\color{#0cc281}+ 25}`. L2 `(x-3)^2 = 0`: red ✗ `x = -3`,
green ✓ `x = 3`. L3 red ✗ `2(x-3)^2 - 9 + 23 = \ldots + 14`; green ✓ `2 \cdot 9 = 18`, `-18 + 23 = 5`.

**tips** (circle; plane on the right, unit 40 px, `sx = 960 + 40·X`, `sy = 440 − 40·Y`, X ∈ [−3, 9], Y ∈ [−9.5, 1.5]
(screen x 840–1320, y 380–820); rows on the left x 100–800; centre (3, −4) → (1080, 600), radius 200 px):
L1 row `x^2 - 6x + y^2 + 8y = 0`. L2 `+9`, `+16` tags (green) on both sides, then `(x-3)^2 + (y+4)^2 = 25`. L3 circle draws: centre
(3, −4), radius 5 (passes through the origin, a nice check: dot at (0,0)); labels `\text{center } (3, -4)`, `r = \sqrt{25} = 5`;
red ✗ chip `r = 25`. Keep it all within the stage.

**summary** (the screenshot frame): formula card (lines 1–3) + chip row "halve b · square it · add it · take it back out" +
the Figure T mini (finished square, green corner). L2 three one-line reminders (no new numbers beyond the narrated ones):
"Smallest value: 5", "Perfect square: 16", "Two squares: 10 pairs". Last line
`<SignOff start={at(scene, 2, 0.1)} text="Fill in that corner!" />` (`at` is 0-based: index 2 = summary L3).

## Thumbnail (`Thumb` on `ThumbFrame`)
Chip `AMC 10 Formula`. Hook `The Missing Corner` (96 px; "Corner" in green). Figure: Figure T big in its L5 state, the dashed
green corner with a big `?`, labels `x`, `5`, `x + 5`. Small `x^2 + 10x + \,?` under it. No example answers.

## Meta
`videos/2026-11-19-completing-the-square/meta.json` is written (title, description, tags). The chapter list from `tts.py` goes into
the description just before the "Vantee is not affiliated" footer, once the challenge scenes exist.
