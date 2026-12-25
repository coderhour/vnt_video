"""2x6 rectangle, six 1x2 tiles: 13 (C). Variant: 1x10 strip, 1x2 and 1x3 tiles: 7."""
from itertools import combinations as C
from collections import Counter
def tilings(n):
    """every covering of a 2 x n board: list of frozensets of cell pairs (brute force, first empty cell)"""
    out = []
    def rec(free, placed):
        if not free: out.append(frozenset(placed)); return
        r, c = min(free, key=lambda x: (x[1], x[0]))
        for o in ((r + 1, c), (r, c + 1)):
            if o in free: rec(free - {(r, c), o}, placed + [((r, c), o)])
    rec(frozenset((r, c) for r in range(2) for c in range(n)), []); return out
upright = lambda t: sorted(a[1] for a, b in t if a[1] == b[1])
flat = lambda t: sorted((a[0], a[1]) for a, b in t if a[0] == b[0])
T = {n: tilings(n) for n in range(1, 8)}; cnt = {n: len(T[n]) for n in T}
assert all(len(t) == 6 for t in T[6])                                   # always six tiles
assert [cnt[n] for n in range(1, 8)] == [1, 2, 3, 5, 8, 13, 21]
for n in T:                                                             # flat tiles come in stacked pairs
    for t in T[n]: assert {c for r, c in flat(t) if r == 0} == {c for r, c in flat(t) if r == 1}
for n in range(3, 8):                                                   # left end: upright -> n-1, flat pair -> n-2
    up = sum(0 in upright(t) for t in T[n]); assert (up, cnt[n] - up) == (cnt[n - 1], cnt[n - 2])
blocks = Counter(len(flat(t)) // 2 for t in T[6])
assert blocks == {0: 1, 1: 5, 2: 6, 3: 1} and 4 * 3 // 2 == 6 and 1 + 5 + 6 + 1 == 13
def strip(n, pieces): return 1 if n == 0 else sum(strip(n - p, pieces) for p in pieces if p <= n)
choices = [8, 12, 13, 21, 32]
assert cnt[6] == choices[2] and cnt[5] == choices[0] and cnt[7] == choices[3] == 13 + 8
assert cnt[6] - blocks[0] == choices[1]                                 # B: all-upright covering missed
assert [2 ** i for i in range(6)] == [1, 2, 4, 8, 16, 32] and 2 ** 5 == choices[4] and cnt[3] == 3   # E: doubling
v = {n: strip(n, (2, 3)) for n in range(1, 11)}
assert [v[n] for n in range(1, 9)] == [0, 1, 1, 1, 2, 2, 3, 4]
assert (v[3] + v[2], v[4] + v[3], v[5] + v[4], v[6] + v[5]) == (1 + 1, 1 + 1, 2 + 1, 2 + 2) and v[10] == v[8] + v[7] == 7
print("ok: 13 (C); variant 7")
