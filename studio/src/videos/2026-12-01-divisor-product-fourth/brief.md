# Build brief: 2026-12-01-divisor-product-fourth

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-230` (difficulty 5). Answer **10**
(third choice, index 2, "choice C"). Variant (divisors multiply to n⁵, 1 < n < 170) answer **4** (48, 80, 112, 162).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a few `captions` overrides. Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Number theory: the visuals are divisor rows with pairing arcs, prime "shape" cards,
equation rows and number lists built line by line. Nothing is drawn to scale, so there is no off-scale concern.

Related video (same key idea, different question): `2026-11-16-divisor-product-n6` (smallest n with product n⁶, uses 12
as its pairing example, variant = smallest n for n⁴ = 24). This video deliberately uses **40** and **49** as examples
and adds "sort by the twos" as Solution 2. Don't copy that video's layouts verbatim.

Bank prompt (verbatim on the question card): "The product of all the positive divisors of a number \(n\) is \(n^4\). How
many such numbers \(n\) are greater than \(1\) and less than \(100\)?"
Choices (in this order, lettered A–E): 5, 6, 10, 11, 15.

Hook pattern: **person + surprising claim** ("Kiran multiplies every divisor of his number, and gets its fourth power!").
No size claim, no method named, no choice ruled out.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (question L2–L4). The intro is ONE line (~5 s).
- Never show 10, "8 divisors", "4 pairs", the shapes p⁷ / p³q / pqr, or any of the ten answers (24, 30, 40, 42, 54, 56,
  66, 70, 78, 88) before the pause (try1). Never show a ✓ on the 10 chip before sol1-shapes L12.
- "Five numbers in each shape" (sol1-shapes L11) shows `5 + 5` style chips only as "5" badges on each shape's list —
  NOT a `= 10` row. 10 first appears on L12.
- Never show the variant answer 4 (or "4 numbers", or a 4-item count badge) before variant-answer L5. The variant and try2
  cards show only the variant question (no choices). Its list 48, 80, 112, 162 builds line by line; no count until L5.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Math: n is italic. Write powers as exponents on screen (2³, 2⁷, n⁴, n⁵, 3⁴) even when the caption says "to the fourth".
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (none planned).
  Never write chained equations (`8×3=24` and `24<100` are separate rows, no `=…=` chains).
- Answer reveals (sol1-shapes L12, variant-answer L5): chime at the END of the line, the one strong motion beat.
- Trap cards use error red `#ef4343`; correct answer green `#21c45d`. "Too big" items: red strike on the *number* tag
  (e.g. `8 × 13 = 104` with a red "> 99" tag), not a strike through a true equation.
- No "!" after a number on screen (reads as factorial): "10 numbers", not "10!".

## Shared visual: divisor row with pairing arcs
A horizontal row of round chips (≈ 110 px, Nunito bold) for a number's divisors in order. Pairs are joined by nested
rainbow arcs above the row (outermost = 1 and n), each arc labelled with its product. Used for 6 (asked) and 40 (sol1),
49 (sol1, middle chip with a self-loop).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a big expression card `1 × … × n = n⁴` (the "…" as faded chips), with a small figure "Kiran" name tag / pencil
icon above it. Numbers: 4 (the exponent). No count, no examples.

### question, 4 lines
Card slides up; full prompt card under it on L1 ("Hi, I'm Vantee.").
- L2: highlight "product of all the positive divisors" and \(n^4\).
- L3: highlight "greater than 1 and less than 100". Numbers: 1, 100.
- L4: the five choice chips A–E slide in one per value as said: 5, 6, 10, 11, 15.

### asked, 2 lines
- L1: definition row "divisor: goes into n with no remainder"; divisor row of 6: chips 1, 2, 3, 6 (count badge "4").
  Numbers: 6, 4, 1, 2, 3.
- L2: rows `1 × 2 × 3 × 6 = 36` and `36 = 6²` (two rows). Then a goal pill "want: n⁴, n = 2 … 99". Numbers: 36, 6, 2, 4, 99.
  No pairing arcs yet (that's Solution 1's idea).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible.

