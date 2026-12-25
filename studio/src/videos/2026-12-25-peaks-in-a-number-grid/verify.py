"""Checks for 2026-12-25-peaks-in-a-number-grid (amc_practice_amc10_counting_template:c5-109).
Expected number of peaks when 1..16 fill a 4x4 grid at random. Answer 62/15 (choice D). Variant: valleys, 1..9 in 3x3, 38/15."""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import permutations
from math import factorial
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [F(25, 9), F(16, 5), F(56, 15), F(62, 15), F(17, 3)]


def nbrs(n, i, diag=False):
    r, c = divmod(i, n)
    return [(r + a) * n + c + b for a in (-1, 0, 1) for b in (-1, 0, 1)
            if (a, b) != (0, 0) and (diag or a == 0 or b == 0) and 0 <= r + a < n and 0 <= c + b < n]


def expected_peaks(n, diag=False):
    """Exact total over ALL (n*n)! fillings, no linearity shortcut: place the numbers from largest to smallest.
    A square is a peak exactly when none of its neighbors is filled yet. DP over the set of filled squares."""
    N = n * n
    nb = [sum(1 << j for j in nbrs(n, i, diag)) for i in range(N)]
    ways, total = [0] * (1 << N), [0] * (1 << N)
    ways[0] = 1
    for m in range(1 << N):
        for i in range(N):
            if not m >> i & 1:
                k = m | 1 << i
                ways[k] += ways[m]
                total[k] += total[m] + ways[m] * (nb[i] & m == 0)
    assert ways[-1] == factorial(N)
    return F(total[-1], ways[-1])


# Main answer, and the choices are all different
assert expected_peaks(4) == F(62, 15) == CHOICES[3] and len(set(CHOICES)) == 5

# Solution 1: kinds of squares, chance per square, the sum
assert Counter(len(nbrs(4, i)) for i in range(16)) == {2: 4, 3: 8, 4: 4}
for k in (3, 4, 5):  # k squares compete: the first one holds the largest (or the smallest) 1 time in k
    P = list(permutations(range(k)))
    assert F(sum(p[0] == max(p) for p in P), len(P)) == F(sum(p[0] == min(p) for p in P), len(P)) == F(1, k)
six = list(permutations((5, 9, 12)))
assert len(six) == 6 and [sum(p[s] == 12 for p in six) for s in range(3)] == [2, 2, 2]
assert (4 * F(1, 3), 8 * F(1, 4), 4 * F(1, 5)) == (F(20, 15), F(30, 15), F(12, 15)) and 20 + 30 + 12 == 62

# Solution 2: sixty boards
assert (60 // 3, 60 // 4, 60 // 5) == (20, 15, 12) and 60 % 3 == 60 % 4 == 60 % 5 == 0
assert (4 * 20, 8 * 15, 4 * 12) == (80, 120, 48) and 80 + 120 + 48 == 248 and F(248, 60) == F(62, 15) and 248 // 4 == 62

# Traps
assert expected_peaks(4, diag=True) == F(25, 9) == CHOICES[0]                          # A: corner-touching squares count
assert Counter(len(nbrs(4, i, True)) for i in range(16)) == {3: 4, 5: 8, 8: 4}
assert 4 * F(1, 4) + 8 * F(1, 6) + 4 * F(1, 9) == CHOICES[0]
assert 16 * F(1, 5) == CHOICES[1]                                                      # B: every square 1/5
assert 4 * F(1, 3) + 12 * F(1, 5) == CHOICES[2]                                        # C: edges 1/5 too
assert 4 * F(1, 2) + 8 * F(1, 3) + 4 * F(1, 4) == CHOICES[4]                           # E: forgets the square itself

# Example board on screen
B = [6, 3, 14, 11, 4, 7, 8, 9, 1, 10, 13, 5, 15, 16, 12, 2]
assert sorted(B) == list(range(1, 17))
assert [B[i] for i in range(16) if all(B[i] > B[j] for j in nbrs(4, i))] == [6, 14, 13, 16]
assert sorted(B[j] for j in nbrs(4, 0)) == [3, 4] and B[5] == 7                        # 6 is a peak, 7 is only diagonal
assert sorted(B[j] for j in nbrs(4, B.index(15))) == [1, 16]                           # 15 is not a peak
i13 = B.index(13)
assert sorted(B[j] for j in nbrs(4, i13)) == [5, 8, 10, 12]
assert B.index(16) in nbrs(4, i13, True) and B.index(16) not in nbrs(4, i13)

# Variant: valleys in 3x3, plain brute force over all 9! fillings
nb3 = [nbrs(3, i) for i in range(9)]
assert Counter(map(len, nb3)) == {2: 4, 3: 4, 4: 1}
tot = sum(all(p[i] < p[j] for j in nb3[i]) for p in permutations(range(9)) for i in range(9))
assert F(tot, factorial(9)) == F(38, 15) == F(20 + 15 + 3, 15) == 4 * F(1, 3) + 4 * F(1, 4) + F(1, 5)
V = [2, 7, 4, 9, 5, 8, 3, 6, 1]                                                        # variant example board
assert [V[i] for i in range(9) if all(V[i] < V[j] for j in nb3[i])] == [2, 4, 5, 3, 1]

# Script contract
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(k in lines for k in n["captions"])
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 105]
print("all checks pass;", len(lines), "lines")
