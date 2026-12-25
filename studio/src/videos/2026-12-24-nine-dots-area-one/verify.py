"""verify.py: 2026-12-24-nine-dots-area-one (geometry c1-394). 3x3 dots, area exactly 1 -> 32 (D). Variant: area 2 -> 8."""
from itertools import combinations
from collections import Counter

def grid(cols, rows): return [(x, y) for y in range(rows) for x in range(cols)]
def area2(a, b, c): return abs((b[0]-a[0])*(c[1]-a[1]) - (c[0]-a[0])*(b[1]-a[1]))
def d2(p, q): return (p[0]-q[0])**2 + (p[1]-q[1])**2
def tris(pts, t2): return [t for t in combinations(pts, 3) if area2(*t) == t2]
def shape(t): return tuple(sorted(d2(p, q) for p, q in combinations(t, 2)))
def levels(t): return [(p, q) for p, q in combinations(t, 2) if p[1] == q[1]]
def uprights(t): return [(p, q) for p, q in combinations(t, 2) if p[0] == q[0]]
def tip(t, s): return next(p for p in t if p not in s)
def bbox(t):
    xs, ys = [p[0] for p in t], [p[1] for p in t]
    return min(xs), min(ys), max(xs), max(ys)

P = grid(3, 3)
choices = [16, 24, 28, 32, 36]
correct_index = 3
A = tris(P, 2)
assert len(A) == 32 == choices[correct_index]

# --- Solution 1: families ---
fam1 = [t for t in A if shape(t) == (1, 4, 5)]
roofs = [t for t in A if shape(t) == (2, 2, 4)]
skinny = [t for t in A if shape(t) == (1, 5, 8)]
assert len(fam1) == 16 and len(roofs) == 8 and len(skinny) == 8 and 16 + 8 + 8 == len(A)
boxes = Counter(bbox(t) for t in fam1)
assert sorted(boxes.values()) == [4, 4, 4, 4]
assert sum(b[2]-b[0] == 2 for b in boxes) == 2 == sum(b[3]-b[1] == 2 for b in boxes)
row_roofs = Counter(levels(t)[0][0][1] for t in roofs if levels(t))
side_roofs = [t for t in roofs if uprights(t)]
assert row_roofs == {0: 1, 1: 2, 2: 1} and len(side_roofs) == 4
for t in roofs:  # tip one step from the middle of the long side
    s = (levels(t) + uprights(t))[0]
    mid = ((s[0][0]+s[1][0])//2, (s[0][1]+s[1][1])//2)
    assert d2(*s) == 4 and d2(mid, tip(t, s)) == 1
diags = [((0, 0), (2, 2)), ((2, 0), (0, 2))]
for a, b in diags:
    mine = [t for t in skinny if a in t and b in t]
    assert len(mine) == 4
    third = [next(p for p in t if p not in (a, b)) for t in mine]
    assert sorted(min(d2(p, a), d2(p, b)) for p in third) == [1]*4
    assert sum(d2(p, a) == 1 for p in third) == 2 == sum(d2(p, b) == 1 for p in third)

# --- no shelf: 6 picks (one dot per row and column), 2 flat, 4 triangles of area 3/2 ---
ns = [t for t in combinations(P, 3) if not levels(t) and not uprights(t)]
assert all(len({p[0] for p in t}) == 3 == len({p[1] for p in t}) for t in ns) and len(ns) == 6
flat = [t for t in ns if area2(*t) == 0]
real = [t for t in ns if area2(*t)]
assert len(flat) == 2 and len(real) == 4 and all(area2(*t) == 3 for t in real)
for t in real:  # each fills the 2x2 box; cut-off corner triangles have doubled areas 1, 2, 2
    assert bbox(t) == (0, 0, 2, 2)
    cut = sorted(area2(p, q, (c[0], c[1])) for p, q in combinations(t, 2)
                 for c in [(p[0], q[1]), (q[0], p[1])]
                 if c in [(0, 0), (2, 0), (0, 2), (2, 2)] and c not in t)
    assert cut == [1, 2, 2] and 8 - sum(cut) == 3
assert not any(t in A for t in real)

# --- Solution 2: shelves ---
H = [t for t in A if levels(t)]; V = [t for t in A if uprights(t)]
both = [t for t in A if levels(t) and uprights(t)]
assert len(H) == 24 == len(V) and set(both) == set(fam1) and len(H)+len(V)-len(both) == 32
long_ = Counter(levels(t)[0][0][1] for t in H if d2(*levels(t)[0]) == 4)
short = Counter(levels(t)[0][0][1] for t in H if d2(*levels(t)[0]) == 1)
assert long_ == {0: 3, 1: 6, 2: 3} and short == {0: 2*3, 2: 2*3}
for t in H:
    s = levels(t)[0]; h = abs(tip(t, s)[1]-s[0][1])
    assert (d2(*s), h) in {(4, 1), (1, 2)}

# "the sixteen in family one", not "the right triangles": the 8 roofs are right triangles too
right = [t for t in A if shape(t)[0] + shape(t)[1] == shape(t)[2]]
assert set(right) == set(fam1) | set(roofs) and len(right) == 24
assert set(A) == set(fam1) | set(roofs) | set(skinny)        # the three families missed nothing

# --- Traps as spoken ---
assert choices[0] == len(fam1)
assert choices[1] == len(H)                                  # level shelves only
assert choices[1] == sum(4 in shape(t) for t in A)           # bank's version: only base 2 / height 1
assert choices[2] == len(A) - len(side_roofs)
assert choices[4] == len(A) + len(real)

# --- Variant: same dots, area 2 ---
VA = tris(P, 4)
vh = [t for t in VA if levels(t)]; vv = [t for t in VA if uprights(t)]
vb = [t for t in VA if levels(t) and uprights(t)]
assert (len(vh), len(vv), len(vb)) == (6, 6, 4) and len(VA) == 8 == 6 + 6 - 4
assert Counter(levels(t)[0][0][1] for t in vh) == {0: 3, 2: 3}
assert all(d2(*levels(t)[0]) == 4 and abs(tip(t, levels(t)[0])[1]-levels(t)[0][0][1]) == 2 for t in vh)
assert all(shape(t) == (4, 4, 8) for t in vb)                # legs 2 and 2
assert all(levels(t) or uprights(t) for t in VA)
print("OK: 32 (D), variant 8")
