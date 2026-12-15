# Build brief: 2026-12-15-polynomial-doubling-rule

App-first AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c3-007` (difficulty 5, concept
algebraic_equations). Answer **288** (choice D, index 3); f(x) = 3(x − 2)(x − 4)(x − 8). Variant answer **75**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (topic only, NOT the same problem): `2026-12-01-whole-outputs-x4` (polynomial, difference table). Keep visuals
different: no difference tables, no stacked rows of numbers; this video's look is the **rule card + root pins on a number
line + "top term" boxes**.

**No figure.** Algebra only. No graph of f anywhere before sol1-solve L6 (a graph would show where f(10) lands). Optional
after the reveal: nothing needed; don't add one.

Bank prompt (verbatim on the question card): "A polynomial \(f(x)\) with real coefficients satisfies
\((x - 8)f(2x) = 8(x - 1)f(x)\) for all real numbers \(x\). Given that \(f(3) = 15\), what is \(f(10)\)?"
Choices (in this order, lettered A–E): 96, 192, 240, 288, 480.

Hook pattern: **guess-first** (name Piers): "Piers knows just one value: f of three is fifteen. Guess f of ten!" No size
claim, rules out no choice, names no method.

## TTS notes
- "a times x to the d" (sol1-degree L1–L2), "eight a" (L3): the coefficient is the letter a. If `--check` hears it as the
  article or drops it, reword minimally ("the number a", "eight times a") and list the change.
- "c" (sol1-solve, traps, variant-answer) may be heard as "see": fine if the transcript has "c"/"see"; reword to
  "the number c" only if it drops.
- "f of two x" must keep "two x". Never start a line with a bare letter.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (from question L2 at the latest), both visible through
  question L6.
- Never show 288, a ✓ on choice D, c = 3, "3·8·6·2" or "96/5" before the lines that say them (sol1-solve L3+). Never show
  the roots 2, 4, 8 or "degree 3" before sol1-roots / sol1-degree say them. Pre-pause scenes (intro, question, asked,
  try1) show only the rule, f(3) = 15, f(10) = ?, and the choices.
- Never show 75, c = 5 or the variant's factored form before variant-answer; the variant and try2 cards show only the
  variant rule, f(3) = −5 and "f(7) = ?" (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears. Every result
  that is spoken stays on screen ≥ 2 s.
- KaTeX ≥ 56 px, one idea per row, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`).
  Never chain false equations: write `5c = 15` then `c = 3` as two rows.
- Answer reveals (sol1-solve L6, variant-answer L5): the answer alone, big, chime at the END of the line; that line's
  caption is the only new text.
- Trap cards use error red `#ef4343`; correct result success `#21c45d`. Primary `#0cc281`, secondary `#7b61ff`.

## Shared visual: the rule card
A rounded card, top of stage (y ≈ 130, scale 0.8 after the question scene):
`(x − 8) · f(2x) = 8(x − 1) · f(x)`. Factor `(x − 8)` and `(x − 1)` in boxes so they can light up; `f(2x)` in purple
`#7b61ff`, `f(x)` in green `#0cc281`. Under it a chip `f(3) = 15`. Reuse it in every solution scene.
Root number line (sol1-roots onward): a horizontal line x = 0…10 (y ≈ 620, x from 260 to 1660, ticks every unit,
labels only at the integers that get said). Roots appear as violet pins.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the rule card big, center, plus chip `f(3) = 15` and a pulsing `f(10) = ?` chip. On "Guess" a "Your guess?" pill
bounces in. Numbers: 3, 15, 10.

### question, 6 lines
- L1 ("Hi, I'm Vantee."): rule card shrinks up; full prompt card appears below it (verbatim bank prompt) AND the A–E
  choice row at the bottom (A 96 · B 192 · C 240 · D 288 · E 480), all on screen by ~8 s.
- L2: highlight "polynomial … real coefficients". L3: highlight the equation, then "for all real numbers x".
- L4: highlight "f(3) = 15" and "f(10)". L5: pulse chips A, B, C as said. L6: pulse D, E.

### asked, 1 line
"What we know" panel: row 1 "a rule: f(2x) ↔ f(x)", row 2 "one value: f(3) = 15", row 3 "degree: ?" (grey "?"
pulses on "not even the degree"). Numbers: 2, 3, 15.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible, calm.

### sol1-roots (chapter "Solution 1: plug in smart numbers"), 6 lines
Rule card at top; below it one substitution row per step, and the root number line low on the stage.
- L1: under the card, row `x = 1`; the `(x − 1)` box lights red and becomes `(1 − 1) = 0`; the right side fades to `0`.
  Numbers: 1, 0.
- L2: row `(1 − 8) · f(2) = 0` then row `−7 · f(2) = 0` then `f(2) = 0` in green; pin at 2 on the number line.
  Numbers: 7 (as −7), 2, 0.
- L3: row `−6 · f(4) = 8 · f(2)` (x = 2 tag). Numbers: 2, 6 (as −6), 4, 8.
- L4: the `f(2)` in that row is replaced by `0` (it flies from the pin), then `f(4) = 0`; pin at 4. Numbers: 0, 4.
- L5: row `−4 · f(8) = 24 · f(4)` (x = 4 tag). Numbers: 4 (as −4), 8, 24.
- L6: `f(4)` → `0`, `f(8) = 0`; pin at 8. Then a brace over the three pins "roots: 2, 4, 8". Numbers: 8, 2, 4.

