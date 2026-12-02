"""Verify c2-005 (amc_practice_amc8_mixed_template): prod_{n=2}^{100} (1 - 1/T_n), T_n = n(n+1)/2."""
from fractions import Fraction as F

T = lambda n: n * (n + 1) // 2
assert [T(n) for n in range(1, 6)] == [1, 3, 6, 10, 15] and T(100) == 5050

def chain(last):  # product of (1 - 1/T_n) for n = 2..last
    p = F(1)
    for n in range(2, last + 1):
        p *= 1 - F(1, T(n))
    return p

ans = chain(100)
choices = [F(1, 100), F(1, 3), F(103, 303), F(17, 50), F(101, 297)]
assert ans == F(17, 50) and choices.index(ans) == 3          # correct_index 3 (choice D)
assert len(range(2, 101)) == 99                               # ninety-nine factors

# Solution 1: running products, as spoken
assert 1 - F(1, 3) == F(2, 3) and 1 - F(1, 6) == F(5, 6)
assert F(2, 3) * F(5, 6) == F(10, 18) == F(5, 9)
assert 1 - F(1, 10) == F(9, 10) and F(5, 9) * F(9, 10) == F(1, 2)
assert 1 - F(1, 15) == F(14, 15) and F(1, 2) * F(14, 15) == F(7, 15)
assert F(2, 3) == F(4, 6) and F(1, 2) == F(6, 12)
for N, (top, bot) in zip(range(2, 6), [(4, 6), (5, 9), (6, 12), (7, 15)]):
    assert chain(N) == F(top, bot) and top == N + 2 and bot == 3 * N   # tops +1, bottoms +3
for N in range(2, 300):
    assert chain(N) == F(N + 2, 3 * N)                        # the pattern holds
assert F(102, 300) == F(17, 50) and 102 // 6 == 17 and 300 // 6 == 50

# Solution 2: split each factor
assert 10 == 4 * 5 // 2 and F(1, 10) == F(2, 20) and 1 - F(2, 20) == F(18, 20)
assert F(3, 4) * F(6, 5) == F(18, 20) and 3 * 6 == 18 and 4 * 5 == 20
for n in range(2, 101):
    assert 1 - F(1, T(n)) == F(n - 1, n) * F(n + 2, n + 1)
first = second = F(1)
for n in range(2, 101):
    first *= F(n - 1, n); second *= F(n + 2, n + 1)
assert first == F(1, 100) and second == F(102, 3) == 34
assert (F(1, 2), F(99, 100)) == (F(2 - 1, 2), F(100 - 1, 100))   # first parts: 1/2 .. 99/100
assert (F(4, 3), F(102, 101)) == (F(2 + 2, 2 + 1), F(100 + 2, 100 + 1))  # second parts: 4/3 .. 102/101
assert F(1, 100) * 34 == F(17, 50)

# Traps
assert first == choices[0]                                    # keep only first parts -> 1/100
assert ans / first == 34                                      # 34 times too small
assert chain(101) == choices[2] == F(103, 303) and T(101) == 5151   # one factor too many
assert chain(99) == choices[4] == F(101, 297) and T(99) == 4950     # stopping one early
# 1/3: the infinite chain's limit; every finite chain stays above it
assert all(chain(N) > F(1, 3) for N in range(2, 300))
assert chain(10**6) - F(1, 3) == F(2, 3 * 10**6)              # -> 1/3 as N grows
assert F(17, 50) == F(51, 150) and F(1, 3) == F(50, 150)

# Variant: (1 - 1/4)(1 - 1/9)...(1 - 1/100)
v = F(1)
for n in range(2, 11):
    assert 1 - F(1, n * n) == F(n - 1, n) * F(n + 1, n)
    v *= 1 - F(1, n * n)
vf = vs = F(1)
for n in range(2, 11):
    vf *= F(n - 1, n); vs *= F(n + 1, n)
assert vf == F(1, 10) and vs == F(11, 2) and v == F(11, 20)
assert (F(1, 2), F(9, 10), F(3, 2), F(11, 10)) == (F(1, 2), F(9, 10), F(3, 2), F(11, 10))
print("all checks pass: answer 17/50 (D), variant 11/20")
