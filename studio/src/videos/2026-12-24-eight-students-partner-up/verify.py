"""c2-317: 8 students into 4 pairs -> 105 (C). Variant: 9 students into 3 groups of three -> 280."""
from itertools import combinations, permutations
def split(p, k):
    """all ways to split p into groups of k (first one left picks)"""
    if not p: return [frozenset()]
    return [frozenset({frozenset((p[0],) + c)}) | r for c in combinations(p[1:], k - 1)
            for r in split([x for x in p[1:] if x not in c], k)]
def brute(n, k):   # independent: seat everybody, cut into blocks, forget all order
    return {frozenset(frozenset(q[i:i + k]) for i in range(0, n, k)) for q in permutations(range(n))}
choices = [24, 70, 105, 420, 2520]
P = split(list(range(8)), 2); assert len(P) == len(set(P)) == 105 == len(brute(8, 2)) and choices.index(105) == 2
assert len(split(list(range(4)), 2)) == 3 == len(brute(4, 2))
C = lambda n, k: len(list(combinations(range(n), k)))
assert 7 * 5 == 35 and 35 * 3 * 1 == 105
# sol2
assert 8 * 7 == 56 and (C(8, 2), C(6, 2), C(4, 2), C(2, 2)) == (28, 15, 6, 1)
assert 28 * 15 * 6 == 2520 and len(list(permutations(range(4)))) == 24 and 2520 // 24 == 105
# traps
assert 28 * 15 == 420 and C(8, 4) == 70
across = [p for p in P if all(len(q & {0, 1, 2, 3}) == 1 for q in p)]
assert len(across) == 4 * 3 * 2 * 1 == 24
# variant
V = split(list(range(9)), 3); assert len(set(V)) == 280 == C(8, 2) * C(5, 2) and C(5, 2) == 10
ordered = C(9, 3) * C(6, 3); assert ordered // 6 == 280   # second route
print('OK 105 (C), variant 280')
