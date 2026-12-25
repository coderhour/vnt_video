"""amc_practice_amc8_counting_template:c1-912: 4 fair flips, told at least 2 heads. P(exactly 2)?"""
from fractions import Fraction as F
from itertools import product
C = [F(3,8), F(1,2), F(6,11), F(3,5), F(2,3)]
W = [''.join(x) for x in product('HT', repeat=4)]
def P(n, k):
    w = [x for x in product('HT', repeat=n) if x.count('H') >= k]; return F(sum(x.count('H') == k for x in w), len(w))
ans = P(4, 2); assert C.index(ans) == 2
c = [sum(x.count('H') == h for x in W) for h in range(5)]; assert c == [1,4,6,4,1] and len(W) == 2*2*2*2 == 16
# Solution 1
two = [x for x in W if x.count('H') == 2]
assert [x for x in two if x[0] == 'H'] == ['HHTT','HTHT','HTTH'] and [x for x in two if x[0] == 'T'] == ['THHT','THTH','TTHH']
assert 6+4+1 == 11 == sum(c[2:])
# Solution 2: the mirror
low = [x for x in W if x.count('H') <= 1]; mir = {x.translate(str.maketrans('HT','TH')) for x in low}
assert len(low) == 1+4 == 5 and 16-5 == 11 and mir == {x for x in W if x.count('H') >= 3} and 11-5 == 6 == len(two)
# Traps as spoken
assert F(6,16) == C[0] and F(6, 11-c[4]) == F(6,10) == C[3]
assert c[3]+c[4] == 5 != 6 and C[4]*11 > 7 > 6
# Variant
v = P(5, 3); w = [x for x in product('HT', repeat=5)]; d = [sum(x.count('H') == h for x in w) for h in (3,4,5)]
assert d == [5*4//2, 5, 1] == [10,5,1] and sum(d) == 16 and v == F(10,16) == F(5,8) and v not in C
print('answer', ans, 'C | variant', v)
