"""amc_practice_amc8_counting_template:c1-907: 10 fair flips, P(at least 8 heads)?"""
from fractions import Fraction as F
from itertools import product, combinations
C = [F(45,1024), F(55,1024), F(7,128), F(1,8), F(3,11)]
def lists(n): return list(product('HT', repeat=n))
W = lists(10); n = lambda t, w=W: sum(x.count('T') == t for x in w)
good = [x for x in W if x.count('H') >= 8]; ans = F(len(good), len(W)); assert C.index(ans) == 2
assert sorted({x.count('H') for x in good}) == [8, 9, 10] and len(W) == 2**10 == 1024
# Solution 1
assert (n(0), n(1), n(2)) == (1, 10, 45) and 10*9 == 90 and 90//2 == 45 == len(list(combinations(range(10), 2)))
assert 45+10+1 == 56 == len(good) and (56//8, 1024//8) == (7, 128) and 56 % 8 == 1024 % 8 == 0
# Solution 2: by the flip of the first tail
by = [sum('T' in x and x.index('T') == k for x in good) for k in range(10)]
assert by == [10,9,8,7,6,5,4,3,2,1] == [(9-k)+1 for k in range(10)] and sum(by) == 55 and sum('T' not in x for x in good) == 1
# Traps as spoken
assert F(n(2), 1024) == C[0] and F(n(2)+n(1), 1024) == C[1]
heads = range(0, 11); assert F(sum(h >= 8 for h in heads), len(heads)) == C[4]
assert C[3]*1024 == 128 > 56
# Variant
w = lists(8); g = [x for x in w if x.count('H') >= 6]; v = F(len(g), len(w))
assert len(w) == 256 and (n(0,w), n(1,w), n(2,w)) == (1, 8, 28) and 8*7//2 == 28 and 28+8+1 == 37 == len(g) and v == F(37,256) and v not in C
print('answer', ans, 'C | variant', v)
