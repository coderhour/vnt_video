"""Verify 2026-12-24-remainder-6-beats-4 (amc_practice_amc8_number_theory_template:c1-592).
n in 1..100 with n mod 6 > n mod 4.  Answer 49 = choice C (index 2). Variant (5 vs 3, 1..50): 29."""
CHOICES = [24, 48, 49, 50, 60]
CORRECT_INDEX = 2

def wins(lo, hi, a=6, b=4): return [n for n in range(lo, hi + 1) if n % a > n % b]
def rem(n): return (n % 6, n % 4)

assert len(wins(1, 100)) == 49 == CHOICES[CORRECT_INDEX]
# asked
assert rem(10) == (4, 2) and rem(7) == (1, 3) and rem(2) == (2, 2)
# solution 1: the strip 1..12
assert [rem(n) for n in range(1, 13)] == [(1,1),(2,2),(3,3),(4,0),(5,1),(0,2),(1,3),(2,0),(3,1),(4,2),(5,3),(0,0)]
assert 12 == 2 * 6 == 3 * 4 and all(rem(n + 12) == rem(n) for n in range(300))
assert not any(all(rem(n + p) == rem(n) for n in range(100)) for p in range(1, 12))   # 12 is the shortest block
assert wins(1, 12) == [4, 5, 8, 9, 10, 11]
assert 8 * 12 == 96 and len(wins(1, 96)) == 48 == 8 * 6
assert [rem(n) for n in range(97, 101)] == [rem(n) for n in range(1, 5)] and wins(97, 100) == [100]
# solution 2: pairs (even, next)
assert {n % 6 for n in range(0, 200, 2)} == {0, 2, 4} and {n % 4 for n in range(0, 200, 2)} == {0, 2}
sgn = lambda n: (n % 6 > n % 4) - (n % 6 < n % 4)
for n in range(0, 200, 2):
    assert rem(n + 1) == (n % 6 + 1, n % 4 + 1) and sgn(n) == sgn(n + 1)
assert [sgn(n) for n in range(0, 12, 2)] == [0, 0, 1, -1, 1, 1]
assert sum(sgn(n) == 1 for n in range(0, 96, 2)) == 24 == 8 * 3 and 24 * 2 == 48
assert [sgn(n) for n in (96, 97, 98, 99, 100)] == [0, 0, 0, 0, 1]
# traps
assert len(wins(1, 96)) == 48                                  # B: leftovers forgotten
assert 100 // 2 == 50 and len(wins(1, 12)) * 2 == 12 and 4 // 2 == 2 and len(wins(97, 100)) == 1   # D
assert 100 // (6 * 4) == 4 and 4 * 6 == 24 and len(wins(1, 24)) == 12                              # A
assert 100 // 10 == 10 and 10 * 6 == 60                        # E
lose = [n for n in range(1, 101) if n % 6 < n % 4]
assert len(lose) == 16 == 8 * 2 and [n for n in lose if n <= 12] == [6, 7]
# variant
assert 15 == 3 * 5 and wins(1, 15, 5, 3) == [3, 4, 6, 7, 8, 9, 12, 13, 14]
assert len(wins(1, 45, 5, 3)) == 27 == 3 * 9 and wins(1, 5, 5, 3) == [3, 4] and wins(46, 50, 5, 3) == [48, 49]
assert len(wins(1, 50, 5, 3)) == 29 == 27 + 2
print("all checks pass: 49 (C); variant 29")
