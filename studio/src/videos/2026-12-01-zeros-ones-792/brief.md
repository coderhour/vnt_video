# Build brief: 2026-12-01-zeros-ones-792

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-100` (difficulty 5). Answer **21** (choice D,
index 3). Variant (smallest positive multiple of 264 using only digits 0 and 1) answer **9** (the number 111111000).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are digit tiles (0/1), a +/− place-marker row, equation rows and cards.
Nothing is drawn to scale, so there is no off-scale concern. Never show a 21-tile number before sol1-build L2.

Bank prompt (verbatim on the question card): "The smallest positive multiple of \(792\) that uses only the digits \(0\)
and \(1\) has how many digits?"
Choices (in this order, lettered A–E): 12, 18, 20, 21, 27.

Hook pattern: **trap-first** (assigned). The trap is 12 (choice A), not adjacent to the answer 21 (choice D), so it is
allowed. Character: Nico (no name in the bank prompt). The hook only says 12 is wrong: no size claim, no method.

## Global rules
- Full question card AND the answer-choice row (A–E chips) on screen by ~8 s (by question L4 at the latest; ideally the
  card from question L1 and the chips sliding in on L4 as each value is spoken).
- Never show 21, a ✓ on the 21 chip, "18 ones", "18 + 3", or a row of 18 one-tiles before sol1-build L1. 21 itself first
  appears on sol1-build L5 (its own line; chime at the END of that line).
- Pre-pause scenes (intro, question, asked, try1) show no factorisation (no 8 × 9 × 11, no 99), no "000", no +/− markers.
- Never show the variant's answer 9, the number 111111000, "6 ones" before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row; never chain false equations
  (write `792 = 8 × 99` and `99 = 9 × 11` as two rows, or `792 = 8 × 9 × 11` which is true). Use `\dfrac` if any fraction
  (none needed). No `\tfrac`, no "mod", no "≡".
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Plus spots = primary `#0cc281`, minus
  spots = secondary `#7b61ff` everywhere.

## Shared visual: digit tiles + place markers
A row of square tiles (~72 px, gap 6 px; 21 tiles = ~1630 px wide, fits). Ones dark on white, zeros light grey. Under each
tile a small marker "+" (green) or "−" (purple), counted from the RIGHT: rightmost tile = +, next = −, and so on.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the question card (prompt text) center stage, big. A red sticky note "Nico: 12 digits" slides in on "Nico says
twelve digits"; on "it's wrong" a red ✗ stamp lands on the note (on the note only, NOT on a choice chip — chips come later).
Numbers: 12.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): card settles at top (y ≈ 260); Nico's note shrinks to a corner and fades out.
- L2: highlight "smallest positive multiple of 792". Numbers: 792.
- L3: highlight "only the digits 0 and 1" and "how many digits". Numbers: 0, 1.
- L4: five choice chips A–E slide in one per spoken value: 12, 18, 20, 21, 27 (all neutral, no colors).

### asked, 1 line
"What we know" panel: two rows: "every digit: 0 or 1" and "divides evenly by 792". Numbers: 0, 1, 792.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, card + chips visible, calm.

### sol1-split (chapter "Solution 1: one rule at a time"), 3 lines
- L1: big "792" center. Numbers: 792.
- L2: factor tree: 792 → 8 and 99; 99 → 9 and 11. Rows `792 = 8 × 99`, `99 = 9 × 11`. Numbers: 792, 8, 99, 9, 11.
- L3: three test badges in a row: "÷ 8", "÷ 9", "÷ 11" (empty check boxes), small note "no shared factor except 1".
  Numbers: 8, 9, 11, 1, 3 (badge count "3 tests").
  These badges stay at the top through sol1; each ticks green when its rule is set (end of sol1-eight, sol1-nine, sol1-build L2).

### sol1-eight, 4 lines
- L1: "÷ 8" badge active. A long row of blank tiles; the last 3 tiles bracketed "last 3 digits". Numbers: 8, 3.
- L2: a 2×4 grid of the 8 three-digit endings appears (000, 001, 010, 011, 100, 101, 110, 111). Numbers: 3, 8.
- L3: each non-zero ending gets a red ✗ as it is spoken, in the spoken order 1, 10, 11, 100, 101, 110, 111 (show the
  value beside each: "1", "10", …). Numbers: 1, 10, 11, 100, 101, 110, 111, 8.
- L4: 000 glows green; the last 3 tiles of the row fill with 0 0 0. "÷ 8" ticks. Numbers: 000, 3.

### sol1-nine, 2 lines
- L1: "÷ 9" badge active; row "digit sum = multiple of 9". Numbers: 9.
- L2: zeros dim; a counter "number of ones: 9, 18, 27, …" (three pills). "÷ 9" ticks (rule set, not yet satisfied).
  Numbers: 9, 18, 27.

### sol1-eleven, 6 lines
- L1: "÷ 11" badge active. Tile row (12 tiles is fine) with +/− markers appearing from the right one by one. Numbers: 11.
- L2: two buckets "+ spots" (green) and "− spots" (purple); row `(ones on +) − (ones on −)`. No numbers.
- L3: row `… = multiple of 11, like 0`. Numbers: 11, 0.
- L4: 9 one-tiles: 5 drop into the + bucket, 4 into the − bucket; row `5 − 4 = 1` with a red tag "not a multiple of 11"
  (no strike: the equation is true). Numbers: 9, 5, 4, 1.
