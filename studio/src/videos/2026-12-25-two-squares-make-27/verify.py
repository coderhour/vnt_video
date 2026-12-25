"""Checks every number in 2026-12-25-two-squares-make-27 (amc_practice_amc10_algebra_template:c6-125)."""
import json
import random
from fractions import Fraction as F
from math import isclose, sqrt
from pathlib import Path


def mul(p, q):
    """Polynomial product, coefficients from the highest power down."""
    out = [0] * (len(p) + len(q) - 1)
    for i, a in enumerate(p):
        for j, b in enumerate(q):
            out[i + j] += a * b
    return out


def add(p, q):
    n = max(len(p), len(q))
    return [a + b for a, b in zip([0] * (n - len(p)) + p, [0] * (n - len(q)) + q)]


def quartic(k, c):
    """x^2 (x+k)^2 + k^2 x^2 - c (x+k)^2, i.e. x^2 + (kx/(x+k))^2 = c without its fraction."""
    sq = mul([1, k], [1, k])
    return add(add(mul([1, 0, 0], sq), [k * k, 0, 0]), [-c * a for a in sq])


def real_roots_by_scan(f, pole, lo=-60, hi=60, step=0.001):
    """Independent brute force: bisect every sign change of f, away from the pole."""
    out, prev = [], None
    for i in range(round((hi - lo) / step) + 1):
        x = lo + step * (i + 0.37)
        y = f(x)
        if prev and prev[1] * y < 0 and not prev[0] <= pole <= x:
            a, b = prev[0], x
            for _ in range(80):
                m = (a + b) / 2
                a, b = (m, b) if f(a) * f(m) > 0 else (a, m)
            out.append(a)
        prev = (x, y)
    return out


# Question: scan the original equation, no algebra
orig = lambda x: x * x + 9 * x * x / (x + 3) ** 2 - 27
r = real_roots_by_scan(orig, -3)
assert len(r) == 2 and isclose(sum(r), 3, abs_tol=1e-9), r
# exact: the quartic is the product of the two quadratics in the script, and x = -3 solves neither
assert quartic(3, 27) == mul([1, -3, -9], [1, 9, 27])
assert 9 + 9 - 9 != 0 and 9 - 27 + 27 != 0
assert (-3) ** 2 - 4 * -9 == 45 > 0 and 9 * 9 - 4 * 27 == -27 < 0

# Solution 1: the cut-up squares and the chunk t (exact, also for negative x)
for _ in range(500):
    x = F(random.randint(-90, 90), random.randint(1, 9))
    if x in (-3, -1):
        continue
    b, t = 3 * x / (x + 3), x * x / (x + 3)
    assert x * x + b * b == (x - b) ** 2 + 2 * x * b
    assert b * b == 9 * x * x / (x + 3) ** 2 and x - b == t and 2 * x * b == 6 * x * x / (x + 3) == 6 * t
    b, t = x / (x + 1), x * x / (x + 1)  # variant
    assert x - b == t and 2 * x * b == 2 * t
    y = x + 3  # Solution 2
    if y:
        u = y + 9 / y
        assert (y - 3) ** 2 * (1 + 9 / y**2) == (y - 3) ** 2 / y * ((y * y + 9) / y) == (u - 6) * u
assert mul([1, 9], [1, -3]) == [1, 6, -27]                       # t^2 + 6t - 27
assert 9 + F(3, 2) ** 2 == F(45, 4) == F("11.25")                # (x - 1.5)^2
assert -27 + F(9, 2) ** 2 == F("-6.75")                          # (x + 4.5)^2
# Solution 2
assert mul([1, -9], [1, 3]) == [1, -6, -27]                      # u^2 - 6u - 27
assert -9 + F(9, 2) ** 2 == F("11.25") and -9 + F(3, 2) ** 2 == F("-6.75")
assert isclose(sum((9 + s * sqrt(45)) / 2 - 3 for s in (1, -1)), 3)

# Cut-up figure: the pieces tile the two squares (px, brief.md)
big, small = (160, 300, 600, 740), (600, 560, 780, 740)
tall, flat, left = (160, 300, 340, 740), (340, 560, 780, 740), (340, 300, 600, 560)
inside = lambda q, x, y: q[0] < x < q[2] and q[1] < y < q[3]
for x in range(155, 790, 10):
    for y in range(295, 750, 10):
        assert sum(inside(q, x, y) for q in (big, small)) == sum(inside(q, x, y) for q in (tall, flat, left))
size = lambda q: (q[2] - q[0], q[3] - q[1])
assert size(tall) == (180, 440) and size(flat) == (440, 180) and size(left) == (260, 260)

# Traps
assert 3 + -9 == -6
assert all(abs(-x + 3) != abs(x + 3) for x in r)

# Variant: x^2 + x^2/(x+1)^2 = 15, both pairs real
v = real_roots_by_scan(lambda x: x * x + x * x / (x + 1) ** 2 - 15, -1)
assert len(v) == 4 and isclose(sum(v), -2, abs_tol=1e-9), v
assert quartic(1, 15) == mul([1, -3, -3], [1, 5, 5]) and mul([1, 5], [1, -3]) == [1, 2, -15]
assert 3 + F(3, 2) ** 2 == F("5.25") and -5 + F(5, 2) ** 2 == F("1.25")

here = Path(__file__).resolve().parent
n = json.loads((here / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c6-125":
                return o
            o = list(o.values())
        return next((h for h in map(find, o) if h), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(3\)"
print("all checks pass; answer 3 (choice E), variant -2;", len(lines), "lines")
