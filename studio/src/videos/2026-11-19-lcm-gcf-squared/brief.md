# Build brief: 2026-11-19-lcm-gcf-squared

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-430` (difficulty 5). Answer **225, choice C**
(the numbers are 45 and 75; greatest common factor 15). Variant (same test, sum 70, free response) answer **100** (20 and 50).
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list every
reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down).
Stage above y ≈ 860. No bank figure: number theory, so the visuals are **block bars** (Figure B), equation rows and small lists.
Nothing is measurable before the pause (bars are drawn with symbolic, unlabelled lengths), so no off-scale rule applies, but
the bars before `sol1-answer` must NOT be drawn as 3 and 5 blocks (use 2 and 4 "?" blocks, clearly generic).

Bank prompt (verbatim on the question card): "Two positive integers have sum \(120\), and their least common multiple is the square of their
greatest common factor. What is their least common multiple?"
Choices (letters fixed): A 120, B 144, C 225, D 400, E 900.

Hook pattern: **surprise** ("Sixty pairs ... Just one passes this test."). The hook names no choice, no method, no size.

## Global rules
- Never show 225, a "C" badge, a ✓ on C, 45, 75, 15 (as g), or 3 and 5 as the pair before `sol1-list` L6/`sol1-answer`. 15 first
  appears in `sol1-answer` L1; 225 first appears on `sol1-answer` L4 (the reveal, chime at END of that line).
- Never show the variant's 100, 20, 50 or 10 (as g) before `variant-answer`. 100 appears only on `variant-answer` L6 (chime at END).
- Words on screen, not letters: write "greatest common factor" / "least common multiple" in full on cards (a small grey "GCF" / "LCM"
  tag beside them is OK on screen, but the voice never says the letters). No "gcd()", "lcm()", "|", "mod", "≡".
- Variables: `g` (green `#0cc281`, the greatest common factor), `x` and `y` (violet `#7b61ff`, the cofactors). Keep these colors
  for the whole video. Traps red `#ef4343`, final ✓ success `#21c45d`.
