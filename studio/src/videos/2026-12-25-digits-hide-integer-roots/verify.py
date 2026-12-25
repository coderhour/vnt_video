"""Checks every number in the script. Run from anywhere: python3 verify.py"""
import json
from collections import Counter
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent


def integer_roots(a, b, c):
    """Exact: both roots of ax^2+bx+c integers (equal allowed)."""
    d = b * b - 4 * a * c
    if d < 0 or isqrt(d) ** 2 != d:
        return None
    s = isqrt(d)
    if (-b - s) % (2 * a) or (-b + s) % (2 * a):
        return None
    return (-b - s) // (2 * a), (-b + s) // (2 * a)


good = [n for n in range(100, 1000) if integer_roots(n // 100, n // 10 % 10, n % 10)]
# second, independent brute force: look for two integer roots directly
brute = [100 * a + 10 * b + c for a in range(1, 10) for b in range(10) for c in range(10)
         if any(b == -a * (r + s) and c == a * r * s for r in range(-10, 11) for s in range(r, 11))]
assert good == brute and len(good) == 51
choices = [19, 32, 44, 51, 90]
assert choices.index(len(good)) == 3  # D, the bank's answer

# Solution 1
zero = [n for n in good if n % 10 == 0]
nonzero = [n for n in good if n % 10]
assert len(zero) == 32 and len(nonzero) == 19
assert Counter(n // 100 for n in zero) == {1: 10, 2: 5, 3: 4, 4: 3, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2}
assert [n for n in nonzero if n < 200] == [121, 132, 143, 144, 154, 156, 165, 168, 169, 176, 187, 198]
assert [n for n in nonzero if 200 < n < 300] == [242, 264, 286, 288]
assert [n for n in nonzero if n > 300] == [363, 396, 484]
pairs = lambda a: [(u, v) for u in range(1, 10) for v in range(u, 10) if a * (u + v) <= 9 and a * u * v <= 9]
assert pairs(1) == [(1, v) for v in range(1, 9)] + [(2, 2), (2, 3), (2, 4), (3, 3)]
assert pairs(2) == [(1, 1), (1, 2), (1, 3), (2, 2)] and pairs(3) == [(1, 1), (1, 2)] and pairs(4) == [(1, 1)]
assert not any(pairs(a) for a in range(5, 10))
assert all(max(r) <= 0 for r in (integer_roots(n // 100, n // 10 % 10, n % 10) for n in good))

# Solution 2: no-carry products a(10+u)(10+v)
starters = [n for n in good if n < 200]
assert len(starters) == 22
assert sorted(starters) == sorted([10 * k for k in range(10, 20)] + [11 * k for k in range(11, 19)] + [144, 156, 168, 169])
fits = lambda a, top=9: [s for s in starters if all(int(d) * a <= top for d in str(s))]
assert [len(fits(a)) for a in range(1, 10)] == [22, 9, 6, 4, 2, 2, 2, 2, 2]
assert fits(2) == [100, 110, 120, 121, 130, 132, 140, 143, 144]
assert fits(3) == [100, 110, 120, 121, 130, 132] and fits(4) == [100, 110, 120, 121] and fits(5) == [100, 110]
assert sorted(a * s for a in range(1, 10) for s in fits(a)) == good
assert 22 + 9 + 6 + 4 + 5 * 2 == 51
assert 12 * 13 == 156 and integer_roots(1, 5, 6) == (-3, -2)
assert 12 * 15 == 180 == 10 * 18 and integer_roots(1, 8, 0) == (-8, 0)  # 12 x 15 carries: 180 has other roots

# Traps
assert 32 + 12 == 44 and len(range(100, 1000, 10)) == 90 and 230 not in good and 2 * 9 - 3 * 6 == 0

# Variant: every digit at most 6
var = [n for n in good if max(map(int, str(n))) <= 6]
assert Counter(n // 100 for n in var) == {1: 14, 2: 6, 3: 4, 4: 2, 5: 2, 6: 2}
assert [len(fits(a, 6)) for a in range(1, 7)] == [14, 6, 4, 2, 2, 2] and len(var) == 30
assert fits(1, 6) == [100, 110, 120, 121, 130, 132, 140, 143, 144, 150, 154, 156, 160, 165]

# Script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["mp4"] == "pending"
print("ok:", len(good), "variant", len(var), "lines", len(lines))