### sol1-pairs (chapter "Solution 1: pair up the divisors"), 5 lines
- L1: divisor row of 40: 1, 2, 4, 5, 8, 10, 20, 40, chips stepping in as said; badge "8 divisors". Numbers: 40, 8 + the chips.
- L2: arcs draw one by one: 1–40, 2–20, 4–10, 5–8, each labelled "40". Numbers: 1, 40, 2, 20, 4, 10, 5, 8.
- L3: row `partner = 40 ÷ divisor`; then `40 × 40 × 40 × 40 = 40⁴` (one row; 4 arcs pulse). Numbers: 40, 4.
- L4: rule card (the "aha"): "each pair → one n" ; "n⁴ → 4 pairs → 8 divisors". Numbers: 4, 8.
- L5: divisor row of 49: 1, 7, 49; arc 1–49, and 7 gets a small self-loop marked "no partner". Tag "squares: odd count,
  never 8". Numbers: 49, 7, 8 (1 and 49 as chips).

### sol1-shapes, 12 lines
Left: recipe card; right: three shape cards that fill in. Then two lists.
- L1: recipe card: "split into primes → add 1 to each power → multiply". Numbers: 8, 1.
- L2: `40 = 2³ × 5`; under the exponents `3 + 1 = 4`, `1 + 1 = 2`; then `4 × 2 = 8`. Numbers: 40, 2, 3, 5, 1, 4, 8.
- L3: three shape cards headed `8`, `4 × 2`, `2 × 2 × 2`. Numbers: 8, 4, 2.
- L4: card `8` → `p⁷`; row `2⁷ = 128`, red tag "> 99", card greys out. Numbers: 2, 7, 128.
- L5: card `4 × 2` → `p³ × q` (q ≠ p); row `2³ = 8`. Numbers: 4, 2, 3, 8.
- L6: list column under `p³ × q`: `8 × 3 = 24`, `8 × 5 = 40`, `8 × 7 = 56`, `8 × 11 = 88` (green chips), then
  `8 × 13 = 104` with red "> 99". Numbers: 8, 3, 5, 7, 11, 24, 40, 56, 88, 13.
- L7: `3³ = 27`, `27 × 2 = 54` (green); `5³ = 125` red "> 99". Numbers: 3, 27, 2, 54, 5.
- L8: card `2 × 2 × 2` → `p × q × r` (all different); row `2 × 3 = 6`. Numbers: 2, 3, 6.
- L9: list: `6 × 5 = 30`, `6 × 7 = 42`, `6 × 11 = 66`, `6 × 13 = 78` green; `6 × 17` red "> 99" (don't show 102 — not
  said). Numbers: 6, 5, 7, 11, 13, 30, 42, 66, 78, 17.
- L10: `2 × 5 × 7 = 70` green; a note "every other trio > 100". Numbers: 2, 5, 7, 70, 100.
- L11: a "5" badge on each of the two lists (no sum row). Numbers: 5.
- L12: the ten green chips gather into one row (24, 30, 40, 42, 54, 56, 66, 70, 78, 88) with a big green "10 numbers"
  badge; choice chip C (10) turns green ✓. Chime at line end. Numbers: 10.

### sol2 (chapter "Solution 2: sort by the twos"), 8 lines
Header row "n = (power of 2) × (odd part)"; a 4-row table, rows `2⁰ (odd)`, `2 × odd`, `4 × odd`, `8 × odd`, `16 and up`.
- L1: header appears; highlight row "odd". Numbers: none new besides the 2 in the header.
- L2: `3 × 5 × 7 = 105`, red "> 99" → odd row greys out. Numbers: 3, 5, 7, 105, 8.
- L3: row `2 × odd` lights up with the rule text "each odd divisor d → d and 2d → count × 2". No example numbers
  (none are said). Numbers: 2.