- L5: the 9 ones try to form two equal stacks: one tile is always left over (wobble). Numbers: 9, 2.
- L6: small row "biggest gap: 9 − 0 = 9 < 11". Then a red card "9 ones always fail". Numbers: 9, 11.
  (verify.py checks every split a + b = 9 and a brute force of all 0/1 numbers with nine ones up to 20 digits.)

### sol1-build, 5 lines
- L1: the + and − buckets each fill with 9 tiles. Numbers: 18, 9.
- L2: the full row of 18 one-tiles appears, its markers alternating; a counter under it: "+ : 9, − : 9". "÷ 11" ticks.
  Numbers: 18, 9.
- L3: three 0 tiles snap onto the right end (the whole number: 111111111111111111000). Row "at least 18 ones + 3 zeros".
  Numbers: 3, 18.
- L4: row `18 + 3 =` with an empty box (no number yet). No new numbers.
- L5: box fills `21`; the D chip (21) turns green with ✓ (the strong motion beat). Chime at line end. Numbers: 21.

### sol2 (chapter "Solution 2: check it in blocks"), 6 lines
- L1: the 21-tile number at top. No numbers.
- L2: the 18 ones split into two blocks of 9 (a gap between them); row
  `111,111,111,111,111,111 = 111,111,111 × 1,000,000,001`. Numbers: 18, 9, 1,000,000,001.
- L3: on the 111,111,111 block: row `1+1+…+1 = 9` → green tag "÷ 9". Numbers: 9.
- L4: 1,000,000,001 shown as 10 tiles with +/− markers: rightmost 1 on +, leftmost 1 on −; row `1 − 1 = 0` → tag "÷ 11".
  Numbers: 1,000,000,001, 1, 0, 11.
- L5: the 000 tiles: row `× 1000`, then `1000 = 8 × 125` → tag "÷ 8". Numbers: 3, 1000, 8, 125.
- L6: the three tags gather: `8 × 9 × 11 = 792` (true) with a green ✓; then a "When to use it" pill: "to prove an answer
  really works". Numbers: 8, 9, 11 (792 may stay from the question; nothing else new).

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed "A · 12", "B · 18", "C · 20", "E · 27". Voiced card full opacity, others dimmed.
- L1 (A, 12): tiles: 9 ones + 000; ticks ÷8 ✓, ÷9 ✓, ÷11 ✗ (red). Row `9 + 3 = 12`. Numbers: 12, 9, 3, 8, 11.
  (Bank choice note: 9 ones + 3 zeros.)
- L2 (B, 18): 18 one-tiles with the 000 faded/dashed (forgotten). Numbers: 18, 3.
- L3 (C, 20): 18 ones + only 00; the last 3 tiles bracketed "100", row "100 ÷ 8 is not a whole number"
  (don't write a false `100 = 8 × …`). Strike the `18 + 2 = 20` row. Numbers: 20, 2, 3, 100, 8.
- L4 (E, 27): a "27 > 21" tag, "too many". Numbers: 27, 21.

### variant (chapter "Your turn: a multiple of 264"), 2 lines
- L1: variant card "Smallest positive multiple of 264 using only the digits 0 and 1: how many digits?". Numbers: 264, 0, 1.
- L2: hint row `264 = 8 × 33`. Numbers: 264, 8, 33. No choices, no other hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Multiple of 264: the answer"), 5 lines
- L1: rows `33 = 3 × 11`; badges ÷ 8, ÷ 3, ÷ 11; 000 tiles at the right end. Numbers: 33, 3, 11, 8.
- L2: pills "number of ones: 3, 6, 9, …". Numbers: 3, 6, 9.
- L3: 3 ones into the buckets: 2 and 1, red tag; then 6 ones: 3 and 3, green. Numbers: 3, 11, 6.
- L4: tile row of 6 ones + 000 (no total yet). Numbers: 6, 3.
- L5: big green badge `9` digits (chime at line end). Numbers: 9.

### recap (chapter "Recap"), 3 lines
- L1: card "Split the divisor into factors that share nothing. Let each rule shape the number." No numbers.
- L2: three rows: "÷ 8 → the ending (000)", "÷ 9 → how many ones", "÷ 11 → balance + and − spots". Numbers: 8, 9, 11
  (000 is fine as a tile icon).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep building!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Think It's 12?"** ("12" in error red). Figure: a big row of 0/1 tiles (e.g.
`1 1 1 1 0 1 ? ? ?` style, fewer than 12 tiles, with "?" tiles) and a "÷ 792" badge. Never 21, no choice row, no 8/9/11.

## Title + thumb-hook candidates
1. "Only 0s and 1s: Multiple of 792? | AMC 8 Number Theory" + "Think It's 12?"  ← picked
2. "Ones and Zeros Divisible by 792? | AMC 8 Number Theory" + "Nico Says 12?"
3. "792 From Only 0s and 1s: How Long? | AMC 8 Number Theory" + "Count the Digits?"
4. "Smallest 0-1 Multiple of 792 | AMC 8 Number Theory" + "12 Digits? Nope"
5. "Divisible by 792, Digits 0 and 1 | AMC 8 Number Theory" + "How Long Is It?"
Pick 1 beat 2: "Only 0s and 1s" is the odd constraint that makes the puzzle, and it reads first in ~40 chars;
the thumb trap pairs with the trap-first hook. Queries: "smallest multiple of 792 zeros and ones", "AMC 8 divisibility
rules 8 9 11", "number with only 0 and 1 divisible by" (words in title + description lines 1–3).

## meta.json
Written at `videos/2026-12-01-zeros-ones-792/meta.json` (title, description, pinned_comment). Add chapters from tts.py.
