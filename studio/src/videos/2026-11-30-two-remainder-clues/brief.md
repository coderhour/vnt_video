# Build brief: 2026-11-30-two-remainder-clues

AMC 10-style explainer, question `amc_practice_amc10_algebra_template:c6-099` (difficulty 5, algebra / polynomial remainders).
Answer **−19** = **choice B** (index 1). Variant (second divisor x² − x + 1) answer **11**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus caption overrides in `captions` for every algebra line (x², −, R(2)).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down).
Stage above y ≈ 860. App-first: `meta.json` has `"mp4": "pending"`; its description has a `CHAPTERS` placeholder line to
replace with the chapter lines from `tts.py`.

Bank prompt (verbatim on the question card): "A polynomial \(P(x)\) leaves remainder \(1\) when divided by \(x^2+1\) and
remainder \(x\) when divided by \(x^2+x+1\). Let \(R(x)\) be the remainder when \(P(x)\) is divided by
\((x^2+1)(x^2+x+1)\). What is \(R(2)\)?"  Choices (A–E): −29, −19, −11, 5, 21.

**No figure** (bank has no SVG). Visual language for algebra:
- Two **clue cards**, fixed colours for the whole video: clue 1 (green `#0cc281` border) `P(x) ÷ (x² + 1) → remainder 1`;
  clue 2 (purple `#7b61ff` border) `P(x) ÷ (x² + x + 1) → remainder x`. A locked "mystery box" `P(x) = ?` sits above them.
- **Swap-rule chips** in the divisor's colour: green `x² → −1`, `x³ → −x`; purple `x² → −x − 1`, `x³ → 1`.
  When a line says "swap", the term being swapped travels/morphs into its replacement (term-by-term morph, shotcraft
  style), with the chip pulsing. Never skip a row the voice says (every "Swap:" row, then every "Group it:" row).
- Equation rows: KaTeX `\dfrac` not needed (no fractions). Rows ≥ 56 px, one idea per row, longest row ends before x ≈ 1880.
  Use `\cdot` for "times" between numbers, juxtaposition for `mx`, real minus signs (−).
- Unknowns a, b, c, d (sol1) and m, n (sol2/variant) in secondary purple once solved values are boxed in green.

Hook pattern: **real-world setup** (assigned), as a one-line story: "Maya hides a polynomial and hands you just two clues:
two remainders." No invented stat, no answer, rules out no choice.

## TTS notes
- "Maya" must be heard as "Maya". If mishears, use "Mia" and list the change.
- Capitalised emphasis: "MINUS" (traps L2, variant L2), "PLUS" (variant-answer L2). Keep.
- "x squared" / "x cubed" / single letters a, b, c, d, m, n are fine. "The letter b cancels out" avoids a plural letter.
- "m x plus n": if the transcriber hears "mx" as "max", reword to "m times x, plus n" and list it.

## Global rules
- Full question card AND the A–E choice row on screen by ~8–10 s (question L2–L4 build the card, L5 the choices).
- Never show −19, a ✓ on B, solved values (a = −1 …), or the evaluated sum before sol1-solve L6. sol1-solve L4 shows
  R = −x³ − 2x² − x − 1 and L5 shows `−8 − 8 − 2 − 1 =` with NO total. Pre-pause scenes show no swap rule results.
- Variant: never show 11 (or "x³ + x + 1") before variant-answer L6. variant/try2 cards show only the variant question
  (no choices). Note −11 is a main-question choice; the variant reveal is "+11", show it as `R(2) = 11`.
- Shown == said: each line's numbers/expressions below are what must be on screen while it is spoken.
- Reveals (sol1-solve L6 "Negative nineteen!", variant-answer L6 "Eleven!"): chime at the END of the line; strong motion
  beat only there. Trap cards in error red `#ef4343`; correct values in success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 2 lines (≤ 8 s total)
Frame 0: the mystery box `P(x) = ?` (padlock icon) centre-top, with two clue tags hanging under it: green
`÷ (x² + 1) → 1`, purple `÷ (x² + x + 1) → x`. A small "Maya" name chip by the box.
- L1: tags swing in as "two clues: two remainders" is said.
- L2: a third grey tag `÷ (x² + 1)(x² + x + 1) → ?` slides in with a big "?".

