"""Shortest routes along small-cube edges in a 2x2x2 cube: 90 (D). Variant 4x2x1 box: 105."""
from collections import deque
from itertools import permutations, product

CH = [27, 36, 60, 90, 216]; IDX = 3
DIRS = [(1, 0, 0), (0, 1, 0), (0, 0, 1), (-1, 0, 0), (0, -1, 0), (0, 0, -1)]


def bfs(dims):
    """All six directions allowed: shortest length and number of shortest routes to every grid corner."""
    s = (0, 0, 0); D = {s: 0}; N = {s: 1}; q = deque([s])
    while q:
        u = q.popleft()
        for d in DIRS:
            v = tuple(a + b for a, b in zip(u, d))
            if any(not 0 <= c <= m for c, m in zip(v, dims)):
                continue
            if v not in D:
                D[v] = D[u] + 1; N[v] = 0; q.append(v)
            if D[v] == D[u] + 1:
                N[v] += N[u]
    return D, N


D, N = bfs((2, 2, 2)); T = (2, 2, 2)
assert D[T] == 6 and N[T] == 90 == CH[IDX]
assert len(set(permutations("RRBBUU"))) == 90 and sorted("RUBBUR") == sorted("RRBBUU")      # the example route
# solution 1
pairs6 = [(i, j) for i, j in permutations(range(6), 2)]
assert len(pairs6) == 30 and len({frozenset(p) for p in pairs6}) == 15
pairs4 = list(permutations(range(4), 2))
assert len(pairs4) == 12 and len({frozenset(p) for p in pairs4}) == 6 and 15 * 6 == 90
# solution 2 (x right, y back, z up)
layer = lambda z: [[N[(x, y, z)] for x in range(3)] for y in range(3)]
assert layer(0) == [[1, 1, 1], [1, 2, 3], [1, 3, 6]]
assert layer(1) == [[1, 2, 3], [2, 6, 12], [3, 12, 30]]
assert layer(2) == [[1, 3, 6], [3, 12, 30], [6, 30, 90]]
assert [N[(0, 1, 1)], N[(1, 0, 1)], N[(1, 1, 0)]] == [2, 2, 2] and N[(1, 1, 1)] == 6
assert [N[(1, 2, 1)], N[(2, 1, 1)], N[(2, 2, 0)]] == [12, 12, 6] and N[(2, 2, 1)] == 30
assert N[(1, 2, 2)] == N[(2, 1, 2)] == N[(2, 2, 1)] == 30
for c in ((1, 2, 1), (2, 1, 1)):
    assert sorted(N[tuple(v - (i == k) for i, v in enumerate(c))] for k in range(3)) == [3, 3, 6]
# traps
assert len(list(product(range(3), repeat=3))) == 27 == CH[0]
through = N[(1, 1, 1)] ** 2
moves = {"R": (1, 0, 0), "B": (0, 1, 0), "U": (0, 0, 1)}
assert through == 36 == CH[1] == sum(sorted(r[:3]) == ["B", "R", "U"] for r in set(permutations("RRBBUU")))
# C as spoken: two slots of six for right, then just one of the four slots left for back
assert sum(1 for f in {frozenset(q) for q in pairs6} for k in range(6) if k not in f) == 60
assert 15 * 4 == 60 == CH[2] and 6 ** 3 == 216 == CH[4]
# variant
D2, N2 = bfs((4, 2, 1)); E = (4, 2, 1)
assert 4 * 2 * 1 == 8 and D2[E] == 7 and N2[E] == 105 == 7 * 15 and 6 * 5 // 2 == 15 and 7 - 1 == 6
print("OK 90 (D), variant 105")
