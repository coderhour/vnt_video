# Build brief: 2026-11-12-difference-of-squares

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. The AMC 10 sibling
`2026-11-11-factoring-identities` (proof3) uses the same cut-and-turn proof: you may borrow its piece code, but the sizes here
are a = 7, b = 3 on a unit grid (not 5 and 2). No `question_id`: `meta.json` has `"contest": "AMC 8"`,
`"formula": "amc8-diff-squares"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (82 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene (`at()` is 0-based).

## Colours (one per quantity, whole video, figure AND KaTeX)
- **a** = violet `C.violet` #7b61ff, **b** = amber `C.amber` #f59f0a. KaTeX `{\color{#7b61ff}a}`, `{\color{#f59f0a}b}`;
  `a − b` and `a + b` are written with the two coloured letters and an ink sign.
- When a number plays the role of a or b (7 and 3, 52 and 48, 20 and 1, 5² and 1…), put a small violet "a" / amber "b" tag
  above it; the number itself stays ink.
- The b × b corner piece: amber tint (`rgba(245,159,10,0.25)`), amber 3 px outline.
- Proof pieces at rest: R1 pale grey `#eef0f6`, R2 pale grey `#e2e6f0`, each its own 3 px ink outline. **While R2 moves it is
  tinted blue** (`rgba(60,131,246,0.18)`, blue outline `C.blue`), then returns to `#e2e6f0` when it lands.
- Final rectangle outline + every "✓" success green `C.green`; traps and struck moves red `C.red`.
- Example 3's brought-in partner `(5 − 1)` and its `÷ 4` = blue `C.blue` #3c83f6 (so the kid sees it come in and go out).
- Unit-grid lines: 1.5 px ink at 0.2 opacity (0.6 when counted).

## Figure P: the proof square (proof1, proof2 L4, traps L1–L2, summary, Thumb, short) — THE key visual, build it exactly
Maths coords, units, y up. **64 px per unit, maths (0,0) at screen (160, 800)**: screen x = 160 + 64x, y = 800 − 64y.
Everything stays inside x 0..11.5 (≤ 896 px) and y 0..9 (≥ 224 px). Rows go on the right panel, x 1000..1860.
a = 7, b = 3, a − b = 4, a + b = 10. Each piece carries its own unit-grid cells, which ride and turn with it.
- Big square S = (0,0)–(7,7). Corner K = (4,4)–(7,7) (b × b, top right on screen).
- R1 = (0,0)–(7,4): bottom rectangle, a wide × (a − b) tall.
- R2 = (0,4)–(4,7): top-left rectangle, (a − b) wide × b tall.
- R2's moves (one after another, ~35 frames each, labels riding with it, text kept upright):
  (i) lift by (0, +1.5) → (0,5.5)–(4,8.5); (ii) rotate 90° **clockwise** about its centre (2,7) → (0.5,5)–(3.5,9)
  [now b wide × (a − b) tall: its old top edge (a − b) is now its right edge, its old left edge (b) is now its top edge];
  (iii) slide right by (+6.5, 0) → (7,5)–(10,9); (iv) slide down by (0, −5) → (7,0)–(10,4).
  verify.py checks that no state of (i)–(iv) overlaps R1 (lowest corner during the turn stays at y ≥ 4.5).
- Final rectangle (0,0)–(10,4) = R1 + turned R2.

**proof1** (10 lines):
- L1 S draws (violet tint 0.12), edge labels `a` under the bottom edge and left of the left edge, `a^2` in the centre.
  Faint unit grid in S (49 cells) from the start, no numbers.
- L2 K outlines and tints amber, labels `b` on its top edge and its right edge. Then K slides right by (+4.5, 0) to
  (8.5,4)–(11.5,7), fading to 0 by line end (path crosses nothing). A dashed ghost outline of the hole stays at (4,4)–(7,7)
  until the end of R2's move (i).
- L3 the remaining L flashes; label `a^2 - b^2` in R1's area at (3.5, 2). `a^2` label gone.
- L4 dashed cut line from (0,4) to (4,4) draws; R1 gets its grey fill and own outline. Edge labels: R1 bottom `a`,
  R1 right edge (x = 7, y 0..4) `a - b`.
- L5 R2 gets its fill and outline. Edge labels: R2 top edge `a - b`, R2 left edge `b`.
- L6 R2 moves (i) lift, (ii) turn, (iii) slide right, (iv) slide down, blue tint while moving. One move at a time.
- L7 R2's right edge (`a - b`) and R1's right edge (`a - b`) glow together; equal-height tick marks on both. R2 back to grey.
- L8 green outline around (0,0)–(10,4). Bottom edge labels `a` (0..7) and `b` (7..10), then a brace under them `a + b`;
  left edge `a - b`.
- L9 right panel: big row `a^2 - b^2 = (a-b)(a+b)` (≥ 96 px). Strong motion beat (shotcraft reveal), soft chime at line END.
- L10 grid lines go to 0.6; small tags `a = 7`, `b = 3` beside the figure. Row `49 - 9 = 40`, then the rectangle's four
  rows of cells flash one by one (each row of 10), row `4 \times 10 = 40` ✓. These are the only numbers in proof1.

**proof2** (algebra, right panel, one row per line; Figure P final state stays left):
- L1 row `({\color{#7b61ff}a}-{\color{#f59f0a}b})(a+b)` with two arrows splitting it; row `a(a+b) = a^2 + ab`.
- L2 row `-b(a+b) = -ab - b^2`.
- L3 row `(a-b)(a+b) = a^2 + ab - ab - b^2`; `+ab` and `-ab` get the same highlight then strike through; row `= a^2 - b^2` ✓.
- L4 tie-back card: two mini figures (the L before, the rectangle after) and the text "One L shape, cut up and moved."

## Scenes

**intro** (frame 0, no fade): big centred row `21 \times 19 = \;?` (≥ 120 px). L1: on "three hundred ninety-nine" the `?`
becomes `399`; on "thirty-one times twenty-nine" a second row `31 \times 29 = \;?` appears below. L2: on "Eight hundred
ninety-nine" → `899`; then a small "in my head" thought-bubble icon, and the title "Difference of Squares" (≥ 96 px) above.
No formula yet.

**says** L1 title chip "Difference of Squares" + small chip "shows up on the AMC 8". L2 formula card
`a^2 - b^2 = (a-b)(a+b)` (≥ 96 px, centred), built term by term as spoken. L3 under-labels in 48 px: under `a^2 - b^2`
"square − square", under `(a-b)` "difference", under `(a+b)` "sum". L4 pill "any two numbers a, b ✓". L5 row (under the
card) `7^2 - 3^2 = 49 - 9 = 40` with violet "a" tag on 7, amber "b" tag on 3. L6 row `(7-3)(7+3) = 4 \times 10 = 40` ✓.

**backwards** (formula card stays small at the top):
- L1 rows `21 = 20 + 1`, `19 = 20 - 1` (a tag on 20, b tag on 1), then `21 \times 19 = (20+1)(20-1)`.
- L2 row `= 20^2 - 1^2 = 400 - 1 = 399` ✓.
- L3 row `31 \times 29 = (30+1)(30-1) = 30^2 - 1^2`. L4 row `= 900 - 1 = 899` ✓.

**ex1** (no choices on screen):
- L1 big `52^2 - 48^2 = \;?` (≥ 96 px). L2 pill "square − square → difference of squares". L3 tags: a = 52 (violet),
  b = 48 (amber). L4 row `(52-48)(52+48)`. L5 row `= 4 \times 100 = 400`, answer chip `400`, chime at END of line.
  Do NOT show 400 before L5. L6 side card in grey, smaller: `2704 - 2304 = 400` with a snail icon and "the long way".

**ex2** — Figure E2: two squares side by side, drawn in the proof's 7 : 3 proportion (big 7 × 50 px = 350 px, small
150 px), NO numbers, a small "not to scale" note. Big square side labelled `a` (violet), small `b` (amber).
- L1 the squares appear, chip "whole-number sides". L2 labels `a^2`, `b^2` inside; chip "big − small = 45".
  L3 choice chips 1, 2, 3, 4, 6 (A–E).
- **try2** pause card (`Countdown seconds={5}`), the question and the two squares still visible.

**ex2-solve**:
- L1 row `a^2 - b^2 = 45`. L2 the small square slides into the big square's top-right corner and is cut away → L labelled
  `45` → quick replay of proof1's R2 move (≈ 1.5 s total) → rectangle, short side `a - b`, long side `a + b`, label `45`;
  row `(a-b)(a+b) = 45`.
- L3 tags on the rectangle: `a - b` "smaller", `a + b` "bigger". L4 three to-scale unit-grid rectangles of 45 cells
  (13 px per unit), stacked at the left, x 120..705: `1 \times 45` (585 × 13 px), `3 \times 15` (195 × 39 px),
  `5 \times 9` (117 × 65 px), each labelled. Rows move to the right panel.
- L5 rows `(a-b) + (a+b) = 2a` and `(a+b) - (a-b) = 2b`, then `a = \text{average}`, `b = \text{half the gap}`.
- L6 each pair's two numbers get a green "odd" tag.
- L7 table row `1,\ 45 \;\to\; a = 23,\ b = 22`. L8 rows `3,\ 15 \to a = 9,\ b = 6` and `5,\ 9 \to a = 7,\ b = 2`.
- L9 answer chip `3` (C) green, chime at END of line. L10 chip 1 grey + tag "first pair only"; chip 2 grey + tag
  "missed a pair". L11 chip 6 grey + tag "both orders"; chip 4 grey + tag "no 4th pair".

**ex3**: L1–L2 the product builds factor by factor, ≥ 72 px: `(5+1)(5^2+1)(5^4+1)(5^8+1)` then `= \;?`.
L3–L5 choice chips appear as read (KaTeX `\dfrac`, digits ≥ 48 px): A `\dfrac{5^{8}-1}{4}`, B `\dfrac{5^{16}-1}{6}`,
C `\dfrac{5^{16}-1}{4}`, D `5^{16}-1`, E `\dfrac{5^{32}-1}{4}`. **try3** pause card, product + choices visible.

**ex3-solve** (one row that morphs, factors as separate KaTeX boxes so they can merge):
- L1 every `+1` glows; a blue dashed empty slot appears in front of the product. L2 the slot fills with blue `(5-1)`;
  chip `5 - 1 = 4`; a blue `\div 4` chip parks to the right ("later").
- L3 `(5-1)(5+1)` merge → `(5^2-1)`; row now `(5^2-1)(5^2+1)(5^4+1)(5^8+1)`.
- L4 `(5^2-1)(5^2+1)` highlighted; tags a = `5^2` (violet), b = 1 (amber).
- L5 side row `(5^2)^2 = 5^4`; merge → `(5^4-1)(5^4+1)(5^8+1)`.
- L6 merge → `(5^8-1)(5^8+1)`. L7 merge → `5^{16}-1`; a little power ladder `2 \to 4 \to 8 \to 16` with "×2" arrows.
- L8 the parked blue `\div 4` slides under it → `\dfrac{5^{16}-1}{4}`: answer reveal, strong motion beat (the four factors
  topple like dominoes in a quick replay), chip C green, chime at END of line. Never show this as the RESULT before L8.
- L9 chip D grey + tag "forgot ÷ 4". L10 chip B grey + tag "÷ 6 instead". L11 chip A grey + tag "one factor short";
  chip E grey + tag `\times (5^{16}+1)` "one too many".

**traps** (Figure P's L shape, 7 × 7 minus the 3 × 3 corner, grid visible, at 50 px/unit on the left):
- L1 red row `a^2 - b^2 \ne (a-b)^2`. L2 a 4 × 4 red square drawn inside the L's bottom-left: `(7-3)^2 = 16` ✗ (red);
  the whole L green `7^2 - 3^2 = 40` ✓.
- L3 red-ish card `7^2 + 3^2 = 58` (two squares side by side, both tinted). L4 row `(7-3)(7+3) = 4 \times 10 = 40 \ne 58`
  ✗, pill "needs a minus sign".
- L5 row `a^2 - b^2 = 10\;?`. L6 rows `1 \times 10 \to \dfrac{1+10}{2} = 5\tfrac{1}{2}` ✗ and
  `2 \times 5 \to \dfrac{2+5}{2} = 3\tfrac{1}{2}` ✗ (check the mixed numbers stay ≥ 48 px; use `\dfrac` if `\tfrac` is small).
- L7 row `(a+b) - (a-b) = 2b` "even gap", pill "both odd or both even". L8 the pairs get red tags "odd + even" /
  "even + odd"; card "no two whole-number squares differ by 10".

**tips**:
- L1 a 6 × 6 unit grid with a 5 × 5 corner removed (the L of width 1), NO numbers; row `a - b = 1`. L2 the L's two arms
  colour violet (the arm of a cells) and amber (the arm of b cells); row `a^2 - b^2 = 1 \times (a+b) = a + b`.
- L3 row `31^2 - 30^2 = 31 + 30 = 61` ✓.
- L4 row `2^{12} = (2^6)^2`. L5 row `2^{12} - 1 = (2^6-1)(2^6+1)`. L6 row `= 63 \times 65`, then
  `63 = 3 \times 3 \times 7`, `65 = 5 \times 13` (each prime in a small circle).

**summary** (the screenshot frame, keep it clean): formula card `a^2 - b^2 = (a-b)(a+b)` big, memory hook
"difference × sum", "any two numbers", Figure P mini before → after (L, arrow, rectangle). L3 three mini reminders
"Quick subtraction: 52² − 48²", "Two squares 45 apart: factor pairs", "Chain: multiply by 5 − 1" (no answers).
Last line `<SignOff start={at(scene, 3, 0.6)} text="See you at the next formula!" />`.

## Answer-leak rules
- 400 not before ex1 L5. Ex2: no "3" result, no side lengths 23/22/9/6/7/2 before ex2-solve L7–L8, chip C green only on L9.
  Ex3: `\dfrac{5^{16}-1}{4}` only as choice C until ex3-solve L8.
- Figure E2's squares carry no numbers (their 7 : 3 shape must never be labelled 7 or 2).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `21 × 19` / `In Your Head?` (96 px; check the 560 px column). Figure:
Figure P mid-move, big: R1 grey with its grid, R2 turned (state iii, halfway to its slot) in blue tint, dashed green
outline of the target (0,0)–(10,4), letters a / b on edges. The formula `a² − b² = (a − b)(a + b)` may appear small under
the figure. Never an example's answer (no 400, 3, 5¹⁶…); 399 not on it either.

## Meta (videos/2026-11-12-difference-of-squares/meta.json, already written; add the chapter list from tts.py)
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-difference-of-squares <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Suggested lines (≈ 34 s; check with `--check`):
- **hook** (~3 s): "AMC eight formula! Why is a squared minus b squared equal to a minus b, times a plus b?"
  Frame 0: `a^2 - b^2 = (a-b)(a+b)` ≥ 84 px at y ≈ 400, and Figure P's 7 × 7 square with its 3 × 3 corner outlined amber,
  unit ≈ 100 px, centred around y ≈ 1050. No fade-in.
- **proof** (15–18 s), re-uses proof1 big, something changes every 2–3 s:
  "Take a square, a by a, and cut a b by b corner out of it." (corner flies out, whoosh) /
  "The L that's left is a squared minus b squared. Cut it into two strips." (cut line, R1 / R2) /
  "Turn the top strip on its side and slide it to the end. It fits exactly!" (lift, turn, slide, drop; whoosh each) /
  "Now it's one rectangle: a minus b tall, a plus b wide. Same area!" (green outline, zoom ~1.3 and back) /
  "Count to check: forty-nine minus nine is forty, and four rows of ten is forty." (grid rows flash).
- **use** (~8 s), Example 1: "So fifty-two squared minus forty-eight squared is four times one hundred: four hundred!"
  Rows `52^2 - 48^2 = (52-48)(52+48) = 4 \times 100`; answer chip `400` pops on "four hundred" (riser 31 frames before,
  chime + confetti at line end).
- **reveal** (~5 s): "Save this for the AMC 8! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the figure animates back to the frame-0 state (7 × 7 square, amber corner) so the
  last frame matches frame 0.
Every number in the short comes from the long video (7, 3, 49, 9, 40, 4, 10, 52, 48, 100, 400), checked in verify.py.
