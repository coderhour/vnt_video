"""c1-596: 9 identical marbles, bags A,B,C, A > B + C -> 15 (B). Variant: 14 marbles -> 28."""
from itertools import combinations
def ways(n, ok=lambda a, b, c: a > b + c):
    return [(a, b, n - a - b) for a in range(n + 1) for b in range(n - a + 1) if ok(a, b, n - a - b)]
choices = [10, 15, 21, 25, 55]
W = ways(9); assert len(W) == 15 and choices.index(len(W)) == 1
# rows of the list (sol1-list)
rows = lambda W: {a: sum(x[0] == a for x in W) for a in sorted({x[0] for x in W})}
assert rows(W) == {5: 5, 6: 4, 7: 3, 8: 2, 9: 1}
assert [x[1] for x in W if x[0] == 5] == [0, 1, 2, 3, 4] and [x[1] for x in W if x[0] == 6] == [0, 1, 2, 3]
assert not 4 > 9 - 4 and 5 > 9 - 5                       # A = 4 fails, 5 works
# sol2: five in A, the other four anywhere = 4 marbles + 2 dividers in 6 spots
D = list(combinations(range(6), 2)); assert len(D) == 6 * 5 // 2 == 15
made = {(5 + i, j - i - 1, 5 - j) for i, j in D}
assert made == set(W)                                    # exactly the good ways, none missed
assert max(j - i - 1 + 5 - j for i, j in D) == 4 < 5 and (9, 0, 0) in made   # B + C at most 4; parts can be empty
# traps
assert len(ways(9, lambda *_: True)) == 55
low4 = [x for x in ways(9, lambda *_: True) if x[0] == 4]
assert len(low4) == 6 and 15 + 6 == 21
assert sum(v for a, v in rows(W).items() if a >= 6) == 4 + 3 + 2 + 1 == 10
assert len(rows(W)) * rows(W)[5] == 25
# variant
V = ways(14); assert rows(V) == {8: 7, 9: 6, 10: 5, 11: 4, 12: 3, 13: 2, 14: 1} and len(V) == 28
assert len(low4) and not 7 > 14 - 7
print('OK 15 (B), variant 28')
