"""Nora: 10 steps, moves 1, 2 or 3, never on step 4 or 8 (amc_practice_amc8_counting_template:c1-830)."""
def routes(n, moves=(1, 2, 3)):
    return [()] if n == 0 else [(m,) + r for m in moves if m <= n for r in routes(n - m, moves)]
def stands(r):
    out, h = [], 0
    for m in r: h += m; out.append(h)
    return out
def ok(r, bad): return not set(bad) & set(stands(r))
CH, CI = [26, 32, 42, 52, 274], 2
ALL = routes(10); good = [r for r in ALL if ok(r, (4, 8))]
assert len(good) == 42 == CH[CI]
def up(n, bad):
    f = {-2: 0, -1: 0, 0: 1}
    for k in range(1, n + 1):
        f[k] = 0 if k in bad else f[k-1] + f[k-2] + f[k-3]
        assert f[k] == sum(ok(r, bad) for r in routes(k))
    return f
f = up(10, (4, 8))
assert [f[k] for k in range(1, 11)] == [1, 2, 4, 0, 6, 10, 16, 0, 26, 42]
assert f[5] == 2 + 4 + 0 and f[6] == 4 + 0 + 6 and f[7] == 0 + 6 + 10 and f[9] == 10 + 16 + 0 and f[10] == 16 + 0 + 26
# from the top down
g = {12: 0, 11: 0, 10: 1}
for k in range(9, -1, -1): g[k] = 0 if k in (4, 8) else g[k+1] + g[k+2] + g[k+3]
assert [g[k] for k in range(9, -1, -1)] == [1, 0, 2, 3, 5, 0, 8, 13, 21, 42]
assert g[6] == 2 + 0 + 1 and g[5] == 3 + 2 + 0 and g[3] == 0 + 5 + 3 and g[2] == 8 + 0 + 5 and g[1] == 13 + 8 + 0 and g[0] == 21 + 13 + 8
for k in range(0, 10):
    if k not in (4, 8): assert g[k] == sum(ok(r, (4 - k, 8 - k)) for r in routes(10 - k))
# traps
assert f[9] == 26 == CH[0]
via7 = [r for r in good if 7 in stands(r)]; no7 = [r for r in good if 7 not in stands(r)]
assert len(via7) == 16 * 2 == 32 == CH[1] and len(no7) == 10
assert all(6 in stands(r) and 9 in stands(r) for r in no7)          # step 6 straight to step 9
assert 10 + 16 + 26 == 52 == CH[3] and 10 - 6 == 4 > 3              # past the zero, down to step 6
assert len(ALL) == 274 == CH[4]
# variant: 9 steps, only step 5 forbidden
v = up(9, (5,)); assert [v[k] for k in range(1, 10)] == [1, 2, 4, 7, 0, 11, 18, 29, 58]
assert 1 + 2 + 4 == 7 and 4 + 7 + 0 == 11 and 7 + 0 + 11 == 18 and 0 + 11 + 18 == 29 and 11 + 18 + 29 == 58 and 58 not in CH
print("ok: 42 (C), variant 58")
