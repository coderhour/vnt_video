# Builder brief: 2026-12-15-tug-of-war-max

Question `amc_practice_amc10_mock_test_template:c4-079` (AMC 10, level 5): real a, b with a² + b² = 1; largest possible
value of |a − b| + |a³ − b³|? Choices A 2, B 3√2/2, **C 5√15/9** (correct_index 2), D √5, E 2√2.
Answer **5√15/9 ≈ 2.152 (C)**, reached at d² = (a − b)² = 5/3, ab = −1/3, e.g. a = (√15 + √3)/6 ≈ 0.934, b = (√3 − √15)/6 ≈ −0.357.
Variant: a² + b² = 3, largest |a³ − b³| = **3√3** (at d² = 3, e.g. a = √3, b = 0).
Contract: `narration.json` (60 lines, `caption_digits` + `captions` map) + `verify.py` (runs, asserts everything below).
App-first: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: no mp4 yet, only for the vnt repo).
Hook pattern: trap-first (assigned). Sign-off: "You have got this!" (`SignOff text="You have got this!"`).
Siblings `2026-12-01-unit-circle-max-product` and `2026-12-01-biggest-cone-in-sphere` also use a weighted AM-GM: different
problems, but give this one its own look (tug-of-war number line, hill graph), not their layouts.

Line refs below are `scene[i]` (0-based line index in the scene).

