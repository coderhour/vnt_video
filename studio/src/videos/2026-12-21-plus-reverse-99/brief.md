# Build brief: 2026-12-21-plus-reverse-99

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-744` (difficulty 5). Answer **900**
(third choice, index 2). Variant (same setup, total a multiple of **33**) answer **2700**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for the expression lines. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: keep visuals different.** `2026-11-29-reverse-sum-8778` (same setup "four-digit, ones digit not 0, plus its
reverse", but a fixed sum; it used a column-addition stack and a place-value line) and `2026-12-01-flip-subtract-99`
(AMC 10, subtraction, 99 via 9 × 11 and alternating sums). Do NOT use a column-addition stack or the "999·(a−d)" style
algebra rows. This video's look: **coloured digit tiles + a "weight" bar per place** (below), no letters at all.

**No figure.** The bank has no SVG. Number theory: digit tiles, place-value weights, equation rows, number-line counts.
Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "How many four-digit numbers with ones digit not \(0\) have the property that
the number plus the number formed by reversing its digits is a multiple of \(99\)?"
Choices (in this order, chips A–E): 800, 890, 900, 999, 1000.

Hook pattern: **number prompt** ("Bernard flips his number and adds. Ninety-nine must divide the total. Call your count!"), name Bernard. No size claim, no 9 / 11 / digit sum before the pause.

## NO DIGIT LETTERS (most important rule)
The narration never names the digits a, b, c, d (they would collide with "Choice A/B/C/D" and TTS reads a bare "a" as the
article). Digits are "the first digit", "the last digit", "the middle digits", "the outer sum", "the middle sum".
On screen, show them as coloured tiles: **outer pair (1st and 4th digit) green `#0cc281`**, **middle pair (2nd and 3rd)
violet `#7b61ff`**. An empty tile shows "?" in its colour. "outer sum" / "middle sum" are pills in those colours.
Trap lines name choices by value ("Eight hundred? …"), never by letter. The reveal highlights the **900** chip.

## Global rules
- Never show 900, a ✓ on the 900 chip, or "1000 − 100" before sol1-count L5. sol1-count L5 shows `1000 − 100 =` with the
  result hidden; L6 ("Nine hundred!") reveals `900` + the ✓ on the chip (chime at the END of L6).
- Never show 33, 2700, 3000, 300 or "multiple of 3" before the variant scene; 2700 only on variant-answer L6 (chime at end).
  The variant and try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1) must not show 9 as a divisor, 11, "digit total", 1001 or 110.
  (99 and the example `4554 = 99 × 46` in asked are fine.)
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row; never chain equations
  (`1001 = 11 × 91` and `110 = 11 × 10` are two rows). Use `\dfrac` if any fraction (none planned).
- No "mod", no "≡". Use "+", "−", "×", "=".
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Full question card AND the choice row must be on screen by ~8 s (both appear at the start of `question`, see below).

## Shared visual: the tile pair
Two rows of four tiles (~130 px each), the number on top and its reverse below, a "+" at the left of row 2, a rule
line, and the total under it. Tile colours: positions 1 and 4 green, 2 and 3 violet (in the reverse row the colours
follow the DIGIT, so the green tiles stay at the ends and the violet ones in the middle; the flip is shown by the tiles
swapping places with a short arc animation the first time).
Reuse a small copy (scale ~0.5, top-left, y ≈ 140) in the solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line (~6 s)
Frame 0: the tile pair with "?" tiles: row 1 `? ? ? ?`, row 2 (reverse) the same tiles arc-swapping into reversed order
("flips"), a "+" and a total box "?", next to it a badge "÷ 99" (on "Ninety-nine must divide the total"). On "Call your
count!": a pill "Your count?" with a blinking cursor. Numbers on screen: 99.

### question, 5 lines
At the very START of L1 ("Hi, I'm Vantee.") the full prompt card (verbatim bank prompt) AND the choice row (5 chips
800 / 890 / 900 / 999 / 1000) appear together (tiles shrink to the top-left), so both are up by ~7 s.
- L2: highlight "four-digit numbers with ones digit not 0" in the prompt.
- L3: highlight "the number formed by reversing its digits".
- L4: highlight "multiple of 99".
- L5: the chips pulse one by one as each value is read: 800, 890, 900, 999, 1000.

