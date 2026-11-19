# Build brief: 2026-11-18-dice-sum-divides-product

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-946` (difficulty 5). Answer **5/36, choice C**
(winning rolls: 2-2, 4-4, 6-6, 3-6, 6-3 = 5 of 36).
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on, and some lines have caption overrides in `narration.json` `captions` (fractions as `5/36`, `×`). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above
y ≈ 860 (captions).

Hook pattern: **which is bigger / guess first**: "doubles, or the sum dividing the product?". Intro = 1 line, 14 words (~5 s).
The hook is resolved in sol1-count L3 (doubles 6 rolls vs 5 rolls: doubles win by one roll), and echoed in traps L3
(counting every double lands on 1/6).

The bank has **no figure**. Question text (on screen): "Two fair six-sided dice are rolled. What is the probability that the
sum of the two numbers divides their product?" Choices (letters fixed, KaTeX `\dfrac`, ≥ 56 px): A 1/12, B 1/9, C 5/36, D 1/6, E 7/36.

Spoken form of a pair is "three and six" / "double four"; on screen pairs are chips `3-6`, `4-4` (captions say "3 and 6").

## Visual vocabulary (one meaning each, whole video)
- **Dice**: two rounded squares with pips (not digits), die 1 brand green `#0cc281`, die 2 purple `#7b61ff` (never red:
  red = traps). ~150 px. The pips must match the number said.
- **Test chip** for one roll: `sum 4 | product 4` and a verdict: green ✓ "goes in" or a grey ✗. When the voice says
  "goes into eighteen twice", show `18 ÷ 9 = 2` under the chip.
- **Sum table** (sol1): 11 rows, one per sum 2…12, left column `sum N`, then the pairs as small chips `a-b` with their product
  under/after each (`1-3 → 3`). Winning pair chips fill success green `#21c45d`; losers stay neutral grey (never red: red is
  only for traps). Rows reveal one voice line at a time (rows 2 and 3 together on L3). Fit it as two columns of rows
  (sums 2–7 left at x 120–900, sums 8–12 right at x 1000–1800, y 160–820), each row ≥ 44 px digits.
- **Batch knock-out** (sol2): the same 11 sum labels as a row of 11 tiles `2 3 4 … 12` (y ≈ 200); prime tiles get a
  diagonal strike and fade; remaining tiles stay.
- Correct answer: success green ring + chime at the END of the reveal line. Traps: ✗ badge + error red `#ef4343`.
- Strike-throughs: a trap's wrong row is struck whole, result included (e.g. `6/36 = 1/6` struck together).

## Scenes (every number listed must be on screen on that line; nothing else numeric)

**intro** (chapter "The question"; on screen from frame 0)
- Frame 0: two big dice center. Left: a double (pips 5, 5) under the label `doubles`. Right: dice 4 and 5 under the label
  `sum divides product`. A big `?` between, and a `more likely?` tag. No numbers, nothing chosen.

**question** (no chapter)
- L1 ("Hi, I'm Vantee."): the question card + choice row slide up NOW, so the full question is on screen by ~8 s
  (card x 120–1800, top half, ≥ 50 px; choice row under it). The intro dice shrink to a corner.
- L2 Mark-sweep "Two fair six-sided dice". L3 Mark-sweep "sum … divides their product".
- L4 each choice chip lights as it's read: 1/12, 1/9, 5/36, 1/6, 7/36.

**asked** (no chapter)
- L1 dice 2, 2; test chip `sum 4 | product 4`, ✓ "goes in evenly". Shows 2, 2, 4, 4 (no `= 1`).
- L2 dice 2, 3; test chip `sum 5 | product 6` ✗ "5 doesn't go into 6". Then the goal card "What fraction of all rolls work?"
  (green outline). Shows 2, 3, 5, 6.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row visible.

**sol1-total** (chapter "Solution 1: list by the sum")
- L1 title tag "make an organized list"; a green die and a purple die.
- L2 under each die `6 faces`; `6 × 6 = 36 rolls` (KaTeX), optionally a faint 6×6 grid of all rolls (green die = row,
  purple die = column), boxed `36`.

