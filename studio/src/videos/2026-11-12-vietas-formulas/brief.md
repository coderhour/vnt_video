# Build brief: 2026-11-12-vietas-formulas

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). Model in tone and build: `studio/src/videos/2026-11-11-factoring-identities/`
(AMC 10 algebra, rows on a panel) and `2026-11-11-pythagorean-theorem/`. No `question_id`: `meta.json` has `"contest": "AMC 10"`,
`"formula": "amc10-vieta"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (70 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
each rewording). Line numbers below are 1-based per scene. This is an algebra video: most visuals are KaTeX rows, so the
motion has to come from term-by-term builds, highlights that travel between rows, the box (proof1) and the line graph (proof1 L7).

## Colours (fixed for the whole video, figure AND KaTeX)
- roots: **r** = violet `C.violet` #7b61ff, **s** = amber `C.amber` #f59f0a. Everything "made of the roots" keeps their colours
  (`r + s` = violet r, amber s).
- coefficients: **b** = blue `C.blue` #3c83f6, **c** = magenta `#d6409f` (define `const MAG = '#d6409f'` locally; it is not in theme),
  **a** = ink #333 bold. The **sum** chip/box always has a blue outline (sum ↔ b), the **product** chip/box a magenta outline (product ↔ c).
- **D** (= b² − 4ac, proof2 only) = slate `#5b6b8c`. Primary green #0cc281 is NOT a variable colour in this video.
- Traps red `C.red` #ef4343; correct answers success green `C.green` #21c45d (answer chips only).
- In the examples numbers are ink; when a number plays the role of a, b or c, put a small coloured tag "a" / "b" / "c" above it
  (as in the factoring video). In Example 3, p and q are ink (their roles swap between the two equations; don't colour them).
- KaTeX: write the colours inline, `{\color{#7b61ff}r}`, `{\color{#f59f0a}s}`, `{\color{#3c83f6}b}`, `{\color{#d6409f}c}` (no custom macros:
  `\R` and `\S` are KaTeX built-ins). Below, `\R`, `\S`, `\B`, `\Cc` are SHORTHAND in this brief for those four inline strings.

## Formula card (says, summary, Thumb) — ≥ 72 px, built term by term as spoken
Row 0 (smaller, 60 px): `a x^2 + \B x + \Cc = 0`, roots `\R,\ \S`.
Row 1: `\R + \S = -\dfrac{\B}{a}` in a blue-outlined box labelled "sum".
Row 2: `\R\,\S = \dfrac{\Cc}{a}` in a magenta-outlined box labelled "product".

## Scenes

**intro** (frame 0, no fade): top centre `x^2 - 10x + 1 = 0` (≥ 96 px). Below it a graph of y = x² − 10x + 1 (left/centre),
maths coords x ∈ [−1, 11], y ∈ [−26, 8], 60 px per x-unit, 14 px per y-unit; vertex (5, −24). The curve is already drawn at
frame 0. Its two x-axis crossings are dots: violet at x = 5 − 2√6 ≈ 0.101, amber at x = 5 + 2√6 ≈ 9.899, labels
`5 - 2\sqrt6` (violet) and `5 + 2\sqrt6` (amber) on L1 as spoken, with a small wobbly "ugly!" tag.
L2: blue-outlined chip `\text{sum} = 10` on "exactly ten", magenta chip `\text{product} = 1` on "exactly one" (pop + soft tick each);
title "Vieta's Formulas" (≥ 96 px) on "Let's see why".

**says** L1 big `a x^2 + \B x + \Cc = 0` builds term by term; small graph (any upward parabola with two crossings) beside it.
L2 crossings labelled `\R` and `\S`; formula row 1 builds (`\R + \S` then `= -\dfrac{\B}{a}`). L3 row 2 builds; pill "no solving!".
L4 three pills appear in order: "a ≠ 0", "= 0 on one side", "double root counts twice".

**check** (rows on the right, one per line; the formula card stays small top left):
L1 `x^2 - 5x + 6 = (x - 2)(x - 3)`, tags a = 1, b = −5 (blue), c = 6 (magenta) over the coefficients; roots `\R = 2`, `\S = 3`
(violet/amber 2 and 3). L2 `2 + 3 = 5` and `-\dfrac{-5}{1} = 5` ✓ (blue box). L3 `2 \times 3 = 6` and `\dfrac{6}{1} = 6` ✓ (magenta box).
L4 `x^2 - 6x + 9 = (x - 3)^2`, then `3 + 3 = 6` with both 3s drawn (one violet, one amber) and tag "count it twice".
L5 back to the hook equation small: `-\dfrac{-10}{1} = 10`, `\dfrac{1}{1} = 1` beside the two "ugly" roots.

## proof1 — THE key visual: the box (build exactly)
A 2 × 2 multiplication grid, centred-left, cells 230 × 150 px, 3 px outlines. Column headers above: `x` | `-\S`.
Row headers left: `x` | `-\R`. Each cell fills with a pale tint of its header colours (top-left grey #eef0f6, top-right amber
tint, bottom-left violet tint, bottom-right a violet/amber split tint). Rows go in a right panel, one per line.
- L1 roots chips `\R`, `\S`; text "build from the roots". L2 row `(x - \R)(x - \S)`; on "when x is r" the first bracket flashes
  and shows `= 0`; on "when x is s" the second bracket does the same.
- L3 the brackets fly to the headers (x and −r down the left, x and −s across the top). Cells fill ONE AT A TIME as spoken
  (~25 frames each): `x^2`, `-\S x`, `-\R x`, `+\R\S`. For the last cell show the sign rule small: `(-\R)(-\S) = +\R\S`.
- L4 the two middle cells (−sx, −rx) glow together and merge into `-(\R + \S)x`; row
  `(x - \R)(x - \S) = x^2 - (\R + \S)x + \R\S`.
- L5 row `a(x - \R)(x - \S) = a x^2 - a(\R + \S)x + a\R\S`; small note `a \times 0 = 0` next to the roots chips.
- L6 row `(a x^2 + \B x + \Cc) - a(x - \R)(x - \S)`; the two `a x^2` terms highlight and strike through.
  Result tag: "only x-terms and numbers left = a straight line".
- L7 **line graph** (replaces the box, left half): x-axis from 0 to 7 (70 px/unit), y from −3 to 3, NO numbers. Two dots on the
  axis: violet at x = 2 labelled `\R`, amber at x = 5 labelled `\S`. A line pinned at (2, 0) swings through slopes 1 → −0.7 → 0.4
  (~25 frames each); each time a red gap marker shows it misses the amber dot. Also on L7, before the swing: both dots get a tag `= 0` for each quadratic ("both quadratics are zero here"). Then it settles at slope 0, lying ON the axis
  through both dots (both dots pulse with a white ring). Row `\text{line} = 0` → "same quadratic!" ✓.
- L8 coefficient matching: `a x^2 + \B x + \Cc` above `a x^2 - a(\R + \S)x + a\R\S`, aligned term under term; connector
  brackets: `\B = -a(\R + \S)`, `\Cc = a\R\S`.
- L9 each divides by a (the `a` slides under as a denominator): `\R + \S = -\dfrac{\B}{a}` (blue box), `\R\S = \dfrac{\Cc}{a}`
  (magenta box) — strong motion beat, soft chime at line end.

## proof2 (rows, centred, one per line)
- L1 pill "two different roots needed ↑"; then `D = \B^2 - 4a\Cc` (D slate).
- L2 `\R = \dfrac{-\B + \sqrt{D}}{2a}`, `\S = \dfrac{-\B - \sqrt{D}}{2a}` (the r row violet-outlined, s row amber-outlined).
- L3 `\R + \S`: the `+\sqrt D` and `-\sqrt D` glow and strike out, `= \dfrac{-2\B}{2a} = -\dfrac{\B}{a}` ✓ (blue box).
- L4 `\R\S = \dfrac{(-\B + \sqrt D)(-\B - \sqrt D)}{2a \cdot 2a}`; top becomes `\B^2 - D` (tag "difference of squares"),
  then `\B^2 - D = 4a\Cc`. L5 bottom `4a^2`; `\dfrac{4a\Cc}{4a^2} = \dfrac{\Cc}{a}` ✓ (magenta box).
- L6 tie-back card: the box from proof1 (small) + "factored form, multiplied out". Hold 1.5 s.

## ex1, ex1-solve (bank c1-490, choices dropped: Example 1 has no choices)
- ex1 L1 card `\text{roots of } 3x^2 - 7x - 2 = 0:\ \R,\ \S`. L2 `\dfrac{1}{\R} + \dfrac{1}{\S} = \ ?`
- ex1-solve L1 tags a = 3, b = −7 (blue), c = −2 (magenta). L2 `\R + \S = -\dfrac{-7}{3} = \dfrac{7}{3}`,
  `\R\S = \dfrac{-2}{3} = -\dfrac{2}{3}`. L3 `\dfrac{1}{\R} + \dfrac{1}{\S} = \dfrac{\S + \R}{\R\S}` (show the step
  `\dfrac{\S}{\R\S} + \dfrac{\R}{\R\S}` small first). L4 `\dfrac{7/3}{-2/3}`, the two "/3" glow and cancel: `= \dfrac{7}{-2}`.
  L5 `= -\dfrac{7}{2}` — answer chip green, chime at END of L5, plus a "no r, no s found" stamp. Show −7/2 only from L5
  (L4 may show `7/−2`, as spoken).

## ex2, try2, ex2-solve (bank c1-105, choices CHANGED to −1, 7, 8, 15, 35)
- ex2 L1 card: "The roots of x² − bx + c = 0 are two different positive integers." L2 "b² − 2c = 50. What is b + c?"
  L3 chips (A) −1 (B) 7 (C) 8 (D) 15 (E) 35. try2: standard pause card + `<Countdown seconds={5}>`.
- ex2-solve L1 `a = 1`, middle coefficient `-\B` tagged; `\R + \S = \B`, `\R\S = \Cc`.
  L2 `\B^2 = (\R + \S)^2 = \R^2 + 2\R\S + \S^2`. L3 `\B^2 - 2\Cc = \R^2 + 2\R\S + \S^2 - 2\R\S = \R^2 + \S^2` (the ±2rs strike out).
  L4 `\R^2 + \S^2 = 50`; **squares figure**: unit-grid squares (24 px cells) of side 1, 2, …, 7 in a row labelled
  1, 4, 9, 16, 25, 36, 49; on "one plus forty-nine" the 1 and 49 squares lift out side by side with `1 + 49 = 50`; on
  "twenty-five plus twenty-five" two 25 squares with `25 + 25 = 50`.
  L5 the 5 + 5 pair greys with tag "not different"; `\R = 1,\ \S = 7`; `\B = 1 + 7 = 8`, `\Cc = 1 \times 7 = 7`.
  L6 `\B + \Cc = 15` — answer reveal, chip D green, chime at END of the "fifteen" sentence; then `64 - 14 = 50` ✓.
  Do NOT show 15 before L6, nor 8 / 7 as values of b / c before L5.
- L7 chip E (35) grey, tag `10 + 25` "5 and 5". L8 chips C (8) "b only", B (7) "c only", A (−1) tag `-8 + 7` "sign slip".

## ex3, try3, ex3-solve (bank c1-515, choice 1 CHANGED to −2)
- ex3 L1 card 1: `x^2 + px + q = 0` → roots `\R,\ \S`, pill "p ≠ 0". L2 card 2 beside it: `x^2 + qx + p = 0` → roots
  `\R + \S,\ \R\S`; "p + q = ?". L3 chips (A) −3 (B) −2 (C) −1 (D) 0 (E) 3. try3 pause card.
- ex3-solve L1 under card 1: `\R + \S = -p` (blue box), `\R\S = q` (magenta box). L2 those two results fly into card 2's
  root slots: roots `-p,\ q`. L3 `(-p) + q = -q` (blue box, card 2's sum). L4 `2q = p`. L5 `(-p)\,q = p` (magenta box).
  L6 `\div p` with the "p ≠ 0" pill flashing: `-q = 1`, `q = -1`. L7 `p = 2q = -2`, `p + q = -3` — answer reveal (strong
  beat: cards glow, confetti), chip A green, chime at END of L7. Do NOT show −3 earlier, nor q = −1 before L6, p = −2 before L7.
- L8 card 1 becomes `x^2 - 2x - 1`: `\R + \S = 2`, `\R\S = -1`. L9 card 2 becomes `x^2 - x - 2 = (x - 2)(x + 1)`, roots `2, -1`;
  green ✓ links 2 ↔ r + s and −1 ↔ rs.
- L10 red row `pq = p \Rightarrow q = 1,\ p = 2,\ p + q = 3` ✗ (chip E grey); chips B (−2) "p alone", C (−1) "q alone" grey.
  L11 grey row `p = 0 \Rightarrow q = 0,\ p + q = 0`, the "p ≠ 0" pill stamps it ✗ (chip D grey).

## traps (red ✗ / green ✓ cards)
L1 `x^2 - 5x + 6`: green `\R + \S = +5`. L2 red `-5` ✗ with the missing minus circled in `-\dfrac{\B}{a}`; green
`\R\S = \dfrac{\Cc}{a} = 6` (no minus). L3 `2x^2 - 6x + 4 = 2(x - 1)(x - 2)`, roots 1, 2. L4 red `6,\ 4` ✗ ("forgot ÷ a"),
green `\dfrac{6}{2} = 3 = 1 + 2`, `\dfrac{4}{2} = 2 = 1 \times 2` ✓.

## tips
L1 `x^3 - 6x^2 + 11x - 6 = (x - 1)(x - 2)(x - 3)`. L2 general form above it `x^3 + \B x^2 + \Cc x + d` (d ink, tag "d");
three rows as spoken: `1 + 2 + 3 = 6 = -\B`, `1 \times 2 \times 3 = 6 = -d`, `1\cdot2 + 1\cdot3 + 2\cdot3 = 2 + 3 + 6 = 11 = \Cc`.
Footnote small: "for x³ + bx² + cx + d (leading 1)".

## summary (the screenshot frame: keep it clean)
Formula card (rows 0–2) + the proof1 box (small, filled) + memory hook "sum ↔ −b/a, product ↔ c/a, no solving".
L2 the box glows. L3 three mini reminders: "Ex 1: 1/r + 1/s = (r+s)/rs", "Ex 2: r² + s² = (r+s)² − 2rs", "Ex 3: Vieta twice".
Last line = `<SignOff start={at(scene, 3, 0.6)} text="See you at the next formula!" />` (0-based: line 4; start late so
the card shows first).

## Thumbnail (`Thumb` on `ThumbFrame`)
Chip `AMC 10 Formula`. Hook lines `Sum & Product` / `Without Solving` (≥ 96 px; check the 560 px column, 3 lines if needed).
Figure: the proof1 box big (headers x, −r / x, −s; cells x², −sx, −rx, +rs, tinted) with `r + s = -b/a` and `rs = c/a`
under it in their coloured boxes. Never an example answer (no −7/2, 15, −3).

## Meta (videos/2026-11-12-vietas-formulas/meta.json, already written; add the chapter list from tts.py into the description)

## Short (short/narration.json, 1080×1920, ~30–35 s; chip "AMC 10 · Core Formula", no challenge number)
Suggested lines (builder may adjust per math-short, but keep the maths):
- **hook** (frame 0, no fade: formula rows 1–2 at ≥ 84 px at y ≈ 400, and the EMPTY 2×2 box with headers x, −r / x, −s below):
  "AMC ten formula! Why do the roots of a x squared plus b x plus c add to minus b over a?"
- **proof** (the proof1 box re-laid out big, cells ≈ 300 × 200 px; something changes every 2–3 s):
  "Build it from its roots: x minus r, times x minus s. It's zero at r and at s." /
  "Multiply with a box: x squared, minus s x, minus r x, plus r s." (cells fill one per term, `SFX.click` each) /
  "That's x squared, minus r plus s, times x, plus r s. Times a, then match the parts." (middle cells merge, zoom ~1.3) /
  "b is minus a times r plus s, and c is a r s. Divide by a. Done!" (blue / magenta boxes pop).
- **use** (Example 1): "Three x squared minus seven x minus two: the roots add to seven thirds and multiply to minus two thirds." /
  "So one over r plus one over s is seven thirds over minus two thirds: minus seven halves!" — answer chip `-7/2` pops on
  "minus seven halves" (riser 31 frames before, chime at line end).
- **reveal** "Save this for the AMC 10! Which formula should I do next? Tell me below!" with `<CtaPill start={at(scene, 0)} />`;
  the box empties back to the frame-0 state (headers only) so the last frame matches frame 0.
Numbers in the short: 3, 7, 2, 7/3, −2/3, −7/2 only (all from Example 1, checked in verify.py). No Example 2/3 answers.
