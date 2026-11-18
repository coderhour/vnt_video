# Build brief: 2026-11-12-quadratic-formula

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). Model in tone and build: `studio/src/videos/2026-11-11-factoring-identities/`
(tile/area pieces, right-panel rows) and `2026-11-11-pythagorean-theorem/`. No `question_id`: `meta.json` has `"contest": "AMC 10"`,
`"formula": "amc10-quadratic"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (84 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list each
rewording). Line numbers below are 1-based per scene. Expect ≈ 10–10.5 min (1330 words; siblings of that size ran 10–11 min).

## Colours (fixed for the whole video, figure AND KaTeX)
- Formula coefficients: **a** = violet `C.violet` #7b61ff, **b** = amber `C.amber` #f59f0a, **c** = blue `C.blue` #3c83f6.
  `x` and `w` stay ink. KaTeX card:
  `x = \dfrac{-{\color{#f59f0a}b} \pm \sqrt{{\color{#f59f0a}b}^2 - 4{\color{#7b61ff}a}{\color{#3c83f6}c}}}{2{\color{#7b61ff}a}}`
- **D** (discriminant, the radicand b² − 4ac) = primary green `C.primary` #0cc281: from `disc` L1 on, the radicand of the formula card
  sits on a `C.primarySoft` rounded box, and every `D` / `D = …` row uses a green `D`.
- Tiles (proof): x² tile pale grey `#eef0f6` + 3 px ink outline; strips amber tint `rgba(245,159,10,0.18)` + amber outline (they are
  the b-term); the missing corner = DASHED green outline, filled `C.primarySoft` once it is added.
- Numeric examples: when a number plays a coefficient's role, put a small coloured role tag above it ("a = 1" violet, "b = −5" amber,
  "c = 6" blue), and keep the number itself ink. **Example 2**: the problem's letter a genuinely is the leading coefficient, so it is
  violet; the last `a` (the constant) gets a blue "c" tag. **Example 3**: the problem's a sits in the b slot — keep the letter a INK
  there and tag it amber "b"; tag `(a^2 - 13)` blue "c" and the x² with violet "a = 1". Never recolour a/b/c for anything else.
- Wrong moves red `C.red`, correct answers success green `C.green`.

## Formula card (says, disc, summary, thumbnail, short)
The KaTeX card above, ≥ 96 px (fits ~1100 px wide). Built term by term on `says` L3 ("minus b" → "±" → root → "over two a").

## Scenes

**intro** (frame 0, no fade): big centred `x^2 + 4x + 5 = 0` (≥ 120 px) with three chips below: `2 solutions` · `1 solution` · `none`
and a "?" pulsing. **No graph of this parabola anywhere before disc L7** (it would show "none"). L2: title "The Quadratic Formula"
(≥ 96 px) and the formula card small under it (preview; no D box yet).

**says** L1 `{\color{#7b61ff}a}x^2 + {\color{#f59f0a}b}x + {\color{#3c83f6}c} = 0` built term by term, tag "quadratic equation".
L2 pill `a \ne 0`; ghost demo: the `ax^2` term greys out with a red ✗ ("no x²"). L3 formula card builds. L4 the `±` glows; two
copies drop out under it: one with `+`, one with `−` (arrows), small grey note "usually".

**check** (right panel rows, one per line, never skip): L1 `x^2 - 5x + 6 = 0` with tags a = 1, b = −5, c = 6.
L2 rows `{\color{#f59f0a}b}^2 = (-5)^2 = 25`, `4{\color{#7b61ff}a}{\color{#3c83f6}c} = 4 \cdot 1 \cdot 6 = 24`,
`25 - 24 = 1`, `\sqrt{1} = 1`. L3 `x = \dfrac{5 \pm 1}{2}` → chips `x = 3`, `x = 2` (green). Keep this row visible small for traps.

## Proof figure T: the tiles — THE key visual, build it exactly
Maths coords, y up, unit = 70 px; place the figure on the left (≈ 900 px wide incl. moves); rows in a right panel.
The unknown x is drawn 5 units long, half-strips 3 units. **Letters/edge numbers only — no unit grid, no cell lines** (kids would count
64 cells against the spoken 16). The drawing isn't to scale for x = 1; never print 5 on an x edge.
- S = x² tile (0,0)–(5,5), grey; edge labels `x` (bottom, left); inside `x^2`.
- R = 6x strip (5,0)–(11,5), amber; bottom label `6`, right edge `x`; inside `6x`.
- Halves: R1 = (5,0)–(8,5), R2 = (8,0)–(11,5) (each bottom `3`, inside `3x`, own outline).
- R2's path to the top slot TOP = (0,5)–(5,8), one leg at a time, ~25 frames each, labels riding with it:
  (i) slide right (+1.5,0) → (9.5,0)–(12.5,5); (ii) rotate 90° about its centre (11,2.5) → (8.5,1)–(13.5,4)
  (swept corners stay at x ≥ 8.08, clear of R1); (iii) lift (0,+4.5) → (8.5,5.5)–(13.5,8.5); (iv) slide left (−8.5,0) →
  (0,5.5)–(5,8.5) (above S and R1); (v) drop (0,−0.5) → (0,5)–(5,8). Now its left edge reads `3`, top edge `x`.
  Checked: no state overlaps S or R1.
- Corner K = (5,5)–(8,8): dashed green, label `?` then `3 \times 3 = 9`.
- Whole square (0,0)–(8,8): thick green outline; edges labelled `x + 3` (bottom, left), split ticks at 5.
- Right side helper (right panel, under the rows): a small plain square of side 4 at 40 px/unit (160 px), labelled area `16`, side `4`
  (no grid). Total 25 + 15 + 15 + 9 = 64 drawn units is in verify.py; never shown.

**proof1** (7 lines):
- L1 row `x^2 + 6x = 7`. L2 S draws, then R; tags `x^2`, `6x`. L3 dashed cut at x = 8, halves tint separately, R2 does legs (i)–(v)
  (the whole move fits in L3; if the line is short, finish in the first 20 frames of L4).
- L4 K dashed green with `?`, then label `3 \times 3 = 9`. L5 K fills green (pop), whole-square outline, edges `x + 3`; rows
  `x^2 + 6x + 9 = 7 + 9` then `(x + 3)^2 = 16`; the 4 × 4 helper square appears labelled `16`.
- L6 helper's side gets `4`; rows `x + 3 = 4 \;\text{or}\; x + 3 = -4` (small grey note `(-4)^2 = 16`) → `x = 1 \;\text{or}\; x = -7`.
- L7 title chip over the figure: "Completing the square" (≥ 60 px).

**proof2** (10 lines; the same figure, relabelled; max 4 rows visible, older rows slide up and fade):
- L1 row `{\color{#7b61ff}a}x^2 + {\color{#f59f0a}b}x + {\color{#3c83f6}c} = 0`; figure resets to S + whole strip R.
- L2 rows `x^2 + \dfrac{b}{a}x + \dfrac{c}{a} = 0` → `x^2 + \dfrac{b}{a}x = -\dfrac{c}{a}` (the `c/a` term travels across the `=`).
- L3 strip label `6` → `\dfrac{b}{a}`, inside `\dfrac{b}{a}x`; cut, halves labelled `\dfrac{b}{2a}`; R2 replays legs (i)–(v) fast (~15 f each).
- L4 K dashed, label `\left(\dfrac{b}{2a}\right)^2 = \dfrac{b^2}{4a^2}`.
- L5 K fills; row `\left(x + \dfrac{b}{2a}\right)^2 = \dfrac{b^2}{4a^2} - \dfrac{c}{a}`; edges `x + \dfrac{b}{2a}`.
- L6 side row `\dfrac{c}{a} = \dfrac{4ac}{4a^2}`. L7 row `\left(x + \dfrac{b}{2a}\right)^2 = \dfrac{b^2 - 4ac}{4a^2}`.
- L8 row `x + \dfrac{b}{2a} = \pm\dfrac{\sqrt{b^2 - 4ac}}{2a}`, with a small grey note `\sqrt{4a^2} = 2|a|`, "± covers the sign" (≥ 40 px).
- L9 the `\dfrac{b}{2a}` moves across → the formula card, big, centred, boxed — strong motion beat (shotcraft reveal), chime at END.
- L10 mini side-by-side: finished tile square + formula card, caption chip "completing the square, once with letters". Hold 1.5 s.

## disc (8 lines) — Figure G: one parabola that slides
Axes: x from −1 to 5, y from −2 to 6, unit 70 px, x-axis thick, NO tick numbers. Parabola y = x² − 4x + k drawn for x ∈ [−0.3, 4.3].
- L1 the formula card returns; its radicand gets the green box, label `D` under it. L2 axes + parabola at k = 3; its two x-axis
  crossings (1,0), (3,0) get green dots tagged "solution". NO equation printed on the graph.
- L3 label `D > 0` (green), dots pulse. L4 parabola slides up to k = 4 (the two dots slide together and merge at (2,0)), label `D = 0`.
  L5 slides up to k = 5 (vertex (2,1)), dot fades, label `D < 0`. (verify.py: k = 3, 4, 5 → D = 4, 0, −4.)
- L6 back to the hook equation: row `D = 4^2 - 4 \cdot 1 \cdot 5 = 16 - 20 = -4`. L7 the hook's chip `none` turns green, big
  "NO real solutions" — reveal, chime at END. From here the hook's parabola y = x² + 4x + 5 may appear (vertex (−2,1); own axes,
  x −5..1). L8 row `x^2 + 4x + 5 = (x + 2)^2 + 1 \ge 1` ✓.

## ex1, ex1-solve (own example, no choices) — Figure R
Rectangle drawn true to proportion: width ≈ 2.32 units, length ≈ 4.32, at 120 px/unit (≈ 280 × 520 px), left side. Labels `w`
(short side), `w + 2` (long side), inside `\text{area} = 10`. No `2.32` before ex1-solve L7.
- ex1 L1 rectangle draws; labels; "w = ?".
- ex1-solve rows, one per line: L1 `w(w + 2) = 10`. L2 `w^2 + 2w = 10` → `w^2 + 2w - 10 = 0`. L3 small grey pill
  "× = −10 and + = 2? no whole numbers" ✗, then tags a = 1, b = 2, c = −10. L4 `D = 2^2 - 4 \cdot 1 \cdot (-10) = 4 + 40 = 44`.
  L5 `\sqrt{44} = \sqrt{4}\,\sqrt{11} = 2\sqrt{11}`. L6 `w = \dfrac{-2 \pm 2\sqrt{11}}{2} = -1 \pm \sqrt{11}`.
  L7 red struck `-1 - \sqrt{11} < 0` ✗; green answer `w = \sqrt{11} - 1 \approx 2.32` (never spoken as a decimal); the `w` label
  on the figure becomes `\sqrt{11} - 1`; chime at END. During the 1 s hold, optional small check row
  `(\sqrt{11} - 1)(\sqrt{11} + 1) = 11 - 1 = 10` ✓.

## ex2, try2, ex2-solve (bank c1-588, choices as in the bank)
- ex2 L1 card `{\color{#7b61ff}a}x^2 + 6x + {\color{#7b61ff}a} = 0` (blue "c" tag over the last a, amber "b" tag over 6).
  L2 "How many integers a give two different real solutions?" L3 chips (A) 2 (B) 4 (C) 5 (D) 6 (E) 7. try2: standard pause card,
  `<Countdown seconds={5}>`.
- ex2-solve L1 row `D > 0`. L2 `D = 6^2 - 4 \cdot a \cdot a = 36 - 4a^2`. L3 `36 - 4a^2 > 0 \Rightarrow a^2 < 9`; number line −3..3
  with open circles at ±3, integer dots −2, −1, 0, 1, 2 lit (no count shown). L4 the 0 dot turns red, row
  `a = 0:\; 6x = 0` "one solution". L5 dots −2, −1, 1, 2 green, chip B (4) green — answer reveal, chime at END. 4 must not
  appear as a count before L5. L6 chip C (5) grey "with 0", chip A (2) grey "positive only". L7 dots ±3 amber with
  `a = \pm 3:\; D = 36 - 36 = 0`; chip D (6) "D ≥ 0", chip E (7) "D ≥ 0, with 0".

## ex3, try3, ex3-solve1, ex3-solve2 (bank c1-476, choices as in the bank)
- ex3 L1 card `x^2 + ax + (a^2 - 13) = 0` with role tags (violet "a = 1" over x², amber "b" over the ink a, blue "c" over the
  bracket). L2 "How many integers a make both solutions integers?" + chips (A) 3 (B) 4 (C) 6 (D) 8 (E) 9. try3: pause card.
- ex3-solve1 rows: L1 `x = \dfrac{-a \pm \sqrt{D}}{2}`. L2 `x_1 - x_2 = \sqrt{D}`, tag "integer − integer = integer" →
  `D = \text{perfect square}`. L3 `D = a^2 - 4(a^2 - 13)`. L4 `= a^2 - 4a^2 + 52 = 52 - 3a^2`. L5 `52 - 3a^2 \ge 0 \Rightarrow 3a^2 \le 52`.
  L6 `a^2 \le 17` (grey note `52 \div 3 \approx 17.3`), number line −4..4.
- ex3-solve2: a table, columns `a`, `D = 52 - 3a^2`, `square?`. L1 rows `0 → 52` ✗, `\pm 2 → 40` ✗. L2 `\pm 1 → 49 = 7^2` ✓.
  L3 `\pm 3 → 25 = 5^2` ✓. L4 `\pm 4 → 4 = 2^2` ✓. L5 row `a = 3:\; \dfrac{-3 \pm 5}{2} = 1,\ -4` ✓.
  L6 a small table of all six with their roots (from verify.py): 1 → 3, −4; −1 → 4, −3; 3 → 1, −4; −3 → 4, −1; 4 → −1, −3; −4 → 3, 1,
  plus note "a, √D: same parity → top even". L7 chip C (6) green — answer reveal, strong beat, chime at END. 6 must not appear as a
  count before L7. L8 chip A (3) "positive only", chip D (8) "no square test", chip E (9) "… and 0". L9 chip B (4) "missed 4 = 2²".

## traps
L1 `x^2 - 5x + 6`, the `-5` glows amber with tag "b = −5". L2 red ✗ `\dfrac{-5 \pm 1}{2} = -2,\ -3`; green ✓ `\dfrac{5 \pm 1}{2} = 3,\ 2`.
L3 red ✗ `5 + \dfrac{1}{2}`; green ✓ `\dfrac{5 + 1}{2} = 3` (the fraction bar flashes under the whole top). L4 `x^2 = 3x + 4`, red
"c = 4?" ✗. L5 `x^2 - 3x - 4 = 0` with tags b = −3, c = −4 ✓.

## tips
L1 card: "whole-number a, b, c  +  D a perfect square  ⇒  it factors". L2 `D = 1`, `x^2 - 5x + 6 = (x - 2)(x - 3)`.
L3 `x_1 + x_2 = \dfrac{-b + \sqrt{D}}{2a} + \dfrac{-b - \sqrt{D}}{2a} = -\dfrac{b}{a}`, the two √D parts strike out. (One line only:
Vieta has its own video; nothing more about it here.)

## summary (the screenshot frame)
Card: formula card (≥ 72 px) + pills `a \ne 0`, "= 0 on one side first" + a D strip "D > 0: 2 · D = 0: 1 · D < 0: none" + the
finished tile square small. L2 tile mini glows. L3 D strip glows. L4 three mini reminders: "Rectangle: plug in", "Count a: D > 0, a ≠ 0",
"Whole roots: D a square" (no answers). Last line = `<SignOff start={at(scene, 4, 0.6)} text="Happy solving, see you soon!" />`.

## Thumbnail (`Thumb` on `ThumbFrame`)
Chip `AMC 10 Formula`. Hook lines `Where does` / `±√ come from?` (96 px; the `±√` in amber/green, fit the 560 px column; check it). Figure: Figure T big at the moment
before L5 — S, R1, R2 in its top slot, the corner K dashed green with a big `?` — and the formula card under it (formula is not an
answer). Letters only, no example answers.

## Meta
`videos/2026-11-12-quadratic-formula/meta.json` is written; add the chapter list from `tts.py` into the description where marked.

## Short (short/narration.json, ~32–36 s; 1080 × 1920; chip "AMC 10 · Core Formula", no challenge number)
Figure T re-laid out big (unit ≈ 100 px, centred at y ≈ 1050), formula card on top (≥ 84 px, y ≈ 400).
Suggested lines (builder may tune for TTS, keep the numbers):
- **hook** "AMC ten formula! Where does the quadratic formula come from?" — frame 0: formula card + S and the whole strip R (no fade).
- **proof** (reuses proof1, the strongest motion; something changes every 2–3 s; SFX.whoosh on R2's legs):
  "Solve x squared plus six x equals seven. x squared is a square tile, and six x is a strip." /
  "Cut the strip in half, and wrap the halves around the square." / "One corner is missing: three by three. Add nine to both sides!" /
  "Now x plus three, all squared, is sixteen. So x is one, or minus seven." / "Do the same with letters, and out pops the formula!"
  (zoom ~1.3 on the finished square, then the card glows).
- **use** (the long video's hook, answered in `disc`): "The part under the root counts the solutions. For x squared plus four x plus five,
  it's sixteen minus twenty: minus four." / "Negative, so NO real solutions!" — rows `D = 16 - 20 = -4`; answer chip "no real solutions"
  pops on "NO" (SFX.riser 31 frames before, chime at line end).
- **reveal** "Save this for the AMC 10! Which formula should I do next? Tell me below!" with `<CtaPill start={at(scene, 0)} />`;
  the figure returns to frame 0's state (S + whole strip R, card on top, same place) for a clean loop.
Numbers in the short: 6, 7, 3, 9, 16, 1, −7, 4, 5, 20, −4 only (all from the long video; checked in verify.py).
