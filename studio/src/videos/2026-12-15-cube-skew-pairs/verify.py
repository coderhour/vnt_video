"""Verify 2026-12-15-cube-skew-pairs (amc_practice_amc10_geometry_template:c2-029).

Question: the 28 segments joining the 8 corners of a cube. For how many pairs are the two
LINES through them skew (not parallel, not meeting)? Choices 24, 174, 180, 186, 210; bank answer index 1 (174).
Exact integer arithmetic only (affine maps keep parallel / meet / skew, so integer coordinates are fine).
"""
from itertools import combinations, product
from math import comb


def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def dot(a, b): return sum(x * y for x, y in zip(a, b))


def classify(s, t):
    """share / par / meet (lines cross, no common endpoint) / skew."""
    if set(s) & set(t):
        return "share"
    d1, d2 = sub(s[1], s[0]), sub(t[1], t[0])
    cr = cross(d1, d2)
    if cr == (0, 0, 0):
        return "par"
    return "meet" if dot(sub(t[0], s[0]), cr) == 0 else "skew"


def kind(s):  # cube only: squared length 1/2/3 = edge / face diagonal / space diagonal
    return {1: "E", 2: "F", 3: "D"}[dot(sub(*s), sub(*s))]


def tally(V):
    S = list(combinations(V, 2))
    c = {"share": 0, "par": 0, "meet": 0, "skew": 0}
    for s, t in combinations(S, 2):
        c[classify(s, t)] += 1
    return S, c


def coplanar4(V):
    """All 4-corner groups that lie in one plane."""
    out = []
    for a, b, c, d in combinations(V, 4):
        if dot(sub(d, a), cross(sub(b, a), sub(c, a))) == 0:
            out.append((a, b, c, d))
    return out


# ---------------- main question: brute force ----------------
cube = list(product((0, 1), repeat=3))
S, c = tally(cube)
assert len(S) == 28
kinds = [kind(s) for s in S]
assert (kinds.count("E"), kinds.count("F"), kinds.count("D")) == (12, 12, 4)
assert sum(c.values()) == comb(28, 2) == 378
assert c == {"share": 168, "par": 24, "meet": 12, "skew": 174}, c
choices = [24, 174, 180, 186, 210]
assert choices.index(c["skew"]) == 1  # bank correct_index

# no three corners on one line (so no two segments lie on the same line)
for a, b, d in combinations(cube, 3):
    assert cross(sub(b, a), sub(d, a)) != (0, 0, 0)

# ---------------- Solution 1: complement, category by category ----------------
assert comb(28, 2) == 28 * 27 // 2 == 378
# each corner touches 7 segments: 3 edges, 3 face diagonals, 1 space diagonal
for v in cube:
    at = [s for s in S if v in s]
    assert len(at) == 7
    assert sorted(kind(s) for s in at) == sorted("EEEFFFD")
assert 8 * comb(7, 2) == 8 * 21 == 168 == c["share"]
# parallel: edges 3 directions x C(4,2); face diagonals 12/2; space diagonals none
par = [(s, t) for s, t in combinations(S, 2) if classify(s, t) == "par"]
pk = [kind(s) + kind(t) for s, t in par]
assert pk.count("EE") == 3 * comb(4, 2) == 18
assert pk.count("FF") == 12 // 2 == 6
assert all("D" not in k for k in pk)
# each face diagonal has exactly one parallel partner, on the opposite face
for s in S:
    if kind(s) == "F":
        partners = [t for t in S if t != s and classify(s, t) == "par"]
        assert len(partners) == 1 and kind(partners[0]) == "F"
assert 18 + 6 == 24
# meeting away from corners: 6 face-diagonal pairs (face centres) + C(4,2)=6 space-diagonal pairs (cube centre)
meet = [(s, t) for s, t in combinations(S, 2) if classify(s, t) == "meet"]
mk = sorted(kind(s) + kind(t) for s, t in meet)
assert mk.count("FF") == 6 and mk.count("DD") == comb(4, 2) == 6 and len(meet) == 12
for s, t in meet:
    mid_s = tuple(x + y for x, y in zip(*s))  # 2 * midpoint
    mid_t = tuple(x + y for x, y in zip(*t))
    assert mid_s == mid_t  # they cross at their common midpoint (face centre or cube centre)
    if kind(s) == "F":
        assert sum(1 for i in range(3) if s[0][i] == s[1][i] == t[0][i] == t[1][i]) == 1  # same face
