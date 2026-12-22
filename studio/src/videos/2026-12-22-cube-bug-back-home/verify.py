"""Checks for 2026-12-22-cube-bug-back-home (amc_practice_amc10_mock_test_template:c2-010)."""
from itertools import product
from math import comb, factorial

# Cube corners = 3-bit tuples; neighbours differ in one bit.
V = list(product((0, 1), repeat=3))
def nbrs(v):
    return [tuple(b ^ (i == k) for k, b in enumerate(v)) for i in range(3)]
START = (0, 0, 0)

def walks(n):
    """All n-step routes from START (list of corner sequences)."""
    out = [[START]]
    for _ in range(n):
        out = [w + [u] for w in out for u in nbrs(w[-1])]
    return out

W6 = walks(6)
assert len(W6) == 3 ** 6 == 729
home = [w for w in W6 if w[-1] == START]
assert len(home) == 183                       # answer, choice C
choices = [24, 84, 183, 243, 546]
assert choices[2] == 183                      # correct_index 2

dist = lambda v: sum(v)
# Solution 1: distance-group table (d0, d1, d2, d3), checked against brute force each minute
rows = [(1, 0, 0, 0)]
for _ in range(6):
    d0, d1, d2, d3 = rows[-1]
    rows.append((d1, 3 * d0 + 2 * d2, 2 * d1 + 3 * d3, d2))
for n, r in enumerate(rows):
    bf = [0] * 4
    for w in walks(n):
        bf[dist(w[-1])] += 1
    assert tuple(bf) == r, (n, bf, r)
    assert sum(r) == 3 ** n
assert rows == [(1, 0, 0, 0), (0, 3, 0, 0), (3, 0, 6, 0), (0, 21, 0, 6),
                (21, 0, 60, 0), (0, 183, 0, 60), (183, 0, 546, 0)]
# spoken sums
assert 3 * 3 + 6 * 2 == 21 and 21 * 2 + 6 * 3 == 60 and 21 * 3 + 60 * 2 == 183
assert 183 + 546 == 729
# hook payoff: per corner, home 183 vs each two-away corner 182
per = {}
for w in W6:
    per[w[-1]] = per.get(w[-1], 0) + 1
assert all(per[v] == 182 for v in V if dist(v) == 2) and per[START] == 183

# Solution 2: three switches, each flipped an even number of times
case1 = 3
case2 = 3 * 2 * comb(6, 2)
case3 = comb(6, 2) * comb(4, 2)
assert comb(6, 2) == 6 * 5 // 2 == 15 and comb(4, 2) == 6
assert case2 == 90 and case3 == 90 == factorial(6) // 8
assert case1 + case2 + case3 == 183
# cross-check the cases by brute force over switch sequences
cnt = {}
for seq in product('xyz', repeat=6):
    c = tuple(sorted((seq.count(a) for a in 'xyz'), reverse=True))
    if all(k % 2 == 0 for k in c):
        cnt[c] = cnt.get(c, 0) + 1
assert cnt == {(6, 0, 0): 3, (4, 2, 0): 90, (2, 2, 2): 90}

# Traps
assert 3 ** 5 == 243 and 243 - 60 == 183             # last move "forced": 60 five-minute routes sit at the far corner
assert rows[6][2] == 546                             # ending two edges away
first_return = [w for w in home if START not in w[1:-1]]
assert len(first_return) == 84                       # never touching home before minute six
simple = [w for w in home if len(set(w[:-1])) == 6]
assert len(simple) == 24                             # never repeating a corner (6-cycles, both directions)
# 84 via first-return algebra (shown on screen only if used): f2=3, f4=21, r4 = 21 - 3*3 = 12, r6 = 183 - (3*21 + 12*3)
assert 183 - (3 * 21 + 12 * 3) == 84

# Variant: tetrahedron (4 corners, each joined to the other 3), 5 minutes, back at start
T = range(4)
tw = [[0]]
for _ in range(5):
    tw = [w + [u] for w in tw for u in T if u != w[-1]]
assert len(tw) == 243
assert sum(1 for w in tw if w[-1] == 0) == 60
vt = [(1, 0)]
for _ in range(5):
    h, a = vt[-1]
    vt.append((a, 3 * h + 2 * a))
assert vt == [(1, 0), (0, 3), (3, 6), (6, 21), (21, 60), (60, 183)]
assert 3 * 3 + 6 * 2 == 21 and 6 * 3 + 21 * 2 == 60
print("all checks pass: answer 183, variant 60")
