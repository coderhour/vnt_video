# Build brief: 2026-12-24-k-over-forty-digits

AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-146`. Answer **10, choice C** (index 2). Variant answer **45**.
NEAR `2026-11-17-terminating-three-digits` (same topic, other problem: no 2s-and-5s grid here). Everything below is new drawing.
No bank figure, nothing to scale. Lines are 1-based inside each scene.

Prompt (verbatim): "For how many whole numbers \(k\) from \(1\) to \(40\) does \(\frac{k}{40}\) have exactly \(2\) digits after the decimal point?"
Choices A-E: 4, 8, 10, 12, 16.

## Colors
Exactly 2 digits = green #0cc281; stops too soon (1 or 0 digits) = grey #9aa3ad; runs to 3 digits = violet #7b61ff; traps #ef4343.

## Key visual: the 4-column board
40 tiles, 10 rows of 4 (k = 1-4, 5-8, ... 37-40). Tile: k and, when spoken, its decimal. Columns: 3, 2, 3, 1 digits.
Column 2 (2, 6, 10, ... 38) turns green. Row 10's last tile is 40/40 = 1 (0 digits).

## Must not show early
- Before sol1-first L3: any k/40 written as a decimal except the intro's blank slots; no "even" / "multiple of 4" hint.
- Before sol1-blocks L6: the number 10 as a count, "10 rows" / "10 blocks", a tick on C, a running winner counter.
- Before variant-answer L5: 45.

## Scenes
- intro: fraction k/40 with k flipping 1, 2, 3 ...; the decimal side is empty slots "0.▢▢▢…". No values.
- question: L1 card + five choice chips both in. L2 mark "from 1 to 40". L3 mark "exactly 2 digits". L4 pulse chips.
- asked: L1 0.12 and 0.07, two slots each. L2 0.30, last zero struck out, → 0.3 "1 digit".
- try1: pause card, 5 s, question visible.
- sol1-first: L1 40 × 25 = 1000, 1/40 = 25/1000. L2 = 0.025, "+0.025 each step". L3 first row fills: 0.025, 0.05, 0.075, 0.1.
  L4 digit counts 3, 2, 3, 1 under the row; tile 2 green.
- sol1-blocks: L1 arrow from row 1 down to row 2, "+4 → +0.1". L2 the digits after the tenths glow in both rows, unchanged. L3 row 2: 0.125, 0.15,
  0.175, 0.2. L4 tile 40: 40/40 = 1, grey. L5 the whole board (tiles may show k only), column 2 green. L6 big "10 values", C ticks.
- sol2: L1 a ruler of hundredths ticks. L2 2/40 = 5/100, lands on a tick. L3 1/40 lands halfway between tick 2 and tick 3.
  L4 odd tiles fade, "20 even". L5 4/40 = 1/10, multiples of 4 grey, "10". L6 20 − 10 = 10; 2, 6, 10, ..., 38. L7 "when to use" pill.
- traps: one card per choice, others dimmed.
- variant: card with k/200, k = 1 to 100. No choices. try2: pause over it.
- variant-answer: L1 2/200 = 1/100, "50 even". L2 odd k: half a hundredth. L3 20/200 = 1/10; 20, 40, 60, 80, 100 greyed, "5".
  L4 50 − 5. L5 "45 values".
- recap: L1 "hundredths ✓, tenths ✗". L2 20 − 10 as shapes. L3 SignOff "Keep exploring!".

## Traps
- A 4: only k = 10, 20, 30, 40 tried (0.25, 0.5, 0.75, 1). L1-L2.
- B 8: missed k = 10 and 30 (0.25, 0.75).
- D 12: also let in k = 20 (0.5) and k = 40 (1).
- E 16: the 16 fractions that don't simplify; each has 3 digits. L5-L6.
These are "what you'd get if" stories (the bank has no choice notes).

## Thumb
Hook "Stops at 2?" Figure: k/40 = 0.▢▢ with a red stop sign after the second slot. No 10, no board, no even/odd hint.

## As built (differs from the plan above)
- Blue #3c83f6 = whole hundredths / blocks of 4 / "+4"; amber = +0.025, +0.1, the repeating tail, and the tiles tried in trap A.
- intro, question, asked, try1 also show the 40 tiles (rows of 20 or 10, so no 4-column hint).
- sol1-blocks L1: row 2 shows its repeated tail with an empty tenths slot (0.▢25); the tenths digit fills in when L2 says it.
- sol1-blocks L3-L5 use the whole board (k only); green column on "one winner".
- Traps: chip, tiles and story switch together on the choice's letter ("B", "D", "E"). To keep the last picture up 2 s, B's 10/40 and 30/40
  come with "one fourth" / "three fourths" (the tiles pulse on "ten" / "thirty") and D's strike comes with the last "zero" of 0.50.
- Traps B and D say where the count comes from: "10 right ones but 2 missed", "10 right ones plus 2 more"; E: "16 fractions that can't be simplified".
- variant / try2: k/200 = 0.▢▢ with a "?" stop sign. variant-answer: a 10 x 10 board of k.
- recap L1 leaves "= 10" out (20 − 10, too soon).
- Thumb hook is "Does 0.50 Count?" (trap D's question): "Stops at 2?" repeats the title's words. The equation is on one line, stop sign under the slots.
