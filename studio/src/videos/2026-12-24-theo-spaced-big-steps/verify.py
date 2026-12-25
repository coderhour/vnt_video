"""Theo: 7 steps, moves 1 or 2, never 2 then 2 (amc_practice_amc8_counting_template:c1-807)."""
from itertools import combinations
def routes(n):
    return [()] if n == 0 else [(m,) + r for m in (1, 2) if m <= n for r in routes(n - m)]
def ok(r): return (2, 2) not in zip(r, r[1:])
def groups(n):
    g = [r for r in routes(n) if ok(r)]
    return [sum(r.count(2) == k for r in g) for k in range(n // 2 + 1)]
CH, CI = [8, 10, 12, 13, 21], 3
good = [r for r in routes(7) if ok(r)]
assert len(good) == 13 == CH[CI] and groups(7) == [1, 6, 6, 0]
# solution 1: singles left, spots and gaps
assert 7 - 2 == 5 and 5 + 1 == 6 == 2 + 4 and 7 - 4 == 3 and 3 + 1 == 4 == 2 + 2 and 7 - 6 == 1 and 4 * 2 > 7
pairs = list(combinations(range(1, 5), 2))
assert [sum(a == g for a, b in pairs) for g in (1, 2, 3)] == [3, 2, 1] and len(pairs) == 6
# solution 2: single from one below, or double after a single from three below
f = [1, 1, 2]
for k in range(3, 9): f.append(f[k-1] + f[k-3])
assert f == [1, 1, 2, 3, 4, 6, 9, 13, 19]
for k in range(9): assert f[k] == sum(map(ok, routes(k)))
assert (f[2], f[0], f[1], f[4], f[3]) == (2, 1, 1, 4, 3)
# traps
assert len(routes(7)) == 21 == CH[4] and 6 + 6 == 12 == CH[2] and 1 + 6 + 1 == 8 == CH[0]
two = [r for r in good if r.count(2) == 2]
between = [r[r.index(2) + 1:].index(2) for r in two]
assert {"".join(map(str, r)) for r, b in zip(two, between) if b == 1} == {"21211", "12121", "11212"}
assert between.count(1) == 3 and set(between) == {1, 2, 3} and 1 + 6 + between.count(1) == 10 == CH[1]
# variant: 9 steps, moves 1 or 3, never 3 then 3
def routes3(n):
    return [()] if n == 0 else [(m,) + r for m in (1, 3) if m <= n for r in routes3(n - m)]
g3 = [r for r in routes3(9) if (3, 3) not in zip(r, r[1:])]
by3 = [sum(r.count(3) == k for r in g3) for k in range(4)]
assert by3 == [1, 7, 6, 0] and len(g3) == 1 + 7 + 6 == 14 and 14 not in CH
assert 9 - 3 == 6 and 6 + 1 == 7                                   # one triple: six singles, seven spots
assert 9 - 6 == 3 and len(pairs) == 6 == by3[2]                    # two triples: three singles, the same four gaps
assert 9 - 9 == 0 and [r for r in routes3(9) if r.count(3) == 3] == [(3, 3, 3)]
print("ok: 13 (D), variant 14")
