"""Verify 2026-12-28-sum-9-pairs-24-biggest-box (amc_practice_amc10_mixed_template:c3-002).

x + y + z = 9, xy + yz + zx = 24. Largest xyz? Answer 20 (choice C, index 2), at (2, 2, 5).
Variant: x + y + z = 12, xy + yz + zx = 36. Largest xyz = 32, at (2, 2, 8).
"""
import json
import math
from pathlib import Path
import sympy as sp

HERE = Path(__file__).resolve().parent
CHOICES = [16, 18, 20, 24, 27]
CORRECT_INDEX = 2


def pairs(x, y, z):
    return x * y + y * z + z * x


def scan(S, P, n=360000):
    """Brute force: walk the whole circle {sum = S, pairs = P}; return max, min, and the smallest and largest number."""
    m, R = S / 3, math.sqrt(S * S - 2 * P - S * S / 3)
    u = (1 / math.sqrt(2), -1 / math.sqrt(2), 0)
    v = (1 / math.sqrt(6), 1 / math.sqrt(6), -2 / math.sqrt(6))
    hi, lo, small, big = -1e18, 1e18, 1e18, -1e18
    for k in range(n):
        th = 2 * math.pi * k / n
        p = [m + R * (math.cos(th) * u[i] + math.sin(th) * v[i]) for i in range(3)]
        assert abs(sum(p) - S) < 1e-9 and abs(pairs(*p) - P) < 1e-9
        q = p[0] * p[1] * p[2]
        hi, lo, small, big = max(hi, q), min(lo, q), min(small, *p), max(big, *p)
    return hi, lo, small, big


# --- main question, brute force
hi, lo, small, big = scan(9, 24)
print("max", hi, "min", lo, "numbers from", small, "to", big)
assert abs(hi - CHOICES[CORRECT_INDEX]) < 1e-6 and abs(lo - 16) < 1e-6
assert abs(small - 1) < 1e-6 and abs(big - 5) < 1e-6  # all positive: the box story is exact
assert (2 + 2 + 5, pairs(2, 2, 5), 2 * 2 * 5) == (9, 24, 20)
assert (1 + 4 + 4, pairs(1, 4, 4), 1 * 4 * 4) == (9, 24, 16)

# --- solution 1: shift by the average 3
a, b, c, t = sp.symbols("a b c t", real=True)
s, p2, p3 = a + b + c, a * b + b * c + c * a, a * b * c
assert sp.expand((3 + a) * (3 + b) - (9 + 3 * a + 3 * b + a * b)) == 0
assert sp.expand(pairs(3 + a, 3 + b, 3 + c) - (27 + 6 * s + p2)) == 0
assert 24 - 27 == -3
assert sp.expand((3 + a) * (3 + b) * (3 + c) - (27 + 9 * s + 3 * p2 + p3)) == 0
assert 27 + 3 * -3 == 18
assert [t * t, sp.expand(t * -2 * t)] == [t ** 2, -2 * t ** 2]
assert sp.expand(pairs(t, t, -2 * t)) == -3 * t ** 2
assert set(sp.solve(-3 * t ** 2 + 3, t)) == {1, -1}
assert (-1) * (-1) * 2 == 2 and 18 + 2 == 20 and (3 - 1, 3 - 1, 3 + 2) == (2, 2, 5)


# --- solution 2: fix c
def proof(P, k):
    """New pairs = P, claimed top k = max abc, reached at c = r (double root) and c = w (window end)."""
    ab = sp.expand(P - c * (-c))
    f = sp.expand(ab * c)
    return ab, f, sp.expand((-c) ** 2 - 4 * ab), sp.factor(f - k)


ab, f, sq, fac = proof(-3, 2)
assert sp.expand(ab - (c ** 2 - 3)) == 0 and sp.expand(f - (c ** 3 - 3 * c)) == 0
assert sp.expand(a * b + c * (a + b)).subs(a, -c - b).equals((a * b - c ** 2).subs(a, -c - b))
assert sp.expand(sq - (12 - 3 * c ** 2)) == 0  # c^2 <= 4, so -2 <= c <= 2
assert sp.expand(fac - (c + 1) ** 2 * (c - 2)) == 0
F = lambda x: x ** 3 - 3 * x
assert F(-1) == F(2) == 2 and F(1) == F(-2) == -2  # hump = right end; valley = left end
grid = [F(-2 + 4 * k / 100000) for k in range(100001)]
assert max(grid) <= 2 + 1e-9 and min(grid) >= -2 - 1e-9

# --- traps
assert (3 + 1, 3 + 1, 3 - 2) == (4, 4, 1) and 4 * 4 * 1 == CHOICES[0] and 1 * 1 * -2 == -2  # A: t = +1, the minimum
assert 27 - 9 == CHOICES[1]  # B: stops before adding abc
assert 24 == CHOICES[3]  # D: the pair total
assert 3 ** 3 == CHOICES[4] and 3 + 3 + 3 == 9 and pairs(3, 3, 3) == 27 != 24  # E
assert min(CHOICES[3:]) > hi + 1

# --- variant
vh, vl, _, _ = scan(12, 36)
print("variant max", vh, "min", vl)
assert abs(vh - 32) < 1e-6 and vh - 1 > vl
assert 12 / 3 == 4 and 3 * 4 * 4 == 48 and 36 - 48 == -12
assert sp.expand((4 + a) * (4 + b) * (4 + c) - (64 + 16 * s + 4 * p2 + p3)) == 0 and 64 + 4 * -12 == 16
assert set(sp.solve(-3 * t ** 2 + 12, t)) == {2, -2} and (-2) * (-2) * 4 == 16 and 16 + 16 == 32
assert (4 - 2, 4 - 2, 4 + 4) == (2, 2, 8) and 2 + 2 + 8 == 12 and pairs(2, 2, 8) == 36 and 2 * 2 * 8 == 32
_, vf, vsq, vfac = proof(-12, 16)
assert sp.expand(vf - (c ** 3 - 12 * c)) == 0 and sp.expand(vsq - (48 - 3 * c ** 2)) == 0  # c <= 4
assert sp.expand(vfac - (c + 2) ** 2 * (c - 4)) == 0

# --- figures: the drawn box is a true but unremarkable solution (shift c = 0.5)
r = math.sqrt(0.25 - 4 * (0.25 - 3))
box = (3 + (-0.5 + r) / 2, 3 + (-0.5 - r) / 2, 3.5)
print("box edges", [round(e, 2) for e in box], "volume", round(math.prod(box), 2))
assert abs(sum(box) - 9) < 1e-9 and abs(pairs(*box) - 24) < 1e-9 and 16.5 < math.prod(box) < 17
for name, x in [("left end", -2), ("hump", -1), ("valley", 1), ("right end", 2)]:
    print(name, 580 + 173 * x, 500 - 135 * F(x))

# --- script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 96 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 96]
print(len(lines), "lines; all checks passed")
