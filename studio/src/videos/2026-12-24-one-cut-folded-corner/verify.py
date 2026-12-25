"""Verify c1-941: 12x12 sheet folded twice (folds x=0 and y=0 of the folded square, so (0,0) is the sheet's center),
one straight cut (0,2)-(4,6). Two independent counts: flood fill of the open sheet, and exact gluing of layer pieces along folds."""
from collections import deque
from fractions import Fraction as F

def pieces_fill(h, A, B, k):
    """Open sheet [-h,h]^2, k cells per unit. Point (x,y) lies over folded point (|x|,|y|); the full line AB splits the folded square."""
    n = 2 * h * k
    # off-centre, unequal sample points: none lies on the cut
    side = {}
    for i in range(n):
        for j in range(n):
            x = abs(F(3 * i + 1, 3 * k) - h); y = abs(F(5 * j + 2, 5 * k) - h)
            s = (B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0])
            assert s != 0
            side[i, j] = s > 0
    seen, sizes = set(), []
    for c in side:
        if c in seen: continue
        seen.add(c); q = deque([c]); m = 0
        while q:
            i, j = q.popleft(); m += 1
            for d in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if d in side and d not in seen and side[d] == side[c]:
                    seen.add(d); q.append(d)
        sizes.append(m / k**2)
    return sorted(sizes)

def pieces_glue(corner_touches, rest_touches):
    """4 layers (sx,sy), 2 parts each; a part is glued to its mirror image across every fold it has a side on."""
    nodes = [(p, sx, sy) for p in 'cr' for sx in (1, -1) for sy in (1, -1)]
    par = {v: v for v in nodes}
    def f(v):
        while par[v] != v: v = par[v]
        return v
    for p, sx, sy in nodes:
        t = corner_touches if p == 'c' else rest_touches
        if 'left' in t: par[f((p, sx, sy))] = f((p, -sx, sy))
        if 'bottom' in t: par[f((p, sx, sy))] = f((p, sx, -sy))
    return len({f(v) for v in nodes}), len({f(v) for v in nodes if v[0] == 'c'})

choices = [2, 3, 4, 5, 8]
main = pieces_fill(6, (0, 2), (4, 6), 4)
assert len(main) == 3 == choices[1]                          # correct_index 1
# triangle legs: 6-2 = 4 on the left fold, 4 on the top; opened pair = 16, the rest = 144 - 32
assert abs(main[0] - 16) < 1.5 and abs(main[1] - 16) < 1.5 and abs(main[2] - 112) < 3
# triangle (0,2),(0,6),(4,6): a side on x=0 (left fold), lowest point 2 above y=0 (bottom fold)
tri = [(0, 2), (0, 6), (4, 6)]
assert sum(x == 0 for x, _ in tri) == 2 and min(y for _, y in tri) == 2
assert pieces_glue({'left'}, {'left', 'bottom'}) == (3, 2)   # two bigger triangles + one large piece
assert 2 * 2 == 4 and 2 + 1 == 3
assert 2 - (-2) == 4 > 0                                     # the V tips are at +2 and -2: the cuts never meet

# Traps, as spoken
assert 4 + 1 == 5 == choices[3]                              # D: four loose triangles + the large piece (bank note)
assert pieces_glue(set(), {'left', 'bottom'})[0] == 5
assert 1 + 1 == 2 == choices[0]                              # A: never unfolded: triangle + rest
assert 4 * 1 == 4 == choices[2]                              # C: one piece per layer
assert 4 * 2 == 8 == choices[4] == pieces_glue(set(), set())[0]  # E: true only if both folds are cut apart as well

# Variant: 16x16 -> 8x8, cut (6,8)-(8,3): 6 along the top side, 3 up the right side
v = pieces_fill(8, (6, 8), (8, 3), 4)
assert len(v) == 5 == pieces_glue(set(), {'left', 'bottom'})[0]
assert all(abs(a - 5) < 1.5 for a in v[:4])                  # four corner triangles, legs 2 and 5
assert 5 not in (6, 3, 8, 16)                                # no spoken or labelled length of the variant is its answer

# Figure: the only labels before the pause are 2 and 4 (and 6, 12 in the text); none is the answer
assert 3 not in (2, 4, 6, 12)
print("all checks pass: answer 3 (B), variant 5", main, v)
