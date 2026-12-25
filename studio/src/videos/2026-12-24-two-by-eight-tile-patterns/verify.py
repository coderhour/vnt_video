"""c2-449: 2x8 rectangle, 1x2 tiles -> 34 (C). Variant: 2x6 with 1x2 tiles and 2x2 squares -> 43."""
from collections import Counter
def cover(n, shapes, R=2):
    out = []
    def rec(f, pl):
        free = [(r, c) for c in range(n) for r in range(R) if (r, c) not in f]
        if not free: out.append(tuple(pl)); return
        r, c = free[0]
        for h, w in shapes:
            cs = {(r + i, c + j) for i in range(h) for j in range(w)}
            if all(a < R and b < n for a, b in cs) and not cs & f: rec(f | cs, pl + [(r, c, h, w)])
    rec(frozenset(), []); return out
D = [(2, 1), (1, 2)]
choices = [21, 28, 34, 40, 55]
T = {n: cover(n, D) for n in range(1, 10)}; a = {n: len(T[n]) for n in T}
assert [a[n] for n in range(1, 10)] == [1, 2, 3, 5, 8, 13, 21, 34, 55]
assert choices.index(a[8]) == 2
# the right end is one upright tile, or two stacked flat ones; nothing else
for n in range(2, 9):
    for t in T[n]:
        end = {p for p in t if p[1] + p[3] == n}
        assert end in ({(0, n - 1, 2, 1)}, {(0, n - 2, 1, 2), (1, n - 2, 1, 2)})
        assert {c for r, c, h, w in t if w == 2 and r == 0} == {c for r, c, h, w in t if w == 2 and r == 1}  # flat = stacked pairs
    assert n < 3 or a[n] == a[n - 1] + a[n - 2]
# sol2 by blocks
B = Counter(sum(w == 2 for r, c, h, w in t) // 2 for t in T[8])
assert [B[k] for k in range(5)] == [1, 7, 15, 10, 1] and sum(B.values()) == 34
assert [(8 - 2 * k, 8 - k) for k in range(5)] == [(8, 8), (6, 7), (4, 6), (2, 5), (0, 4)]   # upright tiles, pieces
assert 6 * 5 // 2 == 15 and 5 * 4 // 2 == 10
# traps
assert a[7] == 21 and a[9] == 55 == 34 + 21 and 21 + 13 not in (28, 40)
# variant
v = {n: len(cover(n, D + [(2, 2)])) for n in range(1, 7)}
assert [v[n] for n in range(1, 7)] == [1, 3, 5, 11, 21, 43]
assert all(v[n] == v[n - 1] + 2 * v[n - 2] for n in range(3, 7)) and 2 * v[4] == 22
print('OK 34 (C), variant 43')