### sol1-degree, 4 lines
Two "top term" boxes side by side under the rule card: LEFT box (purple) and RIGHT box (green).
- L1: a small "more roots?" chip next to the pins; then row `f(x) = a·x^d + …` with tag "a ≠ 0". Numbers: none (letters).
- L2: LEFT box: `(x − 8) · f(2x)` → top term `x · a(2x)^d` → `2^d · a · x^{d+1}` (two rows). Numbers: 2.
- L3: RIGHT box: `8(x − 1) · f(x)` → top term `8a · x^{d+1}`. Numbers: 8.
- L4: the two boxes slide together: `2^d = 8`, then (second row) `d = 3` in green. The "more roots?" chip turns into
  "a cubic has at most 3 roots: these are all". Numbers: 2, 8, 3.

### sol1-solve, 6 lines
- L1: row `f(x) = c(x − 2)(x − 4)(x − 8)`, each factor flying up from its pin. Numbers: 2, 4, 8.
- L2: row `f(3) = c(1)(−1)(−5)`, then `= 5c` (separate step). Numbers: 3, 1, −1, −5, 5.
- L3: row `5c = 15` then row `c = 3` (green). Numbers: 5, 15, 3.
- L4: row `f(10) = 3 · 8 · 6 · 2` (the 8, 6, 2 appear as 10 − 2, 10 − 4, 10 − 8 under the factors briefly). Numbers:
  10, 3, 8, 6, 2.
- L5: `f(10) =` with a blank box, short pause. No new numbers.
- L6: the box fills with **288** (big, green, strong motion beat), choice D chip turns green with ✓. Chime at line end.
  Numbers: 288.

### sol2 (chapter "Solution 2: peel off the roots"), 8 lines
- L1: row `f(x) = (x − 2)(x − 4)(x − 8) · g(x)`, g in amber. Numbers: 2, 4, 8.
- L2: three rows morph: `2x − 2 = 2(x − 1)`, `2x − 4 = 2(x − 2)`, `2x − 8 = 2(x − 4)`; then the three 2s fly together
  into `2 · 2 · 2 = 8`. Numbers: 2, 1, 4, 8.
- L3: LEFT row: `8 (x − 1)(x − 2)(x − 4)(x − 8) · g(2x)`. Numbers: 8, 1, 2, 4.
- L4: RIGHT row under it: `8 (x − 1)(x − 2)(x − 4)(x − 8) · g(x)`; matching factors glow pairwise and fade; leaves
  `g(2x) = g(x)`. Numbers: 8, 1, 2, 4.
- L5: small demo: `g(x) = x` → `g(2x) = 2x` with a red ≠ (an x term changes), then green "g = constant". Numbers: 2.
  (`x ≠ 2x` only as "changes", no false equation.)
- L6: row `\dfrac{f(10)}{f(3)} = \dfrac{8 · 6 · 2}{1 · (−1) · (−5)} = \dfrac{96}{5}`, built in two steps. Numbers: 10, 3,
  8, 6, 2, 1, −1, −5, 96, 5.
- L7: row `f(10) = 15 · \dfrac{96}{5}` then row `= 288`. Numbers: 15, 96, 5, 288.
- L8: "When to use it" pill: "top terms hard to compare → peel off the roots". No numbers.

### traps (chapter "Common traps"), 5 lines
- L1: one row `f(10) = c · 8 · 6 · 2 = 96c` (from sol1), with a tag "each choice = a guess for c". Numbers: 96.
- L2: red card A: `c = 1` → `96`. Numbers: 96, 1.
- L3: red card E: `15 ÷ 3 = 5` (red, "wrong divisor") → `5 · 96 = 480`; beside it the right row `15 ÷ 5 = 3` small green.
  Numbers: 480, 15, 3, 5.
- L4: red cards B: `c = 2`, C: `c = 2.5` (show `c = \dfrac{5}{2}`). Numbers: 2, 2.5.
- L5: under them `f(3) = 5c = 10` and `f(3) = 5c = 12.5` (each struck red against chip `f(3) = 15`). Numbers: 10, 12.5, 15.

### variant (chapter "Your turn: a variant"), 2 lines
Variant rule card `(x − 4) · f(2x) = 4(x − 1) · f(x)` (same style); L2: chips `f(3) = −5`, `f(7) = ?`.
Numbers: 4, 2, 1 / 3, −5, 7. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer, 5 lines
- L1: rows `x = 1: f(2) = 0`, `x = 2: f(4) = 0`; pins at 2 and 4 on a small number line. Numbers: 1, 2, 4, 0.
- L2: row `2^d = 4` then `f(x) = c(x − 2)(x − 4)`. Numbers: 2, 4.
- L3: row `f(3) = c(1)(−1) = −c` then `c = 5`. Numbers: 3, 5.
- L4: row `f(7) = 5 · 5 · 3`. Numbers: 7, 5, 3.
- L5: big **75** green, chime at end. Numbers: 75.

### recap (chapter "Recap"), 2 lines
- L1: card two rows: "Zero out a factor → roots" and "Match top terms → degree". No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Only f(3) = 15?"**. Figure: the rule card `(x − 8)f(2x) = 8(x − 1)f(x)` big,
with a glowing `f(10) = ?` chip. Never 288, no choice row, no roots, no "degree 3".

## Title + thumb pairs (picked #1)
1. `(x-8)f(2x) = 8(x-1)f(x): Find f(10) | AMC 10 Polynomials` / "Only f(3) = 15?"  ← picked
2. `f(3) = 15. What's f(10)? | AMC 10 Polynomials` / "One Rule, One Clue"
3. `One Value Unlocks This Polynomial | AMC 10 Algebra` / "f(10) = ?"
4. `Doubling Rule Polynomial: Find f(10) | AMC 10 Algebra` / "Plug In What?"
5. `A Polynomial With a Doubling Rule | AMC 10 Polynomials` / "Only f(3) Given?"
#1 beats #2: the exact equation is what a kid pastes into search, and the thumb then carries the "one clue" tension.
