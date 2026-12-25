"""c1-825: 1x9 strip, squares + dominoes, no two dominoes touching -> 28 (C). Variant: 1x10 -> 41."""
from itertools import combinations
from collections import Counter
def cov(n):
    if n < 0: return []
    if n == 0: return ['']
    return [w + 'S' for w in cov(n - 1)] + [w + 'D' for w in cov(n - 2)]
good = lambda n: [w for w in cov(n) if 'DD' not in w]
choices = [21, 24, 28, 34, 55]
G = good(9); assert len(G) == 28 and choices.index(28) == 2
by = lambda G: dict(Counter(w.count('D') for w in G))
assert by(G) == {0: 1, 1: 8, 2: 15, 3: 4} and 1 + 8 + 15 + 4 == 28
for d, sq, gaps in [(1, 7, 8), (2, 5, 6), (3, 3, 4), (4, 1, 2)]:     # squares left, gaps
    assert sq == 9 - 2 * d and gaps == sq + 1
    assert len(list(combinations(range(gaps), d))) == by(G).get(d, 0)
assert 6 * 5 // 2 == 15 and 2 * 5 > 9
# table (sol2)
a = {n: len(good(n)) for n in range(1, 11)}
assert [a[n] for n in range(1, 10)] == [1, 2, 3, 4, 6, 9, 13, 19, 28]
assert all(a[n] == a[n - 1] + a[n - 3] for n in range(4, 11))
assert all(w[-2] == 'S' for n in range(3, 11) for w in good(n) if w[-1] == 'D')
# traps
assert len(cov(9)) == 55 and len(cov(8)) == 34
assert 28 - by(G)[3] == 24 and 'DSDSDS' in G
assert by(G)[1] + by(G)[2] == 23 > 21
# variant
V = by(good(10)); assert V == {0: 1, 1: 9, 2: 21, 3: 10} and sum(V.values()) == a[10] == 41
assert 7 * 6 // 2 == 21 and 5 * 4 // 2 == 10 and 10 - 8 + 1 == 3 < 4
assert all(d > (10 - 2 * d) + 1 for d in (4, 5))   # four, or more, dominoes never fit
print('OK 28 (C), variant 41')