## Global rules
- Never show 5√15/9 as THE answer, the max point M, the hill's peak value, or highlight choice C before `sol1[11]`.
  (Choice C is listed neutrally in the question card and choice rows; that's fine.)
- No sliding readout of the sum that passes through any choice value before `sol1[11]` (e.g. a live sum while the point moves).
  In `asked` / `shrink-*` a moving point may show a and b and the gap d, but NOT the sum's value.
- Math at ≥ 48 px, `\dfrac` for every fraction (5√15/9 as `\dfrac{5\sqrt{15}}{9}`), one idea per KaTeX row, rows end before x ≈ 1880,
  stage above y ≈ 860.
- Every number spoken is on screen at that moment. Decimals appear only on screen as "≈" labels in `traps` (never spoken).
- Colours: trap red `#ef4343`, correct green `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.

## Shared figures (maths coordinates, y up; scale ≈ 240 px per unit)
- **Circle panel** (left half): unit circle centre (0,0), axes labelled a (horizontal) and b (vertical), ticks at ±1.
  Label "a² + b² = 1" above-left. Point P = (a, b) as a dot on the circle.
  Key positions: trap B: (0.707, −0.707) (a = −b); trap A: (1, 0); max M: (0.934, −0.357) (only after `sol1[11]`).
  Do NOT draw the line a = b or any distance-to-line construction (not used in the narration).
- **Tug-of-war number line** (under or right of the circle): from −1 to 1, ticks at −1, 0, 1; two dots "a" (primary) and "b"
  (secondary) at P's coordinates; a bracket between them labelled "d = |a − b|". At trap B: a = 0.707, b = −0.707, d ≈ 1.41.
  At M: a ≈ 0.934, b ≈ −0.357. Dots step between named positions; no readout of the sum.

## Scenes
**intro** (chapter "The question", ≤ 8 s). From frame 0: circle panel with P at trap B (0.707, −0.707) and the number line with
a and b pulled apart, plus the expression |a − b| + |a³ − b³| in a box. `intro[0]`: a red card "3√2/2" with a big ✗ (the
trap value; it IS choice B, the tempting one). `intro[1]`: animate a and b sliding apart on the number line to the a = −b
position (from a = 0.3, b = 0.95ish start — any start ON the circle), red label "a = −b ?".

**question** (full question card by ~8 s): question text with a² + b² = 1 and |a − b| + |a³ − b³| (KaTeX), the 5 choices in a
row (A 2, B 3√2/2, C 5√15/9, D √5, E 2√2, all `\dfrac`). Highlight each choice as it is read on `[3]`/`[4]`. `[0]` is the
shared name line.

**asked**: Mark-sweep "a² + b² = 1" → circle panel (point P moves around the circle a little, discretely or smoothly; no sum
value) and Mark-sweep "largest" + the expression.

**try1**: pause card, `<Countdown seconds={5}>`, question and choices still visible.

**shrink-factor** (chapter "Shrink to one letter"): right panel of equation rows.
- `[1]`: row a³ − b³ = (a − b)(a² + ab + b²).
- `[2]`: under it, a² + b² in the second factor is boxed and travels to "1": (a − b)(1 + ab).
- `[3]`: side note (a + b)² = 1 + 2ab ≥ 0 (expand shown: a² + 2ab + b² = 1 + 2ab).
- `[4]`: row ab ≥ −1/2, then 1 + ab ≥ 1/2 with a green "positive" tag (so the absolute value just drops).
- `[5]`: tug-of-war number line appears with bracket d = |a − b|.
- `[6]`: row |a − b| + |a³ − b³| = d + d(1 + ab) = d(2 + ab) — two rows if too wide.

**shrink-d**: rows
- `[0]` (a − b)² = a² − 2ab + b² = 1 − 2ab.
- `[1]` d² = 1 − 2ab → ab = (1 − d²)/2.
- `[2]` 2 + ab = 2 + (1 − d²)/2 = (5 − d²)/2 (show the middle step).
- `[3]` big green-outlined row: **sum = d(5 − d²)/2**, tag "one letter!". Keep this row pinned top-right through sol1.
- `[4]` from ab ≥ −1/2: d² = 1 − 2ab ≤ 1 + 1 = 2 → d² ≤ 2 (show "1 + 1"). Circle panel: P steps to trap B, the widest gap.

**sol1** (chapter "Solution 1: balance with AM-GM"):
- `[0]`: tug-of-war visual: two arrows/labels "d ↑" and "5 − d² ↓" pulling a rope in opposite directions (simple, static
  icons + a short shake; no numbers).
- `[1]`: row (sum)² = d²(5 − d²)²/4.
- `[2]`: three coloured blocks: [d²] [5 − d²] [5 − d²].
- `[3]`: fact card: "fixed sum → biggest product when equal" (no example numbers: they would be unspoken).
- `[4]`: under the blocks, sum label "= 10 − d²" in red with a wobble ("still changes").
- `[5]`: first block grows to [2d²]; sum label becomes "= 10" in green.
- `[6]`: small note "product × 2 → same best d".
- `[7]`: three equal bars, each labelled 10/3; row 2d² = 5 − d².
- `[8]`: row d² = 5/3 ≤ 2 ✓ (the 2 echoes shrink-d[4]).
- `[9]`: rows d = √15/3 (side note √(5/3) = √15/3) and 5 − d² = 10/3.
- `[10]`: row (√15/3)(10/3)/2 → `[11]`: = 5√15/9; Answer reveal (chime at END of the line), choice C chip goes green,
  circle panel: P moves to M (0.934, −0.357) with green dot; number line a ≈ 0.93, b ≈ −0.36 (no new spoken numbers; it's fine to
  not label decimals here).

**sol2** (chapter "Solution 2: a perfect-square check"):
- `[0]`: row x = d², 0 ≤ x ≤ 2.
- `[1]`: row (sum)² = x(5 − x)²/4.
- `[2]`: graph, x from 0 to 2 (ticks 0, 1, 5/3, 2), y from 0 to 5 (ticks 0..5). Curve y = x(5 − x)²/4 through (0,0), (1,4),
  (5/3, 125/27 ≈ 4.63), (2, 4.5). Self-draw left to right; then a dashed vertical at x = 5/3 labelled "5/3". Don't label the
  peak's y value.
- `[3]`–`[4]`: identity row 500 − 27x(5 − x)² = (3x − 5)²(20 − 3x); during `[4]` + hold, show both expansions underneath:
  left = 500 − 675x + 270x² − 27x³, right = (9x² − 30x + 25)(20 − 3x) = 500 − 675x + 270x² − 27x³, matching terms tick green.
  (Give the scene ≥ 1 s extra hold if the rows need it; `hold` is 1.0 now.)
- `[5]`: under (3x − 5)² write "≥ 0"; under (20 − 3x) write "> 0, since x ≤ 2".
- `[6]`: row 27x(5 − x)² ≤ 500, "= at x = 5/3" (graph: dot on the dashed line at the top).
- `[7]`: rows x(5 − x)²/4 ≤ 500/108 = 125/27 → sum ≤ √(125/27) = 5√15/9 (green).
- `[8]`: "when to pick" card: "good guess + want a proof".

**traps** (chapter "Common traps"): graph of the SUM itself, y = √x(5 − x)/2 for x in [0, 2] (x = d²), y-axis 0 to 3.
Points: A at (1, 2), B at the right end (2, 3√2/2 ≈ 2.12), C at the top (5/3, 5√15/9 ≈ 2.15). Dashed horizontal lines for
D √5 ≈ 2.24 and E 2√2 ≈ 2.83, both ABOVE the curve. Each choice gets a small ≈ decimal label on screen when it is discussed.
- `[0]`: red dot B at the right end; circle panel P at (0.707, −0.707), label a = −b.
- `[1]`: two labels: "d² = 2 (biggest)" and "ab = −1/2 → 2 + ab = 3/2 (smallest)"; trap card sum: √2 × (3/2) = 3√2/2.
- `[2]`: arrow from B up-left along the curve to the top C: "top is in the middle".
- `[3]`: red dot A at (1, 2); trap card: a = 1, b = 0 → |1 − 0| + |1 − 0| = 1 + 1 = 2.
- `[4]`: trap card: |a − b|(a² + ab + b²) with "a² + ab + b²" struck and "1" written in red → d + d = 2d ≤ 2√2.
- `[5]`: dashed line E (2√2) far above the curve, "never reached".
- `[6]`: dashed line D (√5) just above the top C, "above our max".

**variant** (chapter "Your turn: a variant"): card a² + b² = 3, find the largest |a³ − b³|. **try2**: pause card
`<Countdown seconds={5}>`, the variant card still visible.

**variant-answer**: rows
- `[0]` d² = 3 − 2ab; `[1]` a² + ab + b² = 3 + ab = (9 − d²)/2 (show the middle step);
- `[2]` value = d(9 − d²)/2; `[3]` blocks [2d²] [9 − d²] [9 − d²], sum = 18;
- `[4]` each = 6 → d² = 3; note "d² ≤ 6" (from ab ≥ −3/2); `[5]` √3 × 6 / 2 = 3√3, green Answer (chime at line end).

**recap** (chapter "Recap"): two rule cards: "Shrink to one letter (the gap d)" and "Fixed sum → make the parts equal,
then check it's allowed". `recap[2]`: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice". Hook (96 px): **"Think It's 3√2/2?"** with 3√2/2 in red (KaTeX `\dfrac{3\sqrt2}{2}`, sized to stay
  readable at 0.25 scale).
- Figure, big: unit circle with axes a, b; label "a² + b² = 1"; one red dot at (0.707, −0.707) labelled "a = −b"; a box with
  "max |a − b| + |a³ − b³|". No answer, no max point M, no choices, no captions.
- Title/thumb pair check: title "a² + b² = 1: Why a = −b Isn't the Max | AMC 10 Algebra"; the thumb hook shares no key word.
  (The circle label repeats a² + b² = 1 from the title: fine as figure, not hook text; drop it if it crowds.)

## Packaging (meta.json written)
Title pairs considered (title / thumb hook):
1. "a² + b² = 1: Why a = −b Isn't the Max | AMC 10 Algebra" / "Think It's 3√2/2?"  ← chosen
2. "Think It's 3√2/2? Pull a, b Apart and Lose | AMC 10 Algebra" / "a² + b² = 1"
3. "|a − b| + |a³ − b³|: How Big Can It Get? | AMC 10 Algebra" / "Not 3√2/2!"
4. "Unit Circle Tug of War: a − b vs a³ − b³ | AMC 10 Algebra" / "Biggest Sum?"
5. "Max of |a − b| + |a³ − b³| When a² + b² = 1 | AMC 10 AM-GM" / "Think It's 3√2/2?"
Chosen #1 over #3: it leads with the searchable condition and names the trap move (a = −b) in ~40 chars, while #3's hook
is symbol soup on a phone. Description keeps "CHAPTERS" as a placeholder line for the chapter list.