### question, 5 lines
- L1 ("Hi, I'm Vantee."): box + tags shrink to the top-left; the prompt card fades in (chip "AMC 10-style").
- L2: highlight "remainder 1 … divided by x² + 1" (green). L3: "remainder x … x² + x + 1" (purple).
- L4: highlight "(x² + 1)(x² + x + 1)" and "R(2)".
- L5: choice row A −29, B −19, C −11, D 5, E 21, each chip in as said.

### asked, 3 lines
- L1: the `P(x) = ?` box stays locked (padlock shakes); the two clue cards glow.
- L2: `(x² + 1)(x² + x + 1)` with "degree 2 + 2 = 4" under it → `R(x)`: "degree ≤ 3" badge. Numbers: 4, 3.
- L3: row `P = (x² + 1)(x² + x + 1) · S(x) + R(x)` with the first product underlined in BOTH colours (green part
  x² + 1, purple part x² + x + 1) and a note "a multiple of each divisor" → so `R` gets both clue tags (1 and x).

### try1 (pause, hold 5)
`<PauseCard>`, `<Countdown seconds={5}>`, prompt card + choice row visible.

### sol1-rule (chapter "Solution 1: swap rules"), 4 lines
- L1: text card "Adding a multiple of the divisor → same remainder" (no numbers: the voice says none).
- L2: green clue card; `x² + 1` gets a "≈ 0" badge ("acts like zero").
- L3: row `x² = (x² + 1) − 1`, the bracket fades → green chip `x² → −1`.
- L4: row `x³ = x · x²` → green chip `x³ → −x`.

### sol1-first, 4 lines (green zone, left half of the stage)
- L1: `R = ax³ + bx² + cx + d` (top, stays all through sol1).
- L2: x³ and x² morph: `a(−x) + b(−1) + cx + d`.
- L3: `(c − a)x + (d − b) = 1` (the "1" in green, pulled from clue 1).
- L4: two boxed facts: `c − a = 0`, `d − b = 1` → `c = a`, `d = b + 1` (fact chips ①②).

