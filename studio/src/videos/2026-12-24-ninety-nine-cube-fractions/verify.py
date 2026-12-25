"""Checks for 2026-12-24-ninety-nine-cube-fractions: product of (k^3-1)/(k^3+1), k = 2..100."""
import json
from fractions import Fraction as F
from math import gcd, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent


def term(k): return F(k**3 - 1, k**3 + 1)
def P(a, b): return prod((term(k) for k in range(a, b + 1)), start=F(1))


# brute force vs the choices
choices = [F(2, 3), F(3367, 5050), F(3371, 5050), F(3373, 5050), F(3377, 5050)]
ans = P(2, 100)
assert choices.index(ans) == 1 and choices.count(ans) == 1
assert gcd(3367, 5050) == 1 and ans > F(1, 2) and len(range(2, 101)) == 99
assert all(0 < term(k) < 1 for k in range(2, 101))
assert round(float(ans), 4) == 0.6667 and ans > F(2, 3)

# solution 1: factoring, next bottom = this top, two chains
for k in range(2, 101):
    assert k**3 - 1 == (k - 1) * (k * k + k + 1) and k**3 + 1 == (k + 1) * (k * k - k + 1)
    assert (k + 1) ** 2 - (k + 1) + 1 == k * k + k + 1
assert (4**3 - 1, 4**3 + 1) == (63, 65) == (3 * 21, 5 * 13)
assert [(k * k + k + 1, k * k - k + 1) for k in (2, 3, 4, 5)] == [(7, 3), (13, 7), (21, 13), (31, 21)]
c1 = prod((F(k - 1, k + 1) for k in range(2, 101)), start=F(1))
c2 = prod((F(k * k + k + 1, k * k - k + 1) for k in range(2, 101)), start=F(1))
assert c1 == F(2, 100 * 101) == F(1, 5050) and c2 == F(10101, 3) == 3367 and c1 * c2 == ans

# solution 2: small cases and the pattern (checked for every n, proved by the chains)
assert [P(2, n) for n in (2, 3, 4, 5)] == [F(7, 9), F(13, 18), F(7, 10), F(31, 45)]
assert [P(2, n) / F(2, 3) for n in (2, 3, 4, 5)] == [F(7, 6), F(13, 12), F(21, 20), F(31, 30)]
for n in range(2, 101):
    assert P(2, n) == F(2, 3) * F(n * (n + 1) + 1, n * (n + 1)) > F(2, 3)
    assert n == 2 or P(2, n) < P(2, n - 1)
assert F(2, 3) * F(10101, 10100) == F(3367, 5050)

# traps
assert [c * 5050 * 3 for c in choices[1:]] == [10101, 10113, 10119, 10131]

# variant k = 3..9
assert P(3, 9) == F(13, 15)
assert prod((F(k - 1, k + 1) for k in range(3, 10)), start=F(1)) == F(2 * 3, 9 * 10) == F(1, 15)
assert (3 * 3 - 3 + 1, 9 * 9 + 9 + 1) == (7, 91) and 91 // 7 == 13

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok: answer B =", ans, "| variant =", P(3, 9), "| lines:", len(lines))
