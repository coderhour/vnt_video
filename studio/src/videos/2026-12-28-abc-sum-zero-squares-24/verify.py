"""Verify 2026-12-28-abc-sum-zero-squares-24 (amc_practice_amc10_algebra_template:c2-010).

a + b + c = 0, a^2 + b^2 + c^2 = 24. Largest abc? Answer 16 (choice C, index 2), at (-2, -2, 4).
Variant: squares add to 96. Largest abc = 128, at (-4, -4, 8).
"""
import json
import math
from pathlib import Path
import sympy as sp

CHOICES = [0, 8, 16, 24, 32]
CORRECT_INDEX = 2


def scan(Q, n=360000):
    """Brute force: walk the whole circle {sum 0, sum of squares Q}; return (max, min) of the product."""
    R = math.sqrt(Q)
    best, worst = -1e18, 1e18
    for k in range(n):
        th = 2 * math.pi * k / n
        x, y = R * math.cos(th), R * math.sin(th)
        p = (x / math.sqrt(2) + y / math.sqrt(6), -x / math.sqrt(2) + y / math.sqrt(6), -2 * y / math.sqrt(6))
        assert abs(sum(p)) < 1e-9 and abs(sum(q * q for q in p) - Q) < 1e-9
        if math.prod(p) > 1e-6:  # sol1-signs: a positive product has exactly two negatives
            assert sum(q < 0 for q in p) == 2
        best, worst = max(best, math.prod(p)), min(worst, math.prod(p))
    return best, worst


a, b, c, t, p, q = sp.symbols("a b c t p q", real=True)


def check(Q, top, tval, k):
    """Every algebra step of solutions 1 and 2 for squares = Q; k: ab = c^2 - k."""
    best, worst = scan(Q)
    assert abs(best - top) < 1e-6 and abs(worst + top) < 1e-6
    assert set(sp.solve(6 * t**2 - Q, t)) == {tval, -tval}
    cv = -2 * tval
    assert 2 * tval + cv == 0 and 2 * tval**2 + cv**2 == Q and tval * tval * cv == top
    ab = sp.expand((c**2 - (Q - c**2)) / 2)
    assert ab == c**2 - k and sp.expand(ab * c) == c**3 - k * c
    gap = sp.expand(c**2 - 4 * ab)  # (a - b)^2 = (a + b)^2 - 4ab
    assert gap == 4 * k - 3 * c**2 and sp.solve(gap, c) == [-cv, cv]
    assert sp.expand((c - tval) ** 2 * (c - cv) - (c**3 - k * c - top)) == 0


# main question
check(24, CHOICES[CORRECT_INDEX], -2, 12)
assert sp.expand((c**2 + 4 * c + 4) * (c - 4)) == c**3 - 12 * c - 16  # "multiply it back out"
f = lambda v: v**3 - 12 * v
assert [f(v) for v in (-4, -2, 2, 4)] == [-16, 16, -16, 16]  # left end, hump, valley, right end
assert 4 * 12 == 48

# solution 3: a = -p, b = -q, c = p + q
assert sp.expand((-p) * (-q) * (p + q) - p * q * (p + q)) == 0
assert sp.expand(p**2 + q**2 + (p + q) ** 2 - 2 * (p**2 + q**2 + p * q)) == 0  # halved: 24 -> 12
assert sp.expand((p - q) ** 2 - (p**2 + q**2 - 2 * p * q)) == 0  # so p^2 + q^2 >= 2pq, 3pq <= 12
assert sp.expand((p + q) ** 2 - (p**2 + q**2 + p * q) - p * q) == 0  # c^2 = 12 + pq <= 16
assert 12 / 3 == 4 and math.isqrt(12 + 4) == 4 and 4 * 4 == 16 and 2**2 + 2**2 + 2 * 2 == 12

# wrong choices
r12 = sp.sqrt(12)
assert 0 + r12 - r12 == 0 and 0 + r12**2 + r12**2 == 24 and 0 * r12 * -r12 == CHOICES[0]  # A
assert (-2) * (-2) * 2 == CHOICES[1] and -2 - 2 + 2 == -2  # B: right size, wrong sum
assert CHOICES[3] == 24 > 16  # D: the sum of the squares, copied
assert (-2) ** 2 + (-2) ** 2 == 8 and 4 * 8 == CHOICES[4] > 16 and (-2) * (-2) == 4  # E

# variant
check(96, 128, -4, 48)
assert 16 * 8 == 128

# script contract
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)

# opening number-line figure in brief.md: a valid triple that is not the best one
fa, fb, fc = (-3 + math.sqrt(21)) / 2, (-3 - math.sqrt(21)) / 2, 3
assert abs(fa + fb + fc) < 1e-9 and abs(fa**2 + fb**2 + fc**2 - 24) < 1e-9 and abs(fa * fb * fc + 9) < 1e-9
print("figure triple", round(fa, 3), round(fb, 3), fc, "px", [round(468 + 76 * v) for v in (fa, fb, fc)])

# graph mapping used in brief.md
for v in (-4, -2, 2, 4):
    print("c", v, "f", f(v), "-> px", 580 + 90 * v, 500 - 16 * f(v))
print("all checks passed")
