"""Verify c1-314: paths (0,0)->(5,5), R/U steps, touching y=x at exactly one point besides the endpoints."""
from itertools import combinations
from math import comb


def paths(n):
    for ups in combinations(range(2 * n), n):
        x = y = 0
        pts = []
        s = set(ups)
        for i in range(2 * n):
            if i in s:
                y += 1
            else:
                x += 1
            pts.append((x, y))
        yield pts


def touches(pts):
    return sum(1 for (x, y) in pts[:-1] if x == y)  # interior points on y=x


def count_touch(n, t):
    return sum(1 for p in paths(n) if touches(p) == t)


# --- main question
ans = count_touch(5, 1)
assert ans == 56, ans
choices = [28, 40, 56, 84, 112]
assert choices.index(ans) == 2  # bank correct_index = 2 (C)

# --- Solution 1: cut at the touch point; f(m) = paths 0..m that touch only at the ends
f = {m: count_touch(m, 0) for m in range(1, 7)}
assert f == {1: 2, 2: 2, 3: 4, 4: 10, 5: 28, 6: 84}, f
pieces = [f[k] * f[5 - k] for k in range(1, 5)]
assert pieces == [20, 8, 8, 20] and sum(pieces) == 56
# per touch point, by brute force
for k in range(1, 5):
    c = sum(1 for p in paths(5) if touches(p) == 1 and (k, k) in p)
    assert c == pieces[k - 1]

# below-only lists used on screen
def below_strict(m):
    return [p for p in paths(m) if all(y < x for (x, y) in p[:-1])]
assert [len(below_strict(m)) for m in range(1, 5)] == [1, 1, 2, 5]
def word(p):
    out, (px, py) = [], (0, 0)
    for (x, y) in p:
        out.append('R' if x > px else 'U'); px, py = x, y
    return ''.join(out)
print('size-3 below:', [word(p) for p in below_strict(3)])
print('size-4 below:', [word(p) for p in below_strict(4)])
assert sorted(word(p) for p in below_strict(3)) == ['RRRUUU', 'RRURUU']

# --- Solution 2: counting table, strictly below the diagonal, starting at (1,0)
def table(N):
    T = {}
    for y in range(N):
        for x in range(y + 1, N + 1):
            if (x, y) == (1, 0):
                T[(x, y)] = 1
                continue
            left = T.get((x - 1, y), 0) if x - 1 > y else 0
            below = T.get((x, y - 1), 0) if y >= 1 else 0
            T[(x, y)] = left + below
    return T
T = table(5)
assert [T[(1, 0)], T[(2, 0)], T[(3, 0)], T[(4, 0)]] == [1, 1, 1, 1]
assert [T[(2, 1)], T[(3, 1)], T[(4, 1)]] == [1, 2, 3]
assert [T[(3, 2)], T[(4, 2)]] == [2, 5]
assert T[(4, 3)] == 5
assert [T[(m, m - 1)] for m in range(1, 6)] == [1, 1, 2, 5, 14]
assert [T[(5, 0)], T[(5, 1)], T[(5, 2)], T[(5, 3)], T[(5, 4)]] == [1, 4, 9, 14, 14]
# fold: below-below combos 1*5 + 1*2 + 2*1 + 5*1 = 14, times 2*2
bb = [T[(k, k - 1)] * T[(5 - k, 4 - k)] for k in range(1, 5)]
assert bb == [5, 2, 2, 5] and 4 * sum(bb) == 56

# --- hook: never touching vs touching exactly once
assert count_touch(5, 0) == 28 == 2 * T[(5, 4)]
assert count_touch(5, 1) > count_touch(5, 0)

# --- traps (what you'd get if ...)
assert 2 * sum(bb) == 28          # A: doubled for one piece only
assert pieces[0] + pieces[3] == 40  # B: only touch points (1,1) and (4,4)
weakly_below = sum(1 for p in paths(5) if all(y <= x for (x, y) in p))
assert weakly_below == 42 and 2 * weakly_below == 84  # D: never crossing the line (one side), any touches
assert 2 * 56 == 112              # E: doubling once more for the whole path
assert comb(10, 5) == 252

# --- variant: (0,0)->(6,6), exactly one touch
v = count_touch(6, 1)
vp = [f[k] * f[6 - k] for k in range(1, 6)]
assert vp == [56, 20, 16, 20, 56] and sum(vp) == v == 168, (vp, v)
print('answer', ans, 'variant', v, 'never-touch 5x5', count_touch(5, 0))
