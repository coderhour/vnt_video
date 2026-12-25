"""amc_practice_amc8_counting_template:c1-942: two dice, at least one 6. P(sum >= 10)?"""
from fractions import Fraction as F
from itertools import product
C = [F(5,36), F(1,3), F(5,11), F(1,2), F(6,11)]
W = list(product(range(1, 7), repeat=2))          # (gold, silver)
def P(given, hit):
    k = [r for r in W if given(r)]; return F(sum(map(hit, k)), len(k))
ans = P(lambda r: 6 in r, lambda r: sum(r) >= 10); assert C.index(ans) == 2
K = [r for r in W if 6 in r]; big = [r for r in W if sum(r) >= 10]; good = [r for r in K if r in big]
assert {sum(r) for r in big} == {10, 11, 12}
# Solution 1
g6 = [r for r in K if r[0] == 6]; s6 = [r for r in K if r not in g6]
assert [b for _, b in g6] == [1,2,3,4,5,6] and [a for a, _ in s6] == [1,2,3,4,5] and all(b == 6 for _, b in s6) and len(K) == 11
assert [b for a, b in good if a == 6] == [4,5,6] and [a for a, b in good if a != 6] == [4,5] and len(good) == 5
# Solution 2
assert len(W) == 36 and len([r for r in W if 6 not in r]) == 5*5 == 25 and 36-25 == 11
assert [[r for r in big if sum(r) == t] for t in (10,11,12)] == [[(4,6),(5,5),(6,4)], [(5,6),(6,5)], [(6,6)]] and len(big) == 6
assert [r for r in big if r not in K] == [(5,5)]
# Traps as spoken
assert F(len(good), 36) == C[0] and F(len(big), 11) == C[4]
assert P(lambda r: r[0] == 6, lambda r: sum(r) >= 10) == F(3,6) == C[3]
assert C[1]*11 < 4 < len(good)
# Variant
v = P(lambda r: 1 in r, lambda r: sum(r) <= 5); K1 = [r for r in W if 1 in r]
assert len(K1) == 11 and [b for a, b in K1 if a == 1 and a+b <= 5] == [1,2,3,4] and [a for a, b in K1 if a != 1 and a+b <= 5] == [2,3,4]
assert v == F(7,11) and v not in C
print('answer', ans, 'C | variant', v)
