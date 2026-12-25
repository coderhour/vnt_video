"""2026-12-24-flip-partner-machine (amc_practice_amc8_arithmetic_template:c1-100): f(1/10)+...+f(1/2)+f(1)+...+f(10), f(x)=x/(x+1)."""
from fractions import Fraction as F
choices = [F(19, 4), F(17, 2), F(19, 2), F(21, 2), F(23, 2)]; correct_index = 2
f = lambda x: F(x) / (F(x) + 1)
g = lambda x: 1 / (F(x) + 1)
inputs = lambda n: [F(1, k) for k in range(n, 1, -1)] + [F(k) for k in range(1, n + 1)]
I = inputs(10); ans = sum(map(f, I))
assert ans == F(19, 2) == choices[correct_index] and len(I) == 19 and len(set(I)) == 19
assert f(2) == F(2, 3) and f(F(1, 2)) == F(1, 3) and f(3) == F(3, 4) and f(F(1, 3)) == F(1, 4)
assert F(1, 2) * 2 == 1 and (F(1, 2) + 1) * 2 == 1 + 2 and (F(1, 3) + 1) * 3 == 1 + 3
for n in range(1, 200):                                  # tops n and 1, both bottoms n + 1
    assert f(n) == F(n, n + 1) and f(F(1, n)) == F(1, n + 1) and f(n) + f(F(1, n)) == 1
pairs = [x for x in I if x > 1]
assert pairs == list(range(2, 11)) and len(pairs) == 9 and all(1 / x in I for x in pairs)
assert [x for x in I if 1 / x == x] == [1] and f(1) == F(1, 2) and 9 == F(18, 2) and 9 + f(1) == ans
# solution 2: the list and its reverse
out = [f(x) for x in I]
assert all(a + b == 1 for a, b in zip(out, out[::-1])) and out[9] == F(1, 2)
assert len([x for x in I if x < 1]) == 9 and len([x for x in I if x >= 1]) == 10 and F(len(I), 2) == ans
# traps
assert 8 + F(1, 2) == choices[1] and 10 + F(1, 2) == choices[3] and 11 + F(1, 2) == choices[4] and F(19) / 2 / 2 == choices[0]
# variant
J = inputs(7); v = sum(map(g, J))
assert g(2) == F(1, 3) and g(F(1, 2)) == 1 / F(3, 2) == F(2, 3)
assert all(g(x) == f(1 / x) and g(x) + g(1 / x) == 1 for x in J)
assert len([x for x in J if x > 1]) == 6 and g(1) == F(1, 2) and v == F(13, 2) == 6 + F(1, 2)
print('ok', ans, v)