assert 378 - 168 - 24 - 12 == 174

# ---------------- Solution 2: flat sheets of four corners ----------------
assert 378 - 168 == 210
# a pair with 4 different corners is NOT skew  <=>  its 4 corners are coplanar
for s, t in combinations(S, 2):
    if set(s) & set(t):
        continue
    four = set(s) | set(t)
    a, b, d, e = sorted(four)
    flat = dot(sub(e, a), cross(sub(b, a), sub(d, a))) == 0
    assert flat == (classify(s, t) != "skew")
sheets = coplanar4(cube)
assert len(sheets) == 12  # 6 faces + 6 diagonal rectangles; no plane holds 5 corners
faces = [q for q in sheets if any(len({p[i] for p in q}) == 1 for i in range(3))]
rects = [q for q in sheets if q not in faces]
assert len(faces) == 6 and len(rects) == 6
for q in rects:  # each rectangle = 2 opposite edges + 2 face diagonals + 2 space diagonals
    ks = sorted(kind(s) for s in combinations(q, 2))
    assert ks == sorted("EEFFDD")
    trip = [classify(s, t) for s, t in combinations(list(combinations(q, 2)), 2) if not set(s) & set(t)]
    assert sorted(trip) == ["meet", "par", "par"]
for q in faces:  # 2 parallel edge pairs + crossing diagonals
    trip = [classify(s, t) for s, t in combinations(list(combinations(q, 2)), 2) if not set(s) & set(t)]
    assert sorted(trip) == ["meet", "par", "par"]
# opposite-edge pairs (parallel, not on a common face) = 6 = number of rectangles
opp = [(s, t) for s, t in par if kind(s) == "E" and not any(set(s) | set(t) <= set(f) for f in faces)]
assert len(opp) == 6
assert 12 * 3 == 36 and 210 - 36 == 174
# 4 corners split into two pairs in 3 ways
assert comb(4, 2) // 2 == 3

# ---------------- wrong choices ----------------
assert 378 - 168 == 210            # E: every pair with no common corner
assert 378 - 168 - 24 == 186       # D: forgets the 12 crossing pairs
assert 168 + 12 == 180             # C: pairs whose lines meet
assert c["par"] == 24              # A: parallel pairs

# per-segment check (not in the script, a cross-check): 12 edges x 12 + 12 face diag x 13 + 4 space diag x 12 = 2 x 174
per = {}
for s in S:
    per.setdefault(kind(s), set()).add(sum(1 for t in S if t != s and classify(s, t) == "skew"))
assert per == {"E": {12}, "F": {13}, "D": {12}}
assert (12 * 12 + 12 * 13 + 4 * 12) == 2 * 174

# ---------------- Variant: triangular prism, 6 corners, 15 segments ----------------
# right prism over the triangle (0,0),(1,0),(0,1): affine image of any triangular prism
prism = [(0, 0, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1), (1, 0, 1), (0, 1, 1)]
PS, pc = tally(prism)
assert len(PS) == 15 == 9 + 6  # 9 edges + 6 face diagonals (of the 3 side faces), no space diagonals
assert comb(15, 2) == 15 * 14 // 2 == 105
for v in prism:
    assert sum(1 for s in PS if v in s) == 5
assert 6 * comb(5, 2) == 6 * 10 == 60 == pc["share"]
assert 105 - 60 == 45
psheets = coplanar4(prism)
assert len(psheets) == 3  # only the 3 side faces
assert 3 * 3 == 9 == pc["par"] + pc["meet"]
assert pc == {"share": 60, "par": 6, "meet": 3, "skew": 36}, pc
assert 45 - 9 == 36
assert 60 + 6 + 3 + 36 == 105
# same with an equilateral-ish (non-right, slanted) prism: affine invariance check
prism2 = [(0, 0, 0), (4, 0, 0), (2, 3, 0), (1, 1, 5), (5, 1, 5), (3, 4, 5)]
assert tally(prism2)[1] == pc

print("all checks pass: cube 174 skew pairs (378-168-24-12, 210-12*3); variant prism 36 (105-60-9)")
