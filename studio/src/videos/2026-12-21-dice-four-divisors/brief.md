# Build brief: 2026-12-21-dice-four-divisors

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-950` (difficulty 5). Answer **5/18** (fourth
choice, D, index 3). Variant (one 6-sided die × one 8-sided die, product with exactly 4 divisors) answer **7/24**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals: two dice (pip faces), Sophie's notebook card, a 6×6 times table (the main
visual), divisor chips, and equation rows. Nothing is a length or area, so there is no off-scale concern.

**Same-batch neighbours (keep visuals/wording different):** `2026-12-21-dice-product-by-four` (3 dice, multiple of 4,
"count the twos"), `2026-12-21-different-dice-even-total` (3 dice, even total), `2026-12-21-two-picks-square` (a×b square).
Don't reuse their dice style: here dice are **white with purple pips** (`#7b61ff`), rounded 24 px, slight tilt; the times
table is the hero, not a tree or an odd/even pattern grid.

Bank prompt (verbatim on the question card): "Two fair six-sided dice are rolled. What is the probability that the product
of the two numbers has exactly \(4\) positive divisors?"
Choices (in this order): A \(\dfrac{5}{36}\), B \(\dfrac{2}{9}\), C \(\dfrac{1}{4}\), D \(\dfrac{5}{18}\), E \(\dfrac{1}{3}\).

Hook pattern: **spot the mistake** — Sophie claims 6 rolls work; the viewer checks. 6/36 = 1/6 is not a choice, and the
hook doesn't say whether she is too high or too low, so no choice is ruled out. Sophie's list (shown only in `traps`) is
exactly the six rolls with two different prime faces: 2·3, 3·2, 2·5, 5·2, 3·5, 5·3.

## Global rules
- Never show 5/18, a ✓ on D, "10 good rolls", 10/36 or the times-table highlighting of good cells before sol1-test L3.
  The 10 and 10/36 appear first in sol1-count L3; 5/18 (✓ on D, strong motion beat, chime at line END) only on sol1-count L4.
- Pre-pause scenes (intro, question, asked, try1) show no products, no divisor lists, no table, no Sophie list.
- Never show the variant answer 7/24, 14, 14/48, or the 9/2/3 split before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, fractions with `\dfrac` (never `\tfrac`). One equation per row, no chained
  equalities like `4+2+2+2=10/36`: write `4 + 2 + 2 + 2 = 10` and `\dfrac{10}{36} = \dfrac{5}{18}` as separate rows.
- Traps use error red `#ef4343`; correct cells/answers success `#21c45d`. Primary `#0cc281`, secondary `#7b61ff`.
- Full question card AND the choice row must be on screen by ~8 s (from question L1, "Hi, I'm Vantee.").

## Shared visual: the times table
6×6 grid, left die value down the side (1–6, purple die icons), right die across the top (1–6). Cell ~96 px, products in
Nunito 48 px. Center-left of stage (x ≈ 220–860, y ≈ 160–800) so equation rows fit on the right (x ≈ 940–1880).
Good cells (later): green fill; failing cells: grey fade (not red: they are not traps).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: two big dice (white, purple pips) center-left with a "×" between them and "= ?"; on the right Sophie's notebook
card: "Sophie: 6 rolls ✓" with a pencil, and a "4 divisors" tag. On "Spot her slip!" a red magnifier/"?" pops over the 6.
Numbers on screen: 6, 4. No list of her rolls.

### question, 4 lines
Dice + notebook shrink to the top-left; the full prompt card and the choice row (A–E fractions) appear on L1 so the whole
question is up by ~6 s.
- L2: highlight "Two fair six-sided dice". L3: highlight "product" and "exactly 4 positive divisors".
- L4: pulse each choice chip as it's said.

### asked, 2 lines
"What we know" panel.
- L1: row `6 × 6 = 36` "equally likely rolls" (each die 1–6). Numbers: 1, 6, 36.
- L2: row "roll → multiply → count divisors → need exactly 4". Numbers: 4 only (no example product).

