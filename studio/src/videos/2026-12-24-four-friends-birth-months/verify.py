"""amc_practice_amc8_counting_template:c1-390: 4 friends, 12 months, P(at least two share a month)?"""
from fractions import Fraction as F
from itertools import product, combinations
C = [F(1,12), F(1,4), F(41,96), F(1,2), F(55,96)]
def share(n, m):
    w = list(product(range(m), repeat=n)); return F(sum(len(set(x)) < n for x in w), len(w))
ans = share(4, 12); assert C.index(ans) == 2
# Solution 1
f = [F(12-k, 12) for k in range(4)]
assert f == [1, F(11,12), F(10,12), F(9,12)] and f[2] == F(5,6) and f[3] == F(3,4)
assert 11*5*3 == 165 and 12*6*4 == 288 and (165//3, 288//3) == (55, 96) and 165 % 3 == 288 % 3 == 0
assert f[1]*f[2]*f[3] == F(55,96) == 1 - ans and 96 - 55 == 41
# Solution 2: position of the first match, by brute force
W = list(product(range(12), repeat=4))
first = lambda x: next((k for k in range(1, 4) if x[k] in x[:k]), None)
p = [F(sum(first(x) == k for x in W), len(W)) for k in (1, 2, 3)]
assert p == [F(1,12), F(22,144), F(330,1728)] and 11*2 == 22 and 11*10*3 == 330 and 12**3 == 1728
assert [q*1728 for q in p] == [144, 264, 330] and 144+264+330 == 738 and (738//18, 1728//18) == (41, 96) and 738 % 18 == 1728 % 18 == 0
# Traps as spoken
assert F(sum(x[0] == x[1] for x in W), len(W)) == C[0]
assert len(list(combinations(range(4), 2))) == 6 and 6*F(1,12) == C[3] > ans
assert len(list(combinations(range(3), 2))) == 3
assert F(3,12) == C[1] and 1 - ans == C[4]
# Variant
v = share(3, 7); assert F(6,7)*F(5,7) == F(30,49) and 49-30 == 19 and v == F(19,49) and v not in C
print('answer', ans, 'C | variant', v)
