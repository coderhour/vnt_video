"""Checks for 2026-12-22-hexagon-sides-one-to-six (amc_practice_amc10_mixed_template:c1-904).

Equiangular hexagon ABCDEF, sides AB, BC, CD, DE, EF, FA = 1..6 in some order, AB = 1.
Sides point in directions 0, 60, ..., 300 degrees; a list of positive lengths is a real
(convex, equiangular) hexagon exactly when the walk closes up.
"""
from itertools import permutations
from fractions import Fraction
import math

# exact closure: unit vectors in the basis u = (1,0), w = (1/2, sqrt3/2):
# dir0 = u, dir60 = w, dir120 = w - u, dir180 = -u, dir240 = -w, dir300 = u - w
DIRS = [(1, 0), (0, 1), (-1, 1), (-1, 0), (0, -1), (1, -1)]


def closes(s):
    x = sum(a * d[0] for a, d in zip(s, DIRS))
    y = sum(a * d[1] for a, d in zip(s, DIRS))
    return x == 0 and y == 0


def gap_rule(s):  # AB-DE = CD-FA = EF-BC
    a, b, c, d, e, f = s
    return a - d == c - f == e - b


def heights(s):  # three "equal height" balances
    a, b, c, d, e, f = s
    return b + c == e + f and a + b == d + e and c + d == f + a


def snip(s):  # big triangle from extending AB, CD, EF has three equal sides
    a, b, c, d, e, f = s
    return f + a + b == b + c + d == d + e + f


def count(sides, first=1):
    rest = [x for x in sides if x != first]
    return sorted((first,) + p for p in permutations(rest) if closes((first,) + p))


# --- main question --------------------------------------------------------
sols = count(range(1, 7))
print("orders:", sols)
assert len(sols) == 4
CHOICES = [2, 4, 6, 8, 12]
assert CHOICES.index(len(sols)) == 1  # correct_index 1 (B)

# every rule is the same as closing up, over ALL permutations of 1..6
for p in permutations(range(1, 7)):
    assert closes(p) == gap_rule(p) == heights(p) == snip(p)
# rule also equals closure on generic positive lists (spot-check a grid)
for s in permutations([1, 2, 2, 3, 4, 5]):
    assert closes(s) == gap_rule(s) == heights(s) == snip(s)

# opposite pairs: partner of 1 -> which splits work
def splits(nums):
    nums = sorted(nums)
    out = []
    lo = nums[0]
    for partner in nums[1:]:
        k = partner - lo
        left = [x for x in nums if x not in (lo, partner)]
        pairs = [(lo, partner)]
        ok = True
        while left:
            x = left.pop(0)
            if x + k in left:
                left.remove(x + k)
                pairs.append((x, x + k))
            else:
                ok = False
                break
        print(f"  partner {partner} (gap {k}):", "works" if ok else "fails", pairs if ok else "")
        if ok:
            out.append(pairs)
    return out

print("splits of 1..6:")
sp = splits(range(1, 7))
assert sp == [[(1, 2), (3, 4), (5, 6)], [(1, 4), (2, 5), (3, 6)]]

# short sides are AB, CD, EF (every other); long partner sits opposite
for s in sols:
    a, b, c, d, e, f = s
    assert a < d and c < f and e < b
# each split gives exactly 2 orders, and they are mirror images (reverse reading from A)
by_gap = {}
for s in sols:
    by_gap.setdefault(s[3] - s[0], []).append(s)
assert sorted(by_gap) == [1, 3] and all(len(v) == 2 for v in by_gap.values())
for v in by_gap.values():
    x, y = v
    assert (y[0],) + tuple(reversed(y[1:])) == x
print("each split: 2 orders, mirror images of each other")

# Solution 2 check line: order 1,6,2,4,3,5
s = (1, 6, 2, 4, 3, 5)
assert s in sols
assert 1 + 6 == 4 + 3 == 7 and 6 + 2 == 3 + 5 == 8 and 2 + 4 == 5 + 1 == 6

# --- traps ----------------------------------------------------------------
# A = 2: one order per split
assert len(sp) == 2
# C = 6: also using sum-7 pairs {1,6},{2,5},{3,4}: 3 splits x 2; their gaps 5,3,1 differ
assert [6 - 1, 5 - 2, 4 - 3] == [5, 3, 1]
assert not any(closes(p) for p in count(range(1, 7)) if p[3] == 6)
assert 3 * 2 == 6
# D = 8: counting each order and its reverse again -> 8, but reverses are already in the four
assert all((s[0],) + tuple(reversed(s[1:])) in sols for s in sols)
assert 2 * len(sols) == 8
# E = 12: 2 splits x 3! arrangements of the pairs
assert 2 * math.factorial(3) == 12

# --- variant: sides 1,2,3,5,6,7, AB = 1 -> 2 orders ---------------------------
print("splits of 1,2,3,5,6,7:")
vs = splits([1, 2, 3, 5, 6, 7])
assert vs == [[(1, 5), (2, 6), (3, 7)]]
var = count([1, 2, 3, 5, 6, 7])
print("variant orders:", var)
assert var == [(1, 6, 3, 5, 2, 7), (1, 7, 2, 5, 3, 6)]

# --- figure coordinates -----------------------------------------------------
def verts(s, scale, ox, oy):
    """screen coords (y down), A at (ox, oy), AB going right, counter-clockwise on screen (up)."""
    pts = [(ox, oy)]
    x, y = ox, oy
    for a, deg in zip(s, range(0, 360, 60)):
        x += a * scale * math.cos(math.radians(deg))
        y -= a * scale * math.sin(math.radians(deg))
        pts.append((round(x, 1), round(y, 1)))
    assert abs(pts[-1][0] - ox) < 1e-6 and abs(pts[-1][1] - oy) < 1e-6
    return pts[:-1]

GEN = (2, 4, 4, 3, 3, 5)  # generic teaching hexagon: no 1..6 order, no symmetry
assert closes(GEN) and GEN[1] != GEN[5] and GEN[2] != GEN[4]  # not mirror-symmetric
a, b, c, d, e, f = GEN
assert f + a + b == b + c + d == d + e + f == 11
assert b + c == e + f == 8
SC = 55
A = (160 + f * SC, 800)  # big triangle's left corner P at (160, 800)
V = verts(GEN, SC, *A)
print("generic hexagon A..F:", V)
h = math.sqrt(3) / 2 * 11 * SC
P, Q, R = (160, 800), (160 + 11 * SC, 800), (round(160 + 5.5 * SC, 1), round(800 - h, 1))
print("big triangle P,Q,R:", P, Q, R)
for o in sols:
    print("order", o, "verts at scale 30 (A at 0,0):", verts(o, 30, 0, 0))
print("ALL CHECKS PASSED")
