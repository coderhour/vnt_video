"""Verification for amc_practice_amc10_mock_test_template:c4-077 (slug 2026-12-01-hopping-around-two).

a_1 = 1, a_{n+1} = (a_n + 4)/(a_n + 1). Find a_20. Bank correct_index = 3 (choice D).
Run: python3 verify.py  (asserts everything below)
"""
from fractions import Fraction as F

# ---- brute force: iterate exactly -------------------------------------------------
def terms(a1, num_c, n_max):
    """a_{n+1} = (a_n + num_c)/(a_n + 1); returns dict n -> a_n as exact Fractions."""
    a = {1: F(a1)}
    for n in range(1, n_max):
        a[n + 1] = (a[n] + num_c) / (a[n] + 1)
    return a

a = terms(1, 4, 25)
assert [a[n] for n in range(1, 6)] == [F(1), F(5, 2), F(13, 7), F(41, 20), F(121, 61)]

choices = {
    "A": F(2 * (3**20 - 1), 3**20 + 1),
    "B": F(2 * (3**21 - 1), 3**21 + 1),
    "C": F(2 * (3**21 + 1), 3**21 - 1),
    "D": F(2 * (3**20 + 1), 3**20 - 1),
    "E": F(2 * (3**19 + 1), 3**19 - 1),
}
correct = [k for k, v in choices.items() if v == a[20]]
assert correct == ["D"], correct          # bank correct_index 3 == D
print("a_20 =", a[20], "= choice", correct[0])

# ---- solution 1: track top p and bottom q (unreduced), spot p+2q and p-2q ----------
p, q = 1, 1
for n in range(1, 21):
    assert F(p, q) == a[n]
    assert p + 2 * q == 3**n, (n, p, q)
    assert p - 2 * q == (-1) ** n, (n, p, q)
    # the step: p' = p + 4q, q' = p + q  =>  p'+2q' = 3(p+2q),  p'-2q' = -(p-2q)
    p2, q2 = p + 4 * q, p + q
    assert p2 + 2 * q2 == 3 * (p + 2 * q) and p2 - 2 * q2 == -(p - 2 * q)
    if n < 20:
        p, q = p2, q2
assert (p, q) == ((3**20 + 1) // 2, (3**20 - 1) // 4)
assert F(p, q) == choices["D"]
# the first terms on screen: tops 1,5,13,41,121 bottoms 1,2,7,20,61; p+2q = 3,9,27,81,243; p-2q = -1,1,-1,1,-1
pp, qq, rows = 1, 1, []
for n in range(1, 6):
    rows.append((pp, qq, pp + 2 * qq, pp - 2 * qq)); pp, qq = pp + 4 * qq, pp + qq
assert rows == [(1, 1, 3, -1), (5, 2, 9, 1), (13, 7, 27, -1), (41, 20, 81, 1), (121, 61, 243, -1)]
print("sol1 table:", rows)

# ---- solution 2: still points 2 and -2, ratio r = (a-2)/(a+2) times -1/3 each step --
for x in (F(2), F(-2)):
    assert (x + 4) / (x + 1) == x            # 2 -> 2, -2 -> -2
for n in range(1, 25):
    r = (a[n] - 2) / (a[n] + 2)
    assert r == F(-1, 3) ** n, n
    # identities used on screen
    assert a[n + 1] - 2 == (2 - a[n]) / (a[n] + 1)
    assert a[n + 1] + 2 == 3 * (a[n] + 2) / (a[n] + 1)
# r_20 = 1/3^20  ->  a - 2 = (a + 2)/3^20  ->  a(3^20 - 1) = 2(3^20 + 1)
r20 = F(1, 3**20)
x = F(2) * (1 + r20) / (1 - r20)
assert x == a[20] == choices["D"]

# ---- the hopping picture: odd terms below 2, even terms above 2 --------------------
for n in range(1, 25):
    assert (a[n] < 2) if n % 2 else (a[n] > 2)
assert choices["A"] < 2 and choices["B"] < 2           # below 2: wrong side for an even term
assert choices["C"] > 2 and choices["D"] > 2 and choices["E"] > 2
# trap stories
assert choices["B"] == a[21]                            # B is the 21st term (twenty presses after a_1)
assert choices["A"] == F(2 * (3**20 - 1), 3**20 + 1)    # signs swapped: odd-term form with exponent 20
assert choices["E"] not in a.values() and choices["C"] not in a.values()
# C and E: even-term pattern with exponent 21 / 19 (off by one)
assert choices["E"] == F(2 * (3**19 + 1), 3**19 - 1)
# order around 2: E is farther from 2 than D, C is closer (all above 2)
assert choices["E"] > choices["D"] > choices["C"] > 2

# ---- variant: a_1 = 1, a_{n+1} = (a_n + 9)/(a_n + 1); find a_10 --------------------
v = terms(1, 9, 12)
for x in (F(3), F(-3)):
    assert (x + 9) / (x + 1) == x
p, q = 1, 1
for n in range(1, 11):
    assert F(p, q) == v[n]
    assert p + 3 * q == 4**n and p - 3 * q == (-2) ** n
    assert (v[n] - 3) / (v[n] + 3) == F(-1, 2) ** n
    if n < 10:
        p, q = p + 9 * q, p + q
assert v[10] == F(3 * (2**10 + 1), 2**10 - 1) == F(3075, 1023) == F(1025, 341)
assert v[2] == F(5) and v[3] == F(7, 3)
print("variant a_10 =", v[10])
print("all checks passed")