### try1 (pause, hold 5)
PauseCard + `<Countdown seconds={5}>`, question card + choices visible, calm.

### sol1-table (chapter "Solution 1: test every product"), 3 lines
- L1: the empty 6×6 grid draws in, then cells fill row by row (fast, ~1.5 s). Numbers: 6 (and the table's own products).
- L2–L3: a "different products" strip on the right builds as each is said, small chips:
  L2: 1 2 3 4 5 6 8 9 10 12 15 16; L3: 18 20 24 25 30 36. (18 chips total, 3 rows of 6.)

### sol1-test, 5 lines
Each chip gets its divisor count badge as tested; failing chips go grey, winners turn green.
- L1: chip 1 → badge "1"; chips 2, 3, 5 → "prime", badge "2". Numbers: 1, 2, 3, 5.
- L2: chip 4 → divisors `1, 2, 4` (badge 3); chips 9 and 25 badge "3". Numbers: 4, 1, 2, 9, 25, 3.
- L3: chip 6 → `1, 2, 3, 6` badge 4, GREEN; chip 8 → `1, 2, 4, 8`, GREEN. Numbers: 6, 1, 2, 3, 4, 8.
- L4: chip 10 → `1, 2, 5, 10`; chip 15 → `1, 3, 5, 15`, both GREEN. Numbers: 10, 15, 1, 2, 5, 3.
- L5: chips 12, 16, 18, 20, 24, 30, 36 get a "5+" badge and go grey together (16 has exactly 5; others more — badge
  says "5 or more", don't show individual counts). Numbers: 12, 15, 25, 5.

### sol1-count, 4 lines
Back to the times table; good cells light green as named.
- L1: the four 6-cells (1×6, 6×1, 2×3, 3×2) glow one at a time; tally "6: 4". Numbers: 6, 1, 2, 3, 4.
- L2: cells 2×4, 4×2 (8), 2×5, 5×2 (10), 3×5, 5×3 (15) light up; tallies "8: 2", "10: 2", "15: 2". Numbers: 8, 10, 15, 2, 4.
- L3: rows `4 + 2 + 2 + 2 = 10` then `\dfrac{10}{36}` with "÷ 2" arrows. Numbers: 4, 2, 10, 36.
- L4: row `\dfrac{10}{36} = \dfrac{5}{18}`; D chip turns green ✓ (strong beat, chime at END). Numbers: 5, 18.

### sol2 (chapter "Solution 2: the two shapes"), 6 lines
- L1: title "Exactly 4 divisors = ?" and two empty shape cards. Number: 4.
- L2: card 1 `p × q` "two different primes", example `6 = 2 × 3 → 1, 2, 3, 6`; card 2 `p³` "a prime cubed",
  example `8 = 2 × 2 × 2`. Numbers: 6, 1, 2, 3, 8.
- L3: dice pairs under card 1: (2,3) (2,5) (3,5) each with a "×2 orders" tag → `3 × 2 = 6` rolls. Numbers: 2, 3, 5, 6.
- L4: a (1,6) dice pair "6 = 2 × 3 already" `2` rolls; under card 2, (2,4) pair, "either order" → 2 rolls. Numbers: 1, 6, 2, 3, 4.
- L5: a faded `27 = 3 × 9` with "no 9 on a die" (9 in red); then row `6 + 2 + 2 = 10`. Numbers: 27, 9, 6, 2, 10.
- L6: "When to use it" pill: "A question counts divisors → find the number shapes first". No numbers.

### traps (chapter "Common traps"), 8 lines
One trap card per claim; voiced card full opacity, others dimmed.
- L1–L2 (Sophie, 6): her notebook again, now listing the six rolls 2·3, 3·2, 2·5, 5·2, 3·5, 5·3 (L1). L2: the missing
  four, (1,6) (6,1) (2,4) (4,2), slide in green with tag "missed". Numbers L1: 6. L2: 1, 6, 8, 2, 4.
- L3–L4 (A, 5/36): five unordered pair chips {1,6} {2,3} {2,4} {2,5} {3,5} → `\dfrac{5}{36}`. L4: the {2,3} chip splits
  into 2·3 and 3·2; "10 cells, not 5". Numbers L3: 5, 36. L4: 2, 3, 10, 5.
- L5 (B, 2/9): `\dfrac{8}{36} = \dfrac{2}{9}`, with the 15 tally (and, separately, the 8 tally) struck. Numbers: 2, 9, 8, 15.
- L6–L7 (C, 1/4): a 3×3 mini grid of primes 2, 3, 5 × 2, 3, 5 → `3 × 3 = 9`, `\dfrac{9}{36} = \dfrac{1}{4}`.
  L7: the diagonal cells 2·2=4, 3·3=9, 5·5=25 turn red with badge "3 divisors". Numbers L6: 1, 4, 3, 9. L7: 2, 4, 3, 5.
- L8 (E, 1/3): the 6 diagonal (doubles) cells of the big table get crossed, `36 − 6 = 30` is NOT spoken, so show only
  `\dfrac{10}{30}` and "doubles count!". Numbers: 1, 3, 10, 30.
(Every trap number is asserted in verify.py.)

### variant (chapter "Your turn: a variant"), 2 lines
A purple 6-sided die and an amber 8-sided die (d8 shape, faces 1–8). L1: "1–6" and "1–8" labels. L2: "exactly 4
divisors?" Numbers: 6, 8, 1, 4. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card, countdown 5.

### variant-answer (chapter "Variant: the answer"), 6 lines
Small die on the left in every pair (small die value first).
- L1: `6 × 8 = 48`. L2: two prime sets `{2, 3, 5}` (small) and `{2, 3, 5, 7}` (big). Numbers: 2, 3, 5, 7.
- L3: `3 × 4 = 12`, `12 − 3 = 9` (the three same-prime pairs 2·2, 3·3, 5·5 shown red). Numbers: 3, 4, 12, 9.
- L4: (1,6) (6,1) → 2; then (2,4) (4,2) and the new (1,8) with a "new!" sparkle → 3. Numbers: 1, 6, 2, 4, 8, 3.
- L5: `9 + 2 + 3 = 14`, then `\dfrac{14}{48}` with "÷ 2". Numbers: 9, 2, 3, 14, 48.
- L6: `\dfrac{14}{48} = \dfrac{7}{24}` green badge (chime at END). Numbers: 7, 24.

### recap (chapter "Recap"), 3 lines
- L1: card "Exactly 4 divisors: p × q (two different primes) or p³". Number: 4.
- L2: card "Find those products → count every ORDERED roll". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy rolling!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Sophie Says 6?"** ("6" in red). Figure: two big white dice with purple pips showing
4 and 3 (product 12, not a winner), a "×" and "= ?" tag. Never 5/18 or 10, no choice row, no table.

## Titles considered (title + thumb hook)
1. Roll Two Dice: Product Has 4 Divisors? | AMC 8 Probability + "Only 6 Rolls?" (shares "Roll" with the thumb)
2. Two Dice, Exactly 4 Divisors: What Odds? | AMC 8 Probability + "Sophie Says 6"
3. **Dice Product With Exactly 4 Divisors | AMC 8 Probability + "Only 6 Rolls?"** (picked: states the puzzle in search
   words, 56 chars, and the thumb adds the spot-the-mistake promise with no shared word; beat #1, which repeats "Roll")
4. Only 6 Rolls Work? Dice Product Divisors | AMC 8 Probability + "Count Them All?" (60 chars, clunky)
5. 4 Divisors From Two Dice: Find the Odds | AMC 8 Probability + "Spot the Slip"
