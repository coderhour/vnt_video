"""Verify seven-drop-an-end: bank mock_test c2-658."""
from fractions import Fraction as F
from itertools import combinations_with_replacement as cwr
choices = [5, 15, 25, 30, 35]; correct_index = 3
def brute(n, down, up, lo, hi):
    """All integer lists of n numbers in lo..hi with the two mean changes: set of (largest-mean, mean-smallest, range)."""
    out = set()
    for a in range(lo, hi + 1):
        for b in range(a, hi + 1):
            # middle total M: (a+M)/(n-1) = m-down, (b+M)/(n-1) = m+up, m = (a+b+M)/n
            for M in range((n - 2) * a, (n - 2) * b + 1):
                m = F(a + b + M, n)
                if F(a + M, n - 1) == m - down and F(b + M, n - 1) == m + up:
                    out.add((b - m, m - a, b - a))
    return out
assert brute(7, 2, 3, -5, 45) == {(12, 18, 30)} and choices[correct_index] == 30
assert 6 * 2 == 12 and 6 * 3 == 18 and 12 + 18 == 30 == 6 * (2 + 3)
# the spoken list
L = [2, 21, 21, 21, 21, 22, 32]
mean = lambda l: F(sum(l), len(l))
assert len(L) == 7 and L == sorted(L)
assert (mean(L), mean(L[:-1]), mean(L[1:])) == (20, 18, 23) and L[-1] - L[0] == 30
A, B = L[:-1], L[1:]
assert len(A) == len(B) == 6 and sum(B) - sum(A) == L[-1] - L[0] and A[1:] == B[:-1] and len(A[1:]) == 5
# traps
gap = 2 + 3
assert choices[0] == gap and choices[4] == 7 * gap and choices[2] == 5 * gap and choices[1] == 3 * gap and 3 * 2 == 6
# variant
assert brute(9, 3, 1, 0, 45) == {(24, 8, 32)} and 8 * (3 + 1) == 32
print("ok: 30 (D), variant 32")
