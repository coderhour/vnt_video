"""verify.py: 2026-12-24-twelve-dots-three-rows (mock c2-571). Triangles on 3 rows of 4 dots -> 200 (C). Variant: 4 rows of 4 -> 516."""
from itertools import combinations, permutations
from collections import Counter

choices = [192, 196, 200, 204, 220]
correct_index = 2

def split(cols, rows):
    pts = [(x, y) for y in range(rows) for x in range(cols)]
    allt = list(combinations(pts, 3))
    flat = [t for t in allt if (t[1][0]-t[0][0])*(t[2][1]-t[0][1]) == (t[1][1]-t[0][1])*(t[2][0]-t[0][0])]
    row = [t for t in flat if len({p[1] for p in t}) == 1]
    col = [t for t in flat if len({p[0] for p in t}) == 1]
    sl = [t for t in flat if t not in row and t not in col]
    return pts, allt, flat, row, col, sl

pts, allt, flat, row, col, sl = split(4, 3)
tri = [t for t in allt if t not in flat]
assert len(allt) == 220 == 12*11*10//6 and len(list(permutations(range(3)))) == 6
assert Counter(t[0][1] for t in row) == {0: 4, 1: 4, 2: 4} and len(row) == 12
assert Counter(t[0][0] for t in col) == {x: 1 for x in range(4)}
right_ = left = 0
for a, b, c in sl:  # sorted top to bottom (y down)
    assert (a[1], b[1], c[1]) == (0, 1, 2) and 2*b[0] == a[0]+c[0] and abs(b[0]-a[0]) == 1
    if b[0] > a[0]: right_ += 1
    else: left += 1
assert right_ == 2 == left and len(flat) == 20 == 12+4+4
assert len(tri) == 200 == choices[correct_index]
# Solution 2
used = lambda t: tuple(sorted(Counter(p[1] for p in t).values()))
assert all(t in flat for t in allt if used(t) == (3,)) and not any(t in flat for t in allt if used(t) == (1, 2))
assert sum(used(t) == (1, 2) for t in tri) == 144 == 3*6*8 and len(list(combinations(range(4), 2))) == 6
one = [t for t in allt if used(t) == (1, 1, 1)]
assert len(one) == 64 == 4**3 and sum(t in tri for t in one) == 56 == 64 - len(col) - len(sl) and 56+144 == 200
# Traps as spoken
assert choices[4] == len(allt)
assert choices[3] == len(allt) - len(row) - len(col)
assert choices[1] == len(allt) - len(row) - len(col) - 4*2
assert Counter(t[0] for t in sl) == {(x, 0): 1 for x in range(4)}   # each top dot slants one way only
assert 3+4 == 7 and 7*4 == 28 and choices[0] == len(allt) - 28
for y in range(3): assert sum(p[1] != y for p in pts) == 8       # the lone dot
# Steps, 3 rows of 4: one dot per row, so a step of k across needs 2k+1 columns
step2 = lambda c: any(abs(t[1][0]-t[0][0]) == 2 for t in split(c, 3)[5])
assert step2(5) and not step2(4)
# Variant: 4 rows of 4
_, va, vf, vr, vc, vs = split(4, 4)
assert len(va) == 560 == 16*15*14//6 and len(vr) == 16 == len(vc) == 4*4
lines = Counter()
for t in vs:
    a, b, c = t
    dx = [q[0]-p[0] for p, q in ((a, b), (b, c))]; dy = [q[1]-p[1] for p, q in ((a, b), (b, c))]
    assert all(abs(x) == abs(y) for x, y in zip(dx, dy))              # only 45-degree lines
    s = dx[0]//abs(dx[0]) * (dy[0]//abs(dy[0])); lines[(s, a[1]-s*a[0])] += 1
assert sorted(lines.values()) == [1, 1, 1, 1, 4, 4]                   # 4 short diagonals, 2 long ones
assert Counter(k[0] for k, n in lines.items() if n == 1) == {1: 2, -1: 2}
assert len(vf) == 44 == 16+16+8+4 and len(va)-len(vf) == 516
print("OK: 200 (C), variant 516")
