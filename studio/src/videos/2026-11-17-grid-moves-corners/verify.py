"""Verify c1-865: 3x3 grid of zeros; a move adds 1 to two side-sharing squares.
Corners show 1, 2, 3, 4 and the center shows 7. Sum of the other four (edge) squares?"""
from itertools import product
import random

cells = [(r, c) for r in range(3) for c in range(3)]
pairs = [(a, b) for i, a in enumerate(cells) for b in cells[i + 1:]
         if abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1]
assert len(pairs) == 12
TL, TR, BR, BL, C = (0, 0), (0, 2), (2, 2), (2, 0), (1, 1)
T, R, B, L = (0, 1), (1, 2), (2, 1), (1, 0)
corners = [TL, TR, BR, BL]
edges = [T, R, B, L]
green = set(corners + [C])          # corners + center
purple = set(edges)


def apply(moves):
    g = {x: 0 for x in cells}
    for (a, b), k in moves.items():
        g[a] += k
        g[b] += k
    return g


# Checkerboard: every side-sharing pair is one green + one purple.
assert all((a in green) != (b in green) for a, b in pairs)

# ---------- main question ----------
choices = [10, 16, 17, 20, 34]
correct_index = 2
target = {TL: 1, TR: 2, BR: 3, BL: 4, C: 7}   # clockwise placement from top left


def nb(x):
    return [e for e in edges if (min(x, e), max(x, e)) in pairs]


def all_configs(target):
    """Every set of move counts hitting the 5 known values (each green value is split among its edge neighbours)."""
    def splits(n, k):
        if k == 1:
            yield (n,)
            return
        for i in range(n + 1):
            for rest in splits(n - i, k - 1):
                yield (i,) + rest
    keys = list(target)
    for combo in product(*[list(splits(target[x], len(nb(x)))) for x in keys]):
        moves = {}
        for x, sp in zip(keys, combo):
            for e, k in zip(nb(x), sp):
                moves[(min(x, e), max(x, e))] = k
        yield moves


sums = set()
n = 0
for m in all_configs(target):
    g = apply(m)
    assert all(g[x] == target[x] for x in target)
    sums.add(sum(g[e] for e in edges))
    n += 1
assert n == 2 * 3 * 4 * 5 * 120, n          # 14400 ways
assert sums == {17}, sums
ans = 17
assert choices[correct_index] == ans

# Any corner placement gives the same answer.
from itertools import permutations
for p in permutations([1, 2, 3, 4]):
    t = dict(zip(corners, p)); t[C] = 7
    assert {sum(apply(m)[e] for e in edges) for m in all_configs(t)} == {17}

# Random move sequences: green total == purple total always; grid total always even.
rng = random.Random(865)
for _ in range(2000):
    g = {x: 0 for x in cells}
    for _ in range(rng.randrange(0, 40)):
        a, b = rng.choice(pairs)
        g[a] += 1; g[b] += 1
        assert sum(g[x] for x in green) == sum(g[x] for x in purple)
        assert sum(g.values()) % 2 == 0

# ---------- Solution 1: one example ----------
ex = {(TL, T): 1, (T, TR): 2, (B, BR): 3, (BL, B): 4, (C, B): 7}
ex = {(min(a, b), max(a, b)): k for (a, b), k in ex.items()}
g = apply(ex)
assert all(g[x] == target[x] for x in target)
assert g[T] == 1 + 2 == 3
assert g[B] == 3 + 4 + 7 == 14
assert g[L] == 0 and g[R] == 0
assert g[T] + g[B] + g[L] + g[R] == 3 + 14 + 0 + 0 == 17
# shift one center move from bottom to left
ex2 = dict(ex)
ex2[(C, B)] -= 1
ex2[(L, C)] = 1
g2 = apply(ex2)
assert all(g2[x] == target[x] for x in target)
assert g2[B] == 13 and g2[L] == 1 and sum(g2[e] for e in edges) == 17

# ---------- Solution 2: checkerboard ----------
assert 1 + 2 + 3 + 4 + 7 == 17

# ---------- Solution 3: odd-even check ----------
assert 17 % 2 == 1
odd = [c for c in choices if (17 + c) % 2 == 0]
assert odd == [17], odd
assert all(c % 2 == 0 for c in choices if c != 17)

# ---------- Traps ----------
assert 1 + 2 + 3 + 4 == 10 == choices[0]          # corners only, no center
assert 2 + 3 + 4 + 7 == 16 == choices[1]          # skipped the corner showing 1
assert 10 * 2 == 20 == choices[3]                 # doubled the corners, no center
assert 17 * 2 == 34 == choices[4]                 # whole grid total
assert sum(g.values()) == 34                      # (the example grid's total)
for c in [10, 16, 20, 34]:
    assert (17 + c) % 2 == 1                      # odd grand total: impossible

# ---------- Variant: corners 2, 3, 5, 6; edges add to 30; center? ----------
vc = [2, 3, 5, 6]
assert sum(vc) == 16
center = 30 - sum(vc)
assert center == 14
# brute force: center value x is achievable with edge total 30 only for x = 14, and it is achievable
found = set()
for x in range(0, 40):
    t = dict(zip(corners, vc)); t[C] = x
    m = next(all_configs(t))                      # one valid config exists for any x
    if sum(apply(m)[e] for e in edges) == 30:
        found.add(x)
assert found == {14}, found
assert 16 + 14 + 30 == 60 and 60 % 2 == 0

print("all checks pass: answer 17 (C); 14400 move sets all give 17; variant center = 14")
