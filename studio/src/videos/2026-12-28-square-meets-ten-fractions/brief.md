# Build brief: 2026-12-28-square-meets-ten-fractions

Question `amc_practice_amc10_mock_test_template:c4-076` (AMC 10, level 5). Answer **C = 7** (index 2). Variant (x² = 6{x}) answer **5**.
Parent: `2026-11-12-floor-function` (Core Formula video; only its Example 3 is this question: `Ex3Solve` in `s3.tsx`; the stepped number line is `NL.tsx`).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, text >= 48 px,
KaTeX rows >= 56 px, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For a real number \(x\), let \(\{x\}=x-\lfloor x\rfloor\) be its fractional part, where \(\lfloor x\rfloor\) is the greatest integer less than
or equal to \(x\). For example, \(\{2.7\}=0.7\) and \(\{-2.7\}=0.3\). How many real numbers \(x\) satisfy \(x^2=10\{x\}\)?"
Choices: A \(5\), B \(6\), C \(7\), D \(8\), E \(9\).

## What differs from the parent
- Choices are 5, 6, 7, 8, 9 (parent's own set was 3, 6, 7, 8, 9). There is NO choice 3 here and no "forgets the negative numbers" story. 7 is still C, 8 D, 9 E, 6 B.
- Choice A (5) has a new trap: 0.7 used for −2.7, which mirrors the sawtooth. New solution 2 (algebra), new variant, new question / asked / recap scenes.
- Nothing from the parent's other parts: no x = n + f split card, no f (here the fractional part is written `x - n`), no 12.6 / 6.6, no `4x - 3⌊x⌋`, no "last video's challenge",
  no "your challenge", no formula badge or "Core Formula" text.
- The parent's graph sat at y = 930, under the captions: use the coordinates below.

## Colours
x and solution dots blue #3c83f6; floor and n violet #7b61ff; fractional part and sawtooth amber #f59f0a; parabola green #0cc281; wrong red #ef4343.

## Not on screen too early
- 0.3 and the violet −3 tick: not before question L3. In the intro only `{−2.7} = ?`, then a red-struck `0.7`.
- No parabola, sawtooth, step bracket, √10 or crossing before sol1-graph. The `asked` and pause cards show only the question and the choices.
- 7 or a tick on C: not before sol1-last L5. The tooth counter runs 1 to 6 on L4 and turns 7 on L5. No "7 teeth" label in sol1-count.
- No crossing dot on the [3, 4) tooth, ever. "none" for it not before sol1-last L3.
- variant: no graph before variant-answer L0; 5 not before L5.

## Figure N: number line (intro, question, asked, Thumb)
Pixel x = 960 + 200·x around x = 0 with ticks −4 … 4 (−4 → 160, 4 → 1760), axis y = 700, dot −2.7 → 420, 2.7 → 1500, ticks −3 → 360, −2 → 560, 2 → 1360.
Steps [n, n+1): pale band, filled dot at the left end, open circle at the right end (the parent's `NumLine`).

## Figure S: sawtooth and parabola (sol1-*, sol2-test, traps)
Pixel = (600 + 110x, 778 − 36y). x ticks −4 … 4 (160 … 1040), labels just under the axis; dashed line y = 10 at pixel y 418. Parabola for |x| <= 4.1 (top pixel y 173).
Sawtooth y = 10(x − n) on [n, n+1), n = −4 … 3: straight from (n, 0), FILLED dot, to (n+1, 10), OPEN circle, then a dotted drop. Rows and chips go right of x = 1130.
Crossings (maths → pixel; never label them with decimals): (−3.062, 9.377) → (263, 440); (−2.416, 5.838) → (334, 568); (−1.708, 2.918) → (412, 673);
(−0.916, 0.839) → (499, 748); (0, 0) → (600, 778); (1.127, 1.270) → (724, 732); (2.764, 7.639) → (904, 503).
The first one is only 23 px from the open circle at (−3, 10) → (270, 418): small dots plus a zoom inset. The [3, 4) tooth stays more than 6 units under the parabola: it must not look like it touches.

## Figure V: the variant's graph (variant-answer)
Pixel = (600 + 150x, 778 − 60y), dashed line y = 6 at pixel y 418. Teeth y = 6(x − n), n = −3 … 2; parabola for |x| <= 3.1.
Crossings: (−2.196, 4.823) → (271, 489); (−1.583, 2.505) → (363, 628); (−0.873, 0.762) → (469, 732); (0, 0) → (600, 778); (1.268, 1.608) → (790, 682).
The [2, 3) tooth stays more than 3 units under the parabola.

## Scenes
- **intro**: L0 Figure N from frame 0, blue dot at −2.7, `\{-2.7\} = ?`; on "NOT zero point seven" a grey `0.7` drops in and is struck red.
- **question**: L0 name line; the full question card and the choices are up from here on (by frame 240). L1 `\{x\}` pulses. L2 `\{x\} = x - \lfloor x \rfloor`, the floor in violet.
  L3 `\{2.7\} = 0.7`, `\{-2.7\} = 0.3`, each on its words. L4 `x^2 = 10\{x\}` big. L5 the chips light up as read.
- **asked**: question card small plus Figure N. L0 dot at −2.7, ticks −3 and −2 pulse. L1 the −3 tick turns violet, amber walk of 0.3 from −3 RIGHT to −2.7. L2 `0 \le \{x\} < 1`. L3 both sides of `x^2 = 10\{x\}` boxed.
- **try1**: question, choices, countdown.
- **sol1-graph**: L0 parabola draws, then the teeth, labels `x^2` and `10\{x\}`. L1 on [1, 2) an amber arrow grows from 1 toward 2. L2 that tooth climbs from 0 toward 10, open circle, dotted drop.
  L3 dashed y = 10, `x^2 < 10`, `-\sqrt{10} < x < \sqrt{10} \approx 3.16`, verticals at ±3.16 (pixels 252 and 948). L4 bracket from −4 to 4, "8 steps"; −3.16 lies in the step from −4 to −3, 3.16 in the step from 3 to 4.
- **sol1-count**: L0 one straight line over a parabola, two meeting dots. L1 zoom on [1, 2): starts (1, 0) under (1, 1), ends near (2, 10) over (2, 4), one dot; note "a second crossing would put it back under".
  L2 the filled dots glow; ring at (0, 0). L3 violet dots on the parabola at whole numbers. L4 their heights 9, 4, 1, 0, 1, 4, 9 at −3 … 3, row `9 < 10`; those teeth glow (no count).
  L5 zoom on [0, 1): dot at (0, 0), `10x > x^2` for `0 < x < 1`.
- **sol1-last**: L0 the [3, 4) tooth turns red, height 16 at x = 4. L1 `\lfloor x \rfloor = 3`, `10(x - 3) = 10x - 30`. L2 rows `x^2 = 10x - 30`, `x^2 - 10x + 30 = 0`, `(x - 5)^2 + 5 = 0`.
  L3 "square >= 0", so the left side is at least 5; the row gets a red cross. L4 dots pop left to right, counter 1 to 6. L5 seventh dot, `7`, chip C green.
- **sol2-solve**: L0 `\lfloor x \rfloor = n`, `\{x\} = x - n`. L1 `x^2 = 10(x - n) = 10x - 10n`. L2 rows `x^2 - 10x = -10n`, `x^2 - 10x + 25 = 25 - 10n`, `(x - 5)^2 = 25 - 10n`.
  L3 `x = 5 \pm \sqrt{25 - 10n}`. L4 plus branch struck with "x >= 5, but x < √10"; `x = 5 - \sqrt{25 - 10n}` stays on screen through sol2-test.
- **sol2-test**: a table, columns n, x, "between". L0 the n column −4 … 3. L1 `5 - \sqrt{65}`. L2 `8 < \sqrt{65} < 9`, so −4 < x < −3, tick.
  L3 the other rows on their words, each with its tick: −3: `5 - \sqrt{55}` (−3 to −2); −2: `5 - \sqrt{45}` (−2 to −1); −1: `5 - \sqrt{35}` (−1 to 0); 0: `5 - \sqrt{25} = 0`; 1: `5 - \sqrt{15}` (1 to 2); 2: `5 - \sqrt{5}` (2 to 3).
  L4 n = 3: `\sqrt{-5}`, red cross. L5 the seven ticks pulse, `7`. L6 two small cards, "graph: quick count" and "algebra: each exact x".
- **traps**: L0 chip A; `\{-2.7\} = 0.7` struck. L1 the MIRRORED sawtooth in dashed red (for x < 0, y = 10·(digits after the point), falling from left to right), solutions at 0, ±1.127, ±2.764.
  L2 the true sawtooth back, tags "4 left", "2 right". L3 chip B, ring at (0, 0), `0^2 = 10 \times 0`. L4 chip D, the red [3, 4) tooth. L5 chip E, nine ticks −4 … 4 flash, then the eight teeth between them.
- **variant**: L0 card `x^2 = 6\{x\}`, "How many real x?" (no choices). **try2**: card and countdown.
- **variant-answer**: L0 Figure V, dashed y = 6, `-\sqrt{6} < x < \sqrt{6} \approx 2.45`. L1 bracket −3 to 3. L2 heights 4, 1, 0, 1, 4 at −2 … 2, `4 < 6`, dots (no count).
  L3 `x^2 = 6(x - 2) = 6x - 12`. L4 `x^2 - 6x + 12 = 0`, `(x - 3)^2 + 3 = 0`, red cross. L5 dots pulse, `5`.
- **recap**: L0 `0 \le \{x\} < 1`. L1 the steps −4 … 3 light up one at a time, the last without a dot. L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 5: 0.7 used for −2.7, so the picture is a mirror image (2 + 2 + zero) · B 6: skips x = 0 · D 8: counts the [3, 4) tooth · E 9: whole numbers −4 … 4 instead of the teeth between them.

## Thumb
Chip "AMC 10 Practice", hook **"{−2.7} = ?"** ("?" red). Figure N cropped to −4 … 0 with the blue dot at −2.7. No walk arrow, no 0.3, no violet tick, no sawtooth.
