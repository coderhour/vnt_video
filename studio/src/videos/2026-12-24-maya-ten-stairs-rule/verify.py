"""Maya: 10 steps, moves 1 or 2, never 2 then 2 (amc_practice_amc8_mock_test_template:c2-669)."""
from itertools import combinations
def routes(n):
    return [()] if n == 0 else [(m,) + r for m in (1, 2) if m <= n for r in routes(n - m)]
def ok(r): return (2, 2) not in zip(r, r[1:])
CH, CI = [34, 41, 55, 64, 89], 1
good = [r for r in routes(10) if ok(r)]
assert len(good) == 41 == CH[CI]
# solution 1
f = [1, 1, 2]
for k in range(3, 12): f.append(f[k-1] + f[k-3])
assert f == [1, 1, 2, 3, 4, 6, 9, 13, 19, 28, 41, 60]
for k in range(12): assert f[k] == sum(map(ok, routes(k)))
assert [(f[k-1], f[k-3]) for k in range(3, 11)] == [(2, 1), (3, 1), (4, 2), (6, 3), (9, 4), (13, 6), (19, 9), (28, 13)]
for k in range(3, 12):   # past step two, a last double always follows a single
    assert all(r[-2] == 1 for r in routes(k) if ok(r) and r[-1] == 2)
# solution 2
g = [sum(r.count(2) == k for r in good) for k in range(6)]
assert g == [1, 9, 21, 10, 0, 0] and sum(g) == 41
assert [10 - 2 * k for k in range(1, 6)] == [8, 6, 4, 2, 0]
assert 7 * 6 == 42 and 42 // 2 == 21 == len(list(combinations(range(7), 2)))
assert 5 * 4 // 2 == 10 == len(list(combinations(range(5), 3))) and 2 + 1 < 4
# traps: no rule = add the two counts below
u = [len(routes(k)) for k in range(11)]
assert all(u[k] == u[k-1] + u[k-2] for k in range(2, 11)) and u[8:] == [34, 55, 89]
assert (CH[0], CH[2], CH[4]) == tuple(u[8:])
assert u[5] == 8 and u[5] ** 2 == 64 == CH[3] and 89 - 64 > 0 and any(sum(r[:i]) == 4 and r[i] == 2 for r in good for i in range(len(r)))
# variant: 11 steps
assert sum(map(ok, routes(11))) == 60 == 41 + 19 and 60 not in CH
print("ok: 41 (B), variant 60")
