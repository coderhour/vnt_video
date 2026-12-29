"""Eli: 10 steps, moves 1 or 2, never on step 5 (amc_practice_amc8_counting_template:c1-805)."""
def routes(n, moves=(1, 2)):
    return [()] if n == 0 else [(m,) + r for m in moves if m <= n for r in routes(n - m, moves)]
def stands(r):
    out, h = [], 0
    for m in r: h += m; out.append(h)
    return out
CH, CI = [25, 34, 40, 64, 89], 0
ALL = routes(10); good = [r for r in ALL if 5 not in stands(r)]
assert len(good) == 25 == CH[CI]
# every good climb jumps 4 -> 6; from step 3 a double lands on 5
assert all(4 in stands(r) and 6 in stands(r) for r in good) and 3 + 2 == 5
w4 = routes(4)
by = {k: [r for r in w4 if r.count(2) == k] for k in range(3)}
assert [len(by[k]) for k in range(3)] == [1, 3, 1] and len(w4) == 5
assert sorted(r.index(2) for r in by[1]) == [0, 1, 2]          # first, middle, last
assert 10 - 6 == 4 and len(w4) * 1 * len(w4) == 25
# ladder with a zero on step 5
f = {0: 1, 1: 1}
for k in range(2, 11): f[k] = 0 if k == 5 else f[k-1] + f[k-2]
assert f[0] == 1 and f[2] == f[1] + f[0] and f[8] == 5 + 5 and f[9] == 10 + 5 and f[10] == 10 + 15
assert [f[k] for k in range(1, 11)] == [1, 2, 3, 5, 0, 5, 5, 10, 15, 25]
for k in range(1, 11): assert f[k] == sum(5 not in stands(r) for r in routes(k))
# traps
assert len(ALL) == 89 == CH[4]
on5 = [r for r in ALL if 5 in stands(r)]
assert len(routes(5)) == 8 and len(on5) == 8 * 8 == 64 == CH[3] and 89 - 64 == 25
assert 5 * len(routes(5)) == 40 == CH[2]
r8 = routes(8); assert len(r8) == 34 == CH[1]                  # the 2-step jump cut out: 8 steps left
assert sum(4 in stands(r) for r in r8) == 25 and any(4 not in stands(r) for r in r8)   # the rest go across the cut
# variant: 9 steps, step 6 wet
v = [r for r in routes(9) if 6 not in stands(r)]
assert len(v) == 16 == len(routes(5)) * len(routes(2)) and len(routes(3)) + len(routes(4)) == 3 + 5 == 8
assert all(5 in stands(r) and 7 in stands(r) for r in v) and 16 not in CH
# Eli's drawn hops: only 1 or 2 steps, never onto the wet one
for route, wet in (([0, 1, 2, 4, 6, 7, 9, 10], 5), ([0, 1, 3, 4, 6], 5), ([0, 1, 3, 5, 7], 6)):
    assert wet not in route and all(b - a in (1, 2) for a, b in zip(route, route[1:]))
print("ok: 25 (A), variant 16")
