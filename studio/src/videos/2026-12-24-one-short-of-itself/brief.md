# Build brief: 2026-12-24-one-short-of-itself

AMC 8-style, `amc_practice_amc8_number_theory_template:c1-227`. Answer **5, choice C** (index 2): 2, 4, 8, 16, 32. Variant answer **2** (6 and 28).
NEAR `2026-12-21-divisor-sum-twice` (it adds ALL divisors twice; this one adds PROPER divisors once). New drawing.
No bank figure, nothing to scale. Lines are 1-based inside each scene.

Prompt (verbatim): "For how many numbers \(n\) from \(2\) to \(50\) do the proper divisors of \(n\) add up to exactly \(n - 1\)? (Proper divisors are the positive divisors other than the number itself.)"
Choices A-E: 3, 4, 5, 6, 15.

## Colors
Lands on n − 1 = green #0cc281; too small = blue #3c83f6; too big = violet #7b61ff; traps #ef4343.

## Key visuals
1. Board of tiles 2-50. One group lifts at a time, then drops back in its color. Groups: primes; other odds (9, 15, 21, 25, 27, 33, 35, 39, 45, 49);
   multiples of 6; 2 × prime (10, 14, 22, 26, 34, 38, 46); 20, 28, 40, 44, 50; powers of 2 (4, 8, 16, 32).
2. Bar strip: a bar of length n above the proper divisors laid end to end; a one-unit gap = a winner.

## Must not show early
- Before try1 ends: only the 14 example. No powers of 2, no doubling, no board groups.
- Before sol1-powers L6: the count 5, a tick on C, a running winner counter. (Tile 2 may go green in sol1-odd L2.)
- "Powers of 2" as a label only from sol1-powers L3. Before variant-answer L6: the count 2 as the answer.

## Scenes
- intro: empty bar "n" with "?" blocks under it and a one-unit gap. No numbers.
- question: L1 card + chips both in. L2 mark "2 to 50". L3 mark "proper divisors". L4 mark "exactly n − 1". L5 pulse chips.
- asked: L1 14 → 1 + 2 + 7 = 10. L2 needs 13, 10 ≠ 13, out.
- try1: pause card, 5 s, question visible.
- sol1-odd: L1 board, sorting. L2 primes lift, "total 1", only 2 green. L3 9 → 1 + 3 = 4; 15 → 9. L4 9 needs 8, "4 short"; all ten odd tiles blue, "too small".
- sol1-even: L1 bar n = half + third + sixth. L2 multiples of 6 violet. L3 10 → 1 + 2 + 5 = 8, needs 9. L4 14 "misses by 3", the group turns blue.
- sol1-powers: L1 20 → 22, 28 → 28, 40 → 50 violet. L2 44 → 40, 50 → 43 blue. L3 4, 8, 16, 32 left. L4 running sum 3, 7, 15, 31.
  L5 those four and 2 green, all else dims. L6 "5 numbers", C ticks.
- sol2: L1 bar n joins its divisors. L2 "2n − 1". L3 blocks 1, 2, 4, 8, 16. L4 an extra block 1 slides in: 1+1=2, 2+2=4, ... 32.
  L5 the extra leaves: 31 = 2 × 16 − 1. L6 2, 4, 8, 16, 32. L7 "when to use" pill.
- traps: one card per choice, others dimmed.
- variant: card "2 to 40, total exactly n". No choices. try2: pause over it.
- variant-answer: L1 groups dim. L2 1 + 2 + 3 = 6. L3 bar half + third + sixth + 1 > n. L4 20, 40 violet; 28 green. L5 6 and 28. L6 "2 numbers".
- recap: L1 "2n − 1". L2 doubling blocks. L3 SignOff "Happy adding!".

## Traps
- A 3: stops at 8 (bank note). B 4: leaves out 32 (bank note). D 6: also counts 1, out of range (bank note).
- E 15: the number of primes up to 50; a prime's total is always 1 (our own "what you'd get if" story).

## Thumb
Hook "One Short!" Figure: a long bar n with "?" blocks below, ending one unit early, the gap glowing. No powers of 2, no 5.

## As built
- Board 2-50 (10 columns, y 335-795; equation rows stack above it and hold into the next line) in sol1-odd/even/powers, 2-40 in variant-answer (y 400); lifts, ringed tiles and painted groups follow the voice.
- Top band (y 125-315) holds equation rows, chips and the half/third/sixth bar (sol1-even L1, variant-answer L3, bar of n above blocks).
- asked/try1: the n = 14 bar and its 1, 2, 7 blocks are drawn to scale (64 px per unit); try1 has the countdown at the right.
- sol2: bar "proper divisors | n" (n - 1 and n long) against a dashed 2n bar with the missing unit glowing; then blocks 1, 2, 4, 8, 16 with an amber extra 1; then tiles 2-32.
- traps: cards A, B, D left, E right; the spoken card is full colour and dims once the next choice is named; D notes that 1's total is 0.
- Recap: the same gap picture, doubling blocks, group chips, then "too big / too small / just right" (each on its word) and the SignOff near the end of the last line.
- Thumb "One Short!": bar n, three "?" blocks, a glowing gap (no numbers).
