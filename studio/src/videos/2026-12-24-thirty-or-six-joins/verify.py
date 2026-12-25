"""Verify thirty-or-six-joins: bank mixed c1-179."""
from fractions import Fraction as F
choices = [10, 11, 12, 13, 18]; correct_index = 2
def solve(hi, up, lo, down):
    """All (count, mean): the total T is free, so solve each count exactly for T from the first change, then test the second."""
    out = []
    for n in range(1, 2001):
        # (T+hi)/(n+1) = T/n + up  ->  T = n*(hi - up*(n+1))
        T = n * (hi - up * (n + 1))
        assert F(T + hi, n + 1) == F(T, n) + up
        if F(T + lo, n + 1) == F(T, n) - down: out.append((n, F(T, n)))
    return out
assert solve(30, 3, 6, 1) == [(5, 12)] and choices[correct_index] == 12
n, m = 5, 12
size = n + 1
assert 30 - m == 3 * size == 18 and m - 6 == 1 * size == 6
assert 30 - 6 == 24 == (1 + 3) * 6 and 6 + 6 == m
assert 3 + 1 == 4 and F(24, 4) == size == 6
assert n * 3 == 15 and 30 - 15 - 3 == m
assert n * m == 60 and F(60 + 30, 6) == 15 == m + 3 and F(60 + 6, 6) == 11 == m - 1
# traps
assert choices[1] == F(66, 6) and choices[4] == 30 - m
gaps = {c: (30 - c, c - 6) for c in choices}
assert gaps[10] == (20, 4) and 20 == 5 * 4 and gaps[13] == (17, 7) and 3 * 7 == 21 != 17
assert [c for c, (a, b) in gaps.items() if a == 3 * b] == [12]
# variant
assert solve(40, 2, 5, 3) == [(6, 26)]
assert 40 - 5 == 35 == 5 * 7 and 3 * 7 == 21 and 5 + 21 == 26 == 40 - 2 * 7 and 2 * 7 == 14
print("ok: 12 (C), variant 26")
