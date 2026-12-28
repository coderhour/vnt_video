# Build brief: 2026-12-24-four-divisors-total-96
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-235`. Answer **3** (choice C, index 2: the numbers 62, 69, 77).
Variant (4 divisors adding up to 120) answer **2** (87, 95). Parent `2026-11-30-four-divisors-2016` is AMC 10: every label, badge and
chip here says **AMC 8**. Line numbers are 1-based within a scene; `at()` is 0-indexed.
Prompt (verbatim): "How many positive whole numbers have exactly \(4\) positive divisors, with those divisors adding up to \(96\)?"
Choices: A 1, B 2, C 3, D 4, E 5. No bank figure.

## Must not be on screen early
- Before `sol1-table`: 62, 69, 77, any factor pair of 96. Before `sol1-table` L9: a running count that lands on 3, a ✓ on choice C.
- Before `variant-answer`: 87, 95, pairs of 120. The "Two numbers!" result only at L4 (no counter reaching 2 before it).
- The rectangle before the pause (if used in the intro) has empty pieces, no letters and no lengths. It is schematic (pieces 100, 500 and
  700 px long, parent layout), never drawn to the scale of a real solution.

## Scenes
**intro** 1 line. Parent intro, one line only: big "4 divisors → sum = 96", empty rectangle, "How many?" with a "?" counter. No "1? or more?" cards
(1 is a choice here).
**question** Full card at scene start; L4 highlights the chips 1, 2, 3, 4, 5 as read. The prompt has no letter n: write "the number", not "n".
**asked** As parent: L1 marks "exactly 4", L2 marks "adding up to 96".
**try1** PauseCard, `<Countdown seconds={5}>`.
**sol1-shape** As parent for L1–L4 (15 → 1, 3, 5, 15; pq → 1, p, q, pq; 8 → 1, 2, 4, 8). L5 is new and replaces the 9 / 12 note: "divisor count = (power + 1) multiplied"; rows under it "4 = 4 → power 3 → p³" and "4 = 2 × 2 → powers 1, 1 → p × q".
**sol1-cube** L1 row "3³ = 27: 1 + 3 + 9 + 27 = 40". L2 row "2³ = 8: 15" (small), "5³ = 125: 1 + 5 + 25 + 125 = 156"; number line with 40, 156 and
a red tick 96 in the gap; cross out the p³ card. Remove all 11³ / 13³ / 1464 / 2380.
**sol1-rect** As parent; L5 goal row "(1 + p)(1 + q) = 96".
**sol1-parity** (parent) is DROPPED: p = 2 works here. Never show "even × even" or "both odd".
**sol1-table** New smaller table, 6 rows, columns: pair | −1 | −1 | number.
- L1 title "factor pairs of 96, smaller first", note "10 × 10 = 100 > 96: stop at 9".
- L2 rows appear as said: 1×96, 2×48, 3×32, 4×24, 6×16, 8×12. L3 side chips 5, 7, 9 red "don't divide 96"; "−1" headers, "both prime?".
- L4 rows 1×96 (0, 95) and 2×48 (1, 47) struck: "0 and 1 aren't prime".
- L5 3×32 → 2, 31 ✓ 62. L6 4×24 → 3, 23 ✓ 69. L7 6×16 → 5, 15 struck, "15 = 3 × 5". L8 8×12 → 7, 11 ✓ 77.
- L9 reveal: badge "C · 3" (strong beat, chime at the end).
**sol2** Parent ladder with only four rungs 2, 3, 5, 7. L2 "1 + p ≤ 9". L3 2: 96 ÷ 3 = 32 → q = 31; 3: 96 ÷ 4 = 24 → q = 23. L4 5: 96 ÷ 6 = 16 → 15;
7: 96 ÷ 8 = 12 → 11. L5 red X on 15, three green rungs. L6 the "when" card.
**traps** One red card per wrong choice, chip on the left:
- L1 A "1": stopped at 62; 69 and 77 greyed below.
- L2 B "2": the row 8 × 12 → 77 missing (this story is the bank's note).
- L3 D "4": 6 × 16 kept; 5 × 15 = 75 has 1, 3, 5, 15, 25, 75: six divisors.
- L4–L5 E "5": every pair but 1 × 96 ticked; then 2 × 48 → 1 × 47 = 47, divisors 1 and 47 only.
**variant / try2** Card "exactly 4 divisors, sum = 120. How many numbers?" No choices.
**variant-answer** L1 the cube number line again with 120 in the 40–156 gap, then note "stop: 11 × 11 = 121 > 120". L2 rows 4×30 → 3, 29 ✓ and 6×20 → 5, 19 ✓. L3 struck rows, bad number red:
1×120 (0), 2×60 (1), 3×40 (39 = 3 × 13), 5×24 (4), 8×15 (14), 10×12 (9). L4 badge "2".
L5 "87 = 3 × 29: 1 + 3 + 29 + 87 = 120", "95 = 5 × 19: 1 + 5 + 19 + 95 = 120".
**recap** As parent; SignOff text "Pick your own total!".

## Thumb
Chip "AMC 8 Practice". Hook **"Sum It to 96"** ("96" red). Figure: the parent's divisor rectangle with FOUR "?" pieces (no 1, p, q, pq: that is the key
insight) and a bold "= 96". Drop the parent hook "Only One? Guess!": 1 is a choice here. No 62 / 69 / 77 / 3.

## Built differently (final)
- **question / asked / try1 / variant / try2**: added a row of four "?" boxes "= 96" (120); asked L2 names the first box "1" and the last "the number".
- **sol1-cube** L2 reworded for the voice ("Using two gives a smaller total. Using five gives a total of ..."); 2^3 -> 15 is also on the number line. Note "bigger primes: even more" beside the 156 row.
- **sol1-table**: 95 and 47 are not shown (not spoken); out rows turn red with "not prime" / "15 = 3 x 5" instead of a strike line; the number column shows "2 x 31 = 62".
- **sol2**: a drawn ladder with 2 at the bottom; rows show "3 x 32" and "q = 31" (no "96 / 3" division).
- **variant-answer**: all 8 pair slots in one two-column grid; L4-L5 share the "2" badge screen.
