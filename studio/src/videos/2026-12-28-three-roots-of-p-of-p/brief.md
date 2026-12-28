# Build brief: 2026-12-28-three-roots-of-p-of-p

Question `amc_practice_amc10_mock_test_template:c2-003` (AMC 10, level 4). Answer **B = 1** (index 1; only c = 0). Variant (x² + 12x + c) answer **c = 27**.
Parent: `2026-12-15-parabola-in-a-parabola`. `narration.json` (`caption_digits` + a `captions` map: reword a line, update its key) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question card visible,
chime at the END of each reveal line. App only: no mp4 render. The bank has no figure.

Prompt (verbatim): "Let \(P(x)=x^2+4x+c\), where \(c\) is a real number. For how many values of \(c\) does the equation \(P(P(x))=0\) have exactly three different real solutions?"
Choices: A \(0\), B \(1\), C \(2\), D \(3\), E \(4\).

## What differs from the parent
- The function is called **P**, not f. No a, b, no interval, no "b − a". Choices are 0-4, not 1-5. The goal is the NUMBER of c values giving three solutions.
- Solution 1 here = flat lines + switch-point equation (parent's sol2) + a test of both c values. Solution 2 = the t method, aimed only at the low root.
- New traps, new variant (parent's was x² + c). Sign-off "See you at the next one!".
- Reusable drawing code: parabola plane, flat root lines, crossing dots, the k sweep, the c dial. Do not copy its c number line with a bracket, its test strip of five c values, or its trap cards.

## Not on screen too early
- c = 0 and c = 3 (as values of c): not before sol1-solve L1. No dial tick numbers in intro / asked.
- "c = 0 works" / 3 solutions counted: not before sol1-test L1. Answer chip `1 · B`: sol1-answer L0, chime at the end.
- sol1-three uses the c = 0 parabola WITHOUT axis numbers or a c label.
- t = 2: not before sol2-solve L3. Variant: m = -4, -9 not before L2; 27 not before L5 (at its end).

## Figure
Plane with y UP, equal units on both axes. Colours as the parent: high root line green `#0cc281` dashed, low root line purple `#7b61ff` dashed, crossing dots `#21c45d`,
misses `#ef4343`, lowest point = dark dot. Flat lines are at y = root; the roots themselves are x-axis dots, so show each value "lifting" from the x-axis to its line.
| c | P | roots | vertex | high line | low line | total |
|---|---|---|---|---|---|---|
| 0 | (x+2)² − 4 | 0, −4 | (−2, −4) | y = 0: x = 0, −4 | y = −4: touches at x = −2 | 2 + 1 = 3 |
| 3 | (x+2)² − 1 | −1, −3 | (−2, −1) | y = −1: touches at x = −2 | y = −3: misses | 1 + 0 = 1 |
Window for both: x in [−5.5, 1.5], y in [−5, 3].
At c = 0 the high line IS the x-axis: draw it over the axis, thicker, and label it "high root line y = 0" (in sol1-three just "high line").

## Scenes
- **intro**: `P(P(x)) = 0` big from frame 0 over an unlabeled parabola. L0 crossing dots pop in pairs (one flat line, two dots). L1 "exactly 3 solutions?" with a ring.
- **question**: full card by ~8 s. L0 `P(x) = x^2 + 4x + c`, "c is a real number". L1-L2 the rest of the prompt (whole card may be up from L0; highlight as read). L3 choices. L4 name line.
- **asked**: L0 dial labelled "c" turns, the parabola slides up and down. L1 Mark sweep on "how many values of c" and "exactly three".
- **try1**: pause card.
- **sol1-outside**: L0 arrow outside -> inside over `P(P(x))`. L1 `P(\text{something}) = 0` -> "something is a root of P" -> `P(x) = \text{a root of } P`.
- **sol1-lines**: L0 `P(x) = k`. L1 flat line drawn. L2 it sweeps down: 2 dots, 1 dot at the vertex, no dot ("2", "1", "0" on the words).
- **sol1-three**: L0 the two roots lift to two flat lines, labels "high", "low"; small note "different heights, so no shared x". L1 `3 = 2 + 1`.
  L2 mini sketch: high line touching, low line below, red "misses", `1 + 0`. L3 main sketch: low touches (1 dot), high crosses (2 dots), `2 + 1 = 3`.
- **sol1-lowest**: rows L0 `x^2 + 4x + c = (x+2)^2 + c - 4`; L1 `(x+2)^2 \ge 0`, "lowest value: c − 4" at the vertex dot; L2 flat line through that dot, "c − 4 is a root of P", then `P(c-4) = 0`.
- **sol1-solve**: L0 `(c-4)^2 + 4(c-4) + c = 0`. L1 in-between row `c^2 - 8c + 16 + 4c - 16 + c = 0` (strike BOTH 16s), `c^2 - 3c = c(c-3) = 0`, `c = 0 \text{ or } c = 3`.
  L2 amber "not done yet", then two empty cards "c = 0: ?" and "c = 3: ?".
- **sol1-test**: two graphs side by side from the table. L0 left graph: `P(x) = x^2 + 4x`, roots, vertex value −4. L1 dots, `2 + 1 = 3` tick. L2 right graph: `x^2 + 4x + 3`, roots, −1. L3 `1 + 0 = 1`, red cross.
- **sol1-answer**: c = 3 card fades, c = 0 card stays, "1 value of c", chip `1 · B`.
- **sol2-name**: L0 low root dot pulses. L1 parabola dipping below the x-axis, `c - 4 < 0`. L2 `t = \sqrt{4-c}`, `t^2 = 4 - c`, `c - 4 = -t^2`. L3 `t > 0`; in-between row `(x+2)^2 = t^2`; roots `-2 + t`, `-2 - t` as x-axis dots (letters only).
- **sol2-solve**: L0 `-2 - t = -t^2`. L1 `t^2 - t - 2 = 0`. L2 `(t-2)(t+1) = 0`. L3 `t + 1 > 0` greys out that factor, `t = 2` boxed.
- **sol2-check**: L0 `4 - c = 2^2 = 4`, `c = 0`, chip `1 · B` (chime). L1 c = 0 graph, `2 + 1 = 3`. L2 card "know which root? aim at it".
- **traps**: one red card per choice. L0 A: "pairs only: 4 or 2, never 3" crossed, then the touching line, 1 dot. L1 C: `c = 0, c = 3` -> 2. L2 c = 3 graph, `1 + 0 = 1`. L3 D: "3 solutions ≠ 3 values of c". L4 E: 4 circled in `x^2 + 4x + c`.
- **variant-q**, **try2**: card `P(x) = x^2 + 12x + c`, "P(P(x)) = 0 has exactly three different real solutions. What is c?"
- **variant-a**: L0 `(x+6)^2 + c - 36`, then `m = c - 36`, `c = m + 36`. L1 `P(m) = m^2 + 12m + c = 0`, `m^2 + 12m + (m + 36) = 0`, `m^2 + 13m + 36 = 0`. L2 `(m+4)(m+9) = 0`, `m = -4 \text{ or } m = -9`.
  L3 `(x+6)^2 = 4`, `x = -4, -8`; sketch: vertex (−6, −4), line y = −4 touches, y = −8 misses, cross. L4 `(x+6)^2 = 9`, `x = -3, -9`; sketch: vertex (−6, −9), y = −9 touches, y = −3 crosses at −6 ± √6 (about −3.55 and −8.45), tick. L5 `c = -9 + 36 = 27`.
- **recap**: L0 card "outside first: P(x) is a root of P". L1 parabola with the low line touching, high line crossing. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"Set the Dial"** ("Dial" red); shares no word with the title. Figure: a big dial labelled `c = ?` next to an unlabeled parabola with one flat line
well above the vertex (two dots), and `x^2 + 4x + c`. No line touching the vertex, no count, no 0 or 3 as a c value, no choices.

## As built
Figure windows have equal units (86 px per unit). sol1-lines / sol1-three L0-L2 / lowest / solve use a generic unlabeled parabola (c = 2); sol1-three L2 is a mini sketch of the "high line only touches" case and L3 morphs the main figure to c = 0.
try1 / try2 show the countdown instead of a figure. Choices are shown from the start of `question`.
After review: a touching line shows a green dot inside the dark lowest-point dot; sol1-test rows start with `c = 0:` / `c = 3:`; trap D shows the c = 0 graph;
variant-a L0-L2 show a generic parabola (c = 30, neither case) with its lowest value labelled m.
