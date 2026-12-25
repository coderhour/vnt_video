"""c1-919: fold the net, sum of corner products 288. Variant net -> 240. The folding is done in code."""
from itertools import combinations, product
from math import prod
def fold(net):
    """net: {(col,row): number}. Roll the cube over the squares; returns {outward normal: number}."""
    neg = lambda v: tuple(-x for x in v)
    start = next(iter(net)); seen = {}
    todo = [(start, (0, 0, 1), (1, 0, 0), (0, 1, 0))]          # square, normal, right, down
    while todo:
        p, n, r, d = todo.pop()
        if p in seen: continue
        seen[p] = n; x, y = p
        for q, nn, rr, dd in (((x+1, y), r, neg(n), d), ((x-1, y), neg(r), n, d), ((x, y+1), d, r, neg(n)), ((x, y-1), neg(d), r, n)):
            if q in net: todo.append((q, nn, rr, dd))
    f = {n: net[p] for p, n in seen.items()}
    assert len(f) == 6; return f
def info(net):
    f = fold(net)
    pairs = {frozenset((f[n], f[tuple(-x for x in n)])) for n in f}
    corners = [(f[(x, 0, 0)], f[(0, y, 0)], f[(0, 0, z)]) for x, y, z in product((1, -1), repeat=3)]
    return pairs, corners
S = lambda *p: {frozenset(q) for q in p}
shape = [(1, 0), (1, 1), (1, 2), (1, 3), (0, 1), (2, 2)]       # strip top to bottom, left flap, right flap
main = dict(zip(shape, [1, 2, 3, 6, 4, 5]))
pairs, C = info(main); choices = [243, 288, 315, 343, 720]
assert pairs == S((1, 3), (2, 6), (4, 5))
total = sum(map(prod, C)); assert total == 288 and choices.index(total) == 1
assert {frozenset(c) for c in C} == {frozenset(t) for t in product((1, 3), (2, 6), (4, 5))} and len(C) == 8
one = sorted(prod(c) for c in C if 1 in c); three = sorted(prod(c) for c in C if 3 in c)
assert one == sorted([1*2*4, 1*2*5, 1*6*4, 1*6*5]) == [8, 10, 24, 30] and sum(one) == 72
assert three == [3 * v for v in one] and sum(three) == 216 and 72 + 216 == 288
assert (1+3, 2+6, 4+5) == (4, 8, 9) and 4 * 8 == 32 and 32 * 9 == 288
assert (1+3)*(2+6)*(4+5) == sum(map(prod, product((1, 3), (2, 6), (4, 5))))   # one from each pair, every way, added
# traps
assert prod(range(1, 7)) == 720 and 7**3 == 343
assert (1+2, 3+6, 4+5) == (3, 9, 9) and 3*9*9 == 243
assert (1+6, 2+3, 4+5) == (7, 5, 9) and 7*5*9 == 315
at = {v: k for k, v in main.items()}
adj = lambda a, b: abs(at[a][0]-at[b][0]) + abs(at[a][1]-at[b][1]) == 1
assert adj(1, 2) and adj(3, 6) and adj(2, 3) and frozenset((1, 6)) not in pairs   # 1 and 6 end up touching
# brief: seen from front (3), 2 is above when 5 is on the right; those three meet at one corner
assert any(set(c) == {3, 2, 5} for c in C)
# in every net with a straight strip of four, two steps apart = opposite (checked for this shape)
f = fold({p: i for i, p in enumerate(shape)}); inv = {v: k for k, v in f.items()}
assert all(tuple(-x for x in inv[a]) == inv[b] for a, b in ((0, 2), (1, 3), (4, 5)))
# variant
pairs, C = info(dict(zip(shape, [5, 1, 3, 2, 4, 6])))
assert pairs == S((5, 3), (1, 2), (4, 6)) and sum(map(prod, C)) == 240 == 8 * 3 * 10 and 8 * 3 == 24
print("OK 288, variant 240")
