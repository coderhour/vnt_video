"""2026-12-24-bottoms-with-minus-powers (amc_practice_amc8_arithmetic_template:c1-630): sum of 1/(1+2^k), k = -3,-2,-1,1,2,3."""
from fractions import Fraction as F
choices = [1, 2, 3, 4, 6]; correct_index = 2
f = lambda b, k: 1 / (1 + F(b) ** k)
ks = [-3, -2, -1, 1, 2, 3]; t = [f(2, k) for k in ks]; ans = sum(t)
assert ans == choices[correct_index] == 3 and len(ks) == 6
assert [F(2) ** k for k in ks[:3]] == [F(1, 8), F(1, 4), F(1, 2)] and 2 ** 3 == 8
# solution 1
assert [1 + F(2) ** k for k in ks[:3]] == [F(9, 8), F(5, 4), F(3, 2)]
assert t == [F(8, 9), F(4, 5), F(2, 3), F(1, 3), F(1, 5), F(1, 9)]
pairs = [(t[i], t[-1 - i]) for i in range(3)]
assert pairs == [(F(8, 9), F(1, 9)), (F(4, 5), F(1, 5)), (F(2, 3), F(1, 3))] and all(a + b == 1 for a, b in pairs)
# solution 2: any positive n and its flip
for n in [F(a, b) for a in range(1, 30) for b in range(1, 30)]:
    assert n * (1 + 1 / n) == n + 1 and 1 / (1 + 1 / n) == n / (n + 1) and 1 / (n + 1) + n / (n + 1) == 1
assert [(F(2) ** k, F(2) ** -k) for k in (3, 2, 1)] == [(8, F(1, 8)), (4, F(1, 4)), (2, F(1, 2))]
# traps
assert [1 * len(pairs[:1]), len(pairs[:2]), len(t)] == [choices[0], choices[1], choices[4]]
assert all(x < 1 for x in t) and F(1, 3) + F(1, 5) + F(1, 9) < 1 and ans < 4 == choices[3]
# variant
u = [f(3, k) for k in (-2, -1, 0, 1, 2)]; v = sum(u)
assert 3 ** 2 == 9 and u[0] + u[4] == 1 and u[1] + u[3] == 1 and u[2] == F(1, 2) and v == F(5, 2) == 2 + F(1, 2)
assert sum(t[:3]) < 3 and max(t[3:]) == F(1, 3) and sum(t[3:]) <= 1            # D: under 3 + 1
assert [3 ** k for k in (2, 1, 0)] == [9, 3, 1]
print('ok', ans, v)
