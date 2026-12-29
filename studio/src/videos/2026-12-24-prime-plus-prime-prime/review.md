# Review: 2026-12-24-prime-plus-prime-prime

Blind brute force: 8 groups for c < 80 (index 2), variant 2 groups (101/103, 107/109). "c < 80" bounds the largest prime, so all three, and "a < b < c" settles the order. The 22 primes below 80 on screen are complete; every prime / not prime mark is right.

1. **MUST** sol2 L1-L2: the chip "multiple of 3" sat under the right-hand twin, as if the twin were the multiple. Fix: "middle is a multiple of 3", centred under the middle, only in L2 once the twins are ruled out.
2. **MUST** sol2 L2: "multiple of 6" was up for under 1 s. Fix: hold it until the row of multiples starts in L3.
3. **MUST** traps L2-L4: the ✗ straddled the corner of the 77 / 57 tile, and 79 / 59, which are prime, had a red border too. Fix: ✗ inside the 77 / 57 tile, normal border for 79 / 59.
4. **MUST** thumb: hook "Which Sums Stay Prime?" shares "Prime" with the title. Fix: "Can You Find Every Trio?", tag "all primes, below 80".
5. **MUST** sol1-two L4: the "twin primes" chip touched the caption. Fix: rows moved up, examples and chip centred.
6. **MUST** traps L1: `2 + 71 = 73` was up for about 1 s. Fix: hold the card (and the 6 chip) until "That's what you'd get".
7. **NICE** sol1-two L2: "a, b both odd ✗" came on the last word. Fix: text on "can't", ✗ on "That".
8. **NICE** pause card: "c < 80" broke over two lines. Fix: inequalities no longer wrap.
9. **NICE** sol2 L1: both example rows had the multiple of 3 last, as if that were the rule. Fix: second row is 11, 12, 13.
10. **NICE** variant L0: the a < b < c tiles were off centre. Fix: centred.
11. **NICE** uneven spacing in `2 +3`, `7 +1`, `b +2`; "primes below / 80" broke badly; the ✓ in trap 7 came on the last word. Fix: spacing, line break, ✓ on "all".
12. **MUST** sol2 L0: about 4 s of empty stage before the first tile. Fix: the two "?" twin tiles are up from the start, "middle" lands on "number".

## Fixed
1. Chip is now "middle is a multiple of 3", centred, after "twins: primes > 3".
2. "middle = multiple of 6" stays about 4 s, until the row of multiples starts.
3. ✗ sits inside the 77 / 57 tile, which turns red; 79 / 59 keep the normal border.
4. Hook "Can You Find Every Trio?", tag "all primes, below 80".
5. Rows moved up, clear of the caption.
6. The card for 6 stays about 2 s after "seventy-three".
7. Text on "can't", ✗ on "That".
8. Inequalities stay on one line.
9. Second example row is 11, 12, 13 (asserted in verify.py).
10. Tiles centred.
11. Spacing, line break and ✓ timing fixed.
12. The "?" tiles are up from the start of Solution 2.
