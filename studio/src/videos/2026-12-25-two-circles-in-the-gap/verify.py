"""Checks every number in the script: python3 verify.py (any working directory)."""
import json
from fractions import Fraction as F
from math import hypot, sqrt, isclose
from pathlib import Path

HERE = Path(__file__).resolve().parent


def between(x1, p, x2, q):
    """Circle on y=0 touching circles (x1,p) and (x2,q), x1<x<x2: bisect on x using only center distances (no gap rule)."""
    # a circle on the line at x touching circle 1 has (x-x1)^2 + (r-p)^2 = (r+p)^2 -> r = (x-x1)^2/(4p)
    lo, hi = x1, x2
    for _ in range(200):
        x = (lo + hi) / 2
        r = (x - x1) ** 2 / (4 * p)
        if hypot(x2 - x, q - r) > r + q:  # still short of circle 2
            lo = x
        else:
            hi = x
    assert isclose(hypot(x - x1, r - p), r + p) and isclose(hypot(x2 - x, q - r), r + q)
    return x, r


def chain(p, q):
    d = sqrt((p + q) ** 2 - (p - q) ** 2)
    x3, r3 = between(0, p, d, q)
    x4, r4 = between(0, p, x3, r3)
    return d, x3, r3, x4, r4


# question: independent numeric solution
d, x3, r3, x4, r4 = chain(4, 9)
assert all(isclose(a, b, rel_tol=1e-9) for a, b in zip((d, x3, r3, x4, r4), (12, 4.8, 36 / 25, 3, 9 / 16)))

# bank (skipped if the vnt repo isn't there)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-087":
                return o
            o = list(o.values())
        for v in o if isinstance(o, list) else []:
            if (hit := find(v)):
                return hit
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 0 and "9{16}" in q["choices"][0]

# solution 1
assert 13**2 - 5**2 == 169 - 25 == 144 == 12**2 and 2 * 2 * 3 == 12
for p in range(1, 12):
    for k in range(1, 12):
        assert (p + k) ** 2 - (p - k) ** 2 == 4 * p * k
root_r = F(12, 4 + 6)
assert root_r == F(6, 5) and 4 * root_r == F(24, 5) and 2 * root_r == F(12, 5)
assert 4 + F(12, 5) == F(32, 5)
root_x = F(24, 5) / F(32, 5)
assert root_x == F(24, 32) == F(3, 4) and root_x**2 == F(9, 16) < 1

# solution 2: tags
t3 = F(1, 2) + F(1, 3)
t4 = F(1, 2) + t3
assert t3 == F(5, 6) and t4 == F(8, 6) == F(4, 3) and (1 / t4) ** 2 == F(9, 16) and (1 / t3) ** 2 == F(36, 25)

# traps
no_root3 = F(1, 4) + F(1, 9)
no_root4 = F(1, 4) + no_root3
assert no_root3 == F(13, 36) and no_root4 == F(22, 36) == F(11, 18) and 1 / no_root4 == F(18, 11)
assert F(36, 25) * F(4, 9) == F(16, 25)
assert F(9, 16) / F(36, 25) != F(4, 9)  # no fixed ratio
assert F(9, 16) < F(16, 25) < F(36, 25) < F(18, 11) < F(9, 4)  # D and E are bigger than the third circle

# variant: radii 1 and 1, then the extra circles beside the left one
d, x3, r3, x4, r4 = chain(1, 1)
assert all(isclose(a, b, rel_tol=1e-9) for a, b in zip((d, x3, r3, x4, r4), (2, 1, 1 / 4, 2 / 3, 1 / 9)))
x5, r5 = between(0, 1, x4, r4)
x6, r6 = between(0, 1, x5, r5)
assert isclose(r5, 1 / 16) and isclose(r6, 1 / 25) and isclose(x5, 1 / 2) and isclose(x6, 2 / 5)

# script shape
f = HERE / "narration.json"
if f.exists():
    n = json.loads(f.read_text())
    lines = [l for s in n["scenes"] for l in s["lines"]]
    assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
    print("lines:", len(lines))
print("all checks pass: 9/16 (A), variant 1/9")
