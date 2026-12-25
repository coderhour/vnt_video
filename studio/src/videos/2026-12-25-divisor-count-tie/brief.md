# Build brief: 2026-12-25-divisor-count-tie

Question `amc_practice_amc10_number_theory_template:c2-045` (AMC 10, level 4)
Prompt: How many ordered pairs \((a, b)\) of positive integers satisfy \(ab = 30^4\), where \(a\) and \(b\) have the same number of positive divisors?
Choices: A 1, B 6, C 7, D 12, E 13. **Answer 13 (E).** Variant (ab = 210², equal divisor counts): **19**.
Core trick: exponents + 1 in a and b add to 6 for each prime; the ratios ("scores") 1/5, 1/2, 1, 2, 5 must multiply to 1.

Hook pattern: **surprise** (144 and 5,625 both have 15 divisors). Sign-off: "See you at the next one!"
`narration.json` and `verify.py` are the contract: don't change maths or meaning. `captions` overrides hold the digit forms.
Line numbers are 0-based (`at()` index). px on 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px.

## Global rules
- The voice says "the first number / first count" for a and "the second" for b. On screen tag them **a (first)** green `#0cc281`
  and **b (second)** violet `#7b61ff`, a always on the left or on top, in every scene.
- Never show 13 as a result (only as the neutral choice E) before sol1-count L4. In L3 the row reads "12 + 1 = ?".
- Never show 19 before variant-sol L4. Before the first pause show no scores, no factorisations and no divisor formula.
- The hook pair (144, 5,625) is one of the counted pairs. Never put a counter or "1 pair found" next to it before sol1.
- Word for the ratio is "score" (never "ratio"). Scores are `\dfrac`, digits ≥ 48 px.
- Not to scale / no geometry: only chips, tables and equation rows. One idea per row, longest row ends before x ≈ 1880.
- Prime colours, the same in all scenes: 2 blue, 3 orange, 5 pink (7 teal in the variant). Red `#ef4343` for traps only.

## Scenes
**intro** (1 line). Frame 0: a level balance; left pan card "144", right pan card "5,625" (cards the same size, centres
x 560 and 1360, y 420). On "fifteen each" a "15 divisors" tag drops under each card and the beam stays level.

**question** (4). Full card from the first frame: "How many ordered pairs (a, b) of positive integers satisfy ab = 30⁴, where a and b
have the same number of positive divisors?" L0 underline ab = 30⁴. L1 highlight "same number of positive divisors", then
"ordered pairs". L2 choice chips A–E enter one by one as read, all neutral. L3 no change (name line, no wordmark).

**asked** (2). Card shrinks to the top. L0 two chips "(a, b)" and "(b, a)" with a swap arrow, tag "a ≠ b: two pairs". L1 row
"a = b" with tag "not required", then "divisors of a = divisors of b" with a green underline ("how many" sense: write
"number of divisors of a = number of divisors of b").

**try1** pause, hold 5, `<Countdown seconds={5}>`, question + choices visible.

**sol1-rule** (4). L0 row `144 = 2^4 \times 3^2`. L1 five chips 0 1 2 3 4 under 2⁴, tag "5 choices". L2 three chips 0 1 2 under 3²,
tag "3 choices". L3 `(4+1)(2+1) = 5 \times 3 = 15` and a pill "add 1 to each exponent, then multiply".

**sol1-share** (4). L0 `30 = 2 \times 3 \times 5`, then `30^4 = 2^4 \times 3^4 \times 5^4`, then twelve tiles: four 2s, four 3s, four 5s in three rows.
L1 the 3 and 5 rows dim. L2 one 2-tile slides to box a (left), three slide to box b (right). L3 under the boxes: a "1 + 1 = 2", b "3 + 1 = 4".
Label the boxes' results "factor in a's count" and "factor in b's count".

**sol1-scores** (5). Table, five rows of 95 px, columns: twos in a | twos in b | a's factor | b's factor | score.
Rows in order 0..4: (0, 4, 1, 5, 1/5), (1, 3, 2, 4, 2/4 = 1/2), (2, 2, 3, 3, 3/3 = 1), (3, 1, 4, 2, 4/2 = 2), (4, 0, 5, 1, 5/1 = 5).
L0 row 1 fills (carry over from the boxes). L1 row 0. L2 row 2, tag "tie". L3 row 3, then row 4 on "scores five".
L4 table shrinks left; three score strips 1/5, 1/2, 1, 2, 5 labelled 2, 3, 5 (prime colours) appear on the right.

**sol1-cancel** (5). L0 `(\text{score of }2)(\text{score of }3)(\text{score of }5) = \dfrac{\text{divisors of } a}{\text{divisors of } b}`. L1 the right side
becomes 1. L2 pair chip 5 ↔ 1/5 with `5 \times \dfrac15 = 1`. L3 pair chip 2 ↔ 1/2 with `2 \times \dfrac12 = 1`. L4 three slots: two joined by a
"cancel" bracket, the third shows "1". Use blank slots for the pair, not a specific case.

