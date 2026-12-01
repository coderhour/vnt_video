"""Verify amc_practice_amc10_geometry_template:c2-037 (equiangular hexagon, integer sides, perimeter 24).

Brute force: every ordered list of six positive sides that closes up with 120-degree turns,
grouped under turns and flips (the 12 symmetries of a hexagon).
"""
import math
from collections import Counter
from itertools import product


def closes(s):
    x = y = 0.0
    for k, L in enumerate(s):
        x += L * math.cos(math.radians(60 * k))
        y += L * math.sin(math.radians(60 * k))
    return abs(x) < 1e-9 and abs(y) < 1e-9


def ordered(P):
    # true brute force over all positive 6-tuples summing to P, checked geometrically
    out = []
    for a, b, c, d, e in product(range(1, P), repeat=5):
        f = P - a - b - c - d - e
        if f >= 1 and closes((a, b, c, d, e, f)):
            out.append((a, b, c, d, e, f))
    return out


def images(s, flips=True):
    out = set()
    for k in range(6):
        r = s[k:] + s[:k]
        out.add(r)
        if flips:
            out.add(tuple(reversed(r)))
    return out


def classes(S, flips=True):
    return {min(images(s, flips)) for s in S}


def parts3(n):
    """multisets {p<=q<=r} of positive integers with p+q+r=n"""
    return [(p, q, n - p - q) for p in range(1, n) for q in range(p, n) if n - p - q >= q]


def triangle_method(P):
    """Solution 1: snip a big equilateral triangle T, use the triangle whose snip total s <= P/2."""
    rows = []
    for T in range(1, P):
        s = 3 * T - P
        if s < 3 or s > P // 2:
            continue
        good = [m for m in parts3(s) if m[1] + m[2] <= T - 1]  # every middle piece >= 1
        assert len(good) == len(parts3(s))  # automatic, since s <= T
        rows.append((s, T, len(good)))
    return rows


def gap_method(P):
    """Solution 2: sides 1,3,5 are each k longer than their opposites; 2*(short total) + 3k = P."""
    rows = []
    for k in range(0, P):
        if (P - 3 * k) % 2 or P - 3 * k < 6:
            continue
        rows.append((k, (P - 3 * k) // 2, len(parts3((P - 3 * k) // 2))))
    return rows


S = ordered(24)
assert len(S) == 133                                   # choice E trap: ordered lists
assert len(classes(S)) == 23                           # the answer
assert len(classes(S, flips=False)) == 34              # choice C trap: turns only
copies = Counter(len(images(c)) for c in classes(S))
assert copies == Counter({1: 1, 2: 3, 3: 4, 6: 11, 12: 4})   # copy counts vary 1..12
assert sum(k * v for k, v in copies.items()) == 133
assert round(133 / 3) == 44                            # choice D trap: 133 / 3 ~ 44.3

# Solution 1 table
rows = triangle_method(24)
assert rows == [(3, 9, 1), (6, 10, 3), (9, 11, 7), (12, 12, 12)], rows
assert sum(r[2] for r in rows) == 23
assert 1 + 3 + 7 == 11                                 # choice A trap: forgetting the s=12 row

# Solution 1: the two triangles of a hexagon; corner sums add to 24; tie => opposite sides equal
for s in S:
    T1 = s[5] + s[0] + s[1]; T2 = s[0] + s[1] + s[2]
    assert T1 == s[1] + s[2] + s[3] == s[3] + s[4] + s[5]   # triangle on sides 1,3,5 (corners 2,4,6)
    assert T2 == s[2] + s[3] + s[4] == s[4] + s[5] + s[0]   # triangle on sides 2,4,6 (corners 1,3,5)
    c1 = s[1] + s[3] + s[5]; c2 = s[0] + s[2] + s[4]
    assert c1 + c2 == 24 and 3 * T1 - c1 == 24 and 3 * T2 - c2 == 24
    if c1 == 12:
        assert s[0] == s[3] and s[1] == s[4] and s[2] == s[5]
        assert sorted((s[1], s[3], s[5])) == sorted((s[0], s[2], s[4]))
    # Solution 2: opposite sides differ by the same gap
    assert s[0] - s[3] == s[2] - s[5] == s[4] - s[1]

# all-triangles double count also gives 34
both = sum(len([m for m in parts3(3 * T - 24) if m[1] + m[2] <= T - 1]) for T in range(9, 25) if 3 * T - 24 >= 3)
assert both == 34

# Solution 2 table
g = gap_method(24)
assert g == [(0, 12, 12), (2, 9, 7), (4, 6, 3), (6, 3, 1)], g
assert sum(r[2] for r in g) == 23

# partition listings shown on screen
assert parts3(3) == [(1, 1, 1)]
assert parts3(6) == [(1, 1, 4), (1, 2, 3), (2, 2, 2)]
assert len(parts3(9)) == 7 and len(parts3(12)) == 12 and len(parts3(15)) == 19
assert Counter(p[0] for p in parts3(12)) == Counter({1: 5, 2: 4, 3: 2, 4: 1})
assert Counter(p[0] for p in parts3(9)) == Counter({1: 4, 2: 2, 3: 1})
assert Counter(p[0] for p in parts3(15)) == Counter({1: 7, 2: 5, 3: 4, 4: 2, 5: 1})

# Variant: perimeter 30 -> 42 ; sign-off challenge: perimeter 36 -> 69
for P, ans in [(30, 42), (36, 69), (18, 11)]:
    SP = ordered(P)
    assert len(classes(SP)) == ans
    assert sum(r[2] for r in triangle_method(P)) == ans
    assert sum(r[2] for r in gap_method(P)) == ans
assert triangle_method(30) == [(3, 11, 1), (6, 12, 3), (9, 13, 7), (12, 14, 12), (15, 15, 19)]

# Figure hexagon: sides in order (6,3,4,4,5,2) starting at (2,0), turning 60 degrees left each time
fig = (6, 3, 4, 4, 5, 2)
assert sum(fig) == 24 and closes(fig)
assert fig[0] - fig[3] == fig[2] - fig[5] == fig[4] - fig[1] == 2      # k = 2
assert fig[1] + fig[3] + fig[5] == 9 and fig[5] + fig[0] + fig[1] == 11  # light snip 9, T = 11
assert fig[0] + fig[2] + fig[4] == 15 and fig[0] + fig[1] + fig[2] == 13  # heavy snip 15, T = 13
assert len(images(fig)) == 12   # no symmetry: the figure does not hint at a special case
print("all checks pass: answer 23 (choice B); variant P=30 -> 42; P=36 -> 69")