- L4: "odd part: 4 divisors, < 50": chips 15, 21, 27, 33, 35, 39. Numbers: 4, 50, 15, 21, 27, 33, 35, 39.
- L5: each chip doubles into 30, 42, 54, 66, 70, 78 (flip), badge "6". Numbers: 30, 42, 54, 66, 70, 78, 6.
- L6: row `4 × odd`: "count × 3 → never 8" (red); row `8 × odd`: "count × 4 → odd part has 2 divisors → prime".
  Numbers: 4, 3, 8.
- L7: chips `8 × 3`, `8 × 5`, `8 × 7`, `8 × 11` (green; no products, they aren't said here), badge "4".
  Row `16 and up`: "× 5, × 6, × 7 → never 8" (red).
  Numbers: 8, 3, 5, 7, 11, 4, 16, 6.
- L8: `6 + 4 = 10` (green) ; "when to use it" pill: "every answer is even → sort by the twos". Numbers: 6, 4, 10.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1 (A, 5): show the two lists from sol1 (miniature), one dimmed: "only one shape → 5". Numbers: 5.
- L2 (D, 11): card header "D · 11"; divisor chip "1" and row `1 = 1⁴`, then a red "n > 1" tag on the chip. No `10 + 1`
  row (not said). Numbers: 11, 1, 4.
- L3 (B, 6): the sol2 table with only the `2 × odd` row lit, "6" badge, the `8 × odd` row dimmed "forgotten". Numbers: 6, 2.
- L4 (E, 15): card "every number below 50 with 4 divisors → × 2 → 15" (don't list the 15 numbers: not said).
  Numbers: 15, 50, 4, 2.
- L5: row "6: 4 divisors" → `6 × 2 = 12` → "12: 6 divisors" (red, "not 8"). Numbers: 6, 4, 12.

### variant (chapter "Your turn: n to the fifth"), 2 lines
Card `1 × … × n = n⁵` and "1 < n < 170", "How many?". Numbers: 5, 1, 170. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "n to the fifth: the answer"), 5 lines
- L1: "5 pairs → 10 divisors"; shape cards `10` and `5 × 2`; under `10`: `2⁹` red "too big" (512 is not said — don't
  show it). Numbers: 5, 10, 2, 9.
- L2: card `5 × 2` → `p⁴ × q`; row `2⁴ = 16`. Numbers: 5, 2, 4, 16.
- L3: `16 × 3 = 48`, `16 × 5 = 80`, `16 × 7 = 112` green; `16 × 11` red "> 169" (176 not said, don't show).
  Numbers: 16, 3, 5, 7, 48, 80, 112, 11.
- L4: `3⁴ = 81`, `81 × 2 = 162` green with tag "just under 170". Numbers: 3, 4, 81, 2, 162.
- L5: green "4 numbers" badge over the four chips. Chime at line end. Numbers: 4.

### recap (chapter "Recap"), 2 lines
- L1: card "Divisors pair up; each pair makes n" and "n⁴ → 4 pairs → 8 divisors". Numbers: 4, 8.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy pairing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Below 100: Who Fits?"** (doesn't repeat the title's words). Figure: a generic
divisor row `1 · d · … · n` with nested pairing arcs (no real numbers), and a big `= n⁴` badge. Never 10, no answer
numbers (no 24/40/…), no choice row.

## Title / thumb candidates (picked: #1)
1. `Product of Divisors Is n⁴: How Many n? | AMC 8 Number Theory` (60) / "Below 100: Who Fits?"
2. `All Divisors Multiplied Make n⁴: How Many? | AMC 8 Number Theory` (64, too long) / "Pair Them Up?" (leaks method)
3. `Kiran's Divisors Multiply to n⁴ | AMC 8 Number Theory` / "How Many Under 100?"
4. `Divisors Multiply to n⁴: Count n < 100 | AMC 8 Number Theory` / "Fourth Power Club?"
5. `When Do Divisors Multiply to n⁴? | AMC 8 Number Theory` / "Only Under 100?"
#1 beat #4: "Product of Divisors" is exactly what a parent searches, and it keeps the count question in the hook.

## meta.json — written at `videos/2026-12-01-divisor-product-fourth/meta.json`. Add chapters from tts.py to the
description (after the kid lines, then "Sound effects: Freesound (CC0)." as usual).
