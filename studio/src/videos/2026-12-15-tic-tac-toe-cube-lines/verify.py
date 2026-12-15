"""Checks for 2026-12-15-tic-tac-toe-cube-lines (amc_practice_amc10_geometry_template:c2-033).

64 points (x, y, z), each coordinate 0..3. How many lines pass through at least three of them?
Choices 72, 76, 140, 148, 296; bank correct_index = 3 (148).
Run: python3 verify.py
"""
from collections import Counter
from itertools import combinations, product
from math import gcd


def canon(d):
    g = gcd(gcd(abs(d[0]), abs(d[1])), abs(d[2]))
    d = tuple(x // g for x in d)
    for x in d:
        if x:
            return d if x > 0 else tuple(-y for y in d)
    return d


def all_lines(n):
    """Every line through >= 2 points of {0..n-1}^3, as frozensets of grid points, with its primitive hop."""
    pts = list(product(range(n), repeat=3))
    S = set(pts)
    lines = {}
    for a, b in combinations(pts, 2):
        d = canon(tuple(b[i] - a[i] for i in range(3)))
        # walk back to the first grid point, then forward
        p = a
        while tuple(p[i] - d[i] for i in range(3)) in S:
            p = tuple(p[i] - d[i] for i in range(3))
        line = []
        while p in S:
            line.append(p)
            p = tuple(p[i] + d[i] for i in range(3))
        lines[frozenset(line)] = d
    return lines


# ---- brute force: the answer -------------------------------------------------
L = all_lines(4)
big = {l: d for l, d in L.items() if len(l) >= 3}
cnt = Counter(len(l) for l in big)
assert cnt == {4: 76, 3: 72}, cnt
assert len(big) == 148
choices = [72, 76, 140, 148, 296]
assert choices.index(len(big)) == 3  # bank correct_index = 3 -> D

# hook: four-dot lines (76) beat exactly-three lines (72)
assert cnt[4] > cnt[3]

# ---- hop claim: every line with >= 3 dots has a hop with entries 0 / +-1 -------
for l, d in big.items():
    assert all(abs(x) <= 1 for x in d), d

# ---- Solution 1: by direction type ------------------------------------------
def kind(d):
    return sum(1 for x in d if x)  # 1 straight, 2 flat diagonal, 3 space diagonal

by = Counter((kind(d), len(l)) for l, d in big.items())
assert by == {(1, 4): 48, (2, 4): 24, (2, 3): 48, (3, 4): 4, (3, 3): 24}, by
straight = by[(1, 4)]
flat = by[(2, 4)] + by[(2, 3)]
space = by[(3, 4)] + by[(3, 3)]
assert (straight, flat, space) == (48, 72, 28)
assert 3 * 16 == 48            # 3 directions x 16 spots on a face
assert 12 * (2 * 3) == 72      # 12 layers x (2 directions x (1 long + 2 short))
assert 4 * (1 + 6) == 28       # 4 directions x (1 long + 6 neighbours)
assert straight + flat + space == 148
# four-dot lines: 48 + 24 + 4; exactly-three: 48 + 24
assert 48 + 24 + 4 == 76 and 48 + 24 == 72

# one 4x4 layer, direction (1,1): diagonal lengths 1,2,3,4,3,2,1 -> one of 4, two of 3
layer = Counter()
for c in range(-3, 4):  # y - x = c
    k = sum(1 for x in range(4) if 0 <= x + c <= 3)
    layer[k] += 1
assert layer[4] == 1 and layer[3] == 2

# space diagonal (1,1,1): its 3-dot lines are exactly the main diagonal shifted by +-1 along x, y or z
main = {(t, t, t) for t in range(4)}
shifts = [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]
shifted = set()
for s in shifts:
    seg = frozenset(p for p in ((t + s[0], t + s[1], t + s[2]) for t in range(-1, 5))
                    if all(0 <= c <= 3 for c in p))
    assert len(seg) == 3
    shifted.add(seg)
three_111 = {l for l, d in big.items() if d == (1, 1, 1) and len(l) == 3}
assert shifted == three_111 and len(three_111) == 6
# shifting by two steps leaves only 2 dots
seg2 = [p for p in ((t + 2, t, t) for t in range(-1, 5)) if all(0 <= c <= 3 for c in p)]
assert len(seg2) == 2

# ---- Solution 2: bigger cube (four-dot lines) + middles (all lines) ----------
# wrap in one layer: coordinates -1..4 (6x6x6). Each new dot ends exactly one four-dot line.
shell = [p for p in product(range(-1, 5), repeat=3) if not all(0 <= c <= 3 for c in p)]
assert len(shell) == 6 ** 3 - 4 ** 3 == 216 - 64 == 152
full = [l for l in big if len(l) == 4]
ends = Counter()
for l in full:
    d = big[l]
    lo = min(l)  # with canonical d, endpoints are lo - d and max + d (lines are sorted along d)
    pts = sorted(l, key=lambda p: sum(p[i] * d[i] for i in range(3)))
    a = tuple(pts[0][i] - d[i] for i in range(3))
    b = tuple(pts[-1][i] + d[i] for i in range(3))
    ends[a] += 1
    ends[b] += 1
assert set(ends) == set(shell) and all(v == 1 for v in ends.values())
assert 152 // 2 == 76
# the rule: coordinate -1 steps up, 4 steps down, 0..3 stays put
for q in shell:
    d = tuple(1 if c == -1 else -1 if c == 4 else 0 for c in q)
    line = [tuple(q[i] + k * d[i] for i in range(3)) for k in range(1, 5)]
    assert all(all(0 <= c <= 3 for c in p) for p in line)
    assert frozenset(line) in big

# middles: triples of dots one hop apart, counted by their middle dot
def middles(d):
    return sum(1 for m in product(range(4), repeat=3)
               if all(0 <= m[i] + s * d[i] <= 3 for i in range(3) for s in (1, -1)))

dirs = sorted({canon(d) for d in product((-1, 0, 1), repeat=3) if any(d)})
assert len(dirs) == 13
mid = Counter()
for d in dirs:
    mid[kind(d)] += middles(d)
assert {k: sum(1 for d in dirs if kind(d) == k) for k in (1, 2, 3)} == {1: 3, 2: 6, 3: 4}
assert all(middles(d) == {1: 32, 2: 16, 3: 8}[kind(d)] for d in dirs)
assert dict(mid) == {1: 96, 2: 96, 3: 32}
T = sum(mid.values())
assert T == 224
# a four-dot line holds 2 triples, a three-dot line 1
assert T == 2 * cnt[4] + 1 * cnt[3]
assert T - 76 == 148

# ---- traps --------------------------------------------------------------------
assert cnt[3] == 72                         # A: only exactly-three lines
assert cnt[4] == 76                         # B: only four-dot lines (4x4x4 tic-tac-toe winning lines)
assert 48 + 72 + 4 * (1 + 4) == 140         # C: four neighbours per space diagonal (x and y only), not six
assert 148 - 140 == 8 == 4 * 2
assert 2 * 148 == 296                       # E: each line counted once from each end

# ---- variant: 3x3x3 (27 dots), lines through three dots -> 49 ---------------
L3 = all_lines(3)
v = {l: d for l, d in L3.items() if len(l) >= 3}
assert len(v) == 49 and all(len(l) == 3 for l in v)
assert (5 ** 3 - 3 ** 3) == 125 - 27 == 98 and 98 // 2 == 49
vb = Counter(kind(d) for d in v.values())
assert dict(vb) == {1: 27, 2: 18, 3: 4}
assert 3 * 9 == 27 and 9 * 2 == 18

print("all checks pass: 148 lines (76 four-dot + 72 three-dot); variant 49")
