"""verify.py: 2026-12-24-nine-points-area-one (mock c2-447). 3x3 points, area exactly 1/2 -> 32 (D). Variant: 2 rows of 5 -> 40."""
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
A = tris(P, 1)
assert len(A) == 32 == choices[correct_index]

# --- Solution 1: families ---
fam1 = [t for t in A if shape(t) == (1, 1, 2)]
lean = [t for t in A if shape(t) == (1, 2, 5)]
assert len(fam1) == 16 == len(lean) and 16 + 16 == len(A)
sq = Counter(bbox(t) for t in fam1)
assert len(sq) == 4 and set(sq.values()) == {4} and all(b[2]-b[0] == 1 == b[3]-b[1] for b in sq)
bx = Counter(bbox(t) for t in lean)
lying = [b for b in bx if b[2]-b[0] == 2 and b[3]-b[1] == 1]
standing = [b for b in bx if b[2]-b[0] == 1 and b[3]-b[1] == 2]
assert len(lying) == 2 == len(standing) and len(bx) == 4 and set(bx.values()) == {4}
for t in lean:  # longest side = the box's diagonal; third dot = middle of a long side of the box
    p, q = next((p, q) for p, q in combinations(t, 2) if d2(p, q) == 5)
    m = tip(t, (p, q)); b = bbox(t)
    assert (min(p[0], q[0]), min(p[1], q[1]), max(p[0], q[0]), max(p[1], q[1])) == b
    assert (m[0] == b[0]+1 and m[1] in (b[1], b[3])) if b in lying else (m[1] == b[1]+1 and m[0] in (b[0], b[2]))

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
assert Counter(levels(t)[0][0][1] for t in H) == {0: 2*3, 2: 2*3, 1: 2*6}
assert all(d2(*levels(t)[0]) == 1 and abs(tip(t, levels(t)[0])[1]-levels(t)[0][0][1]) == 1 for t in H)

# "the sixteen right triangles have both kinds": true for area 1/2
assert {t for t in A if shape(t)[0] + shape(t)[1] == shape(t)[2]} == set(both)
assert set(A) == set(fam1) | set(lean)                       # the two families missed nothing

# --- Traps as spoken ---
assert choices[0] == sum(bbox(t)[2]-bbox(t)[0] == 1 == bbox(t)[3]-bbox(t)[1] for t in A)
assert choices[1] == len(H)
for b in standing: assert choices[2] == len(A) - bx[b]
assert choices[4] == len(A) + len(real)

# --- Variant: 2 rows of 5 ---
Q = grid(5, 2)
every = [t for t in combinations(Q, 3) if area2(*t)]
assert all(len(levels(t)) == 1 for t in every)               # exactly one level shelf each
VA = tris(Q, 1)
assert all(d2(*levels(t)[0]) == 1 for t in VA)
per = Counter(levels(t)[0] for t in VA)
assert len(per) == 2*4 and set(per.values()) == {5} and len(VA) == 40 == 2*4*5
print("OK: 32 (D), variant 40")
