"""Verify amc_practice_amc8_mixed_template:c1-576 and every number the narration states."""
from fractions import Fraction as F
from itertools import combinations, product

def grid(n):
    return [(x, y) for x in range(n) for y in range(n)]

def good(p, q):
    return (p[0] + q[0]) % 2 == 0 and (p[1] + q[1]) % 2 == 0

def kind(p):
    return (p[0] % 2, p[1] % 2)

# --- main question: 4x4 grid, coordinates 0..3 ---
P = grid(4)
assert len(P) == 16
pairs = list(combinations(P, 2))
assert len(pairs) == 120 and 16 * 15 == 240 and 240 // 2 == 120
g = [pq for pq in pairs if good(*pq)]
assert len(g) == 24
ans = F(len(g), len(pairs))
assert ans == F(1, 5)
choices = [F(1, 8), F(1, 5), F(1, 4), F(3, 10), F(1, 3)]
assert choices.index(ans) == 1  # correct_index 1

# whole midpoint <=> lands on one of the 16 dots (asked L2)
for p, q in pairs:
    mx, my = F(p[0] + q[0], 2), F(p[1] + q[1], 2)
    whole = mx.denominator == 1 and my.denominator == 1
    assert whole == ((int(mx), int(my)) in P if whole else False)
    assert whole == good(p, q)

# sol1-parity examples: (1+3)/2 = 2 whole; (1+2)/2 not whole
assert 1 + 3 == 4 and F(4, 2) == 2
assert 1 + 2 == 3 and F(3, 2).denominator != 1

# sol1-colors: four kinds, four dots each
from collections import Counter
cnt = Counter(kind(p) for p in P)
assert sorted(cnt.values()) == [4, 4, 4, 4] and len(cnt) == 4
# same kind <=> good
for p, q in pairs:
    assert good(p, q) == (kind(p) == kind(q))

# sol1-fix: first tap (0,0); its partners are (2,0),(0,2),(2,2); 3 of 15
partners = [q for q in P if q != (0, 0) and good((0, 0), q)]
assert sorted(partners) == sorted([(2, 0), (0, 2), (2, 2)])
assert len(P) - 1 == 15
for p in P:
    assert sum(1 for q in P if q != p and good(p, q)) == 3  # every point has 3 partners
assert F(3, 15) == F(1, 5)

# sol2: a kind's 4 dots make 6 pairs = 4 sides + 2 diagonals of a square
ee = [p for p in P if kind(p) == (0, 0)]
assert sorted(ee) == [(0, 0), (0, 2), (2, 0), (2, 2)]
assert len(list(combinations(ee, 2))) == 6
diag = [(a, b) for a, b in combinations(ee, 2) if a[0] != b[0] and a[1] != b[1]]
assert len(diag) == 2
assert 4 * 6 == 24 and F(24, 120) == F(1, 5)
# "each first tap has a different number of partners" when groups differ: checked in the variant below

# --- traps ---
# 1/4: second tap may land on the same dot: 4 of 16 dots have the right kind (incl. itself)
for p in P:
    assert sum(1 for q in P if kind(q) == kind(p)) == 4
assert F(4, 16) == F(1, 4) == choices[2]
# ordered with replacement, by brute force
wr = [(p, q) for p in P for q in P]
assert F(sum(good(p, q) for p, q in wr), len(wr)) == F(1, 4)

# 1/3: only x checked, two different x-values from 0..3: 6 pairs, (0,2) and (1,3) work
xp = list(combinations(range(4), 2))
assert len(xp) == 6
xg = [a for a in xp if (a[0] + a[1]) % 2 == 0]
assert xg == [(0, 2), (1, 3)]
assert F(2, 6) == F(1, 3) == choices[4]
# "two different points can share the same x"
assert any(p[0] == q[0] for p, q in pairs)

# 1/8 and 3/10: k/15 must be whole, every dot has the same partner count
assert (F(1, 8) * 15).denominator != 1
assert F(3, 10) * 15 == F(9, 2)  # "four and a half partners"
assert (F(1, 5) * 15) == 3

# --- variant: 3x3 grid, coordinates 0..2 ---
V = grid(3)
assert len(V) == 9
vp = list(combinations(V, 2))
assert len(vp) == 36 and 9 * 8 // 2 == 36
vc = Counter(kind(p) for p in V)
assert vc[(0, 0)] == 4 and vc[(0, 1)] == 2 and vc[(1, 0)] == 2 and vc[(1, 1)] == 1
assert sorted(p for p in V if kind(p) == (0, 0)) == [(0, 0), (0, 2), (2, 0), (2, 2)]  # the corners
assert [p for p in V if kind(p) == (1, 1)] == [(1, 1)]  # the center
vg = [pq for pq in vp if good(*pq)]
assert len(vg) == 6 + 1 + 1 + 0 == 8
vans = F(8, 36)
assert vans == F(2, 9)
# partner counts differ across groups in the variant
assert len({sum(1 for q in V if q != p and good(p, q)) for p in V}) > 1

# --- intro figure example pair: (0,0) and (3,1) -> midpoint (3/2, 1/2), not whole (neutral, not spoken) ---
assert not good((0, 0), (3, 1))

print("OK: answer 1/5 (choice index 1), variant 2/9")
