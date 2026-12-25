"""verify.py: 2026-12-24-nine-dots-right-angle (geometry c1-917). Right triangles on 3x3 dots -> 44 (D). Variant: top right dot removed -> 30."""
from itertools import combinations, permutations
from collections import Counter

choices = [32, 36, 40, 44, 48]
correct_index = 3
G = [(x, y) for y in range(3) for x in range(3)]  # y up
C = (1, 1); corners = [(0, 0), (2, 0), (0, 2), (2, 2)]; mids = [(1, 0), (0, 1), (2, 1), (1, 2)]

def right(P):
    """{frozenset triangle: (square corner, slanted?)}; asserts one square corner per triangle."""
    out = {}
    for p in P:
        for a, b in combinations([q for q in P if q != p], 2):
            u, v = (a[0]-p[0], a[1]-p[1]), (b[0]-p[0], b[1]-p[1])
            if u[0]*v[0] + u[1]*v[1] == 0:
                k = frozenset((p, a, b)); assert k not in out
                su, sv = all(u), all(v); assert su == sv
                out[k] = (p, su)
    return out

T = right(G)  # right() also asserts: one slanted leg -> its partner is slanted too
up = Counter(p for p, s in T.values() if not s); sl = Counter(p for p, s in T.values() if s)
assert len(T) == 44 == choices[correct_index]
# Solution 1
for d in G:
    row = [e for e in G if e != d and e[1] == d[1]]; col = [e for e in G if e != d and e[0] == d[0]]
    assert len(row) == 2 == len(col) and up[d] == 2*2
assert sum(up.values()) == 9*4 == 36
assert sl == {C: 4, **{m: 1 for m in mids}}
for t, (p, s) in T.items():
    if not s: continue
    a, b = t - {p}
    assert all(abs(q[0]-p[0]) == 1 == abs(q[1]-p[1]) for q in (a, b))   # only shortest slants work
    if p == C: assert a in corners and b in corners and (a[0] == b[0] or a[1] == b[1])
    else: assert a in mids and b in mids
assert T[frozenset(((1, 0), (0, 1), (2, 1)))] == ((1, 0), True)          # bottom middle, as spoken
# longer slants: quarter turn of a (1,2)-type leg always leaves the grid
for p, q in permutations(G, 2):
    u = (q[0]-p[0], q[1]-p[1])
    if all(u) and max(map(abs, u)) == 2:
        for v in ((-u[1], u[0]), (u[1], -u[0])): assert (p[0]+v[0], p[1]+v[1]) not in G
assert 36 + 4 + 4 == 44
# Solution 2: rectangles = pairs of equal segments with the same midpoint
rect = set()
for a, b, c, d in ((*s, *t) for s, t in combinations(list(combinations(G, 2)), 2)):
    if (a[0]+b[0], a[1]+b[1]) == (c[0]+d[0], c[1]+d[1]) and (a[0]-b[0])**2+(a[1]-b[1])**2 == (c[0]-d[0])**2+(c[1]-d[1])**2:
        rect.add(frozenset((a, b, c, d)))
tilted = [r for r in rect if len({p[0] for p in r}) != 2]
assert tilted == [frozenset(mids)] and len(rect) - 1 == 9 == 3*3
from_rect = {r - {p} for r in rect for p in r}
assert len(from_rect) == 40 == 9*4 + 4
assert set(T) - from_rect == {t for t, (p, s) in T.items() if s and p == C} and len(set(T) - from_rect) == 4
# Traps as spoken
assert choices[0] == sum(up[d] for d in G if d != C) == 8*4
assert up[C] + sl[C] == 8 and choices[1] == len(T) - 8
assert choices[1] == sum(up.values())
assert choices[2] == 36 + sum(sl[m] for m in mids)
assert choices[4] == 36 + sl[C] + 2*sum(sl[m] for m in mids)
# Variant: remove the top right corner
X = (2, 2); V = [d for d in G if d != X]; TV = right(V)
vu = Counter(p for p, s in TV.values() if not s); vs = Counter(p for p, s in TV.values() if s)
hit = [d for d in V if d[0] == X[0] or d[1] == X[1]]
assert sum(d[1] == X[1] for d in hit) == 2 == sum(d[0] == X[0] for d in hit)
assert len(hit) == 4 and all(vu[d] == 1*2 for d in hit) and all(vu[d] == 4 for d in V if d not in hit)
assert sum(vu.values()) == 24 == 8 + 16 and vs[C] == 2 and all(vs[m] == 1 for m in mids)
kept = [t - {C} for t, (p, s) in TV.items() if s and p == C]
assert set(kept) == {frozenset(((0, 0), (0, 2))), frozenset(((0, 0), (2, 0)))}  # left and bottom pairs stay
assert len(TV) == 30 == 24 + 2 + 4
print("OK: 44 (D), variant 30")
