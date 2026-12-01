"""Verify amc_practice_amc10_algebra_template:c6-062 and every number in the narration.

Sum_{n=1}^{12} 4n / (4n^4 + 1) = 312/313 (choice D, correct_index 3).
"""
from fractions import Fraction as F
import sympy as sp

term = lambda n, top=4: F(top * n, 4 * n**4 + 1)
A = lambda n: 2 * n * n - 2 * n + 1   # small factor
B = lambda n: 2 * n * n + 2 * n + 1   # big factor

# --- brute force the question
S = sum(term(n) for n in range(1, 13))
assert S == F(312, 313), S
choices = [F(156, 157), F(264, 265), F(288, 289), F(312, 313), F(625, 626)]
correct_index = 3
assert choices.index(S) == correct_index
assert all(c == 1 - F(1, c.denominator) for c in choices)  # "every choice is one minus one over something"

# --- question line: first and last terms
assert term(1) == F(4, 5)
assert 4 * 12**4 + 1 == 82945 and term(12) == F(48, 82945)

# --- Solution 1: running totals by hand
assert term(2) == F(8, 65) and 4 * 16 + 1 == 65
assert F(4, 5) == F(52, 65) and F(52 + 8, 65) == F(60, 65) == F(12, 13)
assert 4 * 81 + 1 == 325 and term(3) == F(12, 325)
assert F(12, 13) == F(300, 325) and F(312, 325) == F(24, 25)
assert 4 * 256 + 1 == 1025 and term(4) == F(16, 1025)
assert F(24, 25) + F(16, 1025) == F(40, 41)
assert F(24, 25) == F(984, 1025) and 984 + 16 == 1000
tri = lambda n: n * (n + 1) // 2
assert [tri(n) for n in (1, 2, 3, 4)] == [1, 3, 6, 10]
for n in range(1, 60):  # pattern: total after n terms = 4T / (4T + 1)
    Sn = sum(term(k) for k in range(1, n + 1))
    assert Sn == F(4 * tri(n), 4 * tri(n) + 1) == 1 - F(1, B(n))
assert tri(12) == 78 == 6 * 13 and 4 * 78 == 312

# --- Solution 2: the factoring
n = sp.symbols('n')
assert sp.expand(4*n**4 + 4*n**2 + 1 - (2*n**2 + 1)**2) == 0
assert sp.expand((2*n**2 + 1)**2 - (2*n)**2 - (4*n**4 + 1)) == 0
assert sp.expand((2*n**2 - 2*n + 1) * (2*n**2 + 2*n + 1) - (4*n**4 + 1)) == 0
assert A(2) == 5 and B(2) == 13 and 5 * 13 == 65
for k in range(1, 100):
    assert B(k) - A(k) == 4 * k
    assert term(k) == F(1, A(k)) - F(1, B(k))
    assert B(k) == A(k + 1)  # domino: each B is the next A
assert term(1) == F(1, 1) - F(1, 5) and term(2) == F(1, 5) - F(1, 13)
assert B(12) == 2 * 144 + 24 + 1 == 313
assert 1 - F(1, 313) == F(312, 313)

# --- traps (each is 1 - 1/d)
assert B(11) == 265 and sum(term(k) for k in range(1, 12)) == F(264, 265)   # B: stop at n = 11
assert 2 * 12**2 + 1 == 289 and 1 - F(1, 289) == F(288, 289)               # C: 2n^2 + 1
assert 12**2 + 12 + 1 == 157 and 1 - F(1, 157) == F(156, 157)              # A: drop the twos
assert 626 == 2 * 313 and 1 - F(1, 626) == F(625, 626)                      # E: doubled last bottom
assert F(625, 626) > S > F(288, 289) > F(264, 265) > F(156, 157)

# --- variant: sum_{n=1}^{9} 2n / (4n^4 + 1) = 90/181
V = sum(term(k, top=2) for k in range(1, 10))
assert B(9) == 2 * 81 + 18 + 1 == 181
assert 1 - F(1, 181) == F(180, 181)
assert V == F(1, 2) * F(180, 181) == F(90, 181), V
for k in range(1, 10):
    assert term(k, top=2) == F(1, 2) * (F(1, A(k)) - F(1, B(k)))

# thumbnail figure: first three terms + last
assert [term(k) for k in (1, 2, 3)] == [F(4, 5), F(8, 65), F(12, 325)]
print("all checks pass: answer 312/313 (D), variant 90/181")