**sol1-list** (no chapter). The sum table builds row by row.
- L1 empty table frame with sum labels `2 … 12`; side note `1 + 1 = 2` at the top and `6 + 6 = 12` at the bottom.
- L2 side card: dice 2-3 and 3-2 with `5 | 6` both times, "swap → same sum, same product" → "list each pair once, smaller first".
- L3 row `sum 2`: `1-1 → 1`; row `sum 3`: `1-2 → 2`; tag "product smaller than sum ✗".
- L4 row `sum 4`: `1-3 → 3` ✗, `2-2 → 4` ✓ (green, "first winner!").
- L5 row `sum 5`: `1-4 → 4`, `2-3 → 6`, both ✗.
- L6 row `sum 6`: `1-5 → 5`, `2-4 → 8`, `3-3 → 9`, all ✗.
- L7 row `sum 7`: `1-6 → 6`, `2-5 → 10`, `3-4 → 12`, all ✗.
- L8 row `sum 8`: `2-6 → 12` ✗, `3-5 → 15` ✗, `4-4 → 16` ✓. (A faint greyed `1-7` with "no 7 on a die" is optional; no voice.)
- L9 row `sum 9`: `3-6 → 18` ✓ with `18 ÷ 9 = 2`; `4-5 → 20` ✗.
- L10 row `sum 10`: `4-6 → 24` ✗, `5-5 → 25` ✗.
- L11 row `sum 11`: `5-6 → 30` ✗; row `sum 12`: `6-6 → 36` ✓.
  At no point before sol1-count L2 show a total count or a fraction.

**sol1-count** (no chapter). The table shrinks; the four green chips fly out into a winners shelf.
- L1 shelf `2-2  4-4  6-6  3-6`; then `3-6` splits into two dice pictures: green 3 + purple 6, and green 6 + purple 3
  (`2 ways`). Shelf counter `5 rolls`.
- L2 `5/36` ring green, chime at the END of the line; choice chip C lights green. Shows 5, 36, 5/36.
- L3 the intro's two sides return: `doubles: 1-1 … 6-6 = 6 rolls` beside `sum divides product: 5 rolls`; a 36-cell strip
  each (6 filled vs 5 filled); `doubles` side lights with "by just 1 roll!". Shows 1-1, 6-6, 6, 5, 1.

