"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from math import gcd, isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent


def points(r):
    """All integer (x, y) with x² + y² = r²."""
    out = set()
    for x in range(-r, r + 1):
        y = isqrt(r * r - x * x)
        if y * y == r * r - x * x:
            out |= {(x, y), (x, -y)}
    return out


# the answer, brute force
big = points(2025)
assert len(big) == 20 and 2025 == 3**4 * 5**2
choices = [12, 16, 20, 24, 36]
assert choices.index(len(big)) == 2

# Solution 1: squares mod 3, the shrinking chain, same count at every radius
assert all((n * n) % 3 == (0 if n % 3 == 0 else 1) for n in range(-300, 300))
assert 16 == 15 + 1 and 25 == 24 + 1 and 4**2 == 16
assert [(a + b) % 3 == 0 for a in (0, 1) for b in (0, 1)] == [True, False, False, False]
chain = [2025, 675, 225, 75, 25]
assert all(a == 3 * b for a, b in zip(chain, chain[1:])) and 25 % 3 and 2025 == 81 * 25
for a, b in zip(chain, chain[1:]):
    assert points(a) == {(3 * x, 3 * y) for x, y in points(b)}

# the list on radius 25: u = smaller size, 0..17
assert 2 * 18**2 == 648 > 625 >= 2 * 17**2
left = [625 - u * u for u in range(18)]
assert left == [625, 624, 621, 616, 609, 600, 589, 576, 561, 544, 525, 504, 481, 456, 429, 400, 369, 336]
assert [(u, isqrt(v)) for u, v in enumerate(left) if isqrt(v) ** 2 == v] == [(0, 25), (7, 24), (15, 20)]


def family(u, v):
    return {(s * a, t * b) for a, b in ((u, v), (v, u)) for s in (1, -1) for t in (1, -1)}


assert [len(family(*p)) for p in ((0, 25), (7, 24), (15, 20))] == [4, 8, 8]
assert family(0, 25) | family(7, 24) | family(15, 20) == points(25)

# Solution 2: long sides after dividing by the gcd
assert {2025 // gcd(x, y) for x, y in big} == {1, 5, 25}
assert [d for d in range(1, 2026) if 2025 % d == 0 and d % 3] == [1, 5, 25]
prim = lambda c: [(a, b) for a in range(1, c) for b in range(a, c) if a * a + b * b == c * c and gcd(a, b) == 1]
assert prim(5) == [(3, 4)] and prim(25) == [(7, 24)] and gcd(15, 20) == 5
assert (2025 // 5, 2025 // 25) == (405, 81)
assert (3 * 405, 4 * 405) == (1215, 1620) and (7 * 81, 24 * 81) == (567, 1944)
assert family(0, 2025) | family(1215, 1620) | family(567, 1944) == big

# traps
assert 8 + 8 == 16 and 3 * 8 == 24
fives = 0
n = 2025**2
while n % 5 == 0:
    n, fives = n // 5, fives + 1
assert fives == 4 and 4 * (fives + 1) == 20 and 4 * (2 + 1) == 12
for r in (5, 25, 125, 15, 75, 2025, 45, 1125):  # shortcut 4 * (fives + 1) when only 3s and 5s occur
    e, m = 0, r * r
    while m % 5 == 0:
        m, e = m // 5, e + 1
    assert len(points(r)) == 4 * (e + 1)
assert 4 + 4 * 8 == 36
assert (9 * 135, 12 * 135, 15 * 135) == (27 * 45, 36 * 45, 45 * 45) == (1215, 1620, 2025)

# variant
assert 117 == 9 * 13 == 3 * 39 and 39 == 3 * 13 and len(points(117)) == 12
assert 2 * 10**2 == 200 > 169
vl = [169 - u * u for u in range(10)]
assert vl == [169, 168, 165, 160, 153, 144, 133, 120, 105, 88]
assert [(u, isqrt(v)) for u, v in enumerate(vl) if isqrt(v) ** 2 == v] == [(0, 13), (5, 12)]
assert family(0, 117) | family(45, 108) == points(117)

# script and packaging limits
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and "Hi, I'm Vantee." in lines
assert [l for l in lines if "Vantee" in l] == ["Hi, I'm Vantee."]
assert set(nar.get("captions", {})) <= set(lines)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == nar["title"] and len(meta["title"]) <= 60
print("all checks pass:", len(big), "points; variant", len(points(117)), "; lines", len(lines))
