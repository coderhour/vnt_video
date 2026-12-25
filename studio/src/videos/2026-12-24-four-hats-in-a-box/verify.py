"""amc_practice_amc8_counting_template:c1-445: 4 kids, 4 hats, P(no kid gets their own hat)?"""
from fractions import Fraction as F
from itertools import permutations, combinations
from math import factorial
C = [F(1,4), F(7,24), F(1,3), F(3,8), F(5,8)]
W = list(permutations((1,2,3,4)))                    # W[i][k-1] = hat of kid k
own = lambda w: [k for k in (1,2,3,4) if w[k-1] == k]
D = [w for w in W if not own(w)]; ans = F(len(D), len(W)); assert C.index(ans) == 3
# Solution 1
assert len(W) == 4*3*2*1 == 24 and len(D) == 3*3 == 9 and F(9,24) == F(9//3, 24//3) == F(3,8)
assert sorted(w for w in D if w[0] == 2) == [(2,1,4,3), (2,3,4,1), (2,4,1,3)]
assert [sum(w[0] == h for w in D) for h in (1,2,3,4)] == [0,3,3,3]
# Solution 2: ways with a chosen set of kids all right
fixed = lambda S: sum(all(w[k-1] == k for k in S) for w in W)
for r, sets, each in ((1,4,6), (2,6,2), (3,4,1)):
    cs = list(combinations((1,2,3,4), r)); assert len(cs) == sets and {fixed(s) for s in cs} == {each}
# how often each way is counted after "out once per right kid, back once per right pair"
cnt = {w: 1 - len(own(w)) + len(list(combinations(own(w), 2))) for w in W}
assert all(cnt[w] == {0: 1, 1: 0, 2: 0, 4: 3}[len(own(w))] for w in W)      # KeyError if exactly 3 could be right
assert [len(own(w)) for w in W].count(4) == 1 and sum(cnt.values()) == 24 - 4*6 + 6*2 == 12 and 1 - 4 + 6 == 3 and 0 + 12 - 3 == 9 == len(D)
trio = {tuple(w for w in W if all(w[k-1] == k for k in S)) for S in combinations((1,2,3,4), 3)}
assert trio == {((1,2,3,4),)}                                              # the four trios are the same one way
# Traps as spoken
assert F(fixed((1,)), 24) == C[0] and F(0 + 12 - 4, 24) == F(8,24) == C[2]
assert F(sum(bool(own(w)) for w in W), 24) == C[4] == 1 - ans
assert C[1]*24 == 7 and 7 % 3 and len(D) % 3 == 0
# Variant
one = [w for w in W if len(own(w)) == 1]; v = F(len(one), 24)
assert [sum(own(w) == [k] for w in one) for k in (1,2,3,4)] == [2]*4 and len(one) == 4*2 == 8 and v == F(1,3) and v != ans
print('answer', ans, 'D | variant', v)
