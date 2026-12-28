"""Brute force: whole-number triangles from a 100 cm wire, and every number the video says."""
import json
from collections import Counter
from math import isclose, sqrt
from pathlib import Path


def triangles(p, flat=False):
    """All a <= b <= c with a + b + c = p that close up (flat=True also lets a + b = c in)."""
    return [(a, b, p - a - b) for a in range(1, p) for b in range(a, p)
            if b <= p - a - b and (a + b > p - a - b or flat and a + b == p - a - b)]


def rows(p, flat=False):
    return dict(sorted(Counter(c for *_, c in triangles(p, flat)).items(), reverse=True))


# ---- Question
CHOICES = [192, 204, 208, 216, 225]
T = triangles(100)
R = rows(100)
assert len(T) == 208 and CHOICES.index(208) == 2
assert (30, 30, 40) in T

# Rule and floor: longest side 34..49, sixteen rows.
assert 3 * 33 == 99 < 100 and list(R) == list(range(49, 33, -1)) and len(R) == 16
assert all(a + b > c for c in range(34, 50) for a, b in [(100 - c - 1, 1)])   # under 50 always fits

# Rows: smallest side from start to stop, rest = 100 - c.
def ends(p, c):
    s = [a for a, _, k in triangles(p) if k == c]
    assert s == list(range(s[0], s[-1] + 1))
    return s[0], s[-1], len(s), p - c
assert ends(100, 49) == (2, 25, 24, 51) and (2, 49, 49) in T and (25, 26, 49) in T
assert ends(100, 48) == (4, 26, 23, 52)
assert ends(100, 47) == (6, 26, 21, 53)
assert [t for t in T if t[2] == 34] == [(32, 34, 34), (33, 33, 34)]
for c in R:
    lo, hi, n, rest = ends(100, c)
    assert lo == 100 - 2 * c and hi == rest // 2 and n == hi - lo + 1
v = list(R.values())
assert v == [24, 23, 21, 20, 18, 17, 15, 14, 12, 11, 9, 8, 6, 5, 3, 2]
assert [x - y for x, y in zip(v, v[1:])] == [1, 2] * 7 + [1]
assert all(x + y == 26 for x, y in zip(v[:8], v[::-1])) and 8 * 26 == 208

# ---- Solution 2: gaps from 50
assert 3 * 50 - 100 == 50
G = [(x, y, 50 - x - y) for x in range(1, 49) for y in range(1, 50 - x)]   # ordered gaps, each >= 1
assert len(G) == 49 * 48 // 2 == 1176
assert {tuple(sorted(50 - g for g in t)) for t in G} == set(T)
size = Counter(len(set(t)) for t in {tuple(sorted(t)) for t in G})
assert size == {2: 24, 3: 184}                                             # no three equal gaps
assert [x for x in range(1, 50) if 50 - 2 * x >= 1] == list(range(1, 25)) and 50 % 3
assert 24 * 3 == 72 and 1176 - 72 == 1104 and 1104 // 6 == 184 and 1104 % 6 == 0 and 184 + 24 == 208

# ---- Traps
assert sum(n - 1 for n in v) == 192                                        # A: one end of every row missed
odd = [c for c in R if (100 - c) % 2]
assert len(odd) == 8 and 208 + len(odd) == 216                             # D: the swapped middle pair too
assert sum(-(-(100 - c) // 2) - (100 - 2 * c) + 1 for c in R) == 216
assert 33 not in R and len(range(33, 50)) == 17 and 17 * (24 + 0) / 2 == 204          # B
assert rows(100, flat=True)[50] == 25 and len(range(33, 51)) == 18 and 18 * (25 + 0) / 2 == 225   # E

# ---- Variant: 60 cm
V = rows(60)
assert list(V) == list(range(29, 19, -1)) and len(V) == 10
assert ends(60, 29) == (2, 15, 14, 31)
assert list(V.values()) == [14, 13, 11, 10, 8, 7, 5, 4, 2, 1]
assert [t for t in triangles(60) if t[2] == 20] == [(20, 20, 20)]
assert all(x + y == 15 for x, y in zip(list(V.values())[:5], list(V.values())[::-1]))
assert 5 * 15 == len(triangles(60)) == 75 and 75 not in CHOICES

# ---- Figure coordinates in brief.md: (left side, right side, base) -> apex (x from left end, height), in cm
for (l, r, c), (x, h) in {(30, 30, 40): (20, 22.36), (20, 38, 42): (8.57, 18.07),
                          (25, 30, 45): (19.44, 15.71), (25, 26, 49): (23.98, 7.07),
                          (20, 20, 20): (10, 17.32)}.items():
    assert isclose(hyp := sqrt(x * x + h * h), l, abs_tol=.02) and isclose(sqrt((c - x) ** 2 + h * h), r, abs_tol=.02), hyp
    assert l + r + c in (100, 60)

# ---- Script limits
scenes = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())['scenes']
lines = [l for s in scenes for l in s['lines']]
assert len(lines) <= 58
assert [l for l in lines if 'Vantee' in l] == ["Hi, I'm Vantee."]
long = [(len(l), l) for l in lines if len(l) > 98]
assert not long, long
print('ok', len(lines), 'lines, answer', len(T), 'variant', len(triangles(60)))