**sol1-count** (5). L0 slots 1, 1, 1 and row `a = b = 2^2 \cdot 3^2 \cdot 5^2 = 900`, tally "1 pair". L1 slots labelled 2, 3, 5; the "1" hops
2 → 3 → 5, tag "3 ways". L2 with the 1 on prime 3 as the example: prime 2 slot cycles 5, 2, 1/2, 1/5 (tag "4 ways"), prime 5 slot shows the
matching 1/5, 1/2, 2, 5 at the same moment (tag "forced"). L3 `3 \times 4 = 12`, then `12 + 1 = ?`. L4 13, chip E green, strong beat, chime at line end.

**sol2-idea** (4). L0 pill "equal counts → product is a square" (`n \times n`). L1 the five table rows return with only a's and b's factors.
L2 a product column fills: 1×5 = 5, 2×4 = 8, 3×3 = 9 (rows 3 and 4 mirror them: 4×2 = 8, 5×1 = 5, same colour, dimmed). L3 three blank
slots (primes 2, 3, 5) with "5, 8 or 9" and "product = a square".

**sol2-squares** (8). L0 `9 = 3^2` ✓, then chips 5–5 and 8–8 linked. L1 three group cards 9·9·9, 9·5·5, 9·8·8, one per phrase.
L2 card 1 tally 1. L3 card 2: two mini boxes, a takes "all 4" of one prime and "0" of the other, tag "opposite ways"; the same-way
version (4 and 4) appears struck through with "a's count is bigger". L4 `3 \times 2 = 6` under card 2. L5 card 3: "3 and 1", tally 6.
L6 `1 + 6 + 6 = 13` ✓. L7 two pills "Scores: faster to count" and "Squares: a good check".

**traps** (5). One red card per wrong choice, voiced card full opacity, others dimmed, order A, C, B, D (as spoken).
L0 A 1: "only a = b" → "900, 900". L1 on the same card: `144: 5 \times 3 = 15`, `5{,}625 = 3^2 \times 5^4: 3 \times 5 = 15` ✓ tie.
L2 C 7: (144, 5,625) and (5,625, 144) with a swap arrow, tag "2 ordered pairs"; sum `6 + 1 = 7`. L3 B 6: `12 \div 2 = 6`, tags "no order",
"no (900, 900)". L4 D 12: `3 \times 4 = 12`, missing chip "(900, 900)" dashed red, then `+ 1`.

**variant** (2). Card "ab = 210², same number of divisors. How many ordered pairs (a, b)?" L1 `210 = 2 \times 3 \times 5 \times 7`. No choices, no scores.

**try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible.

**variant-sol** (5). L0 `210^2 = 2^2 \times 3^2 \times 5^2 \times 7^2`; mini table: takes 0 → 1/3, 1 → 2/2 = 1, 2 → 3/1 = 3. L1 slots 1, 1, 1, 1 (primes 2, 3, 5, 7), tally 1.
L2 slots 3, 1/3, 1, 1; `4 \times 3 = 12`. L3 slots 3, 3, 1/3, 1/3; list the six prime pairs that score 3: 23, 25, 27, 35, 37, 57 written as {2, 3}, {2, 5}, {2, 7}, {3, 5}, {3, 7}, {5, 7}; tally 6.
L4 `1 + 12 + 6 = 19`, green, chime at line end.

**recap** (3). L0 the 30⁴ tiles split between boxes a and b. L1 `(\text{score})(\text{score})(\text{score}) = 1` with "equal divisor counts" and a double arrow. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb
Chip "AMC 10 Practice". Hook, 96 px: **"Only One / Pair?"** ("Only One" in red `#ef4343`). Figure: the level balance with
cards a and b (blank "a = ?" and "b = ?"), and `a \times b = 30^4` big below it. No 13, no choice row, no 144 / 5,625 (they are in the title).

## Title / thumb pairs considered
1. **"144 and 5,625 Tie on Divisors | AMC 10 Number Theory" (52) + "Only One Pair?"** chosen
2. "144 vs 5,625: Same Divisor Count? | AMC 10 Number Theory" + "Who Has More?" (runner-up: the title answers its own thumb)
3. "Same Number of Divisors, How Many Pairs? | AMC 10 Problem" + "Think It's 7?"
4. "Split 30⁴ Into a Divisor Tie | AMC 10 Number Theory" + "Forgot One Pair?" (gives the trap away)
5. "Two Numbers, One Divisor Count | AMC 10 Number Theory" + "Must They Match?"
#1 wins: real numbers and a claim that sounds wrong, and the thumb adds a separate question instead of repeating it.
Query test: "AMC 10 number of divisors problem", "AMC 10 number theory practice", "same number of divisors": all in the title or first description lines.