- Shown == said: the "Numbers" listed per line are the NEW numbers for that line; don't put unsaid numbers on screen.
- KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\times`, never "·" juxtaposition alone for the key rows
  (`g \times x`, not `gx`), since the voice says "times".
- Every strike-through keeps the row true: strike the whole row including its result.

## TTS notes
- "y times y plus one" — the brackets are on screen only: `y \times (y+1)`. If `--check` hears "why", reword to "the letter y" and report.
- "g" alone: if heard as "gee"/"G" that's fine; if heard as "key", reword to "the letter g" and report.
- "Choices B, D and E" — if letters blur, reword to "Choice B, choice D and choice E".

## Figure B (block bars)
A horizontal bar made of equal green blocks (each block = one `g`, ~110 px wide, 80 px tall, rounded 10, white `g` label 48 px).
Number one = row of x blocks, number two = row of y blocks, stacked (row 1 at y ≈ 300, row 2 at y ≈ 420, left edge x ≈ 160).
Generic version (sol1-blocks): row 1 has 2 blocks then a "…" and a violet brace "x blocks"; row 2 has 4 blocks then "…" and brace
"y blocks". No digit counts on the bars.

## Scenes

**intro** (chapter "The question", 1 line, hold 0.3) — on screen from frame 0
- L1 top: big `? + ? = 120`. Under it a strip of faint pair chips scrolls/fans in (`1 + 119`, `2 + 118`, `3 + 117`, …, `60 + 60`;
  show ~8 chips with "…" between, NOT all sixty), then all chips grey out with small red ✗ marks except ONE chip that becomes a
  hidden "? + ?" chip with a glowing outline (its numbers never shown). Clue card at right: "least common multiple = (greatest common
  factor)²". Numbers: 60 (chip "60 pairs"), 120, 1, 119, 2, 118, 3, 117, 60 (ok: they are the pairs being described as "sixty pairs").
  Don't show any method.

**question** (same chapter): full question card + the five choice chips by ~8 s.
- L1 "Hi, I'm Vantee." nothing new.
- L2 Mark-sweep "sum \(120\)". Numbers: 120.
- L3 Mark-sweep "least common multiple" and "square of their greatest common factor"; then the question sentence. No numbers.
- L4 chips A 120, B 144, C 225 pulse as read. L5 chips D 400, E 900 pulse. (No highlight on C beyond the same pulse.)

**asked** (card shrinks to a top strip with the chips; 1 line)
- L1 chips `1 + 119`, `2 + 118`, "…", `60 + 60` appear left to right; brace "60 pairs". Numbers: 60, 1, 119, 2, 118.

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1-blocks** (chapter "Solution 1: factor blocks"; Figure B left half, equation rows right half x 1000–1860)
- L1 green tag "greatest common factor = g"; Figure B builds (generic). Rows: `\text{first} = g \times x`, `\text{second} = g \times y`.
- L2 chip under the bars: "x and y share no factor bigger than 1" + small note "(a shared factor would make g bigger)". No numbers.
- L3 row `\text{least common multiple} = g \times x \times y`, with the g, x, y each lighting once (one green block, the two violet braces).
- L4 row `g \times x \times y = g \times g`; then one `g` on each side gets `\cancel` (strike both), result row `x \times y = g` boxed (key fact).
- L5 row `g \times x + g \times y = g \times (x + y)`; Figure B: the two rows slide end to end into one long bar, brace "x + y blocks".
- L6 row `g \times (x+y) = 120` morphs: `g` replaced by `x \times y` (the term travels from the boxed fact) → `x \times y \times (x + y) = 120`
  boxed. Numbers: 120. This boxed row stays (small, top right) through `sol1-list`.

**sol1-list** (a table, rows added one by one; columns "x", "what y must do", "tries", verdict)
- L1 header chip "x ≤ y". Row x = 1: `y \times (y+1) = 120`. Numbers: 1, 120.
- L2 tries `10 \times 11 = 110`, `11 \times 12 = 132`, verdict red ✗ "missed". Numbers: 10, 11, 110, 12, 132.
- L3 row x = 2: `2 \times y \times (y+2) = 120` → `y \times (y+2) = 60` with note "120 ÷ 2". Numbers: 2, 60, 120.
- L4 tries `6 \times 8 = 48`, `7 \times 9 = 63`, ✗. Numbers: 6, 8, 48, 7, 9, 63.
- L5 row x = 3: `y \times (y+3) = 40`, note "120 ÷ 3". Numbers: 3, 40, 120.
- L6 try `5 \times 8 = 40` green ✓, "y = 5", chip "3 and 5 share no factor ✓". Numbers: 5, 8, 40, 3.
- L7 row "x ≥ 4": "y ≥ 5", `4 \times 5 \times (4+5) = 180 > 120` red ✗ "too big", small arrow "bigger x → bigger". Numbers: 4, 5, 9 (show (4+5) = 9 under it), 180, 120.

**sol1-answer** (Figure B returns, now with real counts)
- L1 "x = 3, y = 5" (violet), row `g = 3 \times 5 = 15` (green). Numbers: 3, 5, 15.
- L2 Figure B redraws: row 1 = 3 green blocks labelled 15, row 2 = 5 green blocks labelled 15. Rows `15 \times 3 = 45`, `15 \times 5 = 75`. Numbers: 15, 3, 45, 5, 75.
- L3 rows `45 + 75 = 120` ✓ and `\text{least common multiple} = 15 \times 3 \times 5`. Numbers: 45, 75, 120, 15, 3, 5.
- L4 strong motion beat: `= 15 \times 15 = 225`, Answer badge "C: 225" (shotcraft reveal card), chime at END of the line. Numbers: 15, 225.

**sol2** (chapter "Solution 2: test the choices"; five choice cards in a row across the top, each gets a verdict below it)
- L1 tag "answer = g × g → a perfect square"; card A 120 gets red ✗ "not a square". Numbers: 120.
- L2 the two rules from Solution 1 as rows: `x + y = 120 \div g`, `x \times y = g`. Numbers: 120.
- L3 card B: `144 = 12 \times 12`, `x + y = 10`, `x \times y = 12`. Numbers: 144, 12, 10.
- L4 under B, the five pairs that add to 10 with products: `1 \times 9 = 9`, `2 \times 8 = 16`, `3 \times 7 = 21`, `4 \times 6 = 24`,
  `5 \times 5 = 25`; ✗ "no 12". Numbers: 10, 9, 16, 21, 24, 25, 12 (the factors 1–9 shown are the pairs being described).
- L5 card C: `225 = 15 \times 15`, sum 8, product 15, `3 + 5 = 8`, `3 \times 5 = 15` green ✓ (no chime: already revealed).
  Numbers: 225, 15, 8, 3, 5.
- L6 card D: `400 = 20 \times 20`, sum 6, product 20, "most: 3 × 3 = 9" ✗. Numbers: 400, 20, 6, 3, 9.
- L7 card E: `900 = 30 \times 30`, sum 4, product 30, "most: 2 × 2 = 4" ✗. Numbers: 900, 30, 4, 2.
- L8 chip "pick it when there are only 5 choices and each test is quick". Numbers: 5.

**traps** (chapter "Common traps"; one red card per trap, choice chip on the left)
- L1 card A 120: `45 + 75 = 120` "that's the sum, not the least common multiple" ✗. Numbers: 120 (45, 75 already known, fine to show).
- L2 cards B, D, E grouped under "one slip"; first pair: `12 + 108 = 120`. Numbers: 12, 108, 120.
- L3 chip "12 divides 12 and 108" (no `12 × 9` row: 9 isn't said), "greatest common factor = 12", `12 \times 12 = 144` (B chip lights). Numbers: 12, 108, 144.
- L4 "least common multiple = 108", row `\text{least common multiple} = 108 \ne 144` (a true row, no strike), red ✗ "test fails". Numbers: 108, 144.
- L5 card D: `20 + 100`, `20 \times 20 = 400`, "least common multiple = 100" ✗. Numbers: 20, 100, 400.
- L6 card E: `30 + 90`, `30 \times 30 = 900`, "least common multiple = 90" ✗. Numbers: 30, 90, 900.
  Small footer on L4–L6: "check BOTH sides: least common multiple AND (greatest common factor)²".

**variant** (chapter "Your turn: a sum of seventy"; 1 line)
- L1 card: "Two positive integers have sum 70, and their least common multiple is the square of their greatest common factor.
  What is their least common multiple?" (free response, no choices). Numbers: 70.

**try2** (pause, hold 5): PauseCard with the variant card, `<Countdown seconds={5}>`.

**variant-answer** (chapter "Seventy: the answer"; same table style as sol1-list)
- L1 boxed row `x \times y \times (x+y) = 70`. Numbers: 70.
- L2 row x = 1: `y \times (y+1) = 70`; tries `7 \times 8 = 56`, `8 \times 9 = 72` ✗. Numbers: 1, 7, 8, 56, 9, 72.
- L3 row x = 2: `y \times (y+2) = 35` (note "70 ÷ 2"), try `5 \times 7 = 35` ✓ "y = 5". Numbers: 2, 35, 5, 7.
- L4 `g = 2 \times 5 = 10`; Figure B with 2 and 5 blocks labelled 10: `10 \times 2 = 20`, `10 \times 5 = 50`, `20 + 50 = 70` ✓.
  Numbers: 2, 5, 10, 20, 50, 70.
- L5 `\text{least common multiple} = 10 \times 2 \times 5`. Numbers: 10, 2, 5.
- L6 reveal: `= 10 \times 10 = 100`, Answer badge "100", chime at END. Numbers: 10, 100.

**recap** (chapter "Recap")
- L1 card: Figure B (generic, 2 + 4 blocks) with "numbers = greatest common factor × two numbers sharing no factor bigger than 1".
- L2 row `\text{least common multiple} = g \times x \times y`, then a "match it to the clue" arrow to `= g \times g`. No numbers.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go find a secret pair!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Only ONE Pair Works"** (ONE in green). Figure: big `? + ? = 120` with two hidden blank
number tiles, and under it the clue in large type: "least common multiple = (greatest common factor)²" (may use LCM / GCF
letters here on the thumb, since it's not spoken: "LCM = GCF²"). Never 225, 45, 75, 15, no choice row.

## meta.json text (videos/2026-11-19-lcm-gcf-squared/meta.json)
- title: `Only One Pair Passes This Test | AMC 8 Number Theory` (52 chars)
- description:
```
Two numbers add to 120, and their least common multiple is the square of their greatest common factor. Can you find it?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on greatest common factor and least common multiple, solved with factor blocks and by testing the choices (Level 5 of 5).
Write each number as the greatest common factor times a leftover piece, then turn the clue into one equation.
A short list finishes it, and a second way checks the five choices in seconds.

<chapter lines from tts.py>
```
- pinned_comment: `Two positive whole numbers add to 120, and their least common multiple is the square of their greatest common factor. What is their least common multiple: 120, 144, 225, 400 or 900? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_number_theory_template:c1-430`, posts `[]`.
