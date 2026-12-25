"""Checks every number in the video. Run from anywhere: python3 verify.py"""
import json
from math import gcd, isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
sq = lambda n: isqrt(n) ** 2 == n


def triangles(limit):  # brute force, hypotenuse < limit
    return [(a, a + 1, isqrt(a * a + (a + 1) ** 2)) for a in range(1, limit)
            if a * a + (a + 1) ** 2 < limit**2 and sq(a * a + (a + 1) ** 2)]


T = triangles(1000)
assert T == [(3, 4, 5), (20, 21, 29), (119, 120, 169), (696, 697, 985)]
assert triangles(6000)[4][2] == 5741  # next one, past the limit

# Bank question
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c1-817" and "prompt" in x:
                return x
            x = list(x.values())
        return next((r for v in x if (r := find(v))), None) if isinstance(x, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(4\)" == rf"\({len(T)}\)"

# Solution 1: overlap k = a+b-c, empty corners p x (p+1), hypotenuse = p + k + (p+1)
for a, b, c in triangles(10**5):
    p, k = c - b, a + b - c
    assert c - a == p + 1 and k * k == 2 * p * (p + 1) and k % 2 == 0
    assert p * (p + 1) == 2 * (k // 2) ** 2 and k > p and c == 2 * p + 1 + k > 3 * p
    assert a == p + k and b == a + 1 and gcd(p, p + 1) == 1
    odd, even = (p, p + 1) if p % 2 else (p + 1, p)
    assert sq(odd) and sq(even // 2)

# p(p+1) = 2 m^2 exactly when the neighbors are x^2 and 2y^2
is_pair = lambda p: any(sq(u) and v % 2 == 0 and sq(v // 2) for u, v in ((p, p + 1), (p + 1, p)))
for p in range(1, 20000):
    assert (p * (p + 1) % 2 == 0 and sq(p * (p + 1) // 2)) == is_pair(p)

# The hunt: p <= 333, so the doubled square (p or p+1) is <= 334
doubled = [2 * y * y for y in range(1, 20) if 2 * y * y <= 334]
assert doubled == [2, 8, 18, 32, 50, 72, 98, 128, 162, 200, 242, 288] and 2 * 13**2 == 338
assert 338 - 1 > 333
hits = [(d, s) for d in doubled for s in (d - 1, d + 1) if sq(s)]
assert hits == [(2, 1), (8, 9), (50, 49), (288, 289)]
near = {d: min((r * r for r in range(1, 20)), key=lambda s: abs(s - d)) for d in doubled}
assert near == {2: 1, 8: 9, 18: 16, 32: 36, 50: 49, 72: 81 if abs(81 - 72) < abs(64 - 72) else 64,
                98: 100, 128: 121, 162: 169, 200: 196, 242: 256 if 256 - 242 < 242 - 225 else 225, 288: 289}
built = []
for d, s in hits:
    p = min(d, s)
    k = isqrt(2 * p * (p + 1))
    assert k * k == 2 * p * (p + 1)
    built.append((p + k, p + k + 1, 2 * p + 1 + k))
assert built == T
assert [isqrt(2 * p * (p + 1)) for p in (1, 8, 49, 288)] == [2, 12, 70, 408]

# Solution 2: (x, y) -> (x + 2y, x + y)
lad = [(1, 1)]
while len(lad) < 6:
    x, y = lad[-1]
    lad.append((x + 2 * y, x + y))
assert lad == [(1, 1), (3, 2), (7, 5), (17, 12), (41, 29), (99, 70)]
for x in range(-20, 21):
    for y in range(-20, 21):
        assert (x + 2 * y) ** 2 - 2 * (x + y) ** 2 == -(x * x - 2 * y * y)
hyp = lambda x, y: x * x + 2 * y * y + 2 * x * y
assert [hyp(*r) for r in lad[:5]] == [5, 29, 169, 985, 5741]
# nothing off the ladder; stepping back (2y - x, x - y) stays positive and gets smaller for y >= 2
allhits = [(isqrt(s), y) for y in range(1, 3000) for s in (2 * y * y - 1, 2 * y * y + 1) if s > 0 and sq(s)]
assert allhits[:6] == lad
for x, y in allhits:
    assert y == 1 or (0 < x - y < y and 2 * y - x > 0)

# Traps
assert 0 + 1 == 1 and 0**2 + 1**2 == 1**2  # (0, 1, 1): the flat one, choice D = 5; plus 5741, choice E = 6

# Variant: 1 + 2 + ... + p is a perfect square, p < 2000
V = [p for p in range(1, 2000) if sq(p * (p + 1) // 2)]
assert V == [1, 8, 49, 288, 1681] and 41**2 == 1681 and 2 * 29**2 == 1682
assert [isqrt(p * (p + 1) // 2) for p in V] == [1, 6, 35, 204, 1189]
assert next(p for p in range(2000, 20000) if sq(p * (p + 1) // 2)) == 9800 and 99**2 == 9801 and 2 * 70**2 == 9800

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60
for l in lines:
    assert len(l) <= 125, (len(l), l)
print("ok:", len(T), "triangles; variant", len(V), ";", len(lines), "lines,", sum(len(l.split()) for l in lines), "words")
