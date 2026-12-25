"""Checks every number in narration.json / brief.md. Exact: sqrt(x+3)=t>=0, x=t^2-3, so solutions <-> t>=0 with k=3+t-t^2."""
import json, math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def count(m, c, k):
    """Number of real x with m*sqrt(x+c) = x+k, by exact root signs of t^2 - m t + (k-c) = 0, t >= 0."""
    disc = m * m - 4 * (k - c)
    if disc < 0:
        return 0
    if disc == 0:
        return 1  # t = m/2 > 0
    return 2 if k - c >= 0 else 1  # product of roots >= 0 (sum m > 0)


def count_scan(m, c, k):
    """Independent count on the original equation: exact zeros at grid points + sign changes."""
    f = lambda x: m * math.sqrt(x + c) - x - k
    N, step = 0, 1 / 1024
    prev = 0
    for i in range(int(40 / step)):
        v = f(-c + i * step)
        s = 0 if abs(v) < 1e-12 else (1 if v > 0 else -1)
        if s == 0:
            N += 1
        elif prev and s != prev:
            N += 1
        prev = s
    return N


def window(m, c, ks):
    good = [k for k in ks if count(m, c, k) == 2]
    return min(good), max(good)


# main question: ks in 1/64 steps
ks = [F(i, 64) for i in range(-3 * 64, 8 * 64)]
lo, hi = window(1, 3, ks)
assert lo == 3 and hi == F(13, 4) - F(1, 64)
assert all((count(1, 3, k) == 2) == (3 <= k < F(13, 4)) for k in ks)
assert all(count(1, 3, k) == 1 for k in ks if k < 3) and count(1, 3, F(13, 4)) == 1
assert all(count(1, 3, k) == 0 for k in ks if k > F(13, 4))
for k in (1, 2, 2.5, 3, 3.125, 3.1875, 3.25, 3.5):
    assert count_scan(1, 3, k) == count(1, 3, F(k)), k
ans = F(13, 4) - 3
choices = [F(1, 8), F(1, 4), F(1, 2), F(3, 4), F(13, 4)]
assert choices.index(ans) == 1

# graph points
for x, y in ((-3, 0), (-2, 1), (1, 2)):
    assert math.sqrt(x + 3) == y
assert -3 + 3 == 0 and -2 + 3 == 1  # both hits at k = 3
# discriminant (2k-1)^2 - 4(k^2-3) = 13 - 4k; touch at x = -11/4, height 1/2
for k in ks:
    assert (2 * k - 1) ** 2 - 4 * (k * k - 3) == 13 - 4 * k
k = F(13, 4)
x = -(2 * k - 1) / 2
assert x == F(-11, 4) and x + k == F(1, 2) and (x + k) ** 2 == x + 3
assert 2 * k - 1 == F(11, 2) and k * k - 3 == F(121, 16)
# hill k = 3 + t(1-t)
hill = lambda t: 3 + t - t * t
assert hill(F(0)) == hill(F(1)) == 3 and hill(F(1, 2)) == k
assert max(hill(F(i, 100)) for i in range(300)) == k
# traps
assert (3 + k) / 2 - 3 == choices[0]                      # A: only to the middle (25/8)
assert x + k == choices[2]                                # C: height / t of the touch
assert 3 + F(1, 2) + F(1, 4) - 3 == choices[3]            # D: sign slip, 15/4
assert k == choices[4]                                    # E: q
for r in (-2, 1):                                         # k = 1: squared equation, one fake
    assert r + 3 == (r + 1) ** 2 and r * r + r - 2 == 0
assert math.sqrt(-2 + 3) == 1 and -2 + 1 == -1 and count(1, 3, 1) == 1
# variant 4 sqrt(x+2) = x + k
assert window(4, 2, [F(i, 16) for i in range(-80, 200)]) == (2, 6 - F(1, 16))
for kk in (0, 2, 4, 5.5, 6, 6.5):
    assert count_scan(4, 2, kk) == count(4, 2, F(kk)), kk
assert all(4 * math.sqrt(x + 2) == x + 2 for x in (-2, 14)) and 4 * math.sqrt(2 + 2) == 2 + 6
hv = lambda t: 2 + t * (4 - t)
assert hv(0) == hv(4) == 2 and hv(2) == 6 and 6 - 2 == 4
# hit table used by the figure
for kf, want in ((2.0, [-0.382]), (2.5, [-1.134]), (3.0, [-3, -2]), (3.125, [-2.979, -2.271]), (3.1875, [-2.9375, -2.4375])):
    d = math.sqrt(1 - 4 * (kf - 3))
    got = [t * t - 3 for t in ((1 - d) / 2, (1 + d) / 2) if t >= 0]
    assert len(got) == len(want) and all(abs(a - b) < 1e-3 for a, b in zip(got, want)), (kf, got)
# script limits
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60
assert max(map(len, lines)) <= 112, max(lines, key=len)
print("all checks pass; q - p =", ans, "| variant 4 |", len(lines), "lines, longest", max(map(len, lines)))