### asked, 2 lines
Prompt card shrinks to the top; the tile pair, big, center.
- L1: row 1 fills `1 2 3 3`, then the tiles arc-swap into row 2 `3 3 2 1`. Numbers: 1233, 3321.
- L2: total `4554` under the line, then row `4554 = 99 × 46` and a green "counts ✓" pill (this ✓ is for the example,
  not a choice). Numbers: 4554, 99, 46. (1233 itself is NOT a multiple of 99: don't imply that.)

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-pairs (chapter "Solution 1: place value"), 3 lines
Place-value "weight" view: a table with the 4 place columns (1000, 100, 10, 1) and two rows (number / reverse).
- L1: the FIRST digit's green tile travels (arc) from the front of the number row to the back of the reverse row; its
  weight reads `1000` up front, `1` at the back. Numbers: 1000, 1.
- L2: a green bracket joins them: `1000 + 1 = 1001`. Then the LAST digit's tile makes the opposite trip:
  `1 + 1000 = 1001`. Numbers: 1001 (and 1, 1000 again).
- L3: violet middle tiles: `100 + 10 = 110` for each. Numbers: 100, 10, 110.

### sol1-eleven, 7 lines
- L0 (first line, "Add the first and last digits: that's the outer sum…"): the two green tiles slide together into a green
  pill "outer sum"; the two violet tiles into a violet pill "middle sum". Numbers: 2 (caption only).
- L1: row `total = 1001 × (outer sum) + 110 × (middle sum)`; "outer sum" a green pill, "middle sum" a violet pill.
  Numbers: 1001, 110.
- L2: two rows `1001 = 11 × 91` and `110 = 11 × 10`; the two 11s glow. Numbers: 11, 91, 10.
- L3: row `total = 11 × ( … )` (the bracket holds the rest, shown as "…"), "ALWAYS" in caps. Then badge `99 = 9 × 11`,
  the 11 ticked, a "need a 9" pill. Numbers: 11, 99, 9.
- L4: row `91 × (outer sum) + 10 × (middle sum)`. Numbers: 91, 10.
- L5: rows `91 = 90 + 1` and `10 = 9 + 1`; the 90 and 9 parts fade grey with tag "multiples of 9". Numbers: 90, 1, 9.
- L6: what's left glows: `(outer sum) + (middle sum)` = "digit total" pill; card "9 divides the total ⟺ 9 divides the
  digit total ⟺ 9 divides the number" (two rows, not one chain: "9 | total exactly when 9 | digit total" and
  "9 | digit total exactly when 9 | number", written in words, no "|" symbol). Numbers: 9.
(Lines are numbered L0–L6 here: 7 lines; `at(scene, 0)` is L0.)

### sol1-count, 6 lines
A number line 1 … 9999 with a bracket "4 digits" from 1000 to 9999 (labels only as they're said).
- L1: row `9999 ÷ 9 → 1111 multiples`. Numbers: 9999, 1111, 9.
- L2: row `999 ÷ 9 → 111`, then `1111 − 111 = 1000` → pill "1000 four-digit multiples of 9". Numbers: 999, 111, 1000.
- L3: a few tiles ending in a red "0" tile; row "multiple of 9, ends in 0 → multiple of 90". Numbers: 0, 9, 90.
- L4: rows `9999 ÷ 90 → 111`, `999 ÷ 90 → 11`, `111 − 11 = 100` → red pill "100 to drop". Numbers: 9999, 111, 1000, 11, 100.
- L5: row `1000 − 100 =` with an empty answer box. Numbers: 1000, 100.
- L6: box fills `900` in success green, the 900 chip gets ✓ (strong motion beat, chime at line end). Number: 900.

### sol2 (chapter "Solution 2: tests for 9 and 11"), 6 lines
Different look from sol1: two tile rows (number / reverse) with small sign badges under the tiles.
- L1: badge `99 = 9 × 11`, two panels open: "test for 11" (left), "test for 9" (right). Numbers: 99, 9, 11.
- L2: left panel: sign badges under the number's tiles `− + − +` (from the left; the ones digit always gets +). The
  reverse row has the same positional pattern `− + − +`, but its tiles are the digits in reverse order, so EACH DIGIT's
  sign flips (1233: the 1 is − on top and + below). Animate per digit: a digit's badge on top and the same digit's badge
  below flash together, opposite signs. Use the example 1233 / 3321 (said in asked). Number: 4 (caption only).
- L3: number line around 1233 and 3321's nearest multiples of 11 (NO numbers spoken, so draw it unlabelled: two small
  arrows, one "1 over" pointing right, one "1 under" pointing left, same length, labelled only "+" and "−"); on "Added,
  they cancel" they meet at 0. (verify.py: 1233 leaves 1, 3321 leaves 10 = 11 − 1.) Numbers: 11.
