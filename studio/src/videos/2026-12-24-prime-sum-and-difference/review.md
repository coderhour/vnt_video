# Review: 2026-12-24-prime-sum-and-difference

Re-solved by own brute force: 1 (B), only 5 (direct search for primes under 5,000; p - 2, p, p + 2 all prime for p under 2,000,000); variant 3, 13, 23, sum 39 (same range). The proof is complete: 2 is ruled out, parity forces p - 2 and p + 2, the three leftovers by 3 always differ, and the 3 can only come first.

1. MUST sol1-three L2-L3: the ladder mixed two tries (5, 11, 9, then a faded 5 or 13 beside the new numbers), and the red 9s stayed only 1-1.6 s. Fix: blank tiles at each new try, failed tries kept as rows.
2. MUST sol2 L6-L7: the "multiple of 6" posts stayed between 2 | 4 and 3 | 5, where there is none. Fix: end them with the impossible case.
3. MUST results under 2 s: "2 + 2 = 4", "odd = odd + even", the tile 3 (sol1-three L7), the badge 1, the second "multiple of 6" label, "3 - 10 < 0", recap "one of them is 2". Fix: hold into the next line.
4. MUST sol1-three L6: the three leftover cases flickered past at 1.3 s each. Fix: each case once, 2.2 s each, ending with the 0 at the bottom, where the 3 goes.
5. MUST sol1-three L4-L5: "our prime" stood beside 9, which isn't prime. Fix: no label there.
6. NICE traps: bottom text of card D close to its border; strikes in A too short, in C too long.
7. NICE variant-answer: badges still "?" after 3, 13, 23 were known; "+20" touched its arc.
8. NICE spacing around + and - in split equations; chips in sol1-three L6 almost touching.
9. Checked, kept: thumb hook "Both Ways?". The figure shows a sum and a difference feeding one tile, with no digits, so it doesn't suggest a palindrome, and it shares no word with the title.

## Fixed
1. Tiles go blank at each new try; rows 5, 7, 9 / 9, 11, 13 / 11, 13, 15 stay until line 4, the non-prime in red.
2. Posts end before "It can't be two".
3. All seven held for at least 2 s.
4. Three cases, once each, about 2.2 s.
5. Label hidden while 7, 9, 11 is on the ladder.
6. Text moved up, strikes fitted.
7. Badges turn to 0, 1, 2 with their primes; arc raised.
8. Spacing fixed, chips spread out.
9. No change. Asserts added to verify.py for the leftover cases and the non-primes in the tries.
