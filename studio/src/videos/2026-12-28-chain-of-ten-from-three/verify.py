"""Checks for 2026-12-28-chain-of-ten-from-three (amc_practice_amc10_mixed_template:c4-051).
a1 = 3, a(n+1) = a(n)^2 - 2, a1 a2 ... a10 = c * sqrt(a11^2 - 4).  Answer C = sqrt5/5.
Exact: every value is positive, so all checks compare squares or multiples of one root.
"""
import json
from fractions import Fraction as F
from math import isqrt, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent


def seq(a1, n):
    a = [a1]
    while len(a) < n:
        a.append(a[-1] ** 2 - 2)
    return a


def c_squared(a1, k):
    """c^2 where a1 ... ak = c * sqrt(a(k+1)^2 - 4)"""
    a = seq(a1, k + 1)
    return F(prod(a[:k]) ** 2, a[k] ** 2 - 4)


# the choices, squared: 1/5, 1/3, root5/5, root5/3, root5/2
choices_sq = [F(1, 25), F(1, 9), F(5, 25), F(5, 9), F(5, 4)]
correct_index = 2
assert len(set(choices_sq)) == 5

# --- brute force, exact
a = seq(3, 11)
assert c_squared(3, 10) == F(1, 5) == choices_sq[correct_index]
assert [i for i, s in enumerate(choices_sq) if s == c_squared(3, 10)] == [correct_index]
assert a[:4] == [3, 7, 47, 2207]
assert 3 ** 2 == 9 and 9 - 2 == 7 and 7 ** 2 == 49 and 49 - 2 == 47
# ten presses from 3 give a11: "over four hundred digits"
assert len(a) - 1 == 10
assert len(str(a[10])) == 429

# --- Solution 1: one term, two terms
assert a[1] ** 2 == 49 and 49 - 4 == 45 == 9 * 5                     # root = 3 root 5
assert c_squared(3, 1) == F(9, 45) == F(1, 5)
assert a[0] * a[1] == 21
assert a[2] ** 2 == 2209 and 2209 - 4 == 2205 == 441 * 5 and 441 == 21 ** 2
assert c_squared(3, 2) == F(1, 5)
for k in range(1, 11):
    assert c_squared(3, k) == F(1, 5), k
assert F(1, 5) == F(5, 5 ** 2)                          # (1/root5)^2 = (root5/5)^2

# --- Solution 2: factor and chain
for x, y in zip(a, a[1:]):
    assert y - 2 == x ** 2 - 4 and y + 2 == x ** 2
    assert y ** 2 - 4 == (y - 2) * (y + 2) == x ** 2 * (x ** 2 - 4)
assert a[0] ** 2 - 4 == 5
assert a[10] ** 2 - 4 == prod(a[:10]) ** 2 * 5          # big root = product * root 5
assert all(t > 0 for t in a)                            # so the square root is the product itself
assert a[1] ** 2 - 4 == 9 * 5                           # number check of the boxed identity: 45 = 9 * 5
for t in [F(p, q) for p in range(-9, 10) for q in range(1, 6)]:
    assert (t * t - 2) ** 2 - 4 == t * t * (t * t - 4)

# --- traps
assert c_squared(3, 10) ** 2 == choices_sq[0]           # A: 1/5 is c^2 (compare squares)
assert F(1, a[0]) ** 2 == choices_sq[1]                 # B: 1 over the first term
assert F(5, a[0] ** 2) == choices_sq[3]                 # D: root 5 over the first term
assert F(5, 2 ** 2) == choices_sq[4]                    # E: root 5 over the 2 of the rule
# one-term test: c * root45 must be 3.  (m root5)(3 root5) = 15 m
assert F(1, 5) * 15 == 3 == a[0]                        # C
assert F(1, 3) * 15 == 5                                # D
assert F(1, 2) * 15 == F(15, 2)                         # E, seven and a half

# --- variant: a1 = 5, a1 ... a8 = c * sqrt(a9^2 - 4)  ->  c = 1/root21 = root21/21
v = seq(5, 9)
assert v[0] ** 2 - 4 == 21
assert c_squared(5, 8) == F(1, 21) == F(21, 21 ** 2)
assert v[1] == 23 and v[1] ** 2 == 529 and 529 - 4 == 525 == 25 * 21   # root = 5 root 21
assert c_squared(5, 1) == F(1, 21)
assert isqrt(21) ** 2 != 21 and all(21 % d ** 2 for d in range(2, 5))    # root 21 does not simplify

# --- the script itself
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58, len(lines)
print("all checks pass: answer root5/5 (C), variant root21/21,", len(lines), "lines")