- L4: right panel: "÷ 9" — the number's tile row and the reverse's tile row each drop the SAME remainder chip "r"
  (a letter-free chip shaped like a small ball, both the same colour). Numbers: 9.
- L5: "r + r" → "multiple of 9 only when r = 0" → arrow to "same rule: multiple of 9". Show "r" as the chip, not a
  letter in speech. Numbers: 2 (caption), 9, 0.
- L6: "When to pick it" card: "divisor = 9 × 11 → test each part alone". Numbers: 9, 11.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, the chip of that value glowing red at the top.
- L1: chip 1000 red. Rows: "forgot: ones digit not 0", `1000 four-digit multiples of 9`. Numbers: 1000, 0, 9.
- L2: chip 800 red. Row `1000 − 100 − 100 = 800` with the second "− 100" struck; tag "same 100 numbers". (It's a
  single correct equation, then a strike, not a chain.) Numbers: 800, 0, 100.
- L3: chip 890 red. Row `900 − 10 = 890` and a small 9009 tile row with ↔ arrows ("palindrome"). Numbers: 890, 10, 9009.
  (900 may appear here: it's after the reveal.)
- L4: row `9009 + 9009 = 99 × 182` (exactly what is said; no 18018), green "counts" pill. Numbers: 9009, 99, 182.
- L5: chip 999 red. Row `(9999 − 1008) ÷ 9 = 999`. Numbers: 999, 1008, 9999, 9.
- L6: two red tags: "+ 1 for the first number" and "numbers ending in 0 still in". Numbers: 0 (and 1).

### variant (chapter "Your turn: a variant"), 2 lines
- L1: tile pair again with "?" tiles, "+", total "?". Numbers: 4 (four-digit), 0.
- L2: badge "÷ 33". Variant card text: "Four-digit number, ones digit not 0, plus its reverse. How many totals are
  multiples of 33?" Numbers: 33. No choices.

### try2 (pause, hold 5)
Variant card, `<Countdown seconds={5}>`.

### variant-answer, 6 lines
- L1: `33 = 3 × 11`, 11 ticked "always", pill "need a 3". Numbers: 33, 3, 11.
- L2: card "multiple of 3 → the number is a multiple of 3" (91 = 90 + 1 and 10 = 9 + 1 work for 3 too: show those two
  small grey rows only if needed; they are not said, so prefer just the card). Numbers: 3.
- L3: row `3333 − 333 = 3000`. Numbers: 3333, 333, 3000.
- L4: rows "ends in 0 → multiple of 30", `333 − 33 = 300`. Numbers: 0, 30, 333, 33, 300.
- L5: `3000 − 300 =` empty box. Numbers: 3000, 300.
- L6: box fills `2700` (success green, chime at line end). Number: 2700.

### recap (chapter "Recap"), 3 lines
- L1: card "4-digit number + its reverse = always a multiple of 11" (green tiles at the ends, violet in the middle).
  Numbers: 4, 11.
- L2: card "99 = 9 × 11 → only the test for 9 is left: is the number a multiple of 9?" Numbers: 99, 9 (11).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the flip side!" />`.
  Sign-off line (spoken): "Pick a year, flip its digits, add, and check for eleven. Enjoy the flip side!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Which Ones Work?"**. Figure: the tile pair `? ? ? ?` over its flipped copy
(green outer, violet middle tiles, a curved flip arrow), "+", total box "?" and a big "÷ 99" badge. Never 900, no choice
row, no 9/11 hints.

## Titles (5 title + thumb-hook pairs)
1. **Reverse and Add: When Does 99 Divide? | AMC 8 Number Theory** (59) + "Which Ones Work?" ← picked
2. 4 Digits Plus Their Reverse, by 99? | AMC 8 Number Theory (57) + "Flip and Add?"
3. Your Number + Its Reverse, by 99? | AMC 8 Number Theory (55) + "Count the 99s"
4. Flip 4 Digits, Add: Divisible by 99? | AMC 8 Number Theory (59) + "Which Ones Work?"
5. When Is N + Reverse a Multiple of 99? | AMC 8 Number Theory (59) + "Flip and Add?" (too close to flip-subtract-99's packaging)
Pick 1 over 2: an action-first hook ("Reverse and Add") with the search words "reverse", "99", "AMC 8 Number Theory"
(query test: "number plus its reverse divisible by 99", "AMC 8 reverse digits 99"), and it shares no wording with the
near-twins' titles ("Number + Its Reverse = 8778", "Flip It, Subtract").
