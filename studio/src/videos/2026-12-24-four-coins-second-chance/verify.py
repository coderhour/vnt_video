"""amc_practice_amc8_mock_test_template:c2-365: 4 coins, each tails flipped once more. P(all heads)?"""
from fractions import Fraction as F
from itertools import product
CHOICES = [F(1, 16), F(1, 4), F(81, 256), F(27, 64), F(3, 4)]
def stories(k): return ["".join(s) for s in product("HT", repeat=k)]   # k flips each; ends heads if any flip is H
def worlds(coins, k): return list(product(stories(k), repeat=coins))
def p_all(coins, k):
    w = worlds(coins, k); return F(sum(all("H" in s for s in x) for x in w), len(w))

ans = p_all(4, 2); assert CHOICES.index(ans) == 2
# Independent model: flip, then re-flip only the tails
def real():
    t = F(0)
    for a in product("HT", repeat=4): t += F(1, 16) * F(1, 2) ** a.count("T")
    return t
assert real() == ans == F(81, 256)
one = p_all(1, 2); assert one == F(1, 2) + F(1, 4) == F(3, 4) and 1 - one == F(1, 2) * F(1, 2) == F(1, 4)
assert p_all(2, 2) == one * one == F(9, 16) and p_all(3, 2) == F(9, 16) * one == F(27, 64)
assert 27 * 3 == 81 and 64 * 4 == 256
assert stories(2) == ["HH", "HT", "TH", "TT"] and [s for s in stories(2) if "H" not in s] == ["TT"]
w = worlds(4, 2); assert len(w) == 4 * 4 * 4 * 4 == 256 and sum(all("H" in s for s in x) for x in w) == 3 * 3 * 3 * 3 == 81
# Traps
assert p_all(4, 1) == F(1, 2) ** 4 == CHOICES[0] < ans
assert 1 - one == CHOICES[1] and p_all(3, 2) == CHOICES[3] and one == CHOICES[4]
# Variant: 2 coins, up to two more tries each
v1 = p_all(1, 3); v = p_all(2, 3)
assert 1 - v1 == F(1, 2) ** 3 == F(1, 8) and v1 == F(7, 8) and v == v1 * v1 == F(49, 64) and v not in CHOICES
print("answer", ans, "C | variant", v)
