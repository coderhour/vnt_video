"""Five posts, 3 colors, neighbors differ, exactly 2 red: 26 (E). Variant: six posts: 50."""
from itertools import product, combinations as C
from collections import Counter, defaultdict
def fences(n): return [f for f in product("RWB", repeat=n) if all(a != b for a, b in zip(f, f[1:]))]
def runs(n, reds): return len([x for x in "".join("R" if i in reds else "x" for i in range(1, n + 1)).split("R") if x])
def by_reds(n, k):
    d = defaultdict(int)
    for f in fences(n):
        if f.count("R") == k: d[tuple(i + 1 for i, c in enumerate(f) if c == "R")] += 1
    return dict(d)
choices = [8, 12, 16, 24, 26]
assert tuple("RWRBW") in fences(5) and tuple("RRBWB") not in fences(5)
p = by_reds(5, 2)
assert sum(p.values()) == choices[4] == 26
assert list(p) and set(p) == {(1, 3), (1, 4), (1, 5), (2, 4), (2, 5), (3, 5)} == {t for t in C(range(1, 6), 2) if t[1] - t[0] > 1}
assert p == {(1, 5): 2, (1, 3): 4, (1, 4): 4, (2, 5): 4, (3, 5): 4, (2, 4): 8}
for t, w in p.items(): assert w == 2 ** runs(5, t)
for L in range(1, 5): assert sum(all(a != b for a, b in zip(r, r[1:])) for r in product("WB", repeat=L)) == 2   # a run has two ways
assert 4 * 4 == 16 and 2 + 16 + 8 == 26
# solution 2
allf = fences(5); k = Counter(f.count("R") for f in allf)
assert len(allf) == 48 == 3 * 2 ** 4 and k == {0: 2, 1: 16, 2: 26, 3: 4}
one = by_reds(5, 1); assert one == {(1,): 2, (5,): 2, (2,): 4, (3,): 4, (4,): 4}
assert one[(1,)] + one[(5,)] == 4 and one[(2,)] + one[(3,)] + one[(4,)] == 12
assert by_reds(5, 3) == {(1, 3, 5): 4} and 2 + 4 + 12 + 4 == 22 and 48 - 22 == 26
# traps
assert len(p) * 4 == choices[3] and p[(2, 4)] == choices[0] and len(p) * 2 == choices[1]
two_runs = [t for t in p if runs(5, t) == 2]
assert len(two_runs) == 4 and sum(p[t] for t in two_runs) == choices[2] and runs(5, (1, 5)) == 1 and runs(5, (2, 4)) == 3
# variant
v = by_reds(6, 2); ends = lambda t: (1 in t) + (6 in t)
assert v[(1, 6)] == 2 and [t for t in v if ends(t) == 2] == [(1, 6)]
e1 = sorted(t for t in v if ends(t) == 1); e0 = sorted(t for t in v if ends(t) == 0)
assert e1 == [(1, 3), (1, 4), (1, 5), (2, 6), (3, 6), (4, 6)] and all(v[t] == 4 for t in e1) and sum(v[t] for t in e1) == 24
assert e0 == [(2, 4), (2, 5), (3, 5)] and all(v[t] == 8 for t in e0) and sum(v[t] for t in e0) == 24
assert sum(v.values()) == 50 == 2 + 24 + 24
print("ok: 26 (E); variant 50")