**sol2** (chapter "Solution 2: knock out batches")
- L1 tag "check in batches"; the 11 sum tiles `2 … 12` appear.
- L2 tile `7` lifts; side card `7 = 7 × 1`, "prime: no factors except 1 and itself".
- L3 pairs for sum 7 as dice: `1-6`, `2-5`, `3-4`; "each die < 7" under them; a red-free grey ✗; tile 7 struck.
- L4 tiles 2, 3, 5, 7, 11 all struck and fade; label "prime sums: out". Remaining: 4, 6, 8, 9, 10, 12.
- L5 dice 5-5; `sum = 2 × 5`, `product = 5 × 5`.
- L6 `25/10 = 5/2` (KaTeX `\dfrac`), "not whole" ✗.
- L7 general row `\dfrac{n \times n}{2 \times n} = \dfrac{n}{2}`, written in words beside it: "half the number"; doubles strip
  `1-1 … 6-6` with 2-2, 4-4, 6-6 green and 1-1, 3-3, 5-5 grey. Shows 2, 4, 6. (If the n-row is judged too abstract, show the
  three even doubles' rows `4/4`, `16/8`, `36/12` instead; never both crowded.)
- L8 tile 12 gets a note `only 6-6 (a double, done)`; then tiles 4, 6, 8, 9, 10 pulse; the 8 unequal pairs as chips: `1-3`, `1-5`, `2-4`, `2-6`, `3-5`, `3-6`, `4-5`, `4-6`,
  label `8 pairs`. Shows 12, 6, 4, 6, 8, 9, 10, 8.
- L9 all 8 chips get their verdict at once: only `3-6` green with `18 ÷ 9 = 2`; tally `3 doubles + 2 ways = 5 rolls` ✓.
  Shows 9, 18, 3, 5.
- L10 tag "when to pick it: dice with lots of faces".

**traps** (chapter "Common traps"). One trap card per line; the bad count row on the left, the red ✗ on the choice chip.
- L1 Choice A chip `1/12` ✗; winners shelf with `3-6` / `6-3` greyed out: `3 doubles → 3/36 = 1/12`, struck whole.
- L2 Choice B chip `1/9` ✗; shelf `2-2 4-4 6-6 3-6` (the `6-3` twin missing, shown as a dashed ghost): `4/36 = 1/9`, struck whole.
- L3 Choice D chip `1/6` ✗; all six doubles `1-1 … 6-6` lit: `6/36 = 1/6`, struck whole.
- L4 dice 3-3 test chip `sum 6 | product 9` ✗ red; tag "odd doubles never work". Shows 3, 3, 6, 9.
- L5 Choice E chip `7/36` ✗; all six doubles + one `3-6`: `6 + 1 = 7`, `7/36`, struck whole. Shows 6, 1, 7, 36.

**variant** (chapter "Your turn: eight-sided dice")
- Card: "Roll 2 fair eight-sided dice, numbered 1 to 8. What's the probability that the sum divides the product?" with two
  8-sided dice (diamond silhouettes with a digit face, green/purple). NO answer choices, no numbers beyond 2, 8, 1.

**try2** pause card `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (chapter "Eight-sided dice: the answer")
- L1 `8 × 8 = 64 rolls`.
- L2 sum tiles `2 … 16` (`8 + 8 = 16` noted at the end); primes 2, 3, 5, 7, 11, 13 struck, 13 highlighted "new!".
- L3 doubles strip `1-1 … 8-8`: 2-2, 4-4, 6-6, 8-8 green (8-8 "new!"); `4 doubles`. Shows 2, 4, 6, 8, 4.
- L4 compact grid of the unequal pairs with non-prime sums (sums 4, 6, 8, 9, 10, 12, 14, 15; 17 pairs:
  1-3, 1-5, 2-4, 1-7, 2-6, 3-5, 1-8, 2-7, 3-6, 4-5, 2-8, 3-7, 4-6, 4-8, 5-7, 6-8, 7-8), all grey except `3-6` green;
  `3-6` splits to `2 ways`. No new numbers spoken beyond what is listed; keep chips small but ≥ 40 px.
- L5 `4 + 2 = 6 rolls`.
- L6 `6/64 = 3/32` with `÷2` on top and bottom; `3/32` ring green + chime at the END of the line.

**recap** (chapter "Recap")
- L1 card: "Test every roll against the rule, in batches."
- L2 three tiles: `prime sum → never`, `double → only if even`, `a ≠ b → 2 ways` (use the words "different numbers → 2 ways"
  if `≠` reads as jargon). Shows 2.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go test the rule!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Doubles or This?"**. Figure: left a big double (pips 5, 5) labelled `doubles`; right
dice 4 and 5 with the line `4 + 5 into 4 × 5?` (a non-winner, so no answer leaks) labelled `sum divides product`. No 5/36,
no choices, no verdict.

## meta.json (videos/2026-11-18-dice-sum-divides-product/meta.json)
- title: `Doubles or Sum Divides Product: Which Wins? | AMC 8 Probability` (63 chars)
- description:
  ```
  Roll two dice: which is more likely, doubles or the sum dividing the product?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on dice probability and divisibility, solved with an organized list by sum and by checking rolls in batches. (Level 5 of 5)
  Vantee shows two ways to find the winning rolls: a list sorted by the sum, and a faster way that knocks out whole batches at once.
  Then the traps behind every wrong choice, and an eight-sided-dice version for you to try.

  <chapter lines from tts.py>
  ```
- pinned_comment:
  `Two fair six-sided dice are rolled. What's the probability that the sum of the two numbers divides their product? A) 1/12  B) 1/9  C) 5/36  D) 1/6  E) 7/36. Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_counting_template:c1-946`, posts `[]`.
