"""Checks for 2026-12-25-both-hits-right-side (amc_practice_amc10_mixed_template:c1-712).
Integers k with y = 2x + k meeting x^2 + y^2 = 20 twice, both at x > 0: 5 (choice B)."""
import json
from fractions import Fraction
from math import isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def hits(m, k, n):
    """x-coordinates where y = mx + k meets x^2 + y^2 = n: (1+m^2)x^2 + 2mk x + k^2 - n = 0."""
    a, b, c = 1 + m * m, 2 * m * k, k * k - n
    d = b * b - 4 * a * c
    if d < 0:
        return []
    if d == 0:
        return [-b / (2 * a)]
    return [(-b - sqrt(d)) / (2 * a), (-b + sqrt(d)) / (2 * a)]


def exact_signs(m, k, n):
    """'++', '--', '+-', 'touch', 'none', 'axis', using integers only."""
    a, b, c = 1 + m * m, 2 * m * k, k * k - n
    d = b * b - 4 * a * c
    if d < 0:
        return "none"
    if d == 0:
        return "touch"
    if c == 0:
        return "axis"
    return "+-" if c < 0 else ("++" if b < 0 else "--")


# main answer
good = [k for k in range(-60, 61) if exact_signs(2, k, 20) == "++"]
assert good == [-9, -8, -7, -6, -5]
assert good == [k for k in range(-60, 61) if len(h := hits(2, k, 20)) == 2 and min(h) > 1e-9]
choices = [4, 5, 6, 9, 10]
assert choices.index(len(good)) == 1
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    assert '"c1-712"' in bank.read_text()


# solution 1: three cases by where the line crosses the y-axis, on a fine grid of k
for i in range(-1200, 1201):
    k = i / 100
    h = hits(2, k, 20)
    if abs(k) < sqrt(20):
        assert h[0] < 0 < h[1]
    elif k > 0:
        assert all(x < 0 for x in h)
    else:
        assert all(x > 0 for x in h)
    assert (len(h) == 2) == (abs(k) < 10)
assert 4 * 4 < 20 < 5 * 5
t = 2
assert (2 * t) ** 2 + t ** 2 == 5 * t * t == 20 and (2 * t, -t) == (4, -2)
assert -2 == 2 * 4 - 10 and hits(2, -10, 20) == [4]
assert Fraction(2) * Fraction(-2, 4) == -1          # radius to (4, -2) is perpendicular to slope 2
assert all(isclose(p, q) for p, q in zip(hits(2, -6, 20), (0.8, 4)))   # tested value
for x in (Fraction(4), Fraction(4, 5)):
    assert x ** 2 + (2 * x - 6) ** 2 == 20

# solution 2
for k in range(-30, 31):
    for x in range(-5, 6):
        assert x * x + (2 * x + k) ** 2 - 20 == 5 * x * x + 4 * k * x + k * k - 20
    assert (4 * k) ** 2 - 4 * 5 * (k * k - 20) == 400 - 4 * k * k
assert good == [k for k in range(-60, 61) if -4 * k > 0 and k * k > 20 and k * k < 100]
assert [k * k for k in good] == [81, 64, 49, 36, 25]

# traps
assert len(range(-9, 0)) == 9 and all(exact_signs(2, k, 20) == "+-" for k in range(-4, 0))
assert [round(x, 2) for x in hits(2, -4, 20)] == [-0.23, 3.43]
both = [k for k in range(-60, 61) if 20 < k * k < 100]
assert len(both) == 10 and all(exact_signs(2, k, 20) == "--" for k in range(5, 10))
assert len(range(-10, -4)) == 6 and exact_signs(2, -10, 20) == "touch"
assert len(range(-9, -5)) == 4
assert all(isclose(p, q) for p, q in zip(hits(2, -5, 20), (2 - sqrt(3), 2 + sqrt(3)))) and 2 > sqrt(3)

# intro picture: k = -9 hits twice though (0, -9) is far below the lowest point (0, -4.47)
assert [round(x, 2) for x in hits(2, -9, 20)] == [2.73, 4.47] and 9 > 2 * sqrt(20)

# brief's drawing coordinates
for m, k, n, xs in [(2, -7, 20, (1.37, 4.23)), (2, 2, 20, (-2.76, 1.16)), (2, 6, 20, (-4, -0.8)), (3, 10, 40, (-4.73, -1.27))]:
    assert [round(x, 2) for x in hits(m, k, n)] == list(xs), (m, k, hits(m, k, n))

# variant: y = 3x + k, x^2 + y^2 = 40, both x negative
var = [k for k in range(-90, 91) if exact_signs(3, k, 40) == "--"]
assert var == list(range(7, 20)) and len(var) == 13 == 19 - 6
assert 6 * 6 < 40 < 7 * 7
assert (3 * t) ** 2 + t ** 2 == 10 * t * t == 40
assert 2 == 3 * -6 + 20 and hits(3, 20, 40) == [-6]

# files
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(nar["captions"]) <= set(lines)
assert all(len(nar["captions"].get(l, l)) <= 105 for l in lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == nar["title"]
print("ok:", len(good), "| variant:", len(var), "| lines:", len(lines), "| words:", sum(len(l.split()) for l in lines))
