"""Verify amc_practice_amc10_mock_test_template:c3-032: sum_{b=5}^{44} gcd(1234_b, 4321_b) = 108 (choice C)."""
from math import gcd
import sympy as sp

def val(digits, b):
    v = 0
    for d in digits:
        assert d < b
        v = v * b + d
    return v

def g(b):
    return gcd(val((1, 2, 3, 4), b), val((4, 3, 2, 1), b))

# --- brute force ---
G = {b: g(b) for b in range(5, 45)}
total = sum(G.values())
assert total == 108
choices = [60, 92, 108, 144, 148]
assert choices.index(total) == 2  # correct_index 2 = C
assert len(G) == 40

# --- algebra (Solution 1) ---
b = sp.symbols('b')
A = b**3 + 2*b**2 + 3*b + 4
B = 4*b**3 + 3*b**2 + 2*b + 1
assert sp.expand(4*A) == 4*b**3 + 8*b**2 + 12*b + 16
assert sp.expand(4*A - B) == 5*b**2 + 10*b + 15
assert sp.expand(4*A - B - 5*(b**2 + 2*b + 3)) == 0
assert sp.expand(A - (b*(b**2 + 2*b + 3) + 4)) == 0
assert sp.expand(5*A - (b*5*(b**2 + 2*b + 3) + 20)) == 0
for bb in range(5, 45):
    assert 20 % G[bb] == 0
assert set(G.values()) == {1, 2, 5, 10}  # never 4 or 20

# parity: even b -> B odd; odd b -> A, B even
for bb in range(5, 200):
    Bv = 4*bb**3 + 3*bb**2 + 2*bb + 1
    Av = bb**3 + 2*bb**2 + 3*bb + 4
    if bb % 2 == 0:
        assert Bv % 2 == 1
    else:
        assert Av % 2 == 0 and Bv % 2 == 0
        assert Av % 4 == 2  # 4 never divides A for odd b
# remainder tables: A(r) for r = b mod 4 / b mod 5
Af = lambda r: r**3 + 2*r**2 + 3*r + 4
Bf = lambda r: 4*r**3 + 3*r**2 + 2*r + 1
assert Af(1) == 10 and Af(3) == 58 and Af(1) % 4 == 2 and Af(3) % 4 == 2
assert [Af(r) for r in range(5)] == [4, 10, 26, 58, 112]
assert [Af(r) % 5 == 0 for r in range(5)] == [False, True, False, False, False]
assert Bf(1) == 10
for bb in range(5, 500):  # remainder only depends on b's remainder
    assert (bb**3 + 2*bb**2 + 3*bb + 4) % 4 == Af(bb % 4) % 4
    assert (bb**3 + 2*bb**2 + 3*bb + 4) % 5 == Af(bb % 5) % 5

# --- the table: by last digit of b ---
by_digit = {}
for bb in range(5, 45):
    by_digit.setdefault(bb % 10, set()).add(G[bb])
assert by_digit == {1: {10}, 6: {5}, 3: {2}, 5: {2}, 7: {2}, 9: {2}, 0: {1}, 2: {1}, 4: {1}, 8: {1}}
assert 10 + 5 + 4*2 + 4*1 == 27 and 4 * 27 == 108
for start in (5, 15, 25, 35):
    assert sum(G[x] for x in range(start, start + 10)) == 27

# --- Solution 2: digit-sum trick, g(b) = gcd(b-1, 10) ---
for bb in range(5, 1000):
    assert g(bb) == gcd(bb - 1, 10)
    for d in range(1, 50):
        if (bb - 1) % d == 0:
            assert val((1, 2, 3, 4), bb) % d == 10 % d
            assert val((4, 3, 2, 1), bb) % d == 10 % d
assert g(11) == 10 and g(6) == 5

# --- traps ---
odd_even = sum(2 if x % 2 else 1 for x in range(5, 45))
assert odd_even == 60 and 20 * 3 == 60                       # A: forgot the 5
assert sum(1 if x % 10 == 6 else G[x] for x in range(5, 45)) == 92 == 108 - 16   # B
assert sum(G[x] * (2 if x % 2 == 0 else 1) for x in range(5, 45)) == 144 == 108 + 36  # D
assert 5 + 1 + 1 + 1 + 1 == 9 and 4 * 9 == 36
assert sum(20 if x % 10 == 1 else G[x] for x in range(5, 45)) == 148 == 108 + 40  # E

# --- variant: 123_b and 321_b, b = 4..15 -> 30 ---
def gv(bb):
    return gcd(val((1, 2, 3), bb), val((3, 2, 1), bb))
V = [gv(x) for x in range(4, 16)]
assert V == [3, 2, 1, 6, 1, 2, 3, 2, 1, 6, 1, 2]
assert sum(V) == 30
a = b**2 + 2*b + 3
c = 3*b**2 + 2*b + 1
assert sp.expand(3*a - c - 4*(b + 2)) == 0
assert sp.expand(4*a - (b*4*(b + 2) + 12)) == 0
for bb in range(4, 1000):
    assert 12 % gv(bb) == 0
    assert gv(bb) == gcd(bb - 1, 6)
# block of six: b-1 mod 6 = 0..5 -> 6,1,2,3,2,1
assert sorted(gcd(k, 6) for k in range(6)) == sorted([6, 3, 2, 2, 1, 1]) and 6 + 3 + 2 + 2 + 1 + 1 == 15
assert 1 + 2 + 3 == 6
print("all checks passed: total =", total, "variant =", sum(V))