### sol1-second, 6 lines (purple zone, right half)
- L1: purple clue card; `x² + x + 1` gets "≈ 0"; chip `x² → −x − 1`.
- L2: row `x³ − 1 = (x − 1)(x² + x + 1)` (the second factor underlined purple).
- L3: chip `x³ → 1` (strong-ish pop, it's the surprise).
- L4: morph R's terms: `a + b(−x − 1) + cx + d`.
- L5: `(c − b)x + (a − b + d) = x` (the "x" pulled from clue 2).
- L6: fact chips ③ `c − b = 1`, ④ `a − b + d = 0`.

### sol1-solve, 6 lines (the four fact chips line up across the top)
- L1: "4 facts, 4 unknowns"; ② `d = b + 1` slides into ④.
- L2: `a − b + (b + 1) = 0`, the `−b` and `+b` strike through (cancel, both struck), → `a = −1` (boxed).
- L3: `c = a = −1`; `c − b = 1 → b = −2`; `d = b + 1 = −1` (each as said).
- L4: `R = −x³ − 2x² − x − 1`.
- L5: `R(2) = −8 − 8 − 2 − 1 =` (no total; show the substitutions −(2³), −2·(2²), −2, −1 small above if room).
- L6: `= −19` big green, choice B chip ✓. Chime at line end.

### sol2 (chapter "Solution 2: build in a clue"), 10 lines
- L1: green clue card glows: "make clue 1 true automatically".
- L2: `R − 1 = (x² + 1)(mx + n)` with "degree 3 − 2 = 1 → a line mx + n". Numbers: 1, 3.
- L3: `R = 1 + (x² + 1)(mx + n)` (green bracket).
- L4: `x² + 1 = (x² + x + 1) − x` → purple chip `x² + 1 → −x`.
- L5: `1 − x(mx + n)` → `1 − mx² − nx`.
- L6: `x² → −x − 1`: `1 + mx + m − nx`.
- L7: `(1 + m) + (m − n)x = x`.
- L8: `1 + m = 0 → m = −1`; `m − n = 1 → n = −2`.
- L9: `At 2: x² + 1 = 5, mx + n = −2 − 2 = −4` → `R(2) = 1 + 5·(−4) = −19` (green, no new chime needed).
- L10: pill "When? A remainder is a plain number → 2 unknowns, not 4".

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice, headed by letter + value.
- L1 (E 21): red row `x² + 1 → +x` (red ✗ over the "+"), `1 + x(mx + n) → … → m = 1, n = 2`.
- L2: `R(2) = 1 + 5·(2·1 + 2) = 1 + 5·4 = 21`; then the correct green row `x² + 1 = (x² + x + 1) − x → −x`
  with "MINUS" highlighted.
- L3: check card: `R(2) = 1 + 5·(2m + n)`, note "m, n whole here (−1, −2)" → "1 more than a multiple of 5". Numbers: 1, 5.
- L4: test each choice: −29 − 1 = −30 ✓, −19 − 1 = −20 ✓, **−11 − 1 = −12 ✗ (C)**, **5 − 1 = 4 ✗ (D)**, 21 − 1 = 20 ✓.
  Cards C and D turn red; small note on D: `5 = 2² + 1` ("the divisor at 2, not a remainder").
- L5: `R = x + (x² + x + 1)(−x − 1)`; at 2: `2 + 7·(−3)` (show `2² + 2 + 1 = 7`). Do not write `= −19` again before L7
  (it's fine as it's already revealed, but keep the row as said).
- L6: "2 more than a multiple of 7": `−29 − 2 = −31 ✗ (A)` (31 is not a multiple of 7). Card A red.
- L7: `21 − 2 = 19 ✗ (E)`; `−19 − 2 = −21 = 7·(−3) ✓`; B green with ✓ for both tests.

### variant (chapter "Your turn: flip one sign"), 2 lines
Card: "P(x) leaves remainder 1 when divided by x² + 1, and remainder x when divided by x² − x + 1. R(x) = remainder by
their product. R(2) = ?" The "−" in `x² − x + 1` highlighted (L2 "MINUS"). No choices.

### try2 (pause, hold 5)
PauseCard over the variant card, Countdown 5.

### variant-answer (chapter "Flip one sign: the answer"), 6 lines
- L1: `R = 1 + (x² + 1)(mx + n)`.
- L2: `x² + 1 = (x² − x + 1) + x` → chip `x² + 1 → +x` (green this time: correct here).
- L3: `1 + x(mx + n) = 1 + mx² + nx`; chip `x² → x − 1`.
- L4: `(1 − m) + (m + n)x = x`.
- L5: `m = 1, n = 0`; `R(2) = 1 + 5·(1·2 + 0) = 1 + 5·2 =` (no total).
- L6: `= 11` big green + chime at end.

### recap (chapter "Recap"), 3 lines
- L1: card "Build the remainder so it fits one divisor automatically: R = 1 + (x² + 1)(mx + n)".
- L2: card "Then a swap rule for the other divisor pins down the unknowns" with the purple chip `x² + 1 → −x`.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Title + thumb options
1. Two Remainders, One Hidden Polynomial | AMC 10 Algebra (54) / thumb "Crack R(2)?"  **← picked**
2. Polynomial Remainder Puzzle: Find R(2) | AMC 10 Algebra (55) / "Only Two Clues?"
3. Remainder 1, Remainder x: What's R(2)? | AMC 10 Algebra (55) / "Swap x² for −1?"
4. Think It's 21? A Sign Trap | AMC 10 Polynomial Remainder (56) / "x² + 1 → −x?"
5. Two Clues, One Polynomial | AMC 10 Polynomial Remainders (56) / "Find R(2)?"
Picked 1 over 2: its hook reads as a puzzle on its own in the first ~40 chars ("Two Remainders, One Hidden Polynomial")
and still carries the search words "remainder" + "polynomial" (query test: "AMC 10 polynomial remainder problem",
"remainder when divided by x^2+1 and x^2+x+1" — matched by the title plus description line 1); option 2's hook
("Polynomial Remainder Puzzle") is generic, with no story and no numbers. The thumb hook "Crack R(2)?" shares no word with the title.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Crack R(2)?"**. Figure: the locked box `P(x) = ?` (padlock) with the two clue
tags, big: green `÷ (x² + 1) → 1`, purple `÷ (x² + x + 1) → x`. No −19, no choice row, no swap rules.

## meta.json
Written at `videos/2026-11-30-two-remainder-clues/meta.json` (`"mp4": "pending"`). Replace the `CHAPTERS` line with the
chapter lines from `tts.py`.
