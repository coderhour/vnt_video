"""Checks for amc_practice_amc10_algebra_template:c6-016 (4 values, choice B) and the variant (3)."""
import json
from fractions import Fraction as F
from math import sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def roots(k, m):
    """Real roots of x^2 - kx + mk, smaller first (a double root is listed once)."""
    d = k * k - 4 * m * k
    if d < 0:
        return []
    return sorted({(k - sqrt(d)) / 2, (k + sqrt(d)) / 2})


def good(m, fence):
    # |k| > 1000 can't work: the roots add to k and each is between 0 and fence
    return [k for k in range(-1000, 1001)
            if len(r := roots(k, m)) == 2 and all(1e-9 < x < fence - 1e-9 for x in r)]


assert good(2, 10) == [9, 10, 11, 12]
assert good(3, 12) == [13, 14, 15]
if BANK.exists():
    q = next(q for q in json.loads(BANK.read_text())["questions"] if q["id"] == "c6-016")
    assert q["choices"] == [f"\\({n}\\)" for n in (3, 4, 5, 6, 12)] and q["correct_index"] == 1


def f(x, k, m=2):
    return x * x - k * x + m * k


for k in range(-50, 51):
    assert f(2, k) == 4                                  # the point (2, 4) never moves
    assert f(10, k) == 100 - 8 * k and f(12, k, 3) == 144 - 9 * k
    assert (len(roots(k, 2)) == 2) == (k * (k - 8) > 0)
    if len(r := roots(k, 2)) == 2:
        assert abs((r[0] - 2) * (r[1] - 2) - 4) < 1e-9 and abs(sum(r) - k) < 1e-9
    # conditions of Solution 1 and of the variant are exactly right
    assert (k > 8 and 100 - 8 * k > 0) == (k in good(2, 10))
    assert (k > 12 and 144 - 9 * k > 0) == (k in good(3, 12))

# spoken / shown values
assert roots(8, 2) == [4] and roots(9, 2) == [3, 6]
assert all(roots(k, 2) == [] for k in range(1, 8))       # floats above the axis
assert f(10, 12) == 4 and f(10, 13) == -4
assert [round(x, 2) for x in roots(12, 2)] == [2.54, 9.46]
assert [round(x, 2) for x in roots(13, 2)] == [2.47, 10.53]
assert [round(x, 2) for x in roots(10, 2)] == [2.76, 7.24]
assert [round(x, 2) for x in roots(11, 2)] == [2.63, 8.37]
assert F(25, 2) / 2 < 7
assert roots(12, 3) == [6] and roots(16, 3) == [4, 12]
assert [round(x, 2) for x in roots(15, 3)] == [4.15, 10.85]

# Solution 2: pq = 4, k = 4 + p + q; q from 2 to 8 makes k climb from 8 to 12.5
ks = []
for i in range(601):
    qq = 2 + F(i, 100)
    p = 4 / qq
    assert (p + qq) ** 2 == (qq - p) ** 2 + 16
    ks.append(4 + p + qq)
assert ks == sorted(set(ks)) and ks[0] == 8 and ks[-1] == F(25, 2)

# trap sums
assert len(range(8, 13)) == 5 and len(range(8, 14)) == 6 and len(range(1, 13)) == 12 and len(range(9, 12)) == 3

if (HERE / "narration.json").exists():
    n = json.loads((HERE / "narration.json").read_text())
    lines = [l for s in n["scenes"] for l in s["lines"]]
    assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok")
