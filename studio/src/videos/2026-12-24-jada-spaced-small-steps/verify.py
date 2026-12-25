"""Jada: 8 steps, moves 1 or 2, never 1 then 1 (amc_practice_amc8_counting_template:c1-813)."""
from itertools import combinations, permutations
def routes(n):
    return [()] if n == 0 else [(m,) + r for m in (1, 2) if m <= n for r in routes(n - m)]
def ok(r): return (1, 1) not in zip(r, r[1:])
def groups(n):
    g = [r for r in routes(n) if ok(r)]
    return {k: sum(r.count(1) == k for r in g) for k in range(n + 1) if any(r.count(1) == k for r in routes(n))}
CH, CI = [5, 6, 7, 13, 34], 2
good = [r for r in routes(8) if ok(r)]
assert len(good) == 7 == CH[CI] and groups(8) == {0: 1, 2: 6, 4: 0, 6: 0, 8: 0}   # even numbers of singles only
# solution 1: doubles d, gaps d + 1
assert (8 - 2) // 2 == 3 and 3 + 1 == 4 == 2 + 2 and (8 - 4) // 2 == 2 and 2 + 1 == 3 < 4
assert all((8 - s) // 2 + 1 < s for s in (4, 6, 8))
assert len(list(permutations(range(4), 2))) == 4 * 3 == 12 and len(list(combinations(range(4), 2))) == 6
# solution 2: double from two below, or single after a double from three below
f = [1, 1, 1]
for k in range(3, 11): f.append(f[k-2] + f[k-3])
assert f == [1, 1, 1, 2, 2, 3, 4, 5, 7, 9, 12]
for k in range(11): assert f[k] == sum(map(ok, routes(k)))
assert [(f[k-2], f[k-3]) for k in range(3, 9)] == [(1, 1), (1, 1), (2, 1), (2, 2), (3, 2), (4, 3)]
# traps
assert len(routes(8)) == 34 == CH[4] and groups(8)[2] == 6 == CH[1] and 1 + 4 * 3 == 13 == CH[3] and f[7] == 5 == CH[0]
# variant: 10 steps
assert groups(10) == {0: 1, 2: 10, 4: 1, 6: 0, 8: 0, 10: 0} and sum(groups(10).values()) == 12 == f[10] and 12 not in CH
assert (10 - 2) // 2 == 4 and 5 * 4 // 2 == 10 and (10 - 4) // 2 == 3 and (10 - 6) // 2 == 2
assert all((10 - s) // 2 <= 2 and (10 - s) // 2 + 1 < s for s in (6, 8, 10))
print("ok: 7 (C), variant 12")
