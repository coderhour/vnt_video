"""Checks for 2026-12-01-factorial-sum-forever (amc_practice_amc10_mock_test_template:c4-080).

Sum_{k>=1} (k^2+k-1)/(k+1)!  = 2  (choice C, correct_index 2).
Run: python3 verify.py  (asserts everything the narration and brief claim)
"""
from fractions import Fraction as F
from math import factorial as fact

CHOICES = [F(3, 2), F(5, 3), F(2), F(5, 2), F(3)]
CORRECT_INDEX = 2


def t(k):
    return F(k * k + k - 1, fact(k + 1))


def partial(n):
    return sum(t(k) for k in range(1, n + 1))


# --- question terms as shown
assert [t(k) for k in range(1, 5)] == [F(1, 2), F(5, 6), F(11, 24), F(19, 120)]
assert [k * k + k - 1 for k in range(1, 5)] == [1, 5, 11, 19]
assert fact(4) == 24

# --- brute force: partial sums converge to 2 (exact tail check)
for n in range(1, 40):
    gap = 2 - partial(n)
    # Solution 1 gap pattern: gap after n terms = 1/n! + 1/(n+1)!
    assert gap == F(1, fact(n)) + F(1, fact(n + 1)), n
    assert gap > 0
assert float(2 - partial(30)) < 1e-30
answer = F(2)
assert CHOICES[CORRECT_INDEX] == answer

# Solution 1 table
assert partial(1) == F(1, 2)
assert partial(2) == F(4, 3)
assert partial(3) == F(43, 24)
assert partial(4) == F(39, 20) == F(234, 120)
gaps = [2 - partial(n) for n in range(1, 5)]
assert gaps == [F(3, 2), F(2, 3), F(5, 24), F(1, 20)]
assert F(2, 3) == F(1, 2) + F(1, 6)
assert F(5, 24) == F(1, 6) + F(1, 24)
assert F(1, 20) == F(1, 24) + F(1, 120)
assert F(3, 2) == F(1, 1) + F(1, 2)

# Squeeze: from term 3 -> 4 on, top ratio < 2, bottom ratio >= 5, so ratio < 1/2 (actually < 2/5)
for k in range(3, 200):
    top_ratio = F((k + 1) ** 2 + (k + 1) - 1, k * k + k - 1)
    assert top_ratio < 2
    assert k + 2 >= 5
    assert t(k + 1) / t(k) < F(1, 2)
    assert t(k + 1) / t(k) < F(2, 5)
# ratio is NOT < 1/2 earlier (so "after the third term" is the right phrase)
assert t(3) / t(2) > F(1, 2) and t(2) / t(1) > 1
t5 = t(5)
assert t5 == F(29, 720) and t5 < F(1, 20)
tail_bound = 2 * t5
assert tail_bound < F(1, 10)
true_tail = 2 - partial(4)
assert true_tail == F(1, 20) < tail_bound
lo, hi = F(39, 20), F(39, 20) + F(1, 10)
assert hi == F(41, 20)
inside = [c for c in CHOICES if lo <= c <= hi]
assert inside == [F(2)]

# --- Solution 2: split
for k in range(1, 60):
    assert t(k) == F(k * (k + 1), fact(k + 1)) - F(1, fact(k + 1))
    assert F(k * (k + 1), fact(k + 1)) == F(1, fact(k - 1))
    assert t(k) == F(1, fact(k - 1)) - F(1, fact(k + 1))
assert fact(0) == 1
assert F(1, fact(1)) - F(1, fact(3)) == F(5, 6)          # k = 2 check
assert F(1, fact(0)) - F(1, fact(2)) == F(1, 2) == t(1)  # k = 1 check
# survivors: 1/0! + 1/1!
assert F(1, fact(0)) + F(1, fact(1)) == 2
# telescoped partial sum = survivors - last two minus pieces (= the Solution 1 gaps)
for n in range(2, 30):
    assert partial(n) == 2 - F(1, fact(n)) - F(1, fact(n + 1))

# --- traps
assert F(1, fact(0)) + F(1, fact(1)) + F(1, fact(2)) == F(5, 2) == CHOICES[3]  # bank note: three leftovers
assert partial(3) == F(43, 24) > F(5, 3) > F(3, 2)   # A, B already passed after 3 terms
assert all(t(k) > 0 for k in range(1, 50))
assert F(41, 20) < F(3) and F(41, 20) < F(5, 2)       # E (and D) above the squeeze ceiling
assert F(39, 20) > F(5, 3)


# --- variant: sum_{k>=1} (k(k+1)(k+2) - 1)/(k+2)!  = 1/0! + 1/1! + 1/2! = 5/2
def v(k):
    return F(k * (k + 1) * (k + 2) - 1, fact(k + 2))


assert [k * (k + 1) * (k + 2) - 1 for k in range(1, 4)] == [5, 23, 59]
assert [v(k) for k in range(1, 4)] == [F(5, 6), F(23, 24), F(59, 120)]
for k in range(1, 60):
    assert v(k) == F(1, fact(k - 1)) - F(1, fact(k + 2))
vsum = sum(v(k) for k in range(1, 60))
assert 0 < F(5, 2) - vsum < F(1, 10**70)
for n in range(3, 30):
    assert sum(v(k) for k in range(1, n + 1)) == F(5, 2) - F(1, fact(n)) - F(1, fact(n + 1)) - F(1, fact(n + 2))
assert F(1) + F(1) + F(1, 2) == F(5, 2)

print("all checks pass: answer 2 (choice C), variant 5/2")
