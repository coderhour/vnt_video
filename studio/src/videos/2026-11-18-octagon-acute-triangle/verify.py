"""Verify 2026-11-18-octagon-acute-triangle (amc_practice_amc8_mock_test_template:c2-405).

Three different vertices of a regular octagon are chosen at random.
P(all three angles < 90 degrees)?  Choices 1/14, 1/7, 3/14, 2/7, 3/7; correct_index 1 (= 1/7).
"""
from fractions import Fraction as F
from itertools import combinations
from math import cos, sin, pi, acos, degrees, comb, isclose

def pts(n):
    return [(sin(2 * pi * k / n), cos(2 * pi * k / n)) for k in range(n)]  # corner 0 at top, clockwise

def angles(p, tri):
    out = []
    for i in range(3):
        a, b, c = p[tri[i]], p[tri[(i + 1) % 3]], p[tri[(i + 2) % 3]]
        u = (b[0] - a[0], b[1] - a[1]); v = (c[0] - a[0], c[1] - a[1])
        d = (u[0] * v[0] + u[1] * v[1]) / ((u[0]**2 + u[1]**2) ** .5 * (v[0]**2 + v[1]**2) ** .5)
        out.append(degrees(acos(max(-1, min(1, d)))))
    return out

def gaps(tri, n):
    a, b, c = sorted(tri)
    return (b - a, c - b, n - c + a)

def classify(n):
    p = pts(n); res = {"acute": [], "right": [], "obtuse": []}
    for t in combinations(range(n), 3):
        m = max(angles(p, t))
        k = "right" if isclose(m, 90, abs_tol=1e-9) else ("acute" if m < 90 else "obtuse")
        res[k].append(t)
    return res

# ---- main question (brute force with real coordinates) ----
n = 8
r = classify(n)
total = comb(8, 3)
assert total == 56 == 8 * 7 * 6 // 6 and 8 * 7 * 6 == 336
acute = r["acute"]
assert len(acute) == 8, len(acute)
ans = F(len(acute), total)
choices = [F(1, 14), F(1, 7), F(3, 14), F(2, 7), F(3, 7)]
assert choices.index(ans) == 1, ans  # correct_index 1
print("answer", ans, "choice B")

# Solution 1: angle at a corner = 22.5 * (gap across from it)
p = pts(8)
for t in combinations(range(8), 3):
    g = gaps(t, 8)              # gap a->b, b->c, c->a ; angle at c faces gap a->b, etc.
    a, b, c = sorted(t)
    ang = dict(zip((a, b, c), angles(p, (a, b, c))))
    assert isclose(ang[c], 22.5 * g[0]) and isclose(ang[a], 22.5 * g[1]) and isclose(ang[b], 22.5 * g[2])
assert 360 / 8 == 45 and 45 / 2 == 22.5
assert 6 * 22.5 == 135 == (8 - 2) * 180 / 8          # octagon corner faces 6 steps -> 135
assert isclose(max(angles(p, (0, 1, 4))), 90)  # example gaps 1,3,4
assert gaps((0, 1, 4), 8) == (1, 3, 4) and 4 * 22.5 == 90 and 1 * 22.5 == 22.5 and 3 * 22.5 == 67.5
# every gap <= 3 and sum 8 -> exactly one gap is 2 (all cases)
pat = {tuple(sorted(g)) for g in [(x, y, 8 - x - y) for x in range(1, 7) for y in range(1, 7)] if 1 <= g[2] and max(g) <= 3}
assert pat == {(2, 3, 3)}, pat
assert 3 + 3 + 3 == 9
assert all(sorted(gaps(t, 8)) == [2, 3, 3] for t in acute)
assert 2 * 22.5 == 45 and 45 + 67.5 + 67.5 == 180
# 8 places for the short side (one per skipped corner); third corner straight across
short = set()
for s in range(8):
    short.add(tuple(sorted(((s - 1) % 8, (s + 1) % 8, (s + 4) % 8))))  # short side skips corner s; third corner across
assert short == set(acute), (short, acute)
assert F(8, 56) == F(1, 7)

# Solution 2: fix corner 0 (top)
with0 = [t for t in combinations(range(8), 3) if 0 in t]
assert len(with0) == 21 == 7 * 6 // 2
acute0 = sorted(t for t in acute if 0 in t)
assert acute0 == [(0, 2, 5), (0, 3, 5), (0, 3, 6)], acute0
# tip between the two long gaps: (0,3,5); ends of the short side: (0,2,5) [short 0-2] and (0,3,6) [short 6-0]
assert gaps((0, 3, 5), 8) == (3, 2, 3) and gaps((0, 2, 5), 8) == (2, 3, 3) and gaps((0, 3, 6), 8) == (3, 3, 2)
assert F(3, 21) == F(1, 7)

# Complement check (not narrated): right 24 (4 diameters x 6), obtuse 24
assert len(r["right"]) == 24 == 4 * 6 and len(r["obtuse"]) == 24 == 8 * 3 and 56 - 24 - 24 == 8

# question-scene / thumb example is NOT acute
assert (0, 1, 3) in r["obtuse"] and gaps((0, 1, 3), 8) == (1, 2, 5)

# ---- traps ----
# E 3/7: 3 per corner x 8 corners = 24, not divided by 3
assert 3 * 8 == 24 and F(24, 56) == F(3, 7) == choices[4] and 24 // 3 == 8
# C 3/14: 24 divided by 2 (handshake habit) = 12
assert 24 // 2 == 12 and F(12, 56) == F(3, 14) == choices[2]
# D 2/7: each acute triangle counted twice = 16; or letting in gaps 2,2,4 (right triangles) = 8 + 8
assert 8 * 2 == 16 and F(16, 56) == F(2, 7) == choices[3]
g224 = [t for t in combinations(range(8), 3) if sorted(gaps(t, 8)) == [2, 2, 4]]
assert len(g224) == 8 and all(t in r["right"] for t in g224) and 8 + 8 == 16
assert all(min(gaps(t, 8)) >= 2 for t in acute + g224) and len([t for t in combinations(range(8), 3) if min(gaps(t, 8)) >= 2]) == 16
# A 1/14: divided 336 by 3 instead of 6 -> 112 "triangles"
assert 336 // 3 == 112 and F(8, 112) == F(1, 14) == choices[0]

# ---- variant: regular decagon ----
rv = classify(10)
assert comb(10, 3) == 120 == 10 * 9 * 8 // 6 and 10 * 9 * 8 == 720
av = rv["acute"]
assert len(av) == 20
patv = {tuple(sorted((x, y, 10 - x - y))) for x in range(1, 9) for y in range(1, 9) if 1 <= 10 - x - y and max(x, y, 10 - x - y) <= 4}
assert patv == {(2, 4, 4), (3, 3, 4)}, patv
assert len([t for t in av if sorted(gaps(t, 10)) == [2, 4, 4]]) == 10
assert len([t for t in av if sorted(gaps(t, 10)) == [3, 3, 4]]) == 10
assert all(max(gaps(t, 10)) <= 4 for t in av)
assert 10 / 2 == 5 and F(20, 120) == F(1, 6)
print("variant (decagon)", F(len(av), comb(10, 3)))

# recap rule: acute <=> every gap < n/2, for several n
for m in range(3, 15):
    rm = classify(m)
    for t in combinations(range(m), 3):
        assert (t in rm["acute"]) == (max(gaps(t, m)) * 2 < m)
print("all checks pass")
